import { clients, followUps, projects, tasks } from "@/app/data";
import { money } from "@/lib/billing";
import { prisma } from "@/lib/prisma";
import { decryptSecret } from "@/lib/secret-box";

function label(value: string) {
  return value
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function formatDate(date: Date | null) {
  if (!date) {
    return "No date";
  }

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  }).format(date);
}

function formatTime(date: Date) {
  return new Intl.DateTimeFormat("en", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export async function getClientsForList() {
  try {
    const records = await prisma.$queryRaw<
      Array<{
        id: string;
        name: string;
        companyName: string | null;
        email: string | null;
        phone: string | null;
        status: string;
        type: string;
        notes: string | null;
        createdAt: Date;
        contact: string | null;
        contactPhone: string | null;
        projectCount: number;
        taskCount: number;
        followUpCount: number;
      }>
    >`
      SELECT
        c."id",
        c."name",
        c."companyName",
        c."email",
        c."phone",
        c."status",
        c."type",
        c."notes",
        c."createdAt",
        cc."name" AS "contact",
        cc."phone" AS "contactPhone",
        COUNT(DISTINCT p."id")::int AS "projectCount",
        COUNT(DISTINCT t."id")::int AS "taskCount",
        COUNT(DISTINCT f."id")::int AS "followUpCount"
      FROM "Client" c
      LEFT JOIN LATERAL (
        SELECT "name", "phone"
        FROM "ClientContact"
        WHERE "clientId" = c."id"
        ORDER BY "isPrimary" DESC, "createdAt" ASC
        LIMIT 1
      ) cc ON true
      LEFT JOIN "Project" p ON p."clientId" = c."id"
      LEFT JOIN "Task" t ON t."clientId" = c."id"
      LEFT JOIN "FollowUp" f ON f."clientId" = c."id"
      GROUP BY c."id", cc."name", cc."phone"
      ORDER BY c."createdAt" DESC
    `;

    return records.map((client) => ({
      id: client.id,
      name: client.name,
      contact: client.contact ?? "Not added",
      phone: client.phone ?? client.contactPhone ?? "Not added",
      email: client.email ?? "Not added",
      type: label(client.type),
      status: label(client.status),
      statusValue: client.status,
      owner: "Unassigned",
      due: client.notes ?? "No next action",
      projectCount: client.projectCount,
      taskCount: client.taskCount,
      followUpCount: client.followUpCount,
      createdAt: client.createdAt,
    }));
  } catch {
    return [];
  }
}

export async function getClientsForSelect() {
  return prisma.$queryRaw<Array<{ id: string; name: string }>>`
    SELECT "id", "name"
    FROM "Client"
    ORDER BY "name" ASC
  `;
}

export async function getProjectsForList() {
  try {
    const records = await prisma.$queryRaw<
      Array<{
        id: string;
        projectNo: string;
        name: string;
        type: string;
        description: string | null;
        budget: unknown;
        startDate: Date | null;
        expectedEnd: Date | null;
        actualEnd: Date | null;
        status: string;
        clientId: string;
        managerId: string | null;
        createdAt: Date;
        updatedAt: Date;
        clientName: string;
        managerName: string | null;
        taskCount: number;
        followUpCount: number;
        invoiceCount: number;
        invoiceTotal: unknown;
        invoicePaid: unknown;
        invoiceBalance: unknown;
      }>
    >`
      SELECT
        p."id",
        p."projectNo",
        p."name",
        p."type",
        p."description",
        p."budget",
        p."startDate",
        p."expectedEnd",
        p."actualEnd",
        p."status",
        p."clientId",
        p."managerId",
        p."createdAt",
        p."updatedAt",
        c."name" AS "clientName",
        u."name" AS "managerName",
        COUNT(DISTINCT t."id")::int AS "taskCount",
        COUNT(DISTINCT f."id")::int AS "followUpCount",
        MAX(inv."invoiceCount")::int AS "invoiceCount",
        MAX(inv."invoiceTotal") AS "invoiceTotal",
        MAX(inv."invoicePaid") AS "invoicePaid",
        MAX(inv."invoiceBalance") AS "invoiceBalance"
      FROM "Project" p
      JOIN "Client" c ON c."id" = p."clientId"
      LEFT JOIN "User" u ON u."id" = p."managerId"
      LEFT JOIN "Task" t ON t."projectId" = p."id"
      LEFT JOIN "FollowUp" f ON f."projectId" = p."id"
      LEFT JOIN LATERAL (
        SELECT
          COUNT(*)::int AS "invoiceCount",
          COALESCE(SUM(i."total"), 0) AS "invoiceTotal",
          COALESCE(SUM(i."paidAmount"), 0) AS "invoicePaid",
          COALESCE(SUM(i."balance"), 0) AS "invoiceBalance"
        FROM "Invoice" i
        WHERE i."projectId" = p."id"
          AND i."status" <> 'CANCELLED'
      ) inv ON true
      GROUP BY p."id", c."name", u."name"
      ORDER BY p."createdAt" DESC
    `;

    return records.map((project) => {
      const invoiceCount = project.invoiceCount ?? 0;
      const invoiceTotal = Number(project.invoiceTotal ?? 0);
      const invoicePaid = Number(project.invoicePaid ?? 0);
      const invoiceBalance = Number(project.invoiceBalance ?? 0);
      const paymentStatus =
        invoiceCount === 0
          ? "No Invoice"
          : invoicePaid <= 0
            ? "Unpaid"
            : invoiceBalance <= 0
              ? "Paid"
              : "Partial";

      return {
        id: project.id,
        projectNo: project.projectNo,
        name: project.name,
        client: project.clientName,
        clientId: project.clientId,
        manager: project.managerName ?? "Unassigned",
        type: project.type,
        status: label(project.status),
        statusValue: project.status,
        due: formatDate(project.expectedEnd),
        expectedEnd: project.expectedEnd,
        budget: project.budget ? money(Number(project.budget)) : "Not set",
        taskCount: project.taskCount,
        followUpCount: project.followUpCount,
        paymentStatus,
        paymentSummary:
          invoiceCount > 0 ? `${money(invoicePaid)} / ${money(invoiceTotal)}` : "No invoice raised",
        createdAt: project.createdAt,
      };
    });
  } catch {
    return [];
  }
}

export async function getProjectsForSelect() {
  return prisma.$queryRaw<
    Array<{
      id: string;
      name: string;
      projectNo: string;
      clientId: string;
      clientName: string;
    }>
  >`
    SELECT
      p."id",
      p."name",
      p."projectNo",
      p."clientId",
      c."name" AS "clientName"
    FROM "Project" p
    JOIN "Client" c ON c."id" = p."clientId"
    ORDER BY p."createdAt" DESC
  `;
}

export async function getTasksForList() {
  try {
    const records = await prisma.$queryRaw<
      Array<{
        id: string;
        title: string;
        description: string | null;
        priority: string;
        status: string;
        dueDate: Date | null;
        reminderAt: Date | null;
        completedAt: Date | null;
        clientId: string | null;
        projectId: string | null;
        assigneeId: string | null;
        createdAt: Date;
        updatedAt: Date;
        projectName: string | null;
        clientName: string | null;
        assigneeName: string | null;
      }>
    >`
      SELECT
        t."id",
        t."title",
        t."description",
        t."priority",
        t."status",
        t."dueDate",
        t."reminderAt",
        t."completedAt",
        t."clientId",
        t."projectId",
        t."assigneeId",
        t."createdAt",
        t."updatedAt",
        p."name" AS "projectName",
        c."name" AS "clientName",
        u."name" AS "assigneeName"
      FROM "Task" t
      LEFT JOIN "Project" p ON p."id" = t."projectId"
      LEFT JOIN "Client" c ON c."id" = t."clientId"
      LEFT JOIN "User" u ON u."id" = t."assigneeId"
      ORDER BY t."dueDate" ASC NULLS LAST, t."createdAt" DESC
    `;

    return records.map((task) => ({
      id: task.id,
      title: task.title,
      project: task.projectName ?? "General task",
      client: task.clientName ?? "No client",
      owner: task.assigneeName ?? "Unassigned",
      priority: label(task.priority),
      priorityValue: task.priority,
      status: label(task.status),
      statusValue: task.status,
      due: formatDate(task.dueDate),
      dueDate: task.dueDate,
      createdAt: task.createdAt,
    }));
  } catch {
    return [];
  }
}

export async function getFollowUpsForList() {
  try {
    const records = await prisma.followUp.findMany({
      include: { client: true, assignee: true },
      orderBy: { scheduledAt: "asc" },
    });

    if (!records.length) {
      return followUps.map((followUp, index) => ({
        id: `sample-follow-up-${index}`,
        ...followUp,
      }));
    }

    return records.map((followUp) => ({
      id: followUp.id,
      client: followUp.client.name,
      type: label(followUp.type),
      owner: followUp.assignee?.name ?? "Unassigned",
      time: formatTime(followUp.scheduledAt),
      note: followUp.notes ?? "No notes",
    }));
  } catch {
    return followUps.map((followUp, index) => ({
      id: `sample-follow-up-${index}`,
      ...followUp,
    }));
  }
}

export async function getDashboardData() {
  try {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date(todayStart);
    todayEnd.setDate(todayEnd.getDate() + 1);

    const [
      activeProjects,
      waitingProjects,
      pendingTasks,
      tasksDueToday,
      followUpsToday,
      overdueTasks,
      taskQueue,
      followUpQueue,
      outstanding,
      pendingInvoices,
    ] = await Promise.all([
      prisma.project.count({ where: { status: "ACTIVE" } }),
      prisma.project.count({
        where: {
          status: { in: ["WAITING_FOR_CLIENT", "WAITING_FOR_VENDOR"] },
        },
      }),
      prisma.task.count({
        where: { status: { in: ["PENDING", "IN_PROGRESS", "WAITING"] } },
      }),
      prisma.task.count({
        where: {
          dueDate: { gte: todayStart, lt: todayEnd },
          status: { notIn: ["COMPLETED", "CANCELLED"] },
        },
      }),
      prisma.followUp.count({
        where: {
          scheduledAt: { gte: todayStart, lt: todayEnd },
          status: "PENDING",
        },
      }),
      prisma.task.count({
        where: {
          dueDate: { lt: todayStart },
          status: { notIn: ["COMPLETED", "CANCELLED"] },
        },
      }),
      prisma.task.findMany({
        take: 3,
        include: { project: true },
        orderBy: [{ priority: "desc" }, { dueDate: "asc" }],
        where: { status: { notIn: ["COMPLETED", "CANCELLED"] } },
      }),
      prisma.followUp.findMany({
        take: 2,
        include: { client: true },
        orderBy: { scheduledAt: "asc" },
        where: { status: "PENDING" },
      }),
      prisma.invoice.aggregate({
        _sum: { balance: true },
        where: { status: { notIn: ["PAID", "CANCELLED"] } },
      }),
      prisma.invoice.count({
        where: { status: { notIn: ["PAID", "CANCELLED"] } },
      }),
    ]);

    const stats = [
      {
        title: "Active Projects",
        value: String(activeProjects),
        note: `${waitingProjects} waiting`,
      },
      {
        title: "Pending Tasks",
        value: String(pendingTasks),
        note: `${tasksDueToday} due today`,
      },
      {
        title: "Follow-ups Today",
        value: String(followUpsToday),
        note: "Pending client contacts",
      },
      {
        title: "Outstanding",
        value: `₹${money(outstanding._sum.balance ?? 0)}`,
        note: `${pendingInvoices} invoices pending`,
      },
    ];

    const workQueue = [
      ...taskQueue.map((task) => ({
        title: task.title,
        meta: `${task.project?.name ?? "General task"} · ${task.dueDate ? formatDate(task.dueDate) : label(task.status)}`,
        status: label(task.priority),
      })),
      ...followUpQueue.map((followUp) => ({
        title: `Follow up with ${followUp.client.name}`,
        meta: `${label(followUp.type)} · ${formatTime(followUp.scheduledAt)}`,
        status: "Follow-up",
      })),
    ];

    return {
      stats,
      workQueue,
    };
  } catch {
    return {
      stats: [
        { title: "Active Projects", value: "18", note: "4 waiting" },
        { title: "Pending Tasks", value: "42", note: "9 due today" },
        { title: "Follow-ups Today", value: "11", note: "Pending client contacts" },
        { title: "Overdue Tasks", value: "0", note: "Need escalation" },
      ],
      workQueue: [
        {
          title: "Send invoice for Al Noor signboard project",
          meta: "Invoice · Due today",
          status: "Accounts",
        },
        {
          title: "Client approval pending for website homepage",
          meta: "Project · Waiting for client",
          status: "Follow-up",
        },
      ],
    };
  }
}

export async function getClientDetail(id: string) {
  const [client] = await prisma.$queryRaw<
    Array<{
      id: string;
      name: string;
      companyName: string | null;
      email: string | null;
      phone: string | null;
      address: string | null;
      taxNumber: string | null;
      type: string;
      status: string;
      notes: string | null;
      ownerId: string | null;
      createdAt: Date;
      updatedAt: Date;
      contacts: Array<{
        id: string;
        name: string;
        role: string | null;
        phone: string | null;
        email: string | null;
        isPrimary: boolean;
      }>;
      projects: Array<{ id: string; name: string; status: string; createdAt: string }>;
      tasks: Array<{ id: string; title: string; status: string; createdAt: string }>;
      followUps: Array<{ id: string; type: string; status: string; scheduledAt: string }>;
    }>
  >`
    SELECT
      c."id",
      c."name",
      c."companyName",
      c."email",
      c."phone",
      c."address",
      c."taxNumber",
      c."type",
      c."status",
      c."notes",
      c."ownerId",
      c."createdAt",
      c."updatedAt",
      COALESCE(
        (
          SELECT json_agg(
            json_build_object(
              'id', cc."id",
              'name', cc."name",
              'role', cc."role",
              'phone', cc."phone",
              'email', cc."email",
              'isPrimary', cc."isPrimary"
            )
            ORDER BY cc."isPrimary" DESC, cc."createdAt" ASC
          )
          FROM "ClientContact" cc
          WHERE cc."clientId" = c."id"
        ),
        '[]'::json
      ) AS "contacts",
      COALESCE(
        (
          SELECT json_agg(
            json_build_object(
              'id', p."id",
              'name', p."name",
              'status', p."status",
              'createdAt', p."createdAt"
            )
            ORDER BY p."createdAt" DESC
          )
          FROM "Project" p
          WHERE p."clientId" = c."id"
        ),
        '[]'::json
      ) AS "projects",
      COALESCE(
        (
          SELECT json_agg(
            json_build_object(
              'id', t."id",
              'title', t."title",
              'status', t."status",
              'createdAt', t."createdAt"
            )
            ORDER BY t."createdAt" DESC
          )
          FROM "Task" t
          WHERE t."clientId" = c."id"
        ),
        '[]'::json
      ) AS "tasks",
      COALESCE(
        (
          SELECT json_agg(
            json_build_object(
              'id', f."id",
              'type', f."type",
              'status', f."status",
              'scheduledAt', f."scheduledAt"
            )
            ORDER BY f."scheduledAt" DESC
          )
          FROM "FollowUp" f
          WHERE f."clientId" = c."id"
        ),
        '[]'::json
      ) AS "followUps"
    FROM "Client" c
    WHERE c."id" = ${id}
    LIMIT 1
  `;

  return client ?? null;
}

export async function getProjectDetail(id: string) {
  const [project] = await prisma.$queryRaw<
    Array<{
      id: string;
      projectNo: string;
      name: string;
      type: string;
      description: string | null;
      budget: { toString(): string } | null;
      startDate: Date | null;
      expectedEnd: Date | null;
      actualEnd: Date | null;
      status: string;
      clientId: string;
      managerId: string | null;
      createdAt: Date;
      updatedAt: Date;
      client: { id: string; name: string; companyName: string | null };
      tasks: Array<{ id: string; title: string; status: string; createdAt: string }>;
      followUps: Array<{ id: string; type: string; status: string; scheduledAt: string }>;
    }>
  >`
    SELECT
      p."id",
      p."projectNo",
      p."name",
      p."type",
      p."description",
      p."budget",
      p."startDate",
      p."expectedEnd",
      p."actualEnd",
      p."status",
      p."clientId",
      p."managerId",
      p."createdAt",
      p."updatedAt",
      json_build_object(
        'id', c."id",
        'name', c."name",
        'companyName', c."companyName"
      ) AS "client",
      COALESCE(
        (
          SELECT json_agg(
            json_build_object(
              'id', t."id",
              'title', t."title",
              'status', t."status",
              'createdAt', t."createdAt"
            )
            ORDER BY t."createdAt" DESC
          )
          FROM "Task" t
          WHERE t."projectId" = p."id"
        ),
        '[]'::json
      ) AS "tasks",
      COALESCE(
        (
          SELECT json_agg(
            json_build_object(
              'id', f."id",
              'type', f."type",
              'status', f."status",
              'scheduledAt', f."scheduledAt"
            )
            ORDER BY f."scheduledAt" DESC
          )
          FROM "FollowUp" f
          WHERE f."projectId" = p."id"
        ),
        '[]'::json
      ) AS "followUps"
    FROM "Project" p
    JOIN "Client" c ON c."id" = p."clientId"
    WHERE p."id" = ${id}
    LIMIT 1
  `;

  return project ?? null;
}

export async function getTaskDetail(id: string) {
  const [task] = await prisma.$queryRaw<
    Array<{
      id: string;
      title: string;
      description: string | null;
      priority: string;
      status: string;
      dueDate: Date | null;
      reminderAt: Date | null;
      completedAt: Date | null;
      clientId: string | null;
      projectId: string | null;
      assigneeId: string | null;
      createdAt: Date;
      updatedAt: Date;
      client: { id: string; name: string } | null;
      project: { id: string; name: string } | null;
      comments: Array<{ id: string; body: string; createdAt: string }>;
    }>
  >`
    SELECT
      t."id",
      t."title",
      t."description",
      t."priority",
      t."status",
      t."dueDate",
      t."reminderAt",
      t."completedAt",
      t."clientId",
      t."projectId",
      t."assigneeId",
      t."createdAt",
      t."updatedAt",
      CASE
        WHEN c."id" IS NULL THEN NULL
        ELSE json_build_object('id', c."id", 'name', c."name")
      END AS "client",
      CASE
        WHEN p."id" IS NULL THEN NULL
        ELSE json_build_object('id', p."id", 'name', p."name")
      END AS "project",
      COALESCE(
        (
          SELECT json_agg(
            json_build_object(
              'id', tc."id",
              'body', tc."body",
              'createdAt', tc."createdAt"
            )
            ORDER BY tc."createdAt" DESC
          )
          FROM "TaskComment" tc
          WHERE tc."taskId" = t."id"
        ),
        '[]'::json
      ) AS "comments"
    FROM "Task" t
    LEFT JOIN "Client" c ON c."id" = t."clientId"
    LEFT JOIN "Project" p ON p."id" = t."projectId"
    WHERE t."id" = ${id}
    LIMIT 1
  `;

  return task ?? null;
}

export async function getFollowUpDetail(id: string) {
  return prisma.followUp.findUnique({
    where: { id },
    include: { client: true, project: true },
  });
}

export async function getInvoicesForList() {
  return prisma.$queryRaw<
    Array<{
      id: string;
      invoiceNo: string;
      invoiceDate: Date;
      dueDate: Date | null;
      status: string;
      subtotal: unknown;
      discount: unknown;
      tax: unknown;
      total: unknown;
      paidAmount: unknown;
      balance: unknown;
      notes: string | null;
      clientId: string;
      projectId: string | null;
      subscriptionId: string | null;
      createdAt: Date;
      updatedAt: Date;
      client: { id: string; name: string; companyName: string | null; email: string | null };
      project: { id: string; name: string } | null;
    }>
  >`
    SELECT
      i.*,
      json_build_object(
        'id', c."id",
        'name', c."name",
        'companyName', c."companyName",
        'email', c."email"
      ) AS "client",
      CASE
        WHEN p."id" IS NULL THEN NULL
        ELSE json_build_object('id', p."id", 'name', p."name")
      END AS "project"
    FROM "Invoice" i
    JOIN "Client" c ON c."id" = i."clientId"
    LEFT JOIN "Project" p ON p."id" = i."projectId"
    ORDER BY i."createdAt" DESC
  `;
}

export async function getInvoiceDetail(id: string) {
  const [invoice] = await prisma.$queryRaw<
    Array<{
      id: string;
      invoiceNo: string;
      invoiceDate: Date;
      dueDate: Date | null;
      status: string;
      subtotal: unknown;
      discount: unknown;
      tax: unknown;
      total: unknown;
      paidAmount: unknown;
      balance: unknown;
      notes: string | null;
      clientId: string;
      projectId: string | null;
      subscriptionId: string | null;
      createdAt: Date;
      updatedAt: Date;
      client: {
        id: string;
        name: string;
        companyName: string | null;
        email: string | null;
        phone: string | null;
        address: string | null;
      };
      project: { id: string; name: string } | null;
    }>
  >`
    SELECT
      i.*,
      json_build_object(
        'id', c."id",
        'name', c."name",
        'companyName', c."companyName",
        'email', c."email",
        'phone', c."phone",
        'address', c."address"
      ) AS "client",
      CASE
        WHEN p."id" IS NULL THEN NULL
        ELSE json_build_object('id', p."id", 'name', p."name")
      END AS "project"
    FROM "Invoice" i
    JOIN "Client" c ON c."id" = i."clientId"
    LEFT JOIN "Project" p ON p."id" = i."projectId"
    WHERE i."id" = ${id}
    LIMIT 1
  `;

  if (!invoice) {
    return null;
  }

  const [items, payments, emailLogs] = await Promise.all([
    prisma.$queryRaw<
      Array<{
        id: string;
        invoiceId: string;
        description: string;
        quantity: unknown;
        rate: unknown;
        amount: unknown;
        createdAt: Date;
      }>
    >`SELECT * FROM "InvoiceItem" WHERE "invoiceId" = ${id} ORDER BY "createdAt" ASC`,
    prisma.$queryRaw<
      Array<{
        id: string;
        receiptNo: string;
        paymentDate: Date;
        amount: unknown;
        mode: string;
        transactionRef: string | null;
        notes: string | null;
        clientId: string;
        invoiceId: string | null;
        collectedById: string | null;
        createdAt: Date;
      }>
    >`SELECT * FROM "Payment" WHERE "invoiceId" = ${id} ORDER BY "paymentDate" DESC`,
    prisma.$queryRaw<
      Array<{
        id: string;
        invoiceId: string;
        sentTo: string;
        subject: string;
        body: string | null;
        createdAt: Date;
      }>
    >`SELECT * FROM "InvoiceEmailLog" WHERE "invoiceId" = ${id} ORDER BY "createdAt" DESC`,
  ]);

  return { ...invoice, items, payments, emailLogs };
}

export async function getPaymentsForList() {
  return prisma.$queryRaw<
    Array<{
      id: string;
      receiptNo: string;
      paymentDate: Date;
      amount: unknown;
      mode: string;
      transactionRef: string | null;
      notes: string | null;
      clientId: string;
      invoiceId: string | null;
      collectedById: string | null;
      createdAt: Date;
      client: { id: string; name: string; companyName: string | null };
      invoice: { id: string; invoiceNo: string } | null;
    }>
  >`
    SELECT
      p.*,
      json_build_object(
        'id', c."id",
        'name', c."name",
        'companyName', c."companyName"
      ) AS "client",
      CASE
        WHEN i."id" IS NULL THEN NULL
        ELSE json_build_object('id', i."id", 'invoiceNo', i."invoiceNo")
      END AS "invoice"
    FROM "Payment" p
    JOIN "Client" c ON c."id" = p."clientId"
    LEFT JOIN "Invoice" i ON i."id" = p."invoiceId"
    ORDER BY p."paymentDate" DESC
  `;
}

export async function getPaymentDetail(id: string) {
  const [payment] = await prisma.$queryRaw<
    Array<{
      id: string;
      receiptNo: string;
      paymentDate: Date;
      amount: { toString(): string };
      mode: string;
      transactionRef: string | null;
      notes: string | null;
      clientId: string;
      invoiceId: string | null;
      collectedById: string | null;
      createdAt: Date;
      client: { id: string; name: string; companyName: string | null };
      invoice: { id: string; invoiceNo: string; projectId: string | null } | null;
      project: { id: string; name: string; projectNo: string } | null;
    }>
  >`
    SELECT
      p.*,
      json_build_object(
        'id', c."id",
        'name', c."name",
        'companyName', c."companyName"
      ) AS "client",
      CASE
        WHEN i."id" IS NULL THEN NULL
        ELSE json_build_object(
          'id', i."id",
          'invoiceNo', i."invoiceNo",
          'projectId', i."projectId"
        )
      END AS "invoice",
      CASE
        WHEN pr."id" IS NULL THEN NULL
        ELSE json_build_object(
          'id', pr."id",
          'name', pr."name",
          'projectNo', pr."projectNo"
        )
      END AS "project"
    FROM "Payment" p
    JOIN "Client" c ON c."id" = p."clientId"
    LEFT JOIN "Invoice" i ON i."id" = p."invoiceId"
    LEFT JOIN "Project" pr ON pr."id" = i."projectId"
    WHERE p."id" = ${id}
    LIMIT 1
  `;

  return payment ?? null;
}

export async function getVendorsForList() {
  const vendors = await prisma.$queryRaw<
    Array<{
      id: string;
      name: string;
      contactName: string | null;
      phone: string | null;
      email: string | null;
      address: string | null;
      serviceType: string | null;
      paymentTerms: string | null;
      rating: number | null;
      remarks: string | null;
      status: string;
      createdAt: Date;
      updatedAt: Date;
    }>
  >`SELECT * FROM "Vendor" ORDER BY "createdAt" DESC`;
  const vendorIds = vendors.map((vendor) => vendor.id);
  const [tasks, bills] = vendorIds.length
    ? await Promise.all([
        prisma.$queryRaw<
          Array<{
            id: string;
            vendorId: string;
            title: string;
            status: string;
            createdAt: Date;
          }>
        >`SELECT "id", "vendorId", "title", "status", "createdAt" FROM "VendorTask" WHERE "vendorId" = ANY(${vendorIds})`,
        prisma.$queryRaw<
          Array<{
            id: string;
            vendorId: string;
            billNo: string | null;
            amount: unknown;
            balance: unknown;
            status: string;
            billDate: Date;
          }>
        >`SELECT "id", "vendorId", "billNo", "amount", "balance", "status", "billDate" FROM "VendorBill" WHERE "vendorId" = ANY(${vendorIds})`,
      ])
    : [[], []];

  return vendors.map((vendor) => ({
    ...vendor,
    tasks: tasks.filter((task) => task.vendorId === vendor.id),
    bills: bills.filter((bill) => bill.vendorId === vendor.id),
  }));
}

export async function getVendorsForSelect() {
  return prisma.$queryRaw<Array<{ id: string; name: string; serviceType: string | null }>>`
    SELECT "id", "name", "serviceType"
    FROM "Vendor"
    WHERE "status" = 'ACTIVE'
    ORDER BY "name" ASC
  `;
}

export async function getVendorDetail(id: string) {
  const [vendor] = await prisma.$queryRaw<
    Array<{
      id: string;
      name: string;
      contactName: string | null;
      phone: string | null;
      email: string | null;
      address: string | null;
      serviceType: string | null;
      paymentTerms: string | null;
      rating: number | null;
      remarks: string | null;
      status: string;
      createdAt: Date;
      updatedAt: Date;
    }>
  >`SELECT * FROM "Vendor" WHERE "id" = ${id} LIMIT 1`;

  if (!vendor) {
    return null;
  }

  const [tasks, bills, payments] = await Promise.all([
    prisma.$queryRaw<
      Array<{
        id: string;
        title: string;
        description: string | null;
        dueDate: Date | null;
        status: string;
        vendorId: string;
        projectId: string | null;
        createdAt: Date;
        updatedAt: Date;
      }>
    >`SELECT * FROM "VendorTask" WHERE "vendorId" = ${id} ORDER BY "createdAt" DESC`,
    prisma.$queryRaw<
      Array<{
        id: string;
        billNo: string | null;
        billDate: Date;
        dueDate: Date | null;
        amount: unknown;
        paidAmount: unknown;
        balance: unknown;
        status: string;
        notes: string | null;
        vendorId: string;
        projectId: string | null;
        createdAt: Date;
        updatedAt: Date;
      }>
    >`SELECT * FROM "VendorBill" WHERE "vendorId" = ${id} ORDER BY "billDate" DESC`,
    prisma.$queryRaw<
      Array<{
        id: string;
        paymentDate: Date;
        amount: unknown;
        mode: string;
        transactionRef: string | null;
        notes: string | null;
        vendorId: string;
        billId: string | null;
        createdAt: Date;
      }>
    >`SELECT * FROM "VendorPayment" WHERE "vendorId" = ${id} ORDER BY "paymentDate" DESC`,
  ]);

  return { ...vendor, tasks, bills, payments };
}

export async function getExpensesForList() {
  return prisma.$queryRaw<
    Array<{
      id: string;
      title: string;
      expenseDate: Date;
      amount: unknown;
      mode: string;
      notes: string | null;
      categoryId: string | null;
      projectId: string | null;
      createdAt: Date;
      category: { id: string; name: string } | null;
      project: { id: string; name: string } | null;
    }>
  >`
    SELECT
      e.*,
      CASE
        WHEN ec."id" IS NULL THEN NULL
        ELSE json_build_object('id', ec."id", 'name', ec."name")
      END AS "category",
      CASE
        WHEN p."id" IS NULL THEN NULL
        ELSE json_build_object('id', p."id", 'name', p."name")
      END AS "project"
    FROM "Expense" e
    LEFT JOIN "ExpenseCategory" ec ON ec."id" = e."categoryId"
    LEFT JOIN "Project" p ON p."id" = e."projectId"
    ORDER BY e."expenseDate" DESC
  `;
}

export async function getProjectProfitabilityReport() {
  const projects = await prisma.project.findMany({
    include: { client: true },
    orderBy: { createdAt: "desc" },
  });
  const projectIds = projects.map((project) => project.id);
  const [invoices, vendorBills, projectExpenses] = projectIds.length
    ? await Promise.all([
        prisma.$queryRaw<
          Array<{
            projectId: string | null;
            total: unknown;
            paidAmount: unknown;
          }>
        >`SELECT "projectId", "total", "paidAmount" FROM "Invoice" WHERE "projectId" = ANY(${projectIds})`,
        prisma.$queryRaw<
          Array<{
            projectId: string | null;
            amount: unknown;
          }>
        >`SELECT "projectId", "amount" FROM "VendorBill" WHERE "projectId" = ANY(${projectIds})`,
        prisma.$queryRaw<
          Array<{
            projectId: string | null;
            amount: unknown;
          }>
        >`SELECT "projectId", "amount" FROM "Expense" WHERE "projectId" = ANY(${projectIds})`,
      ])
    : [[], [], []];

  return projects.map((project) => {
    const projectInvoices = invoices.filter(
      (invoice) => invoice.projectId === project.id,
    );
    const projectVendorBills = vendorBills.filter(
      (bill) => bill.projectId === project.id,
    );
    const expensesForProject = projectExpenses.filter(
      (expense) => expense.projectId === project.id,
    );
    const invoiced = projectInvoices.reduce(
      (sum, invoice) => sum + Number(invoice.total),
      0,
    );
    const collected = projectInvoices.reduce(
      (sum, invoice) => sum + Number(invoice.paidAmount),
      0,
    );
    const vendorCosts = projectVendorBills.reduce(
      (sum, bill) => sum + Number(bill.amount),
      0,
    );
    const expenses = expensesForProject.reduce(
      (sum, expense) => sum + Number(expense.amount),
      0,
    );
    const totalCost = vendorCosts + expenses;

    return {
      id: project.id,
      projectNo: project.projectNo,
      name: project.name,
      client: project.client.name,
      invoiced,
      collected,
      vendorCosts,
      expenses,
      totalCost,
      profit: invoiced - totalCost,
    };
  });
}

export async function getSubscriptionPlansForList() {
  const plans = await prisma.$queryRaw<
    Array<{
      id: string;
      name: string;
      description: string | null;
      frequency: string;
      amount: unknown;
      isActive: boolean;
      createdAt: Date;
      updatedAt: Date;
    }>
  >`SELECT * FROM "SubscriptionPlan" ORDER BY "createdAt" DESC`;
  const planIds = plans.map((plan) => plan.id);
  const subscriptions = planIds.length
    ? await prisma.$queryRaw<
        Array<{
          id: string;
          planId: string | null;
          serviceName: string;
        }>
      >`SELECT "id", "planId", "serviceName" FROM "Subscription" WHERE "planId" = ANY(${planIds})`
    : [];

  return plans.map((plan) => ({
    ...plan,
    subscriptions: subscriptions.filter((subscription) => subscription.planId === plan.id),
  }));
}

export async function getSubscriptionsForList() {
  const subscriptions = await prisma.$queryRaw<
    Array<{
      id: string;
      serviceName: string;
      frequency: string;
      amount: unknown;
      startDate: Date;
      renewalDate: Date;
      status: string;
      autoInvoiceEnabled: boolean;
      notes: string | null;
      clientId: string;
      planId: string | null;
      createdAt: Date;
      updatedAt: Date;
      client: { id: string; name: string; companyName: string | null };
      plan: { id: string; name: string } | null;
    }>
  >`
    SELECT
      s.*,
      json_build_object('id', c."id", 'name', c."name", 'companyName', c."companyName") AS "client",
      CASE
        WHEN sp."id" IS NULL THEN NULL
        ELSE json_build_object('id', sp."id", 'name', sp."name")
      END AS "plan"
    FROM "Subscription" s
    JOIN "Client" c ON c."id" = s."clientId"
    LEFT JOIN "SubscriptionPlan" sp ON sp."id" = s."planId"
    ORDER BY s."renewalDate" ASC, s."createdAt" DESC
  `;
  const subscriptionIds = subscriptions.map((subscription) => subscription.id);
  const invoices = subscriptionIds.length
    ? await prisma.$queryRaw<
        Array<{
          id: string;
          subscriptionId: string | null;
          invoiceNo: string;
          invoiceDate: Date;
          total: unknown;
        }>
      >`SELECT "id", "subscriptionId", "invoiceNo", "invoiceDate", "total" FROM "Invoice" WHERE "subscriptionId" = ANY(${subscriptionIds})`
    : [];

  return subscriptions.map((subscription) => ({
    ...subscription,
    invoices: invoices.filter((invoice) => invoice.subscriptionId === subscription.id),
  }));
}

export async function getSubscriptionDetail(id: string) {
  const [subscription] = await prisma.$queryRaw<
    Array<{
      id: string;
      serviceName: string;
      frequency: string;
      amount: unknown;
      startDate: Date;
      renewalDate: Date;
      status: string;
      autoInvoiceEnabled: boolean;
      notes: string | null;
      clientId: string;
      planId: string | null;
      createdAt: Date;
      updatedAt: Date;
      client: { id: string; name: string; companyName: string | null; email: string | null };
      plan: { id: string; name: string } | null;
    }>
  >`
    SELECT
      s.*,
      json_build_object(
        'id', c."id",
        'name', c."name",
        'companyName', c."companyName",
        'email', c."email"
      ) AS "client",
      CASE
        WHEN sp."id" IS NULL THEN NULL
        ELSE json_build_object('id', sp."id", 'name', sp."name")
      END AS "plan"
    FROM "Subscription" s
    JOIN "Client" c ON c."id" = s."clientId"
    LEFT JOIN "SubscriptionPlan" sp ON sp."id" = s."planId"
    WHERE s."id" = ${id}
    LIMIT 1
  `;

  if (!subscription) {
    return null;
  }

  const [invoices, invoiceRuns, renewalNotifications] = await Promise.all([
    prisma.$queryRaw<
      Array<{
        id: string;
        invoiceNo: string;
        invoiceDate: Date;
        total: unknown;
        subscriptionId: string | null;
      }>
    >`SELECT "id", "invoiceNo", "invoiceDate", "total", "subscriptionId" FROM "Invoice" WHERE "subscriptionId" = ${id} ORDER BY "invoiceDate" DESC`,
    prisma.$queryRaw<
      Array<{
        id: string;
        subscriptionId: string;
        invoiceId: string | null;
        runDate: Date;
        notes: string | null;
      }>
    >`SELECT * FROM "SubscriptionInvoiceRun" WHERE "subscriptionId" = ${id} ORDER BY "runDate" DESC`,
    prisma.$queryRaw<
      Array<{
        id: string;
        subscriptionId: string;
        notifyOn: Date;
        channel: string;
        status: string;
        createdAt: Date;
      }>
    >`SELECT * FROM "RenewalNotification" WHERE "subscriptionId" = ${id} ORDER BY "notifyOn" ASC`,
  ]);

  return { ...subscription, invoices, invoiceRuns, renewalNotifications };
}

export async function getSubscriptionDashboard() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const soon = new Date(today);
  soon.setDate(soon.getDate() + 30);

  const [activeRows, expiringRows, recurringRows, subscriptions] =
    await Promise.all([
      prisma.$queryRaw<Array<{ count: number }>>`
        SELECT COUNT(*)::int AS "count" FROM "Subscription" WHERE "status" = 'ACTIVE'
      `,
      prisma.$queryRaw<Array<{ count: number }>>`
        SELECT COUNT(*)::int AS "count"
        FROM "Subscription"
        WHERE "status" = 'ACTIVE'
          AND "renewalDate" >= ${today}
          AND "renewalDate" <= ${soon}
      `,
      prisma.$queryRaw<Array<{ amount: unknown }>>`
        SELECT COALESCE(SUM("amount"), 0) AS "amount"
        FROM "Subscription"
        WHERE "status" = 'ACTIVE'
      `,
      prisma.$queryRaw<
        Array<{
          id: string;
          serviceName: string;
          renewalDate: Date;
          client: { id: string; name: string };
        }>
      >`
        SELECT
          s."id",
          s."serviceName",
          s."renewalDate",
          json_build_object('id', c."id", 'name', c."name") AS "client"
        FROM "Subscription" s
        JOIN "Client" c ON c."id" = s."clientId"
        WHERE s."renewalDate" <= ${soon}
        ORDER BY s."renewalDate" ASC
        LIMIT 8
      `,
    ]);

  return {
    activeCount: activeRows[0]?.count ?? 0,
    expiringCount: expiringRows[0]?.count ?? 0,
    recurringRevenue: Number(recurringRows[0]?.amount ?? 0),
    subscriptions,
  };
}

export async function getAccountsDashboard() {
  const [
    paymentSummary,
    invoiceSummary,
    expenseSummary,
    vendorBillSummary,
    vendorPaymentSummary,
    manualTransactions,
    accountSummaries,
  ] = await Promise.all([
    prisma.$queryRaw<Array<{ amount: unknown }>>`
      SELECT COALESCE(SUM("amount"), 0) AS "amount" FROM "Payment"
    `,
    prisma.$queryRaw<Array<{ total: unknown; balance: unknown }>>`
      SELECT
        COALESCE(SUM("total"), 0) AS "total",
        COALESCE(SUM("balance"), 0) AS "balance"
      FROM "Invoice"
      WHERE "status" <> 'CANCELLED'
    `,
    prisma.$queryRaw<Array<{ amount: unknown }>>`
      SELECT COALESCE(SUM("amount"), 0) AS "amount" FROM "Expense"
    `,
    prisma.$queryRaw<Array<{ amount: unknown; balance: unknown }>>`
      SELECT
        COALESCE(SUM("amount"), 0) AS "amount",
        COALESCE(SUM("balance"), 0) AS "balance"
      FROM "VendorBill"
      WHERE "status" <> 'CANCELLED'
    `,
    prisma.$queryRaw<Array<{ amount: unknown }>>`
      SELECT COALESCE(SUM("amount"), 0) AS "amount" FROM "VendorPayment"
    `,
    prisma.$queryRaw<
      Array<{
        id: string;
        transactionDate: Date;
        type: string;
        title: string;
        amount: unknown;
        notes: string | null;
        accountId: string;
        categoryId: string | null;
        createdAt: Date;
        account: { id: string; name: string };
        category: { id: string; name: string } | null;
      }>
    >`
      SELECT
        t.*,
        json_build_object('id', a."id", 'name', a."name") AS "account",
        CASE
          WHEN c."id" IS NULL THEN NULL
          ELSE json_build_object('id', c."id", 'name', c."name")
        END AS "category"
      FROM "AccountTransaction" t
      JOIN "CashBankAccount" a ON a."id" = t."accountId"
      LEFT JOIN "AccountCategory" c ON c."id" = t."categoryId"
      ORDER BY t."transactionDate" DESC
      LIMIT 8
    `,
    prisma.$queryRaw<
      Array<{
        id: string;
        name: string;
        type: string;
        balance: unknown;
        isActive: boolean;
      }>
    >`
      SELECT
        a."id",
        a."name",
        a."type",
        a."isActive",
        a."openingBalance" +
          COALESCE(SUM(
            CASE
              WHEN t."type" = 'INCOME' THEN t."amount"
              WHEN t."type" = 'EXPENSE' THEN -t."amount"
              ELSE t."amount"
            END
          ), 0) AS "balance"
      FROM "CashBankAccount" a
      LEFT JOIN "AccountTransaction" t ON t."accountId" = a."id"
      GROUP BY a."id"
      ORDER BY a."createdAt" DESC
    `,
  ]);

  const revenueCollected = Number(paymentSummary[0]?.amount ?? 0);
  const invoiced = Number(invoiceSummary[0]?.total ?? 0);
  const outstanding = Number(invoiceSummary[0]?.balance ?? 0);
  const expenseTotal = Number(expenseSummary[0]?.amount ?? 0);
  const vendorPayable = Number(vendorBillSummary[0]?.balance ?? 0);
  const vendorPaid = Number(vendorPaymentSummary[0]?.amount ?? 0);

  return {
    revenueCollected,
    invoiced,
    outstanding,
    expenseTotal,
    vendorPayable,
    vendorPaid,
    approximateProfit: revenueCollected - expenseTotal - vendorPaid,
    manualTransactions,
    accountSummaries: accountSummaries.map((account) => ({
      id: account.id,
      name: account.name,
      type: label(account.type),
      balance: Number(account.balance),
      isActive: account.isActive,
    })),
  };
}

export async function getAccountTransactionsForList() {
  return prisma.accountTransaction.findMany({
    include: { account: true, category: true },
    orderBy: { transactionDate: "desc" },
  });
}

export async function getCashBankAccountsForList() {
  return prisma.cashBankAccount.findMany({
    include: { transactions: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function getProfitLossReport() {
  const [payments, expenses, vendorPayments, manualIncome, manualExpenses] =
    await Promise.all([
      prisma.payment.aggregate({ _sum: { amount: true } }),
      prisma.expense.aggregate({ _sum: { amount: true } }),
      prisma.vendorPayment.aggregate({ _sum: { amount: true } }),
      prisma.accountTransaction.aggregate({
        _sum: { amount: true },
        where: { type: "INCOME" },
      }),
      prisma.accountTransaction.aggregate({
        _sum: { amount: true },
        where: { type: "EXPENSE" },
      }),
    ]);

  const revenue =
    Number(payments._sum.amount ?? 0) + Number(manualIncome._sum.amount ?? 0);
  const cost =
    Number(expenses._sum.amount ?? 0) +
    Number(vendorPayments._sum.amount ?? 0) +
    Number(manualExpenses._sum.amount ?? 0);

  return {
    revenue,
    operatingExpenses: Number(expenses._sum.amount ?? 0),
    vendorPayments: Number(vendorPayments._sum.amount ?? 0),
    manualIncome: Number(manualIncome._sum.amount ?? 0),
    manualExpenses: Number(manualExpenses._sum.amount ?? 0),
    cost,
    profit: revenue - cost,
  };
}

export async function getOutstandingReport() {
  const [invoices, vendorBills] = await Promise.all([
    prisma.invoice.findMany({
      include: { client: true },
      where: {
        balance: { gt: 0 },
        status: { notIn: ["CANCELLED"] },
      },
      orderBy: { dueDate: "asc" },
    }),
    prisma.vendorBill.findMany({
      include: { vendor: true },
      where: {
        balance: { gt: 0 },
        status: { notIn: ["CANCELLED"] },
      },
      orderBy: { dueDate: "asc" },
    }),
  ]);

  return { invoices, vendorBills };
}

export async function getEmployeesForList() {
  return prisma.employee.findMany({
    include: {
      salaryRecords: true,
      advances: true,
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getEmployeeDetail(id: string) {
  return prisma.employee.findUnique({
    where: { id },
    include: {
      salaryRecords: { orderBy: { salaryMonth: "desc" } },
      advances: { orderBy: { advanceDate: "desc" } },
      salaryStructures: { orderBy: { effectiveFrom: "desc" } },
    },
  });
}

export async function getSalaryRecordsForList() {
  const records = await prisma.$queryRaw<
    Array<{
      id: string;
      employeeId: string;
      salaryMonth: string;
      baseSalary: unknown;
      allowances: unknown;
      deductions: unknown;
      advance: unknown;
      netPayable: unknown;
      paidAmount: unknown;
      status: string;
      notes: string | null;
      createdAt: Date;
      updatedAt: Date;
      employee: {
        id: string;
        name: string;
        role: string | null;
        bankName: string | null;
        bankAccountNo: string | null;
      };
    }>
  >`
    SELECT
      sr.*,
      json_build_object(
        'id', e."id",
        'name', e."name",
        'role', e."role",
        'bankName', e."bankName",
        'bankAccountNo', e."bankAccountNo"
      ) AS "employee"
    FROM "SalaryRecord" sr
    JOIN "Employee" e ON e."id" = sr."employeeId"
    ORDER BY sr."salaryMonth" DESC, sr."createdAt" DESC
  `;
  const recordIds = records.map((record) => record.id);
  const payments = recordIds.length
    ? await prisma.$queryRaw<
        Array<{
          id: string;
          salaryRecordId: string;
          paymentDate: Date;
          amount: unknown;
          mode: string;
          transactionRef: string | null;
          notes: string | null;
          createdAt: Date;
        }>
      >`SELECT * FROM "SalaryPayment" WHERE "salaryRecordId" = ANY(${recordIds}) ORDER BY "paymentDate" DESC`
    : [];

  return records.map((record) => ({
    ...record,
    payments: payments.filter((payment) => payment.salaryRecordId === record.id),
  }));
}

export async function getSalaryRecordDetail(id: string) {
  const [record] = await prisma.$queryRaw<
    Array<{
      id: string;
      employeeId: string;
      salaryMonth: string;
      baseSalary: unknown;
      allowances: unknown;
      deductions: unknown;
      advance: unknown;
      netPayable: unknown;
      paidAmount: unknown;
      status: string;
      notes: string | null;
      createdAt: Date;
      updatedAt: Date;
      employee: {
        id: string;
        name: string;
        role: string | null;
        bankName: string | null;
        bankAccountNo: string | null;
      };
    }>
  >`
    SELECT
      sr.*,
      json_build_object(
        'id', e."id",
        'name', e."name",
        'role', e."role",
        'bankName', e."bankName",
        'bankAccountNo', e."bankAccountNo"
      ) AS "employee"
    FROM "SalaryRecord" sr
    JOIN "Employee" e ON e."id" = sr."employeeId"
    WHERE sr."id" = ${id}
    LIMIT 1
  `;

  if (!record) {
    return null;
  }

  const payments = await prisma.$queryRaw<
    Array<{
      id: string;
      salaryRecordId: string;
      paymentDate: Date;
      amount: unknown;
      mode: string;
      transactionRef: string | null;
      notes: string | null;
      createdAt: Date;
    }>
  >`SELECT * FROM "SalaryPayment" WHERE "salaryRecordId" = ${id} ORDER BY "paymentDate" DESC`;

  return { ...record, payments };
}

export async function getSalaryAdvancesForList() {
  return prisma.$queryRaw<
    Array<{
      id: string;
      employeeId: string;
      advanceDate: Date;
      amount: unknown;
      notes: string | null;
      createdAt: Date;
      employee: { id: string; name: string };
    }>
  >`
    SELECT
      sa.*,
      json_build_object('id', e."id", 'name', e."name") AS "employee"
    FROM "SalaryAdvance" sa
    JOIN "Employee" e ON e."id" = sa."employeeId"
    ORDER BY sa."advanceDate" DESC
  `;
}

export async function getSalaryReport() {
  const [records, advances, payments] = await Promise.all([
    prisma.$queryRaw<
      Array<{
        id: string;
        employeeId: string;
        salaryMonth: string;
        netPayable: unknown;
        paidAmount: unknown;
        employee: { id: string; name: string };
      }>
    >`
      SELECT
        sr."id",
        sr."employeeId",
        sr."salaryMonth",
        sr."netPayable",
        sr."paidAmount",
        json_build_object('id', e."id", 'name', e."name") AS "employee"
      FROM "SalaryRecord" sr
      JOIN "Employee" e ON e."id" = sr."employeeId"
    `,
    prisma.$queryRaw<
      Array<{
        id: string;
        employeeId: string;
        advanceDate: Date;
        amount: unknown;
        notes: string | null;
        createdAt: Date;
        employee: { id: string; name: string };
      }>
    >`
      SELECT
        sa.*,
        json_build_object('id', e."id", 'name', e."name") AS "employee"
      FROM "SalaryAdvance" sa
      JOIN "Employee" e ON e."id" = sa."employeeId"
    `,
    prisma.$queryRaw<
      Array<{
        id: string;
        salaryRecordId: string;
        paymentDate: Date;
        amount: unknown;
        mode: string;
        transactionRef: string | null;
        notes: string | null;
        createdAt: Date;
        salaryRecord: {
          id: string;
          salaryMonth: string;
          employee: { id: string; name: string };
        };
      }>
    >`
      SELECT
        sp.*,
        json_build_object(
          'id', sr."id",
          'salaryMonth', sr."salaryMonth",
          'employee', json_build_object('id', e."id", 'name', e."name")
        ) AS "salaryRecord"
      FROM "SalaryPayment" sp
      JOIN "SalaryRecord" sr ON sr."id" = sp."salaryRecordId"
      JOIN "Employee" e ON e."id" = sr."employeeId"
      ORDER BY sp."paymentDate" DESC
    `,
  ]);

  const payable = records.reduce(
    (sum, record) => sum + Number(record.netPayable) - Number(record.paidAmount),
    0,
  );
  const paid = payments.reduce((sum, payment) => sum + Number(payment.amount), 0);
  const advanced = advances.reduce((sum, advance) => sum + Number(advance.amount), 0);

  return {
    records,
    advances,
    payments,
    payable,
    paid,
    advanced,
  };
}

export async function getNotificationsForList() {
  return prisma.$queryRaw<
    Array<{
      id: string;
      type: string;
      status: string;
      title: string;
      message: string;
      dueAt: Date | null;
      entity: string | null;
      entityId: string | null;
      userId: string | null;
      createdAt: Date;
      readAt: Date | null;
    }>
  >`
    SELECT
      "id",
      "type",
      "status",
      "title",
      "message",
      "dueAt",
      "entity",
      "entityId",
      "userId",
      "createdAt",
      "readAt"
    FROM "Notification"
    ORDER BY
      CASE "status"
        WHEN 'UNREAD' THEN 0
        WHEN 'READ' THEN 1
        ELSE 2
      END,
      "createdAt" DESC
    LIMIT 100
  `;
}

export async function getNotificationDashboard() {
  const [summary] = await prisma.$queryRaw<
    Array<{
      unread: number;
      dueToday: number;
      automationRuns: number;
    }>
  >`
    SELECT
      (SELECT COUNT(*)::int FROM "Notification" WHERE "status" = 'UNREAD') AS "unread",
      (
        SELECT COUNT(*)::int
        FROM "Notification"
        WHERE "status" = 'UNREAD'
          AND "dueAt" <= NOW()
      ) AS "dueToday",
      (SELECT COUNT(*)::int FROM "AutomationLog") AS "automationRuns"
  `;

  return summary ?? { unread: 0, dueToday: 0, automationRuns: 0 };
}

export async function getReminderSettingsForList() {
  return prisma.$queryRaw<
    Array<{
      id: string;
      type: string;
      channel: string;
      enabled: boolean;
      daysBefore: number;
      hour: number;
      createdAt: Date;
      updatedAt: Date;
    }>
  >`
    SELECT
      "id",
      "type",
      "channel",
      "enabled",
      "daysBefore",
      "hour",
      "createdAt",
      "updatedAt"
    FROM "ReminderSetting"
    ORDER BY "type" ASC
  `;
}

export async function getAutomationLogsForList() {
  return prisma.$queryRaw<
    Array<{
      id: string;
      jobName: string;
      status: string;
      message: string;
      createdAt: Date;
    }>
  >`
    SELECT
      "id",
      "jobName",
      "status",
      "message",
      "createdAt"
    FROM "AutomationLog"
    ORDER BY "createdAt" DESC
    LIMIT 50
  `;
}

export async function getBusinessDocumentsForList() {
  const documents = await prisma.$queryRaw<
    Array<{
      id: string;
      documentNo: string;
      type: string;
      status: string;
      title: string;
      subject: string | null;
      documentDate: Date;
      validUntil: Date | null;
      subtotal: unknown;
      discount: unknown;
      tax: unknown;
      total: unknown;
      terms: string | null;
      notes: string | null;
      clientId: string;
      projectId: string | null;
      createdAt: Date;
      updatedAt: Date;
      client: {
        id: string;
        name: string;
        companyName: string | null;
        email: string | null;
        phone: string | null;
        address: string | null;
      };
      project: { id: string; name: string } | null;
    }>
  >`
    SELECT
      d.*,
      json_build_object(
        'id', c."id",
        'name', c."name",
        'companyName', c."companyName",
        'email', c."email",
        'phone', c."phone",
        'address', c."address"
      ) AS "client",
      CASE
        WHEN p."id" IS NULL THEN NULL
        ELSE json_build_object('id', p."id", 'name', p."name")
      END AS "project"
    FROM "BusinessDocument" d
    JOIN "Client" c ON c."id" = d."clientId"
    LEFT JOIN "Project" p ON p."id" = d."projectId"
    ORDER BY d."createdAt" DESC
  `;
  const documentIds = documents.map((document) => document.id);
  const items = documentIds.length
    ? await prisma.$queryRaw<
        Array<{
          id: string;
          documentId: string;
          description: string;
          quantity: unknown;
          rate: unknown;
          amount: unknown;
          createdAt: Date;
        }>
      >`SELECT * FROM "BusinessDocumentItem" WHERE "documentId" = ANY(${documentIds}) ORDER BY "createdAt" ASC`
    : [];

  return documents.map((document) => ({
    ...document,
    items: items.filter((item) => item.documentId === document.id),
  }));
}

export async function getBusinessDocumentDetail(id: string) {
  const [document] = await prisma.$queryRaw<
    Array<{
      id: string;
      documentNo: string;
      type: string;
      status: string;
      title: string;
      subject: string | null;
      documentDate: Date;
      validUntil: Date | null;
      subtotal: unknown;
      discount: unknown;
      tax: unknown;
      total: unknown;
      terms: string | null;
      notes: string | null;
      clientId: string;
      projectId: string | null;
      createdAt: Date;
      updatedAt: Date;
      client: {
        id: string;
        name: string;
        companyName: string | null;
        email: string | null;
        phone: string | null;
        address: string | null;
      };
      project: { id: string; name: string } | null;
    }>
  >`
    SELECT
      d.*,
      json_build_object(
        'id', c."id",
        'name', c."name",
        'companyName', c."companyName",
        'email', c."email",
        'phone', c."phone",
        'address', c."address"
      ) AS "client",
      CASE
        WHEN p."id" IS NULL THEN NULL
        ELSE json_build_object('id', p."id", 'name', p."name")
      END AS "project"
    FROM "BusinessDocument" d
    JOIN "Client" c ON c."id" = d."clientId"
    LEFT JOIN "Project" p ON p."id" = d."projectId"
    WHERE d."id" = ${id}
    LIMIT 1
  `;

  if (!document) {
    return null;
  }

  const items = await prisma.$queryRaw<
    Array<{
      id: string;
      documentId: string;
      description: string;
      quantity: unknown;
      rate: unknown;
      amount: unknown;
      createdAt: Date;
    }>
  >`SELECT * FROM "BusinessDocumentItem" WHERE "documentId" = ${id} ORDER BY "createdAt" ASC`;

  return { ...document, items };
}

export async function getDocumentDashboard() {
  const [summary] = await prisma.$queryRaw<
    Array<{
      total: number;
      accepted: number;
      sent: number;
      value: unknown;
    }>
  >`
    SELECT
      COUNT(*)::int AS "total",
      COUNT(*) FILTER (WHERE "status" = 'ACCEPTED')::int AS "accepted",
      COUNT(*) FILTER (WHERE "status" = 'SENT')::int AS "sent",
      COALESCE(SUM("total"), 0) AS "value"
    FROM "BusinessDocument"
  `;

  return {
    total: summary?.total ?? 0,
    accepted: summary?.accepted ?? 0,
    sent: summary?.sent ?? 0,
    value: Number(summary?.value ?? 0),
  };
}

export async function getUsersForList() {
  return prisma.user.findMany({
    include: {
      activities: { take: 5, orderBy: { createdAt: "desc" } },
      assignedTasks: true,
      followUps: true,
    },
    orderBy: [{ isActive: "desc" }, { createdAt: "desc" }],
  });
}

export async function getUsersForSelect() {
  return prisma.$queryRaw<Array<{ id: string; name: string; role: string }>>`
    SELECT "id", "name", "role"
    FROM "User"
    WHERE "isActive" = true
    ORDER BY "name" ASC
  `;
}

export async function getUserDetail(id: string) {
  return prisma.user.findUnique({
    where: { id },
    include: {
      activities: { take: 25, orderBy: { createdAt: "desc" } },
      clients: { take: 10, orderBy: { createdAt: "desc" } },
      managedProjects: { take: 10, orderBy: { createdAt: "desc" } },
      assignedTasks: { take: 10, orderBy: { createdAt: "desc" } },
      followUps: { take: 10, orderBy: { scheduledAt: "desc" } },
    },
  });
}

export async function getUserDashboard() {
  const [total, active, inactive, admins] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { isActive: true } }),
    prisma.user.count({ where: { isActive: false } }),
    prisma.user.count({ where: { role: { in: ["SUPER_ADMIN", "ADMIN"] } } }),
  ]);

  return { total, active, inactive, admins };
}

export async function getAppSettingsMap() {
  const settings = await prisma.$queryRaw<
    Array<{
      id: string;
      key: string;
      value: string;
      group: string;
      label: string | null;
      createdAt: Date;
      updatedAt: Date;
    }>
  >`
    SELECT
      "id",
      "key",
      "value",
      "group",
      "label",
      "createdAt",
      "updatedAt"
    FROM "AppSetting"
    ORDER BY "group" ASC, "key" ASC
  `;

  return Object.fromEntries(settings.map((setting) => [setting.key, setting.value]));
}

export async function getAuditLogsForList() {
  return prisma.$queryRaw<
    Array<{
      id: string;
      actorId: string | null;
      action: string;
      entity: string;
      entityId: string | null;
      metadata: unknown;
      createdAt: Date;
      actor: {
        id: string;
        name: string;
        email: string;
        role: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
      } | null;
    }>
  >`
    SELECT
      al."id",
      al."actorId",
      al."action",
      al."entity",
      al."entityId",
      al."metadata",
      al."createdAt",
      CASE
        WHEN u."id" IS NULL THEN NULL
        ELSE json_build_object(
          'id', u."id",
          'name', u."name",
          'email', u."email",
          'role', u."role",
          'isActive', u."isActive",
          'createdAt', u."createdAt",
          'updatedAt', u."updatedAt"
        )
      END AS "actor"
    FROM "ActivityLog" al
    LEFT JOIN "User" u ON u."id" = al."actorId"
    ORDER BY al."createdAt" DESC
    LIMIT 150
  `;
}

export async function getSystemReadiness() {
  const [settings, summary] = await Promise.all([
    prisma.$queryRaw<Array<{ key: string; value: string }>>`
      SELECT "key", "value"
      FROM "AppSetting"
    `,
    prisma.$queryRaw<
      Array<{
        users: number;
        invoices: number;
        automationRuns: number;
      }>
    >`
      SELECT
        (SELECT COUNT(*)::int FROM "User" WHERE "isActive" = true) AS "users",
        (SELECT COUNT(*)::int FROM "Invoice") AS "invoices",
        (SELECT COUNT(*)::int FROM "AutomationLog") AS "automationRuns"
    `,
  ]);
  const totals = summary[0];
  const users = totals?.users ?? 0;
  const invoices = totals?.invoices ?? 0;
  const automationRuns = totals?.automationRuns ?? 0;
  const settingMap = new Map(settings.map((setting) => [setting.key, setting.value]));
  const hasValue = (key: string) => Boolean(settingMap.get(key)?.trim());

  return [
    {
      item: "Database connected",
      status: true,
      note: "Prisma query completed successfully.",
    },
    {
      item: "Active admin/user login exists",
      status: users > 0,
      note: `${users} active user${users === 1 ? "" : "s"} available.`,
    },
    {
      item: "Company profile configured",
      status: hasValue("company.name") && hasValue("company.email"),
      note: "Company name and email are used across documents.",
    },
    {
      item: "Bank/payment details configured",
      status: hasValue("bank.upiId") || hasValue("bank.accountNo"),
      note: "Used in invoice and document payment instructions.",
    },
    {
      item: "Automation route configured",
      status: hasValue("deployment.automationBaseUrl") || Boolean(process.env.AUTOMATION_BASE_URL),
      note: "Required before wiring cron jobs outside the app.",
    },
    {
      item: "Automation secret available",
      status: Boolean(process.env.AUTOMATION_SECRET),
      note: "Protects the automation API in production.",
    },
    {
      item: "Operational records created",
      status: invoices > 0,
      note: `${invoices} invoice${invoices === 1 ? "" : "s"} found.`,
    },
    {
      item: "Automation has run",
      status: automationRuns > 0,
      note: `${automationRuns} automation log${automationRuns === 1 ? "" : "s"} found.`,
    },
  ];
}

export async function getGeneralReminderCategoriesForList() {
  return prisma.$queryRaw<
    Array<{
      id: string;
      name: string;
      type: string | null;
      description: string | null;
      defaultNotificationDays: number;
      defaultFrequency: string;
      createdAt: Date;
      updatedAt: Date;
      reminders: Array<{ id: string }>;
    }>
  >`
    SELECT
      grc."id",
      grc."name",
      grc."type",
      grc."description",
      grc."defaultNotificationDays",
      grc."defaultFrequency",
      grc."createdAt",
      grc."updatedAt",
      COALESCE(
        json_agg(json_build_object('id', gr."id")) FILTER (WHERE gr."id" IS NOT NULL),
        '[]'::json
      ) AS "reminders"
    FROM "GeneralReminderCategory" grc
    LEFT JOIN "GeneralReminder" gr ON gr."categoryId" = grc."id"
    GROUP BY grc."id"
    ORDER BY grc."name" ASC
  `;
}

export async function getGeneralRemindersForList() {
  return prisma.$queryRaw<
    Array<{
      id: string;
      name: string;
      type: string | null;
      link: string | null;
      username: string | null;
      passwordCipher: string | null;
      expiryDate: Date;
      notificationDays: number;
      frequency: string;
      notes: string | null;
      isActive: boolean;
      lastNotifiedAt: Date | null;
      categoryId: string;
      createdAt: Date;
      updatedAt: Date;
      category: {
        id: string;
        name: string;
        type: string | null;
        description: string | null;
        defaultNotificationDays: number;
        defaultFrequency: string;
        createdAt: Date;
        updatedAt: Date;
      };
    }>
  >`
    SELECT
      gr."id",
      gr."name",
      gr."type",
      gr."link",
      gr."username",
      gr."passwordCipher",
      gr."expiryDate",
      gr."notificationDays",
      gr."frequency",
      gr."notes",
      gr."isActive",
      gr."lastNotifiedAt",
      gr."categoryId",
      gr."createdAt",
      gr."updatedAt",
      json_build_object(
        'id', grc."id",
        'name', grc."name",
        'type', grc."type",
        'description', grc."description",
        'defaultNotificationDays', grc."defaultNotificationDays",
        'defaultFrequency', grc."defaultFrequency",
        'createdAt', grc."createdAt",
        'updatedAt', grc."updatedAt"
      ) AS "category"
    FROM "GeneralReminder" gr
    JOIN "GeneralReminderCategory" grc ON grc."id" = gr."categoryId"
    ORDER BY gr."expiryDate" ASC, gr."createdAt" DESC
  `;
}

export async function getGeneralReminderDetail(id: string) {
  const [reminder] = await prisma.$queryRaw<
    Array<{
      id: string;
      name: string;
      type: string | null;
      link: string | null;
      username: string | null;
      passwordCipher: string | null;
      expiryDate: Date;
      notificationDays: number;
      frequency: string;
      notes: string | null;
      isActive: boolean;
      lastNotifiedAt: Date | null;
      categoryId: string;
      createdAt: Date;
      updatedAt: Date;
      category: {
        id: string;
        name: string;
        type: string | null;
        description: string | null;
        defaultNotificationDays: number;
        defaultFrequency: string;
        createdAt: Date;
        updatedAt: Date;
      };
    }>
  >`
    SELECT
      gr."id",
      gr."name",
      gr."type",
      gr."link",
      gr."username",
      gr."passwordCipher",
      gr."expiryDate",
      gr."notificationDays",
      gr."frequency",
      gr."notes",
      gr."isActive",
      gr."lastNotifiedAt",
      gr."categoryId",
      gr."createdAt",
      gr."updatedAt",
      json_build_object(
        'id', grc."id",
        'name', grc."name",
        'type', grc."type",
        'description', grc."description",
        'defaultNotificationDays', grc."defaultNotificationDays",
        'defaultFrequency', grc."defaultFrequency",
        'createdAt', grc."createdAt",
        'updatedAt', grc."updatedAt"
      ) AS "category"
    FROM "GeneralReminder" gr
    JOIN "GeneralReminderCategory" grc ON grc."id" = gr."categoryId"
    WHERE gr."id" = ${id}
    LIMIT 1
  `;

  if (!reminder) {
    return null;
  }

  return {
    ...reminder,
    password: decryptSecret(reminder.passwordCipher),
  };
}

export async function getGeneralReminderDashboard() {
  const [summary] = await prisma.$queryRaw<
    Array<{
      active: number;
      expiring: number;
      expired: number;
      categories: number;
    }>
  >`
    SELECT
      (SELECT COUNT(*)::int FROM "GeneralReminder" WHERE "isActive" = true) AS "active",
      (
        SELECT COUNT(*)::int
        FROM "GeneralReminder"
        WHERE "isActive" = true
          AND "expiryDate" >= date_trunc('day', NOW())
          AND "expiryDate" <= date_trunc('day', NOW()) + INTERVAL '30 days'
      ) AS "expiring",
      (
        SELECT COUNT(*)::int
        FROM "GeneralReminder"
        WHERE "isActive" = true
          AND "expiryDate" < date_trunc('day', NOW())
      ) AS "expired",
      (SELECT COUNT(*)::int FROM "GeneralReminderCategory") AS "categories"
  `;

  return summary ?? { active: 0, expiring: 0, expired: 0, categories: 0 };
}

export async function getPasswordVaultItemsForList() {
  return prisma.$queryRaw<
    Array<{
      id: string;
      name: string;
      type: string | null;
      link: string | null;
      username: string;
      passwordCipher: string;
      notes: string | null;
      isActive: boolean;
      createdAt: Date;
      updatedAt: Date;
    }>
  >`SELECT * FROM "PasswordVaultItem" ORDER BY "isActive" DESC, "createdAt" DESC`;
}

export async function getPasswordVaultItemDetail(id: string) {
  const [item] = await prisma.$queryRaw<
    Array<{
      id: string;
      name: string;
      type: string | null;
      link: string | null;
      username: string;
      passwordCipher: string;
      notes: string | null;
      isActive: boolean;
      createdAt: Date;
      updatedAt: Date;
    }>
  >`SELECT * FROM "PasswordVaultItem" WHERE "id" = ${id} LIMIT 1`;

  if (!item) {
    return null;
  }

  return {
    ...item,
    password: decryptSecret(item.passwordCipher),
  };
}

export async function getPasswordVaultDashboard() {
  const [summary] = await prisma.$queryRaw<
    Array<{ total: number; active: number; inactive: number }>
  >`
    SELECT
      COUNT(*)::int AS "total",
      COUNT(*) FILTER (WHERE "isActive" = true)::int AS "active",
      COUNT(*) FILTER (WHERE "isActive" = false)::int AS "inactive"
    FROM "PasswordVaultItem"
  `;

  return summary ?? { total: 0, active: 0, inactive: 0 };
}

export async function getIncomeCategoriesForList() {
  return prisma.incomeCategory.findMany({
    orderBy: [{ type: "asc" }, { name: "asc" }],
  });
}

export { formatDate, formatTime, label };
