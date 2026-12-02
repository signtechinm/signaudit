import { z } from "zod";

export const clientSchema = z.object({
  name: z.string().min(2, "Client name is required"),
  companyName: z.string().optional(),
  email: z.string().email("Enter a valid email").optional().or(z.literal("")),
  phone: z.string().min(7, "Phone number is required"),
  contactName: z.string().min(2, "Contact person is required"),
  taxNumber: z.string().optional(),
  type: z.enum(["ONE_TIME", "SUBSCRIPTION", "RETAINER", "RECURRING", "LEAD"]),
  status: z.enum(["LEAD", "ACTIVE", "INACTIVE", "BLOCKED"]),
  notes: z.string().optional(),
});

export const projectSchema = z
  .object({
    projectNo: z.string().optional(),
    name: z.string().min(2, "Project name is required"),
    clientName: z.string().optional(),
    type: z.string().min(2, "Project type is required"),
    status: z.enum([
      "PLANNED",
      "ACTIVE",
      "WAITING_FOR_CLIENT",
      "WAITING_FOR_VENDOR",
      "COMPLETED",
      "CANCELLED",
      "ON_HOLD",
    ]),
    expectedEnd: z.string().optional(),
    budget: z.string().optional(),
    managerId: z.string().optional(),
    vendorName: z.string().optional(),
    description: z.string().optional(),
  })
  .refine(
    (value) => Boolean(value.clientName?.trim() || value.vendorName?.trim()),
    {
      message: "Select either a client or a vendor",
      path: ["clientName"],
    },
  );

export const taskSchema = z.object({
  title: z.string().min(2, "Task title is required"),
  projectId: z.string().optional(),
  projectName: z.string().optional(),
  clientName: z.string().optional(),
  priority: z.enum(["LOW", "NORMAL", "HIGH", "URGENT"]),
  status: z.enum(["PENDING", "IN_PROGRESS", "WAITING", "COMPLETED", "CANCELLED"]),
  dueDate: z.string().optional(),
  assigneeName: z.string().optional(),
  description: z.string().optional(),
});

export const followUpSchema = z.object({
  clientName: z.string().min(2, "Client name is required"),
  type: z.enum(["CALL", "WHATSAPP", "EMAIL", "MEETING", "VISIT"]),
  scheduledAt: z.string().min(1, "Schedule date and time is required"),
  assigneeName: z.string().optional(),
  notes: z.string().optional(),
});

export const invoiceSchema = z.object({
  clientName: z.string().min(2, "Client name is required"),
  projectName: z.string().optional(),
  invoiceDate: z.string().min(1, "Invoice date is required"),
  dueDate: z.string().optional(),
  discount: z.string().optional(),
  tax: z.string().optional(),
  notes: z.string().optional(),
});

export const paymentSchema = z.object({
  projectId: z.string().min(1, "Project is required"),
  invoiceNo: z.string().optional(),
  paymentDate: z.string().min(1, "Payment date is required"),
  amount: z.string().min(1, "Payment amount is required"),
  mode: z.enum(["CASH", "BANK_TRANSFER", "UPI", "CARD", "CHEQUE", "GATEWAY"]),
  transactionRef: z.string().optional(),
  notes: z.string().optional(),
});

export const vendorSchema = z.object({
  name: z.string().min(2, "Vendor name is required"),
  contactName: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email("Enter a valid email").optional().or(z.literal("")),
  serviceType: z.string().optional(),
  paymentTerms: z.string().optional(),
  status: z.enum(["ACTIVE", "INACTIVE", "BLOCKED"]),
  remarks: z.string().optional(),
});

export const expenseSchema = z.object({
  title: z.string().min(2, "Expense title is required"),
  categoryName: z.string().optional(),
  projectName: z.string().optional(),
  expenseDate: z.string().min(1, "Expense date is required"),
  amount: z.string().min(1, "Amount is required"),
  mode: z.enum(["CASH", "BANK_TRANSFER", "UPI", "CARD", "CHEQUE", "GATEWAY"]),
  notes: z.string().optional(),
});

export const invoiceEmailSchema = z.object({
  invoiceId: z.string().min(1),
  sentTo: z.string().email("Enter a valid email"),
  subject: z.string().min(2, "Subject is required"),
  body: z.string().optional(),
});

