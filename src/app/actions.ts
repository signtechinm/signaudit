"use server";

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  adminRoles,
  clearSession,
  createSession,
  requireRole,
  requireUser,
} from "@/lib/auth";
import { runReminderAutomation } from "@/lib/automation";
import {
  nextDocumentNumber,
  nextInvoiceNumber,
  nextReceiptNumber,
} from "@/lib/billing";
import { hashPassword, verifyPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { encryptSecret } from "@/lib/secret-box";
import {
  clientSchema,
  followUpSchema,
  invoiceEmailSchema,
  invoiceSchema,
  paymentSchema,
  projectSchema,
  taskSchema,
  expenseSchema,
  vendorBillSchema,
  vendorPaymentSchema,
  vendorSchema,
  vendorTaskSchema,
  subscriptionPlanSchema,
  subscriptionSchema,
  accountTransactionSchema,
  cashBankAccountSchema,
  employeeSchema,
  salaryAdvanceSchema,
  salaryPaymentSchema,
  salaryRecordSchema,
  reminderSettingSchema,
  businessDocumentSchema,
  userPasswordSchema,
  userRoleStatusSchema,
  userSchema,
  appSettingsSchema,
  generalReminderCategorySchema,
  generalReminderSchema,
  passwordVaultSchema,
  incomeCategorySchema,
} from "@/lib/validations/operations";

const financeRoles = ["SUPER_ADMIN", "ADMIN", "ACCOUNTANT"] as const;

function formDataToObject(formData: FormData) {
  return Object.fromEntries(formData.entries());
}

function optionalDate(value?: string) {
  return value ? new Date(value) : undefined;
}

function optionalText(value?: string) {
  return value?.trim() ? value.trim() : undefined;
}

async function saveSetting(key: string, value: string, group: string, label: string) {
  return prisma.$executeRaw`
    INSERT INTO "AppSetting" (
      "id",
      "key",
      "value",
      "group",
      "label",
      "createdAt",
      "updatedAt"
    )
    VALUES (
      ${randomUUID()},
      ${key},
      ${value},
      ${group},
      ${label},
      NOW(),
      NOW()
    )
    ON CONFLICT ("key") DO UPDATE SET
      "value" = EXCLUDED."value",
      "group" = EXCLUDED."group",
      "label" = EXCLUDED."label",
      "updatedAt" = NOW()
  `;
}

async function findOrCreateReminderCategory(name: string) {
  const existing = await prisma.generalReminderCategory.findFirst({
    where: { name: { equals: name, mode: "insensitive" } },
  });

  if (existing) {
    return existing;
  }

  return prisma.generalReminderCategory.create({
    data: {
      name,
      defaultNotificationDays: 7,
      defaultFrequency: "ONCE",
    },
  });
}

export async function loginAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user?.passwordHash || !verifyPassword(password, user.passwordHash)) {
    redirect("/login?error=invalid");
  }

  await createSession(user.id);
  redirect("/");
}

export async function logoutAction() {
  await clearSession();
  redirect("/login");
}

async function findOrCreateClient(name: string) {
  const [existing] = await prisma.$queryRaw<
    Array<{
      id: string;
      name: string;
      companyName: string | null;
    }>
  >`
    SELECT "id", "name", "companyName"
    FROM "Client"
    WHERE LOWER("name") = LOWER(${name})
       OR LOWER(COALESCE("companyName", '')) = LOWER(${name})
    ORDER BY "createdAt" DESC
    LIMIT 1
  `;

  if (existing) {
    return existing;
  }

  const id = randomUUID();
  const [client] = await prisma.$queryRaw<
    Array<{
      id: string;
      name: string;
      companyName: string | null;
    }>
  >`
    INSERT INTO "Client" (
      "id",
      "name",
      "status",
      "type",
      "createdAt",
      "updatedAt"
    )
    VALUES (
      ${id},
      ${name},
      'LEAD',
      'LEAD',
      NOW(),
      NOW()
    )
    RETURNING "id", "name", "companyName"
  `;

  return client;
}

async function nextProjectNumber() {
  const today = new Date();
  const stamp = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("");
  const prefix = `PRJ-${stamp}`;
  const [summary] = await prisma.$queryRaw<Array<{ count: number }>>`
    SELECT COUNT(*)::int AS "count"
    FROM "Project"
    WHERE "projectNo" LIKE ${`${prefix}-%`}
  `;

  return `${prefix}-${String((summary?.count ?? 0) + 1).padStart(3, "0")}`;
}

async function findProjectByName(name: string) {
  const [project] = await prisma.$queryRaw<
    Array<{ id: string; name: string; clientId: string }>
  >`
    SELECT "id", "name", "clientId"
    FROM "Project"
    WHERE LOWER("name") = LOWER(${name})
    ORDER BY "createdAt" DESC
    LIMIT 1
  `;

  return project ?? null;
}

async function findProjectForPayment(projectId: string) {
  const [project] = await prisma.$queryRaw<
    Array<{ id: string; name: string; clientId: string }>
  >`
    SELECT "id", "name", "clientId"
    FROM "Project"
    WHERE "id" = ${projectId}
    LIMIT 1
  `;

  return project ?? null;
}

async function findOrCreateVendor(name: string) {
  const [existing] = await prisma.$queryRaw<Array<{ id: string; name: string }>>`
    SELECT "id", "name"
    FROM "Vendor"
    WHERE LOWER("name") = LOWER(${name})
    ORDER BY "createdAt" DESC
    LIMIT 1
  `;

  if (existing) {
    return existing;
  }

  const vendorId = randomUUID();
  const [vendor] = await prisma.$queryRaw<Array<{ id: string; name: string }>>`
    INSERT INTO "Vendor" (
      "id",
      "name",
      "status",
      "createdAt",
      "updatedAt"
    )
    VALUES (
      ${vendorId},
      ${name},
      'ACTIVE',
      NOW(),
      NOW()
    )
    RETURNING "id", "name"
  `;

  return vendor;
}

