import type { NotificationType } from "@prisma/client";

import { money } from "@/lib/billing";
import { prisma } from "@/lib/prisma";

type NotificationInput = {
  type: NotificationType;
  title: string;
  message: string;
  dueAt?: Date | null;
  entity: string;
  entityId: string;
};

function startOfToday() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
}

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

const defaultDaysBefore: Partial<Record<NotificationType, number>> = {
  TASK_REMINDER: 0,
  FOLLOW_UP_REMINDER: 0,
  INVOICE_DUE: 7,
  SUBSCRIPTION_RENEWAL: 30,
  VENDOR_PAYMENT_DUE: 7,
  SALARY_PAYMENT_DUE: 0,
  GENERAL_REMINDER: 7,
};

async function createNotificationOnce(input: NotificationInput) {
  const existing = await prisma.notification.findFirst({
    where: {
      type: input.type,
      entity: input.entity,
      entityId: input.entityId,
      status: { not: "DISMISSED" },
    },
  });

  if (existing) {
    return false;
  }

  await prisma.notification.create({
    data: {
      type: input.type,
      title: input.title,
      message: input.message,
      dueAt: input.dueAt,
      entity: input.entity,
      entityId: input.entityId,
    },
  });

  return true;
}

export async function runReminderAutomation() {
  const today = startOfToday();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  try {
    const reminderSettings = await prisma.reminderSetting.findMany();
    const settingByType = new Map(
      reminderSettings.map((setting) => [setting.type, setting]),
    );
    const isEnabled = (type: NotificationType) =>
      settingByType.get(type)?.enabled ?? true;
    const dueBefore = (type: NotificationType) =>
      addDays(
        tomorrow,
        settingByType.get(type)?.daysBefore ?? defaultDaysBefore[type] ?? 0,
      );

    const [
      tasksDueToday,
      overdueTasks,
      followUpsToday,
      invoices,
      subscriptions,
      vendorBills,
      salaryRecords,
      generalReminders,
    ] = await Promise.all([
      prisma.task.findMany({
        include: { project: true, client: true },
        where: {
          dueDate: { gte: today, lte: dueBefore("TASK_REMINDER") },
          status: { notIn: ["COMPLETED", "CANCELLED"] },
        },
      }),
      prisma.task.findMany({
        include: { project: true, client: true },
        where: {
          dueDate: { lt: today },
          status: { notIn: ["COMPLETED", "CANCELLED"] },
        },
      }),
      prisma.followUp.findMany({
        include: { client: true },
        where: {
          scheduledAt: { gte: today, lte: dueBefore("FOLLOW_UP_REMINDER") },
          status: "PENDING",
        },
      }),
      prisma.invoice.findMany({
        include: { client: true },
        where: {
          dueDate: { lte: dueBefore("INVOICE_DUE") },
          balance: { gt: 0 },
          status: { notIn: ["PAID", "CANCELLED"] },
        },
      }),
      prisma.subscription.findMany({
        include: { client: true },
        where: {
          renewalDate: { lte: dueBefore("SUBSCRIPTION_RENEWAL") },
          status: "ACTIVE",
        },
      }),
      prisma.vendorBill.findMany({
        include: { vendor: true },
        where: {
          dueDate: { lte: dueBefore("VENDOR_PAYMENT_DUE") },
          balance: { gt: 0 },
          status: { notIn: ["PAID", "CANCELLED"] },
        },
      }),
      prisma.salaryRecord.findMany({
        include: { employee: true },
        where: {
          status: "PENDING",
          netPayable: { gt: 0 },
        },
      }),
      prisma.generalReminder.findMany({
        include: { category: true },
        where: {
          isActive: true,
          expiryDate: { lte: dueBefore("GENERAL_REMINDER") },
        },
      }),
    ]);

    let created = 0;

    for (const task of isEnabled("TASK_REMINDER") ? tasksDueToday : []) {
      created += Number(
        await createNotificationOnce({
          type: "TASK_REMINDER",
          title: "Task due today",
          message: `${task.title} is due today for ${task.project?.name ?? task.client?.name ?? "general work"}.`,
          dueAt: task.dueDate,
          entity: "Task",
          entityId: task.id,
        }),
      );
    }

    for (const task of isEnabled("TASK_OVERDUE") ? overdueTasks : []) {
      created += Number(
        await createNotificationOnce({
          type: "TASK_OVERDUE",
          title: "Task overdue",
          message: `${task.title} is past its due date.`,
          dueAt: task.dueDate,
          entity: "Task",
          entityId: task.id,
        }),
      );
    }

    for (const followUp of isEnabled("FOLLOW_UP_REMINDER") ? followUpsToday : []) {
      created += Number(
        await createNotificationOnce({
          type: "FOLLOW_UP_REMINDER",
          title: "Client follow-up today",
          message: `Follow up with ${followUp.client.name}.`,
          dueAt: followUp.scheduledAt,
          entity: "FollowUp",
          entityId: followUp.id,
        }),
      );
    }

    for (const invoice of invoices) {
      const overdue = invoice.dueDate ? invoice.dueDate < today : false;
      const type = overdue ? "INVOICE_OVERDUE" : "INVOICE_DUE";

      if (!isEnabled(type)) {
        continue;
      }

      created += Number(
        await createNotificationOnce({
          type,
          title: overdue ? "Invoice overdue" : "Invoice payment due",
          message: `${invoice.invoiceNo} for ${invoice.client.name} has ₹${money(invoice.balance)} pending.`,
          dueAt: invoice.dueDate,
          entity: "Invoice",
          entityId: invoice.id,
        }),
      );
    }

    for (const subscription of isEnabled("SUBSCRIPTION_RENEWAL")
      ? subscriptions
      : []) {
      created += Number(
        await createNotificationOnce({
          type: "SUBSCRIPTION_RENEWAL",
          title: "Subscription renewal upcoming",
          message: `${subscription.serviceName} for ${subscription.client.name} renews soon.`,
          dueAt: subscription.renewalDate,
          entity: "Subscription",
          entityId: subscription.id,
        }),
      );
    }

    for (const bill of isEnabled("VENDOR_PAYMENT_DUE") ? vendorBills : []) {
      created += Number(
        await createNotificationOnce({
          type: "VENDOR_PAYMENT_DUE",
          title: "Vendor payment due",
          message: `${bill.vendor.name} has ₹${money(bill.balance)} pending.`,
          dueAt: bill.dueDate,
          entity: "VendorBill",
          entityId: bill.id,
        }),
      );
    }

    for (const record of isEnabled("SALARY_PAYMENT_DUE") ? salaryRecords : []) {
      const pending = Number(record.netPayable) - Number(record.paidAmount);

      if (pending <= 0) {
        continue;
      }

      created += Number(
        await createNotificationOnce({
          type: "SALARY_PAYMENT_DUE",
          title: "Salary payment pending",
          message: `${record.employee.name} has ₹${money(pending)} pending for ${record.salaryMonth}.`,
          entity: "SalaryRecord",
          entityId: record.id,
        }),
      );
    }

    for (const reminder of isEnabled("GENERAL_REMINDER") ? generalReminders : []) {
      const notifyFrom = new Date(reminder.expiryDate);
      notifyFrom.setDate(notifyFrom.getDate() - reminder.notificationDays);

      if (notifyFrom > new Date()) {
        continue;
      }

      created += Number(
        await createNotificationOnce({
          type: "GENERAL_REMINDER",
          title: `${reminder.category.name} reminder`,
          message: `${reminder.name} expires on ${reminder.expiryDate.toDateString()}.`,
          dueAt: reminder.expiryDate,
          entity: "GeneralReminder",
          entityId: reminder.id,
        }),
      );
    }

    await prisma.automationLog.create({
      data: {
        jobName: "reminder_automation",
        status: created > 0 ? "SUCCESS" : "SKIPPED",
        message: `${created} notification${created === 1 ? "" : "s"} generated.`,
      },
    });

    return { created };
  } catch (error) {
    await prisma.automationLog.create({
      data: {
        jobName: "reminder_automation",
        status: "FAILED",
        message: error instanceof Error ? error.message : "Automation failed.",
      },
    });

    throw error;
  }
}