export const vendorTaskSchema = z.object({
  vendorName: z.string().min(2, "Vendor name is required"),
  projectName: z.string().optional(),
  title: z.string().min(2, "Task title is required"),
  dueDate: z.string().optional(),
  status: z.enum(["PENDING", "IN_PROGRESS", "DELIVERED", "CANCELLED"]),
  description: z.string().optional(),
});

export const vendorBillSchema = z.object({
  vendorName: z.string().min(2, "Vendor name is required"),
  projectName: z.string().optional(),
  billNo: z.string().optional(),
  billDate: z.string().min(1, "Bill date is required"),
  dueDate: z.string().optional(),
  amount: z.string().min(1, "Amount is required"),
  notes: z.string().optional(),
});

export const vendorPaymentSchema = z.object({
  vendorName: z.string().min(2, "Vendor name is required"),
  billNo: z.string().optional(),
  paymentDate: z.string().min(1, "Payment date is required"),
  amount: z.string().min(1, "Amount is required"),
  mode: z.enum(["CASH", "BANK_TRANSFER", "UPI", "CARD", "CHEQUE", "GATEWAY"]),
  transactionRef: z.string().optional(),
  notes: z.string().optional(),
});

export const subscriptionPlanSchema = z.object({
  name: z.string().min(2, "Plan name is required"),
  description: z.string().optional(),
  frequency: z.enum(["MONTHLY", "QUARTERLY", "YEARLY", "CUSTOM"]),
  amount: z.string().min(1, "Amount is required"),
  isActive: z.enum(["true", "false"]),
});

export const subscriptionSchema = z.object({
  clientName: z.string().min(2, "Client name is required"),
  planName: z.string().optional(),
  serviceName: z.string().min(2, "Service name is required"),
  frequency: z.enum(["MONTHLY", "QUARTERLY", "YEARLY", "CUSTOM"]),
  amount: z.string().min(1, "Amount is required"),
  startDate: z.string().min(1, "Start date is required"),
  renewalDate: z.string().min(1, "Renewal date is required"),
  status: z.enum(["ACTIVE", "PAUSED", "CANCELLED", "EXPIRED"]),
  autoInvoiceEnabled: z.enum(["true", "false"]),
  notes: z.string().optional(),
});

export const cashBankAccountSchema = z.object({
  name: z.string().min(2, "Account name is required"),
  type: z.enum(["CASH", "BANK", "UPI", "GATEWAY", "OTHER"]),
  openingBalance: z.string().optional(),
  isActive: z.enum(["true", "false"]),
});

export const accountTransactionSchema = z.object({
  accountName: z.string().min(2, "Account name is required"),
  categoryName: z.string().optional(),
  transactionDate: z.string().min(1, "Transaction date is required"),
  type: z.enum(["INCOME", "EXPENSE", "TRANSFER", "ADJUSTMENT"]),
  title: z.string().min(2, "Title is required"),
  amount: z.string().min(1, "Amount is required"),
  notes: z.string().optional(),
});

export const incomeCategorySchema = z.object({
  name: z.string().trim().min(2, "Category name is required"),
  type: z.enum(["DELIVERY", "PICKUP", "BOTH", "OTHER"]),
});

export const employeeSchema = z.object({
  name: z.string().min(2, "Employee name is required"),
  role: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email("Enter a valid email").optional().or(z.literal("")),
  joiningDate: z.string().optional(),
  salaryType: z.enum(["MONTHLY", "DAILY", "HOURLY", "CONTRACT"]),
  baseSalary: z.string().min(1, "Base salary is required"),
  bankName: z.string().optional(),
  bankAccountNo: z.string().optional(),
  bankIfsc: z.string().optional(),
  status: z.enum(["ACTIVE", "INACTIVE", "LEFT"]),
});

export const salaryRecordSchema = z.object({
  employeeName: z.string().min(2, "Employee name is required"),
  salaryMonth: z.string().min(1, "Salary month is required"),
  baseSalary: z.string().min(1, "Base salary is required"),
  allowances: z.string().optional(),
  deductions: z.string().optional(),
  advance: z.string().optional(),
  notes: z.string().optional(),
});

export const salaryAdvanceSchema = z.object({
  employeeName: z.string().min(2, "Employee name is required"),
  advanceDate: z.string().min(1, "Advance date is required"),
  amount: z.string().min(1, "Amount is required"),
  notes: z.string().optional(),
});