function numberFromForm(value: FormDataEntryValue | null, fallback = 0) {
  const parsed = Number(value ?? fallback);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function getInvoiceItems(formData: FormData) {
  const descriptions = formData.getAll("itemDescription").map(String);
  const quantities = formData.getAll("itemQuantity");
  const rates = formData.getAll("itemRate");

  return descriptions
    .map((description, index) => {
      const quantity = numberFromForm(quantities[index], 1);
      const rate = numberFromForm(rates[index], 0);
      const amount = quantity * rate;

      return {
        description: description.trim(),
        quantity,
        rate,
        amount,
      };
    })
    .filter((item) => item.description && item.amount >= 0);
}

function getDocumentItems(formData: FormData) {
  const descriptions = formData.getAll("documentItemDescription").map(String);
  const quantities = formData.getAll("documentItemQuantity");
  const rates = formData.getAll("documentItemRate");

  return descriptions
    .map((description, index) => {
      const quantity = numberFromForm(quantities[index], 1);
      const rate = numberFromForm(rates[index], 0);
      const amount = quantity * rate;

      return {
        description: description.trim(),
        quantity,
        rate,
        amount,
      };
    })
    .filter((item) => item.description && item.amount >= 0);
}

async function updateInvoicePaymentStatus(invoiceId: string) {
  const [invoice] = await prisma.$queryRaw<
    Array<{
      id: string;
      status: string;
      total: unknown;
      paidAmount: unknown;
    }>
  >`
    SELECT
      i."id",
      i."status",
      i."total",
      COALESCE(SUM(p."amount"), 0) AS "paidAmount"
    FROM "Invoice" i
    LEFT JOIN "Payment" p ON p."invoiceId" = i."id"
    WHERE i."id" = ${invoiceId}
    GROUP BY i."id"
    LIMIT 1
  `;

  if (!invoice) {
    return;
  }

  const paidAmount = Number(invoice.paidAmount);
  const total = Number(invoice.total);
  const balance = Math.max(total - paidAmount, 0);
  const status =
    paidAmount <= 0
      ? invoice.status === "SENT"
        ? "SENT"
        : "DRAFT"
      : balance <= 0
        ? "PAID"
        : "PARTIALLY_PAID";

  await prisma.$executeRaw`
    UPDATE "Invoice"
    SET
      "paidAmount" = ${paidAmount},
      "balance" = ${balance},
      "status" = ${status},
      "updatedAt" = NOW()
    WHERE "id" = ${invoice.id}
  `;
}

async function updateVendorBillPaymentStatus(billId: string) {
  const bill = await prisma.vendorBill.findUnique({
    where: { id: billId },
    include: { payments: true },
  });

  if (!bill) {
    return;
  }

  const paidAmount = bill.payments.reduce(
    (sum, payment) => sum + Number(payment.amount),
    0,
  );
  const total = Number(bill.amount);
  const balance = Math.max(total - paidAmount, 0);
  const status =
    paidAmount <= 0 ? "PENDING" : balance <= 0 ? "PAID" : "PARTIALLY_PAID";

  await prisma.vendorBill.update({
    where: { id: bill.id },
    data: {
      paidAmount,
      balance,
      status,
    },
  });
}

export async function createClientAction(formData: FormData) {
  const user = await requireUser();
  const parsed = clientSchema.parse(formDataToObject(formData));
  const clientId = randomUUID();
  const contactId = randomUUID();
  const companyName = optionalText(parsed.companyName) ?? null;
  const email = optionalText(parsed.email) ?? null;
  const taxNumber = optionalText(parsed.taxNumber) ?? null;
  const notes = optionalText(parsed.notes) ?? null;

  await prisma.$executeRaw`
    INSERT INTO "Client" (
      "id",
      "name",
      "companyName",
      "email",
      "phone",
      "taxNumber",
      "type",
      "status",
      "notes",
      "createdAt",
      "updatedAt"
    )
    VALUES (
      ${clientId},
      ${parsed.name},
      ${companyName},
      ${email},
      ${parsed.phone},
      ${taxNumber},
      ${parsed.type},
      ${parsed.status},
      ${notes},
      NOW(),
      NOW()
    )
  `;

  await prisma.$executeRaw`
    INSERT INTO "ClientContact" (
      "id",
      "clientId",
      "name",
      "phone",
      "email",
      "isPrimary",
      "createdAt",
      "updatedAt"
    )
    VALUES (
      ${contactId},
      ${clientId},
      ${parsed.contactName},
      ${parsed.phone},
      ${email},
      true,
      NOW(),
      NOW()
    )
  `;

  await prisma.$executeRaw`
    INSERT INTO "ActivityLog" (
      "id",
      "actorId",
      "action",
      "entity",
      "entityId",
      "createdAt"
    )
    VALUES (
      ${randomUUID()},
      ${user.id},
      'created',
      'Client',
      ${clientId},
      NOW()
    )
  `;

  revalidatePath("/clients");
  revalidatePath("/");
  redirect("/clients");
}

export async function updateClientAction(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id") ?? "");
  const parsed = clientSchema.parse(formDataToObject(formData));
  const companyName = optionalText(parsed.companyName) ?? null;
  const email = optionalText(parsed.email) ?? null;
  const taxNumber = optionalText(parsed.taxNumber) ?? null;
  const notes = optionalText(parsed.notes) ?? null;

  await prisma.$executeRaw`
    UPDATE "Client"
    SET
      "name" = ${parsed.name},
      "companyName" = ${companyName},
      "email" = ${email},
      "phone" = ${parsed.phone},
      "taxNumber" = ${taxNumber},
      "type" = ${parsed.type},
      "status" = ${parsed.status},
      "notes" = ${notes},
      "updatedAt" = NOW()
    WHERE "id" = ${id}
  `;

  const [contact] = await prisma.$queryRaw<Array<{ id: string }>>`
    SELECT "id"
    FROM "ClientContact"
    WHERE "clientId" = ${id}
    ORDER BY "isPrimary" DESC, "createdAt" ASC
    LIMIT 1
  `;

  if (contact) {
    await prisma.$executeRaw`
      UPDATE "ClientContact"
      SET
        "name" = ${parsed.contactName},
        "phone" = ${parsed.phone},
        "email" = ${email},
        "isPrimary" = true,
        "updatedAt" = NOW()
      WHERE "id" = ${contact.id}
    `;
  } else {
    await prisma.$executeRaw`
      INSERT INTO "ClientContact" (
        "id",
        "clientId",
        "name",
        "phone",
        "email",
        "isPrimary",
        "createdAt",
        "updatedAt"
      )
      VALUES (
        ${randomUUID()},
        ${id},
        ${parsed.contactName},
        ${parsed.phone},
        ${email},
        true,
        NOW(),
        NOW()
      )
    `;
  }

  await prisma.$executeRaw`
    INSERT INTO "ActivityLog" (
      "id",
      "actorId",
      "action",
      "entity",
      "entityId",
      "createdAt"
    )
    VALUES (
      ${randomUUID()},
      ${user.id},
      'updated',
      'Client',
      ${id},
      NOW()
    )
  `;

  revalidatePath("/clients");
  revalidatePath(`/clients/${id}`);
  revalidatePath("/");
  redirect(`/clients/${id}`);
}

export async function updateClientStatusAction(formData: FormData) {
  await requireUser();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "LEAD");

  await prisma.$executeRaw`
    UPDATE "Client"
    SET "status" = ${status}, "updatedAt" = NOW()
    WHERE "id" = ${id}
  `;

  revalidatePath("/clients");
  revalidatePath(`/clients/${id}`);
}

export async function deleteClientAction(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id") ?? "");

  await prisma.$executeRaw`
    DELETE FROM "Client"
    WHERE "id" = ${id}
  `;

  await prisma.$executeRaw`
    INSERT INTO "ActivityLog" (
      "id",
      "actorId",
      "action",
      "entity",
      "entityId",
      "createdAt"
    )
    VALUES (
      ${randomUUID()},
      ${user.id},
      'deleted',
      'Client',
      ${id},
      NOW()
    )
  `;

  revalidatePath("/clients");
  revalidatePath("/");
  redirect("/clients");
}

export async function createProjectAction(formData: FormData) {
  const user = await requireUser();
  const parsed = projectSchema.parse(formDataToObject(formData));
  const vendorName = optionalText(parsed.vendorName);
  const clientName = optionalText(parsed.clientName) ?? `Vendor Work - ${vendorName}`;
  const client = await findOrCreateClient(clientName);
  const projectId = randomUUID();
  const projectNo = optionalText(parsed.projectNo) ?? await nextProjectNumber();
  const budget = optionalText(parsed.budget) ?? null;
  const expectedEnd = optionalDate(parsed.expectedEnd) ?? null;
  const description = optionalText(parsed.description) ?? null;
  const managerId = optionalText(parsed.managerId) ?? null;

  await prisma.$executeRaw`
    INSERT INTO "Project" (
      "id",
      "projectNo",
      "name",
      "type",
      "description",
      "budget",
      "expectedEnd",
      "status",
      "clientId",
      "managerId",
      "createdAt",
      "updatedAt"
    )
    VALUES (
      ${projectId},
      ${projectNo},
      ${parsed.name},
      ${parsed.type},
      ${description},
      ${budget},
      ${expectedEnd},
      ${parsed.status},
      ${client.id},
      ${managerId},
      NOW(),
      NOW()
    )
  `;

  if (vendorName) {
    const vendor = await findOrCreateVendor(vendorName);

    await prisma.$executeRaw`
      INSERT INTO "VendorTask" (
        "id",
        "title",
        "description",
        "status",
        "vendorId",
        "projectId",
        "createdAt",
        "updatedAt"
      )
      VALUES (
        ${randomUUID()},
        ${`Project coordination: ${parsed.name}`},
        ${description ?? "Project registered through vendor."},
        'PENDING',
        ${vendor.id},
        ${projectId},
        NOW(),
        NOW()
      )
    `;
  }

  await prisma.$executeRaw`
    INSERT INTO "ActivityLog" (
      "id",
      "actorId",
      "action",
      "entity",
      "entityId",
      "createdAt"
    )
    VALUES (
      ${randomUUID()},
      ${user.id},
      'created',
      'Project',
      ${projectId},
      NOW()
    )
  `;

  revalidatePath("/projects");
  revalidatePath("/");
  redirect("/projects");
}

export async function updateProjectAction(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id") ?? "");
  const parsed = projectSchema.parse(formDataToObject(formData));
  const clientName = optionalText(parsed.clientName);

  if (!clientName) {
    redirect(`/projects/${id}/edit?error=client`);
  }

  const client = await findOrCreateClient(clientName);
  const projectNo = optionalText(parsed.projectNo) ?? await nextProjectNumber();
  const budget = optionalText(parsed.budget) ?? null;
  const expectedEnd = optionalDate(parsed.expectedEnd) ?? null;
  const description = optionalText(parsed.description) ?? null;
  const managerId = optionalText(parsed.managerId) ?? null;

  await prisma.$executeRaw`
    UPDATE "Project"
    SET
      "projectNo" = ${projectNo},
      "name" = ${parsed.name},
      "type" = ${parsed.type},
      "description" = ${description},
      "budget" = ${budget},
      "expectedEnd" = ${expectedEnd},
      "status" = ${parsed.status},
      "clientId" = ${client.id},
      "managerId" = ${managerId},
      "updatedAt" = NOW()
    WHERE "id" = ${id}
  `;

  await prisma.$executeRaw`
    INSERT INTO "ActivityLog" (
      "id",
      "actorId",
      "action",
      "entity",
      "entityId",
      "createdAt"
    )
    VALUES (
      ${randomUUID()},
      ${user.id},
      'updated',
      'Project',
      ${id},
      NOW()
    )
  `;

  revalidatePath("/projects");
  revalidatePath(`/projects/${id}`);
  revalidatePath("/");
  redirect(`/projects/${id}`);
}

export async function deleteProjectAction(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id") ?? "");

  await prisma.$executeRaw`
    DELETE FROM "Project"
    WHERE "id" = ${id}
  `;

  await prisma.$executeRaw`
    INSERT INTO "ActivityLog" (
      "id",
      "actorId",
      "action",
      "entity",
      "entityId",
      "createdAt"
    )
    VALUES (
      ${randomUUID()},
      ${user.id},
      'deleted',
      'Project',
      ${id},
      NOW()
    )
  `;

  revalidatePath("/projects");
  revalidatePath("/");
  redirect("/projects");
}

export async function createTaskAction(formData: FormData) {
  const user = await requireUser();
  const parsed = taskSchema.parse(formDataToObject(formData));
  const clientName = optionalText(parsed.clientName);
  const projectId = optionalText(parsed.projectId);
  const projectName = optionalText(parsed.projectName);

  const project = projectId
    ? await findProjectForPayment(projectId)
    : projectName
      ? await findProjectByName(projectName)
      : null;
  const client = project ? null : clientName ? await findOrCreateClient(clientName) : null;
  const taskId = randomUUID();
  const description = optionalText(parsed.description) ?? null;
  const dueDate = optionalDate(parsed.dueDate) ?? null;

  await prisma.$executeRaw`
    INSERT INTO "Task" (
      "id",
      "title",
      "description",
      "priority",
      "status",
      "dueDate",
      "clientId",
      "projectId",
      "createdAt",
      "updatedAt"
    )
    VALUES (
      ${taskId},
      ${parsed.title},
      ${description},
      ${parsed.priority},
      ${parsed.status},
      ${dueDate},
      ${project?.clientId ?? client?.id ?? null},
      ${project?.id ?? null},
      NOW(),
      NOW()
    )
  `;

  await prisma.$executeRaw`
    INSERT INTO "ActivityLog" (
      "id",
      "actorId",
      "action",
      "entity",
      "entityId",
      "createdAt"
    )
    VALUES (
      ${randomUUID()},
      ${user.id},
      'created',
      'Task',
      ${taskId},
      NOW()
    )
  `;

  revalidatePath("/tasks");
  revalidatePath("/");
  redirect("/tasks");
}

export async function updateTaskAction(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id") ?? "");
  const parsed = taskSchema.parse(formDataToObject(formData));
  const clientName = optionalText(parsed.clientName);
  const projectId = optionalText(parsed.projectId);
  const projectName = optionalText(parsed.projectName);
  const project = projectId
    ? await findProjectForPayment(projectId)
    : projectName
      ? await findProjectByName(projectName)
      : null;
  const client = project ? null : clientName ? await findOrCreateClient(clientName) : null;
  const description = optionalText(parsed.description) ?? null;
  const dueDate = optionalDate(parsed.dueDate) ?? null;

  await prisma.$executeRaw`
    UPDATE "Task"
    SET
      "title" = ${parsed.title},
      "description" = ${description},
      "priority" = ${parsed.priority},
      "status" = ${parsed.status},
      "dueDate" = ${dueDate},
      "clientId" = ${project?.clientId ?? client?.id ?? null},
      "projectId" = ${project?.id ?? null},
      "updatedAt" = NOW()
    WHERE "id" = ${id}
  `;

  await prisma.$executeRaw`
    INSERT INTO "ActivityLog" (
      "id",
      "actorId",
      "action",
      "entity",
      "entityId",
      "createdAt"
    )
    VALUES (
      ${randomUUID()},
      ${user.id},
      'updated',
      'Task',
      ${id},
      NOW()
    )
  `;

  revalidatePath("/tasks");
  revalidatePath(`/tasks/${id}`);
  revalidatePath("/");
  redirect(`/tasks/${id}`);
}

export async function updateTaskStatusAction(formData: FormData) {
  await requireUser();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "PENDING");
  const completedAt = status === "COMPLETED" ? new Date() : null;

  await prisma.$executeRaw`
    UPDATE "Task"
    SET
      "status" = ${status},
      "completedAt" = ${completedAt},
      "updatedAt" = NOW()
    WHERE "id" = ${id}
  `;

  revalidatePath("/tasks");
  revalidatePath(`/tasks/${id}`);
}

export async function deleteTaskAction(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id") ?? "");

  await prisma.$executeRaw`
    DELETE FROM "Task"
    WHERE "id" = ${id}
  `;

  await prisma.$executeRaw`
    INSERT INTO "ActivityLog" (
      "id",
      "actorId",
      "action",
      "entity",
      "entityId",
      "createdAt"
    )
    VALUES (
      ${randomUUID()},
      ${user.id},
      'deleted',
      'Task',
      ${id},
      NOW()
    )
  `;

  revalidatePath("/tasks");
  revalidatePath("/");
  redirect("/tasks");
}

export async function createFollowUpAction(formData: FormData) {
  const user = await requireUser();
  const parsed = followUpSchema.parse(formDataToObject(formData));
  const client = await findOrCreateClient(parsed.clientName);

  const followUp = await prisma.followUp.create({
    data: {
      clientId: client.id,
      type: parsed.type,
      scheduledAt: new Date(parsed.scheduledAt),
      notes: optionalText(parsed.notes),
    },
  });

  await prisma.activityLog.create({
    data: {
      actorId: user.id,
      action: "created",
      entity: "FollowUp",
      entityId: followUp.id,
    },
  });

  revalidatePath("/follow-ups");
  revalidatePath("/");
  redirect("/follow-ups");
}

export async function createInvoiceAction(formData: FormData) {
  const user = await requireUser();
  const parsed = invoiceSchema.parse(formDataToObject(formData));
  const client = await findOrCreateClient(parsed.clientName);
  const project = parsed.projectName
    ? await prisma.project.findFirst({
        where: { name: { equals: parsed.projectName, mode: "insensitive" } },
      })
    : null;
  const items = getInvoiceItems(formData);

  if (!items.length) {
    redirect("/invoices/new?error=items");
  }

  const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
  const discount = Number(parsed.discount || 0);
  const tax = Number(parsed.tax || 0);
  const total = Math.max(subtotal - discount + tax, 0);
  const invoiceNo = await nextInvoiceNumber();

  const invoice = await prisma.invoice.create({
    data: {
      invoiceNo,
      invoiceDate: new Date(parsed.invoiceDate),
      dueDate: optionalDate(parsed.dueDate),
      clientId: client.id,
      projectId: project?.id,
      subtotal,
      discount,
      tax,
      total,
      balance: total,
      notes: optionalText(parsed.notes),
      items: {
        create: items,
      },
    },
  });

  await prisma.activityLog.create({
    data: {
      actorId: user.id,
      action: "created",
      entity: "Invoice",
      entityId: invoice.id,
    },
  });

  revalidatePath("/invoices");
  revalidatePath("/");
  redirect(`/invoices/${invoice.id}`);
}