export const salaryPaymentSchema = z.object({
  salaryRecordId: z.string().min(1),
  paymentDate: z.string().min(1, "Payment date is required"),
  amount: z.string().min(1, "Amount is required"),
  mode: z.enum(["CASH", "BANK_TRANSFER", "UPI", "CARD", "CHEQUE", "GATEWAY"]),
  transactionRef: z.string().optional(),
  notes: z.string().optional(),
});

export const reminderSettingSchema = z.object({
  type: z.enum([
    "TASK_REMINDER",
    "TASK_OVERDUE",
    "FOLLOW_UP_REMINDER",
    "INVOICE_DUE",
    "INVOICE_OVERDUE",
    "SUBSCRIPTION_RENEWAL",
    "VENDOR_PAYMENT_DUE",
    "SALARY_PAYMENT_DUE",
    "GENERAL_REMINDER",
    "DAILY_SUMMARY",
    "SYSTEM",
  ]),
  channel: z.enum(["IN_APP", "EMAIL", "SMS", "WHATSAPP"]),
  enabled: z.enum(["true", "false"]),
  daysBefore: z.string().optional(),
  hour: z.string().optional(),
});

export const businessDocumentSchema = z.object({
  clientName: z.string().min(2, "Client name is required"),
  projectName: z.string().optional(),
  type: z.enum(["QUOTATION", "PROPOSAL", "WORK_ORDER", "AGREEMENT", "LETTER"]),
  status: z.enum(["DRAFT", "SENT", "ACCEPTED", "REJECTED", "EXPIRED", "CANCELLED"]),
  title: z.string().min(2, "Title is required"),
  subject: z.string().optional(),
  documentDate: z.string().min(1, "Document date is required"),
  validUntil: z.string().optional(),
  discount: z.string().optional(),
  tax: z.string().optional(),
  terms: z.string().optional(),
  notes: z.string().optional(),
});

export const userSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum([
    "SUPER_ADMIN",
    "ADMIN",
    "MANAGER",
    "ACCOUNTANT",
    "PROJECT_COORDINATOR",
    "STAFF",
    "VIEWER",
  ]),
  isActive: z.enum(["true", "false"]),
});

export const userRoleStatusSchema = z.object({
  userId: z.string().min(1),
  role: z.enum([
    "SUPER_ADMIN",
    "ADMIN",
    "MANAGER",
    "ACCOUNTANT",
    "PROJECT_COORDINATOR",
    "STAFF",
    "VIEWER",
  ]),
  isActive: z.enum(["true", "false"]),
});

export const userPasswordSchema = z.object({
  userId: z.string().min(1),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const appSettingsSchema = z.object({
  companyName: z.string().min(2, "Company name is required"),
  legalName: z.string().optional(),
  phonePrimary: z.string().optional(),
  phoneSecondary: z.string().optional(),
  email: z.string().email("Enter a valid email").optional().or(z.literal("")),
  website: z.string().optional(),
  addressLine1: z.string().optional(),
  addressLine2: z.string().optional(),
  taxNumber: z.string().optional(),
  upiId: z.string().optional(),
  bankAccountName: z.string().optional(),
  bankName: z.string().optional(),
  bankBranch: z.string().optional(),
  bankAccountNo: z.string().optional(),
  bankIfsc: z.string().optional(),
  documentFooter: z.string().optional(),
  automationBaseUrl: z.string().optional(),
  productionUrl: z.string().optional(),
});

export const generalReminderCategorySchema = z.object({
  name: z.string().min(2, "Category name is required"),
  type: z.string().optional(),
  description: z.string().optional(),
  defaultNotificationDays: z.string().optional(),
  defaultFrequency: z.enum(["ONCE", "DAILY", "WEEKLY", "MONTHLY", "YEARLY"]),
});

export const generalReminderSchema = z.object({
  categoryName: z.string().min(2, "Category is required"),
  name: z.string().min(2, "Reminder name is required"),
  type: z.string().optional(),
  link: z.string().optional(),
  username: z.string().optional(),
  password: z.string().optional(),
  expiryDate: z.string().min(1, "Expiry date is required"),
  notificationDays: z.string().optional(),
  frequency: z.enum(["ONCE", "DAILY", "WEEKLY", "MONTHLY", "YEARLY"]),
  isActive: z.enum(["true", "false"]),
  notes: z.string().optional(),
});

export const passwordVaultSchema = z.object({
  name: z.string().min(2, "Name is required"),
  type: z.string().optional(),
  link: z.string().optional(),
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
  isActive: z.enum(["true", "false"]),
  notes: z.string().optional(),
});