export async function createPaymentAction(formData: FormData) {
  const user = await requireRole([...financeRoles]);
  const parsed = paymentSchema.parse(formDataToObject(formData));
  const project = await findProjectForPayment(parsed.projectId);

  if (!project) {
    redirect("/payments/new?error=project");
  }

  const requestedInvoiceNo = optionalText(parsed.invoiceNo) ?? await nextInvoiceNumber();
  let [invoice] = await prisma.$queryRaw<
    Array<{ id: string; invoiceNo: string; clientId: string }>
  >`
    SELECT "id", "invoiceNo", "clientId"
    FROM "Invoice"
    WHERE LOWER("invoiceNo") = LOWER(${requestedInvoiceNo})
    LIMIT 1
  `;
  const paymentAmount = Number(parsed.amount);

  if (!invoice) {
    invoice = await prisma.invoice.create({
      data: {
        invoiceNo: requestedInvoiceNo,
        invoiceDate: new Date(parsed.paymentDate),
        clientId: project.clientId,
        projectId: project.id,
        subtotal: paymentAmount,
        total: paymentAmount,
        balance: paymentAmount,
        notes: `Automatically generated while recording payment for ${project.name}.`,
        items: {
          create: {
            description: `Payment received for ${project.name}`,
            quantity: 1,
            rate: paymentAmount,
            amount: paymentAmount,
          },
        },
      },
      select: { id: true, invoiceNo: true, clientId: true },
    });

    await prisma.activityLog.create({
      data: {
        actorId: user.id,
        action: "created",
        entity: "Invoice",
        entityId: invoice.id,
        metadata: { source: "payment" },
      },
    });
  }
  const receiptNo = await nextReceiptNumber();
  const paymentId = randomUUID();
  const transactionRef = optionalText(parsed.transactionRef) ?? null;
  const notes = optionalText(parsed.notes) ?? null;

  await prisma.$executeRaw`
    INSERT INTO "Payment" (
      "id",
      "receiptNo",
      "paymentDate",
      "amount",
      "mode",
      "transactionRef",
      "notes",
      "clientId",
      "invoiceId",
      "collectedById",
      "createdAt"
    )
    VALUES (
      ${paymentId},
      ${receiptNo},
      ${new Date(parsed.paymentDate)},
      ${paymentAmount},
      ${parsed.mode},
      ${transactionRef},
      ${notes},
      ${invoice?.clientId ?? project.clientId},
      ${invoice?.id ?? null},
      ${user.id},
      NOW()
    )
  `;

  if (invoice) {
    await updateInvoicePaymentStatus(invoice.id);
  }

  await prisma.$executeRaw`
    INSERT INTO "ActivityLog" (
      "id",
      "actorId",
      "action",
      "entity",
      "entityId",
      "metadata",
      "createdAt"
    )
    VALUES (
      ${randomUUID()},
      ${user.id},
      'created',
      'Payment',
      ${paymentId},
      ${JSON.stringify({ projectId: project.id })}::jsonb,
      NOW()
    )
  `;

  revalidatePath("/payments");
  revalidatePath("/invoices");
  revalidatePath("/");
  redirect("/payments");
}

export async function updatePaymentAction(formData: FormData) {
  const user = await requireRole([...financeRoles]);
  const id = String(formData.get("id") ?? "");
  const parsed = paymentSchema.parse(formDataToObject(formData));
  const project = await findProjectForPayment(parsed.projectId);

  if (!project) {
    redirect(`/payments/${id}/edit?error=project`);
  }

  const [existing] = await prisma.$queryRaw<
    Array<{ id: string; invoiceId: string | null }>
  >`
    SELECT "id", "invoiceId"
    FROM "Payment"
    WHERE "id" = ${id}
    LIMIT 1
  `;

  if (!existing) {
    redirect("/payments");
  }

  const [invoice] = optionalText(parsed.invoiceNo)
    ? await prisma.$queryRaw<
        Array<{ id: string; invoiceNo: string; clientId: string }>
      >`
        SELECT "id", "invoiceNo", "clientId"
        FROM "Invoice"
        WHERE LOWER("invoiceNo") = LOWER(${parsed.invoiceNo})
        LIMIT 1
      `
    : [];
  const transactionRef = optionalText(parsed.transactionRef) ?? null;
  const notes = optionalText(parsed.notes) ?? null;
  const oldInvoiceId = existing.invoiceId;
  const newInvoiceId = invoice?.id ?? null;

  await prisma.$executeRaw`
    UPDATE "Payment"
    SET
      "paymentDate" = ${new Date(parsed.paymentDate)},
      "amount" = ${Number(parsed.amount)},
      "mode" = ${parsed.mode},
      "transactionRef" = ${transactionRef},
      "notes" = ${notes},
      "clientId" = ${invoice?.clientId ?? project.clientId},
      "invoiceId" = ${newInvoiceId},
      "collectedById" = ${user.id}
    WHERE "id" = ${id}
  `;

  if (oldInvoiceId) {
    await updateInvoicePaymentStatus(oldInvoiceId);
  }

  if (newInvoiceId && newInvoiceId !== oldInvoiceId) {
    await updateInvoicePaymentStatus(newInvoiceId);
  }

  await prisma.$executeRaw`
    INSERT INTO "ActivityLog" (
      "id",
      "actorId",
      "action",
      "entity",
      "entityId",
      "metadata",
      "createdAt"
    )
    VALUES (
      ${randomUUID()},
      ${user.id},
      'updated',
      'Payment',
      ${id},
      ${JSON.stringify({ projectId: project.id })}::jsonb,
      NOW()
    )
  `;

  revalidatePath("/payments");
  revalidatePath("/invoices");
  revalidatePath("/");
  redirect("/payments");
}

export async function deletePaymentAction(formData: FormData) {
  const user = await requireRole([...financeRoles]);
  const id = String(formData.get("id") ?? "");
  const [payment] = await prisma.$queryRaw<Array<{ invoiceId: string | null }>>`
    SELECT "invoiceId"
    FROM "Payment"
    WHERE "id" = ${id}
    LIMIT 1
  `;

  await prisma.$executeRaw`
    DELETE FROM "Payment"
    WHERE "id" = ${id}
  `;

  if (payment?.invoiceId) {
    await updateInvoicePaymentStatus(payment.invoiceId);
  }

  await prisma.$executeRaw`
    INSERT INTO "ActivityLog" (
      "id",
      "actorId",
      "action",
      "entity",
      "entityId",
      "createdAt"
    )
    VALUES (
      ${randomUUID()},
      ${user.id},
      'deleted',
      'Payment',
      ${id},
      NOW()
    )
  `;

  revalidatePath("/payments");
  revalidatePath("/invoices");
  revalidatePath("/");
  redirect("/payments");
}

export async function markInvoiceSentAction(formData: FormData) {
  const user = await requireUser();
  const invoiceId = String(formData.get("invoiceId") ?? "");

  const invoice = await prisma.invoice.update({
    where: { id: invoiceId },
    data: { status: "SENT" },
  });

  await prisma.activityLog.create({
    data: {
      actorId: user.id,
      action: "marked_sent",
      entity: "Invoice",
      entityId: invoice.id,
    },
  });

  revalidatePath("/invoices");
  revalidatePath(`/invoices/${invoice.id}`);
}

export async function regenerateInvoiceNumberAction(formData: FormData) {
  const user = await requireRole([...financeRoles]);
  const invoiceId = String(formData.get("invoiceId") ?? "");
  const invoiceNo = await nextInvoiceNumber();

  await prisma.$executeRaw`
    UPDATE "Invoice"
    SET "invoiceNo" = ${invoiceNo}, "updatedAt" = NOW()
    WHERE "id" = ${invoiceId}
  `;

  await prisma.$executeRaw`
    INSERT INTO "ActivityLog" (
      "id",
      "actorId",
      "action",
      "entity",
      "entityId",
      "metadata",
      "createdAt"
    )
    VALUES (
      ${randomUUID()},
      ${user.id},
      'renumbered',
      'Invoice',
      ${invoiceId},
      ${JSON.stringify({ invoiceNo })}::jsonb,
      NOW()
    )
  `;

  revalidatePath("/invoices");
  revalidatePath(`/invoices/${invoiceId}`);
}

export async function cancelInvoiceAction(formData: FormData) {
  const user = await requireUser();
  const invoiceId = String(formData.get("invoiceId") ?? "");

  const invoice = await prisma.invoice.update({
    where: { id: invoiceId },
    data: { status: "CANCELLED" },
  });

  await prisma.activityLog.create({
    data: {
      actorId: user.id,
      action: "cancelled",
      entity: "Invoice",
      entityId: invoice.id,
    },
  });

  revalidatePath("/invoices");
  revalidatePath(`/invoices/${invoice.id}`);
}

export async function logInvoiceEmailAction(formData: FormData) {
  const user = await requireUser();
  const parsed = invoiceEmailSchema.parse(formDataToObject(formData));

  const log = await prisma.invoiceEmailLog.create({
    data: {
      invoiceId: parsed.invoiceId,
      sentTo: parsed.sentTo,
      subject: parsed.subject,
      body: optionalText(parsed.body),
    },
  });

  await prisma.invoice.update({
    where: { id: parsed.invoiceId },
    data: { status: "SENT" },
  });

  await prisma.activityLog.create({
    data: {
      actorId: user.id,
      action: "email_logged",
      entity: "InvoiceEmailLog",
      entityId: log.id,
    },
  });

  revalidatePath("/invoices");
  revalidatePath(`/invoices/${parsed.invoiceId}`);
  redirect(`/invoices/${parsed.invoiceId}`);
}

export async function createVendorAction(formData: FormData) {
  const user = await requireUser();
  const parsed = vendorSchema.parse(formDataToObject(formData));

  const vendor = await prisma.vendor.create({
    data: {
      name: parsed.name,
      contactName: optionalText(parsed.contactName),
      phone: optionalText(parsed.phone),
      email: optionalText(parsed.email),
      serviceType: optionalText(parsed.serviceType),
      paymentTerms: optionalText(parsed.paymentTerms),
      status: parsed.status,
      remarks: optionalText(parsed.remarks),
    },
  });

  await prisma.activityLog.create({
    data: {
      actorId: user.id,
      action: "created",
      entity: "Vendor",
      entityId: vendor.id,
    },
  });

  revalidatePath("/vendors");
  redirect("/vendors");
}

export async function createExpenseAction(formData: FormData) {
  const user = await requireUser();
  const parsed = expenseSchema.parse(formDataToObject(formData));
  const categoryName = optionalText(parsed.categoryName);
  const projectName = optionalText(parsed.projectName);
  const categoryId = categoryName ? randomUUID() : null;
  const category = categoryName
      ? await prisma.$queryRaw<Array<{ id: string }>>`
        INSERT INTO "ExpenseCategory" (
          "id",
          "name",
          "createdAt"
        )
        VALUES (
          ${categoryId},
          ${categoryName},
          NOW()
        )
        ON CONFLICT ("name") DO UPDATE SET
          "name" = EXCLUDED."name"
        RETURNING "id"
      `
    : [];
  const project = projectName ? await findProjectByName(projectName) : null;
  const expenseId = randomUUID();
  const notes = optionalText(parsed.notes) ?? null;

  await prisma.$executeRaw`
    INSERT INTO "Expense" (
      "id",
      "title",
      "expenseDate",
      "amount",
      "mode",
      "notes",
      "categoryId",
      "projectId",
      "createdAt"
    )
    VALUES (
      ${expenseId},
      ${parsed.title},
      ${new Date(parsed.expenseDate)},
      ${Number(parsed.amount)},
      ${parsed.mode},
      ${notes},
      ${category[0]?.id ?? null},
      ${project?.id ?? null},
      NOW()
    )
  `;

  await prisma.$executeRaw`
    INSERT INTO "ActivityLog" (
      "id",
      "actorId",
      "action",
      "entity",
      "entityId",
      "createdAt"
    )
    VALUES (
      ${randomUUID()},
      ${user.id},
      'created',
      'Expense',
      ${expenseId},
      NOW()
    )
  `;

  revalidatePath("/expenses");
  revalidatePath("/");
  redirect("/expenses");
}

export async function createVendorTaskAction(formData: FormData) {
  const user = await requireUser();
  const parsed = vendorTaskSchema.parse(formDataToObject(formData));
  const vendor = await findOrCreateVendor(parsed.vendorName);
  const project = parsed.projectName
    ? await prisma.project.findFirst({
        where: { name: { equals: parsed.projectName, mode: "insensitive" } },
      })
    : null;

  const task = await prisma.vendorTask.create({
    data: {
      title: parsed.title,
      description: optionalText(parsed.description),
      dueDate: optionalDate(parsed.dueDate),
      status: parsed.status,
      vendorId: vendor.id,
      projectId: project?.id,
    },
  });

  await prisma.activityLog.create({
    data: {
      actorId: user.id,
      action: "created",
      entity: "VendorTask",
      entityId: task.id,
    },
  });

  revalidatePath("/vendors");
  redirect(`/vendors/${vendor.id}`);
}

export async function createVendorBillAction(formData: FormData) {
  const user = await requireUser();
  const parsed = vendorBillSchema.parse(formDataToObject(formData));
  const vendor = await findOrCreateVendor(parsed.vendorName);
  const project = parsed.projectName
    ? await prisma.project.findFirst({
        where: { name: { equals: parsed.projectName, mode: "insensitive" } },
      })
    : null;
  const amount = Number(parsed.amount);

  const bill = await prisma.vendorBill.create({
    data: {
      billNo: optionalText(parsed.billNo),
      billDate: new Date(parsed.billDate),
      dueDate: optionalDate(parsed.dueDate),
      amount,
      balance: amount,
      notes: optionalText(parsed.notes),
      vendorId: vendor.id,
      projectId: project?.id,
    },
  });

  await prisma.activityLog.create({
    data: {
      actorId: user.id,
      action: "created",
      entity: "VendorBill",
      entityId: bill.id,
    },
  });

  revalidatePath("/vendors");
  redirect(`/vendors/${vendor.id}`);
}

export async function createVendorPaymentAction(formData: FormData) {
  const user = await requireUser();
  const parsed = vendorPaymentSchema.parse(formDataToObject(formData));
  const vendor = await findOrCreateVendor(parsed.vendorName);
  const bill = parsed.billNo
    ? await prisma.vendorBill.findFirst({
        where: {
          billNo: { equals: parsed.billNo, mode: "insensitive" },
          vendorId: vendor.id,
        },
      })
    : null;

  const payment = await prisma.vendorPayment.create({
    data: {
      paymentDate: new Date(parsed.paymentDate),
      amount: Number(parsed.amount),
      mode: parsed.mode,
      transactionRef: optionalText(parsed.transactionRef),
      notes: optionalText(parsed.notes),
      vendorId: vendor.id,
      billId: bill?.id,
    },
  });

  if (bill) {
    await updateVendorBillPaymentStatus(bill.id);
  }

  await prisma.activityLog.create({
    data: {
      actorId: user.id,
      action: "created",
      entity: "VendorPayment",
      entityId: payment.id,
    },
  });

  revalidatePath("/vendors");
  redirect(`/vendors/${vendor.id}`);
}

function addPeriod(date: Date, frequency: "MONTHLY" | "QUARTERLY" | "YEARLY" | "CUSTOM") {
  const next = new Date(date);

  if (frequency === "MONTHLY") {
    next.setMonth(next.getMonth() + 1);
  } else if (frequency === "QUARTERLY") {
    next.setMonth(next.getMonth() + 3);
  } else if (frequency === "YEARLY") {
    next.setFullYear(next.getFullYear() + 1);
  } else {
    next.setMonth(next.getMonth() + 1);
  }

  return next;
}

export async function createSubscriptionPlanAction(formData: FormData) {
  const user = await requireUser();
  const parsed = subscriptionPlanSchema.parse(formDataToObject(formData));

  const plan = await prisma.subscriptionPlan.create({
    data: {
      name: parsed.name,
      description: optionalText(parsed.description),
      frequency: parsed.frequency,
      amount: Number(parsed.amount),
      isActive: parsed.isActive === "true",
    },
  });

  await prisma.activityLog.create({
    data: {
      actorId: user.id,
      action: "created",
      entity: "SubscriptionPlan",
      entityId: plan.id,
    },
  });

  revalidatePath("/subscriptions/plans");
  redirect("/subscriptions/plans");
}

export async function createSubscriptionAction(formData: FormData) {
  const user = await requireUser();
  const parsed = subscriptionSchema.parse(formDataToObject(formData));
  const client = await findOrCreateClient(parsed.clientName);
  const plan = parsed.planName
    ? await prisma.subscriptionPlan.findFirst({
        where: { name: { equals: parsed.planName, mode: "insensitive" } },
      })
    : null;

  const subscription = await prisma.subscription.create({
    data: {
      clientId: client.id,
      planId: plan?.id,
      serviceName: parsed.serviceName,
      frequency: parsed.frequency,
      amount: Number(parsed.amount),
      startDate: new Date(parsed.startDate),
      renewalDate: new Date(parsed.renewalDate),
      status: parsed.status,
      autoInvoiceEnabled: parsed.autoInvoiceEnabled === "true",
      notes: optionalText(parsed.notes),
      renewalNotifications: {
        create: {
          notifyOn: new Date(parsed.renewalDate),
          channel: "IN_APP",
          status: "PENDING",
        },
      },
    },
  });

  await prisma.activityLog.create({
    data: {
      actorId: user.id,
      action: "created",
      entity: "Subscription",
      entityId: subscription.id,
    },
  });

  revalidatePath("/subscriptions");
  redirect("/subscriptions");
}

export async function generateSubscriptionInvoiceAction(formData: FormData) {
  const user = await requireUser();
  const subscriptionId = String(formData.get("subscriptionId") ?? "");
  const subscription = await prisma.subscription.findUnique({
    where: { id: subscriptionId },
    include: { client: true },
  });

  if (!subscription) {
    redirect("/subscriptions");
  }

  const invoiceNo = await nextInvoiceNumber();
  const invoice = await prisma.invoice.create({
    data: {
      invoiceNo,
      invoiceDate: new Date(),
      dueDate: subscription.renewalDate,
      clientId: subscription.clientId,
      subscriptionId: subscription.id,
      subtotal: subscription.amount,
      total: subscription.amount,
      balance: subscription.amount,
      notes: `Subscription invoice for ${subscription.serviceName}`,
      items: {
        create: {
          description: subscription.serviceName,
          quantity: 1,
          rate: subscription.amount,
          amount: subscription.amount,
        },
      },
    },
  });

  const nextRenewalDate = addPeriod(subscription.renewalDate, subscription.frequency);

  await prisma.subscription.update({
    where: { id: subscription.id },
    data: {
      renewalDate: nextRenewalDate,
      invoiceRuns: {
        create: {
          invoiceId: invoice.id,
          notes: `Generated ${invoice.invoiceNo}`,
        },
      },
      renewalNotifications: {
        create: {
          notifyOn: nextRenewalDate,
          channel: "IN_APP",
          status: "PENDING",
        },
      },
    },
  });

  await prisma.activityLog.create({
    data: {
      actorId: user.id,
      action: "generated_invoice",
      entity: "Subscription",
      entityId: subscription.id,
    },
  });

  revalidatePath("/subscriptions");
  revalidatePath("/invoices");
  redirect(`/invoices/${invoice.id}`);
}

export async function pauseSubscriptionAction(formData: FormData) {
  const user = await requireUser();
  const subscriptionId = String(formData.get("subscriptionId") ?? "");

  await prisma.subscription.update({
    where: { id: subscriptionId },
    data: { status: "PAUSED" },
  });

  await prisma.activityLog.create({
    data: {
      actorId: user.id,
      action: "paused",
      entity: "Subscription",
      entityId: subscriptionId,
    },
  });

  revalidatePath("/subscriptions");
}

export async function cancelSubscriptionAction(formData: FormData) {
  const user = await requireUser();
  const subscriptionId = String(formData.get("subscriptionId") ?? "");

  await prisma.subscription.update({
    where: { id: subscriptionId },
    data: { status: "CANCELLED" },
  });

  await prisma.activityLog.create({
    data: {
      actorId: user.id,
      action: "cancelled",
      entity: "Subscription",
      entityId: subscriptionId,
    },
  });

  revalidatePath("/subscriptions");
}

async function findOrCreateCashBankAccount(name: string) {
  const existing = await prisma.cashBankAccount.findFirst({
    where: { name: { equals: name, mode: "insensitive" } },
  });

  if (existing) {
    return existing;
  }

  return prisma.cashBankAccount.create({
    data: {
      name,
      type: "BANK",
      openingBalance: 0,
    },
  });
}

export async function createCashBankAccountAction(formData: FormData) {
  const user = await requireUser();
  const parsed = cashBankAccountSchema.parse(formDataToObject(formData));

  const account = await prisma.cashBankAccount.create({
    data: {
      name: parsed.name,
      type: parsed.type,
      openingBalance: Number(parsed.openingBalance || 0),
      isActive: parsed.isActive === "true",
    },
  });

  await prisma.activityLog.create({
    data: {
      actorId: user.id,
      action: "created",
      entity: "CashBankAccount",
      entityId: account.id,
    },
  });

  revalidatePath("/accounts");
  redirect("/accounts");
}

export async function createAccountTransactionAction(formData: FormData) {
  const user = await requireUser();
  const parsed = accountTransactionSchema.parse(formDataToObject(formData));
  const account = await findOrCreateCashBankAccount(parsed.accountName);
  const category = parsed.categoryName
    ? await prisma.accountCategory.upsert({
        where: { name: parsed.categoryName },
        update: { type: parsed.type },
        create: {
          name: parsed.categoryName,
          type: parsed.type,
        },
      })
    : null;

  const transaction = await prisma.accountTransaction.create({
    data: {
      accountId: account.id,
      categoryId: category?.id,
      transactionDate: new Date(parsed.transactionDate),
      type: parsed.type,
      title: parsed.title,
      amount: Number(parsed.amount),
      notes: optionalText(parsed.notes),
    },
  });

  await prisma.activityLog.create({
    data: {
      actorId: user.id,
      action: "created",
      entity: "AccountTransaction",
      entityId: transaction.id,
    },
  });

  revalidatePath("/accounts");
  revalidatePath("/reports/profit-loss");
  redirect("/accounts/ledger");
}

export async function createIncomeCategoryAction(formData: FormData) {
  const user = await requireRole([...financeRoles]);
  const parsed = incomeCategorySchema.parse(formDataToObject(formData));

  const category = await prisma.incomeCategory.upsert({
    where: { name: parsed.name },
    update: { type: parsed.type },
    create: parsed,
  });

  await prisma.activityLog.create({
    data: {
      actorId: user.id,
      action: "created",
      entity: "IncomeCategory",
      entityId: category.id,
    },
  });

  revalidatePath("/masters/income-categories");
  redirect("/masters/income-categories");
}

async function findEmployeeByName(name: string) {
  return prisma.employee.findFirst({
    where: { name: { equals: name, mode: "insensitive" } },
  });
}

async function updateSalaryPaymentStatus(salaryRecordId: string) {
  const record = await prisma.salaryRecord.findUnique({
    where: { id: salaryRecordId },
    include: { payments: true },
  });

  if (!record) {
    return;
  }

  const paidAmount = record.payments.reduce(
    (sum, payment) => sum + Number(payment.amount),
    0,
  );
  const status =
    paidAmount <= 0
      ? "PENDING"
      : paidAmount >= Number(record.netPayable)
        ? "PAID"
        : "PENDING";

  await prisma.salaryRecord.update({
    where: { id: record.id },
    data: {
      paidAmount,
      status,
    },
  });
}

export async function createEmployeeAction(formData: FormData) {
  const user = await requireUser();
  const parsed = employeeSchema.parse(formDataToObject(formData));

  const employee = await prisma.employee.create({
    data: {
      name: parsed.name,
      role: optionalText(parsed.role),
      phone: optionalText(parsed.phone),
      email: optionalText(parsed.email),
      joiningDate: optionalDate(parsed.joiningDate),
      salaryType: parsed.salaryType,
      baseSalary: Number(parsed.baseSalary),
      bankName: optionalText(parsed.bankName),
      bankAccountNo: optionalText(parsed.bankAccountNo),
      bankIfsc: optionalText(parsed.bankIfsc),
      status: parsed.status,
      salaryStructures: {
        create: {
          baseSalary: Number(parsed.baseSalary),
          allowances: 0,
          deductions: 0,
          effectiveFrom: new Date(),
        },
      },
    },
  });

  await prisma.activityLog.create({
    data: {
      actorId: user.id,
      action: "created",
      entity: "Employee",
      entityId: employee.id,
    },
  });

  revalidatePath("/salary/employees");
  redirect("/salary/employees");
}

export async function createSalaryRecordAction(formData: FormData) {
  const user = await requireUser();
  const parsed = salaryRecordSchema.parse(formDataToObject(formData));
  const employee = await findEmployeeByName(parsed.employeeName);

  if (!employee) {
    redirect("/salary/generate?error=employee");
  }

  const baseSalary = Number(parsed.baseSalary);
  const allowances = Number(parsed.allowances || 0);
  const deductions = Number(parsed.deductions || 0);
  const advance = Number(parsed.advance || 0);
  const netPayable = Math.max(baseSalary + allowances - deductions - advance, 0);

  const salaryRecord = await prisma.salaryRecord.upsert({
    where: {
      employeeId_salaryMonth: {
        employeeId: employee.id,
        salaryMonth: parsed.salaryMonth,
      },
    },
    update: {
      baseSalary,
      allowances,
      deductions,
      advance,
      netPayable,
      notes: optionalText(parsed.notes),
    },
    create: {
      employeeId: employee.id,
      salaryMonth: parsed.salaryMonth,
      baseSalary,
      allowances,
      deductions,
      advance,
      netPayable,
      notes: optionalText(parsed.notes),
      status: "PENDING",
    },
  });

  await prisma.activityLog.create({
    data: {
      actorId: user.id,
      action: "generated",
      entity: "SalaryRecord",
      entityId: salaryRecord.id,
    },
  });

  revalidatePath("/salary");
  redirect(`/salary/${salaryRecord.id}`);
}

export async function createSalaryAdvanceAction(formData: FormData) {
  const user = await requireUser();
  const parsed = salaryAdvanceSchema.parse(formDataToObject(formData));
  const employee = await findEmployeeByName(parsed.employeeName);

  if (!employee) {
    redirect("/salary/advances/new?error=employee");
  }

  const advance = await prisma.salaryAdvance.create({
    data: {
      employeeId: employee.id,
      advanceDate: new Date(parsed.advanceDate),
      amount: Number(parsed.amount),
      notes: optionalText(parsed.notes),
    },
  });

  await prisma.activityLog.create({
    data: {
      actorId: user.id,
      action: "created",
      entity: "SalaryAdvance",
      entityId: advance.id,
    },
  });

  revalidatePath("/salary/advances");
  redirect("/salary/advances");
}

export async function createSalaryPaymentAction(formData: FormData) {
  const user = await requireUser();
  const parsed = salaryPaymentSchema.parse(formDataToObject(formData));

  const payment = await prisma.salaryPayment.create({
    data: {
      salaryRecordId: parsed.salaryRecordId,
      paymentDate: new Date(parsed.paymentDate),
      amount: Number(parsed.amount),
      mode: parsed.mode,
      transactionRef: optionalText(parsed.transactionRef),
      notes: optionalText(parsed.notes),
    },
    include: { salaryRecord: { include: { employee: true } } },
  });

  await updateSalaryPaymentStatus(parsed.salaryRecordId);

  const account = await findOrCreateCashBankAccount("Salary Payments");
  const category = await prisma.accountCategory.upsert({
    where: { name: "Salary" },
    update: { type: "EXPENSE" },
    create: { name: "Salary", type: "EXPENSE" },
  });

  await prisma.accountTransaction.create({
    data: {
      accountId: account.id,
      categoryId: category.id,
      transactionDate: new Date(parsed.paymentDate),
      type: "EXPENSE",
      title: `Salary paid to ${payment.salaryRecord.employee.name}`,
      amount: Number(parsed.amount),
      notes: optionalText(parsed.notes),
    },
  });

  await prisma.activityLog.create({
    data: {
      actorId: user.id,
      action: "paid",
      entity: "SalaryPayment",
      entityId: payment.id,
    },
  });

  revalidatePath("/salary");
  revalidatePath("/accounts");
  redirect(`/salary/${parsed.salaryRecordId}`);
}

export async function markNotificationReadAction(formData: FormData) {
  await requireUser();
  const id = String(formData.get("id") ?? "");

  if (id) {
    await prisma.notification.update({
      where: { id },
      data: {
        status: "READ",
        readAt: new Date(),
      },
    });
  }

  revalidatePath("/notifications");
}

export async function dismissNotificationAction(formData: FormData) {
  await requireUser();
  const id = String(formData.get("id") ?? "");

  if (id) {
    await prisma.notification.update({
      where: { id },
      data: { status: "DISMISSED" },
    });
  }

  revalidatePath("/notifications");
}

export async function saveReminderSettingAction(formData: FormData) {
  await requireUser();
  const parsed = reminderSettingSchema.parse(formDataToObject(formData));
  const daysBefore = Math.max(Number(parsed.daysBefore || 0), 0);
  const hour = Math.min(Math.max(Number(parsed.hour || 9), 0), 23);

  await prisma.reminderSetting.upsert({
    where: { type: parsed.type },
    update: {
      channel: parsed.channel,
      enabled: parsed.enabled === "true",
      daysBefore,
      hour,
    },
    create: {
      type: parsed.type,
      channel: parsed.channel,
      enabled: parsed.enabled === "true",
      daysBefore,
      hour,
    },
  });

  revalidatePath("/notifications/settings");
}

export async function runAutomationNowAction() {
  await requireUser();
  await runReminderAutomation();
  revalidatePath("/notifications");
  revalidatePath("/automation");
}

export async function createBusinessDocumentAction(formData: FormData) {
  const user = await requireUser();
  const parsed = businessDocumentSchema.parse(formDataToObject(formData));
  const client = await findOrCreateClient(parsed.clientName);
  const project = parsed.projectName
    ? await prisma.project.findFirst({
        where: { name: { equals: parsed.projectName, mode: "insensitive" } },
      })
    : null;
  const items = getDocumentItems(formData);

  if (!items.length) {
    redirect("/documents/new?error=items");
  }

  const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
  const discount = Number(parsed.discount || 0);
  const tax = Number(parsed.tax || 0);
  const total = Math.max(subtotal - discount + tax, 0);
  const documentNo = await nextDocumentNumber(parsed.type);

  const document = await prisma.businessDocument.create({
    data: {
      documentNo,
      type: parsed.type,
      status: parsed.status,
      title: parsed.title,
      subject: optionalText(parsed.subject),
      documentDate: new Date(parsed.documentDate),
      validUntil: optionalDate(parsed.validUntil),
      subtotal,
      discount,
      tax,
      total,
      terms: optionalText(parsed.terms),
      notes: optionalText(parsed.notes),
      clientId: client.id,
      projectId: project?.id,
      items: { create: items },
    },
  });

  await prisma.activityLog.create({
    data: {
      actorId: user.id,
      action: "created",
      entity: "BusinessDocument",
      entityId: document.id,
    },
  });

  revalidatePath("/documents");
  redirect(`/documents/${document.id}`);
}

export async function updateBusinessDocumentStatusAction(formData: FormData) {
  const user = await requireUser();
  const documentId = String(formData.get("documentId") ?? "");
  const status = String(formData.get("status") ?? "");

  if (!documentId || !status) {
    redirect("/documents");
  }

  await prisma.businessDocument.update({
    where: { id: documentId },
    data: {
      status: status as
        | "DRAFT"
        | "SENT"
        | "ACCEPTED"
        | "REJECTED"
        | "EXPIRED"
        | "CANCELLED",
    },
  });

  await prisma.activityLog.create({
    data: {
      actorId: user.id,
      action: "updated_status",
      entity: "BusinessDocument",
      entityId: documentId,
      metadata: { status },
    },
  });

  revalidatePath("/documents");
  revalidatePath(`/documents/${documentId}`);
}

export async function createUserAction(formData: FormData) {
  const actor = await requireRole(adminRoles);
  const parsed = userSchema.parse(formDataToObject(formData));

  const user = await prisma.user.create({
    data: {
      name: parsed.name,
      email: parsed.email.trim().toLowerCase(),
      passwordHash: hashPassword(parsed.password),
      role: parsed.role,
      isActive: parsed.isActive === "true",
    },
  });

  await prisma.activityLog.create({
    data: {
      actorId: actor.id,
      action: "created",
      entity: "User",
      entityId: user.id,
    },
  });

  revalidatePath("/users");
  redirect(`/users/${user.id}`);
}

export async function updateUserRoleStatusAction(formData: FormData) {
  const actor = await requireRole(adminRoles);
  const parsed = userRoleStatusSchema.parse(formDataToObject(formData));

  await prisma.user.update({
    where: { id: parsed.userId },
    data: {
      role: parsed.role,
      isActive: parsed.isActive === "true",
    },
  });

  await prisma.activityLog.create({
    data: {
      actorId: actor.id,
      action: "updated_access",
      entity: "User",
      entityId: parsed.userId,
      metadata: {
        role: parsed.role,
        isActive: parsed.isActive === "true",
      },
    },
  });

  revalidatePath("/users");
  revalidatePath(`/users/${parsed.userId}`);
}

export async function resetUserPasswordAction(formData: FormData) {
  const actor = await requireRole(adminRoles);
  const parsed = userPasswordSchema.parse(formDataToObject(formData));

  await prisma.user.update({
    where: { id: parsed.userId },
    data: { passwordHash: hashPassword(parsed.password) },
  });

  await prisma.activityLog.create({
    data: {
      actorId: actor.id,
      action: "reset_password",
      entity: "User",
      entityId: parsed.userId,
    },
  });

  revalidatePath(`/users/${parsed.userId}`);
}

export async function saveAppSettingsAction(formData: FormData) {
  const actor = await requireRole(adminRoles);
  const parsed = appSettingsSchema.parse(formDataToObject(formData));

  const settings = [
    ["company.name", parsed.companyName, "company", "Company Name"],
    ["company.legalName", parsed.legalName ?? "", "company", "Legal Name"],
    ["company.phonePrimary", parsed.phonePrimary ?? "", "company", "Primary Phone"],
    ["company.phoneSecondary", parsed.phoneSecondary ?? "", "company", "Secondary Phone"],
    ["company.email", parsed.email ?? "", "company", "Email"],
    ["company.website", parsed.website ?? "", "company", "Website"],
    ["company.addressLine1", parsed.addressLine1 ?? "", "company", "Address Line 1"],
    ["company.addressLine2", parsed.addressLine2 ?? "", "company", "Address Line 2"],
    ["company.taxNumber", parsed.taxNumber ?? "", "company", "Tax Number"],
    ["bank.upiId", parsed.upiId ?? "", "bank", "UPI ID"],
    ["bank.accountName", parsed.bankAccountName ?? "", "bank", "Account Name"],
    ["bank.name", parsed.bankName ?? "", "bank", "Bank Name"],
    ["bank.branch", parsed.bankBranch ?? "", "bank", "Branch"],
    ["bank.accountNo", parsed.bankAccountNo ?? "", "bank", "Account Number"],
    ["bank.ifsc", parsed.bankIfsc ?? "", "bank", "IFSC"],
    ["document.footer", parsed.documentFooter ?? "", "documents", "Document Footer"],
    ["deployment.automationBaseUrl", parsed.automationBaseUrl ?? "", "deployment", "Automation Base URL"],
    ["deployment.productionUrl", parsed.productionUrl ?? "", "deployment", "Production URL"],
  ] as const;

  await Promise.all(
    settings.map(([key, value, group, label]) =>
      saveSetting(key, value.trim(), group, label),
    ),
  );

  await prisma.$executeRaw`
    INSERT INTO "ActivityLog" (
      "id",
      "actorId",
      "action",
      "entity",
      "metadata",
      "createdAt"
    )
    VALUES (
      ${randomUUID()},
      ${actor.id},
      'updated',
      'AppSetting',
      ${JSON.stringify({ keys: settings.map(([key]) => key) })}::jsonb,
      NOW()
    )
  `;

  revalidatePath("/settings");
  revalidatePath("/settings/deployment");
}

export async function createGeneralReminderCategoryAction(formData: FormData) {
  const user = await requireUser();
  const parsed = generalReminderCategorySchema.parse(formDataToObject(formData));

  const category = await prisma.generalReminderCategory.upsert({
    where: { name: parsed.name },
    update: {
      type: optionalText(parsed.type),
      description: optionalText(parsed.description),
      defaultNotificationDays: Math.max(Number(parsed.defaultNotificationDays || 7), 0),
      defaultFrequency: parsed.defaultFrequency,
    },
    create: {
      name: parsed.name,
      type: optionalText(parsed.type),
      description: optionalText(parsed.description),
      defaultNotificationDays: Math.max(Number(parsed.defaultNotificationDays || 7), 0),
      defaultFrequency: parsed.defaultFrequency,
    },
  });

  await prisma.activityLog.create({
    data: {
      actorId: user.id,
      action: "saved",
      entity: "GeneralReminderCategory",
      entityId: category.id,
    },
  });

  revalidatePath("/general-reminders/categories");
  revalidatePath("/general-reminders");
}

export async function createGeneralReminderAction(formData: FormData) {
  const user = await requireUser();
  const parsed = generalReminderSchema.parse(formDataToObject(formData));
  const category = await findOrCreateReminderCategory(parsed.categoryName);

  const reminder = await prisma.generalReminder.create({
    data: {
      name: parsed.name,
      type: optionalText(parsed.type),
      link: optionalText(parsed.link),
      username: optionalText(parsed.username),
      passwordCipher: parsed.password ? encryptSecret(parsed.password) : undefined,
      expiryDate: new Date(parsed.expiryDate),
      notificationDays: Math.max(Number(parsed.notificationDays || category.defaultNotificationDays), 0),
      frequency: parsed.frequency,
      isActive: parsed.isActive === "true",
      notes: optionalText(parsed.notes),
      categoryId: category.id,
    },
  });

  await prisma.activityLog.create({
    data: {
      actorId: user.id,
      action: "created",
      entity: "GeneralReminder",
      entityId: reminder.id,
    },
  });

  revalidatePath("/general-reminders");
  redirect(`/general-reminders/${reminder.id}`);
}

export async function toggleGeneralReminderAction(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id") ?? "");
  const isActive = String(formData.get("isActive") ?? "true") === "true";

  if (!id) {
    redirect("/general-reminders");
  }

  await prisma.generalReminder.update({
    where: { id },
    data: { isActive },
  });

  await prisma.activityLog.create({
    data: {
      actorId: user.id,
      action: isActive ? "activated" : "paused",
      entity: "GeneralReminder",
      entityId: id,
    },
  });

  revalidatePath("/general-reminders");
  revalidatePath(`/general-reminders/${id}`);
}

export async function createPasswordVaultItemAction(formData: FormData) {
  const user = await requireRole(adminRoles);
  const parsed = passwordVaultSchema.parse(formDataToObject(formData));
  const id = randomUUID();
  const passwordCipher = encryptSecret(parsed.password);

  await prisma.$executeRaw`
    INSERT INTO "PasswordVaultItem"
      ("id", "name", "type", "link", "username", "passwordCipher", "isActive", "notes", "updatedAt")
    VALUES
      (
        ${id},
        ${parsed.name},
        ${optionalText(parsed.type) ?? null},
        ${optionalText(parsed.link) ?? null},
        ${parsed.username},
        ${passwordCipher},
        ${parsed.isActive === "true"},
        ${optionalText(parsed.notes) ?? null},
        NOW()
      )
  `;

  await prisma.activityLog.create({
    data: {
      actorId: user.id,
      action: "created",
      entity: "PasswordVaultItem",
      entityId: id,
    },
  });

  revalidatePath("/password-vault");
  redirect(`/password-vault/${id}`);
}

export async function updatePasswordVaultItemAction(formData: FormData) {
  const user = await requireRole(adminRoles);
  const parsed = passwordVaultSchema.parse(formDataToObject(formData));
  const id = String(formData.get("id") ?? "");

  if (!id) {
    redirect("/password-vault");
  }

  await prisma.$executeRaw`
    UPDATE "PasswordVaultItem"
    SET
      "name" = ${parsed.name},
      "type" = ${optionalText(parsed.type) ?? null},
      "link" = ${optionalText(parsed.link) ?? null},
      "username" = ${parsed.username},
      "passwordCipher" = ${encryptSecret(parsed.password)},
      "isActive" = ${parsed.isActive === "true"},
      "notes" = ${optionalText(parsed.notes) ?? null},
      "updatedAt" = NOW()
    WHERE "id" = ${id}
  `;

  await prisma.activityLog.create({
    data: {
      actorId: user.id,
      action: "updated",
      entity: "PasswordVaultItem",
      entityId: id,
    },
  });

  revalidatePath("/password-vault");
  revalidatePath(`/password-vault/${id}`);
}
