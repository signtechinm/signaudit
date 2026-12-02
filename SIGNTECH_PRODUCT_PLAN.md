# SignTech Business Management Platform Plan

## 1. Goal

Build one internal platform for SignTech to manage freelance projects, IT work, clients, vendors, tasks, invoices, subscriptions, revenue, salary, payments, and follow-ups.

The system should reduce missed follow-ups, pending work confusion, manual invoice numbering, and scattered account records.

## 2. Recommended Technology

### Best Choice: Next.js + shadcn/ui

Recommended stack:

- Application framework: Next.js
- Language: TypeScript
- Frontend component system: shadcn/ui only
- Styling engine: Tailwind CSS, required by shadcn/ui
- Icons: lucide-react, used by shadcn/ui patterns
- Database: PostgreSQL
- ORM: Prisma
- Authentication: Auth.js / NextAuth or secure custom session auth
- Background jobs: BullMQ + Redis
- PDF invoices: Playwright PDF or React PDF
- Email: SMTP, Amazon SES, SendGrid, Resend, or Zoho Mail SMTP
- File storage: local storage first, S3-compatible storage later
- Hosting: VPS, DigitalOcean, AWS, Render, Railway, or Vercel with a separate worker service

Why this is the best fit:

- One modern JavaScript/TypeScript codebase.
- shadcn/ui gives clean dashboard components without locking the project into a heavy UI framework.
- Tailwind CSS keeps the UI flexible and easy to customize.
- Prisma + PostgreSQL is strong for invoices, accounts, payments, salaries, reports, and subscriptions.
- Next.js can handle pages, forms, server actions, APIs, reports, and client portal screens in one project.
- This stack is good for a productive internal business app with a polished interface.

### UI Rule

Use shadcn/ui as the only frontend component system.

Do not mix with:

- Bootstrap
- Material UI
- Ant Design
- Chakra UI
- Flowbite
- DaisyUI

Allowed supporting libraries:

- Tailwind CSS because shadcn/ui depends on it.
- lucide-react for icons.
- Recharts if charts are needed.
- TanStack Table if advanced data tables are needed.
- React Hook Form and Zod for forms and validation.

### Architecture Options

Recommended for version 1:

- Next.js full-stack application
- PostgreSQL database
- Prisma ORM
- shadcn/ui frontend
- BullMQ worker for notifications and scheduled tasks

Possible later upgrade:

- Split backend into NestJS if the system becomes very large.
- Keep the same PostgreSQL database and shadcn/ui frontend.

Final recommendation:

Use Next.js + TypeScript + shadcn/ui + PostgreSQL + Prisma.

## 3. Main Modules

### 3.1 Dashboard

Purpose: give management a quick view of the company.

Features:

- Today pending tasks
- Overdue tasks
- Client follow-ups due today
- Pending invoices
- Subscription renewals due
- Revenue collected this month
- Vendor payments pending
- Salary payments due
- Active projects
- Delayed projects
- Quick create buttons for client, project, task, invoice, and payment

### 3.2 User, Role, and Permission Module

Roles:

- Super Admin
- Admin
- Manager
- Accountant
- Project Coordinator
- Staff
- Viewer

Core features:

- Login/logout
- User profile
- Role-based access
- Activity logs
- Optional two-factor authentication

### 3.3 Client Management

Client records:

- Client name
- Company name
- Contact person
- Phone
- Email
- Address
- GST/tax number if applicable
- Client type: one-time, subscription, retainer, recurring, lead
- Assigned staff
- Notes
- Status: lead, active, inactive, blocked

Features:

- Client timeline
- Call and follow-up history
- Documents
- Linked projects
- Linked invoices
- Linked payments
- Subscription status

### 3.4 Project Registration

Project records:

- Project number
- Project name
- Client
- Project type: signage, branding, website, software, maintenance, digital marketing, other
- Start date
- Expected end date
- Actual end date
- Budget
- Status: planned, active, waiting for client, waiting for vendor, completed, cancelled, on hold
- Project manager
- Team members
- Description

Features:

- Project milestones
- Project tasks
- Files and documents
- Vendor assignment
- Client approvals
- Internal notes
- Project profitability report

### 3.5 Task Management

Task records:

- Task title
- Description
- Related client
- Related project
- Assigned user
- Priority: low, normal, high, urgent
- Due date
- Status: pending, in progress, waiting, completed, cancelled
- Reminder date/time
- Completion notes

Features:

- My tasks
- Team tasks
- Pending tasks
- Overdue tasks
- Task comments
- Task attachments
- Daily task reminders
- Escalation to manager for overdue tasks

### 3.6 Client Follow-Up Module

Follow-up records:

- Client
- Contact person
- Follow-up type: call, WhatsApp, email, meeting, visit
- Follow-up date
- Next follow-up date
- Assigned user
- Status: pending, completed, missed
- Notes

Features:

- Follow-up calendar
- Daily follow-up list
- Missed follow-up alert
- Lead conversion tracking
- Follow-up history per client

### 3.7 Vendor / Partner Company Module

Vendor records:

- Vendor/company name
- Contact person
- Phone
- Email
- Address
- Service type
- Payment terms
- Rating/remarks
- Status

Features:

- Vendor tasks
- Purchase orders
- Vendor bills
- Vendor payments
- Vendor performance tracking
- Linked projects

### 3.8 Invoice Module

Invoice records:

- Auto-generated invoice number
- Client
- Project/subscription reference
- Invoice date
- Due date
- Line items
- Tax
- Discount
- Total amount
- Paid amount
- Balance amount
- Status: draft, sent, partially paid, paid, overdue, cancelled

Invoice numbering suggestion:

- ST-YYYY-0001
- Example: ST-2026-0001

Features:

- Create invoice from project
- Create invoice from subscription
- PDF invoice generation
- Email invoice to client
- Payment reminders
- Overdue invoice notifications
- Invoice export

### 3.9 Payment Collection Module

Payment records:

- Client
- Invoice
- Payment date
- Amount
- Payment mode: cash, bank transfer, UPI, card, cheque, gateway
- Transaction reference
- Collected by
- Notes

Features:

- Partial payments
- Advance payments
- Payment receipt
- Revenue report
- Outstanding balance report
- Client payment history

### 3.10 Subscription Module

Subscription records:

- Client
- Service name
- Plan type: monthly, quarterly, yearly, custom
- Start date
- Renewal date
- Amount
- Status: active, paused, cancelled, expired
- Auto invoice enabled

Features:

- Renewal reminders
- Auto-generate invoice before renewal
- Subscription payment tracking
- Expiry alerts
- Recurring revenue report

### 3.11 Accounts Module

Core sections:

- Revenue
- Expenses
- Client payments
- Vendor payments
- Salary payments
- Cash/bank transactions
- Profit/loss reports

Features:

- Income entry
- Expense entry
- Category-wise expense tracking
- Monthly revenue report
- Project-wise profitability
- Client-wise outstanding report
- Vendor payable report
- Salary expense report

Note:

This should begin as a practical internal accounting module. Full statutory accounting, GST filing, payroll compliance, and audit reports can be added later or integrated with accounting software.

### 3.12 Salary Module

Employee records:

- Name
- Role
- Joining date
- Salary type: monthly, daily, hourly, contract
- Base salary
- Bank details
- Status

Salary records:

- Employee
- Salary month
- Base salary
- Allowances
- Deductions
- Advance
- Net payable
- Payment date
- Payment status

Features:

- Monthly salary generation
- Advance salary tracking
- Salary payment history
- Salary slip PDF
- Salary expense report

### 3.13 Notification Module

Notification channels:

- In-app notifications
- Email notifications
- Optional WhatsApp/SMS integration later

Notification types:

- Pending task reminder
- Overdue task alert
- Follow-up reminder
- Invoice due reminder
- Invoice overdue alert
- Subscription renewal reminder
- Vendor payment due
- Salary payment due

Scheduled jobs:

- Daily morning summary to admins
- Daily task reminders to staff
- Invoice reminders before and after due date
- Subscription renewal reminders

### 3.14 Reports Module

Reports:

- Daily task report
- Pending task report
- Overdue task report
- Client follow-up report
- Active project report
- Delayed project report
- Revenue report
- Outstanding invoice report
- Subscription revenue report
- Vendor payable report
- Salary report
- Profit and loss summary

Exports:

- PDF
- Excel/CSV

## 4. Suggested Database Entities

Core tables:

- users
- roles
- clients
- client_contacts
- projects
- project_milestones
- tasks
- task_comments
- follow_ups
- vendors
- vendor_tasks
- invoices
- invoice_items
- payments
- subscriptions
- expenses
- expense_categories
- employees
- salary_records
- notifications
- documents
- activity_logs

## 5. Recommended User Flow

1. Register client.
2. Create project or subscription.
3. Add project tasks and assign team members.
4. Add follow-up schedule.
5. Track task progress and pending items.
6. Generate invoice from project/subscription.
7. Email invoice to client.
8. Record payment when received.
9. Track revenue and outstanding balance.
10. Pay vendors and salary.
11. Review dashboard and reports daily.

## 6. Phase-by-Phase Development Plan

This roadmap is designed to make the software useful early, then improve it step by step. Each phase should be tested with real SignTech work before starting the next phase.

### Phase 0: Discovery and Setup

Estimated time: 3 to 5 days

Goal:

Confirm the exact workflow and prepare the technical foundation.

Business work:

- List current client types.
- List current service types.
- Collect sample invoices.
- Collect current project/task tracking format.
- Decide invoice number format.
- Decide user roles and permissions.
- Decide required reports for management.

Technical work:

- Create Next.js project.
- Configure TypeScript.
- Configure Tailwind CSS.
- Configure shadcn/ui.
- Configure PostgreSQL.
- Configure Prisma.
- Setup base layout.
- Setup environment settings.
- Setup Git repository.
- Setup development, staging, and production configuration.

Screens:

- Login page
- Base dashboard layout
- Side menu
- Settings placeholder

Done when:

- Project runs locally.
- Admin user can log in.
- shadcn/ui components render correctly.
- Tailwind styling works through shadcn/ui.
- Database connection works.
- Basic project structure is ready.

### Phase 1: Core CRM and Operations MVP

Estimated time: 2 to 3 weeks

Goal:

Make the system usable for daily client, project, task, and follow-up tracking.

Modules:

- User and role management
- Client management
- Project registration
- Task management
- Client follow-up management
- Basic dashboard

Database tables:

- users
- roles/groups
- clients
- client_contacts
- projects
- tasks
- task_comments
- follow_ups
- activity_logs

Screens:

- Dashboard
- Client list
- Client create/edit
- Client detail with timeline
- Project list
- Project create/edit
- Project detail
- Task list
- My tasks
- Task create/edit
- Follow-up list
- Follow-up create/edit

Important features:

- Register clients and contacts.
- Create projects under clients.
- Assign staff to projects and tasks.
- Track task status, priority, and due date.
- Record client follow-ups.
- Show pending and overdue tasks.
- Show today follow-ups.
- Keep activity history for important actions.

Reports:

- Pending task report
- Overdue task report
- Today follow-up report
- Active project report

Done when:

- SignTech can manage daily projects and follow-ups inside the system.
- Staff can see their own tasks.
- Admin can see all pending work.
- No client follow-up is dependent on memory or manual notes.

### Phase 2: Invoice and Payment Collection

Estimated time: 2 to 3 weeks

Goal:

Replace manual invoice creation and payment tracking.

Modules:

- Invoice management
- Invoice items
- PDF invoice generation
- Email invoice to client
- Payment collection
- Outstanding balance tracking

Database tables:

- invoices
- invoice_items
- payments
- payment_modes
- invoice_email_logs

Screens:

- Invoice list
- Invoice create/edit
- Invoice detail
- Invoice PDF preview
- Payment entry
- Client payment history
- Outstanding invoice report

Important features:

- Auto-generate invoice numbers.
- Create invoices for projects.
- Add line items, tax, discount, and totals.
- Generate invoice PDF.
- Email invoice to client.
- Record full or partial payments.
- Show paid, partially paid, unpaid, overdue, and cancelled invoices.
- Maintain client-wise outstanding balance.

Reports:

- Monthly invoice report
- Outstanding invoice report
- Client-wise payment report
- Revenue collected report

Done when:

- A project can be invoiced from the system.
- Invoice numbers are generated without duplicates.
- Invoice PDF can be sent by email.
- Payments update invoice balance correctly.
- Management can see how much money is pending from clients.

### Phase 3: Vendor and Expense Management

Estimated time: 1 to 2 weeks

Goal:

Track partner companies, vendors, project costs, and expenses.

Modules:

- Vendor management
- Vendor task tracking
- Vendor bills
- Vendor payments
- Expense tracking

Database tables:

- vendors
- vendor_contacts
- vendor_tasks
- vendor_bills
- vendor_payments
- expenses
- expense_categories

Screens:

- Vendor list
- Vendor create/edit
- Vendor detail
- Vendor task list
- Vendor bill entry
- Vendor payment entry
- Expense list
- Expense create/edit

Important features:

- Register vendor companies.
- Link vendors to projects.
- Track vendor tasks and delivery status.
- Record vendor bills.
- Record vendor payments.
- Add general business expenses.
- Categorize expenses.

Reports:

- Vendor payable report
- Vendor payment history
- Expense category report
- Project cost report

Done when:

- SignTech can see project income versus vendor/project expenses.
- Vendor pending payments are visible.
- Expenses are no longer stored only in spreadsheets or paper records.

### Phase 4: Subscription and Recurring Billing

Estimated time: 1 to 2 weeks

Goal:

Manage recurring client services and avoid missed renewals.

Modules:

- Subscription plans
- Client subscriptions
- Renewal reminders
- Recurring invoice generation
- Subscription payment tracking

Database tables:

- subscription_plans
- subscriptions
- subscription_invoice_runs
- renewal_notifications

Screens:

- Subscription list
- Subscription create/edit
- Subscription detail
- Renewals due
- Subscription revenue report

Important features:

- Create monthly, quarterly, yearly, and custom subscriptions.
- Link subscriptions to clients.
- Store renewal date and billing amount.
- Generate invoice from subscription.
- Send renewal reminders.
- Show expiring and expired subscriptions.

Reports:

- Active subscription report
- Expiring subscription report
- Monthly recurring revenue report
- Subscription payment pending report

Done when:

- Recurring clients are tracked clearly.
- Upcoming renewals are visible before the due date.
- Subscription invoices can be generated without manual re-entry.

### Phase 5: Accounts and Management Reports

Estimated time: 2 weeks

Goal:

Give management a clear financial picture of the business.

Modules:

- Revenue dashboard
- Expense dashboard
- Cash/bank tracking
- Profit/loss summary
- Project profitability
- Client outstanding analysis

Database tables:

- account_categories
- account_transactions
- cash_bank_accounts
- adjustments

Screens:

- Accounts dashboard
- Revenue report
- Expense report
- Cash/bank ledger
- Profit/loss report
- Project profitability report
- Client outstanding report

Important features:

- Show total revenue collected.
- Show total invoices raised.
- Show total outstanding.
- Show expense totals.
- Show vendor payable.
- Show project-wise profit.
- Show month-wise profit/loss.

Reports:

- Monthly profit/loss report
- Client outstanding report
- Project profitability report
- Revenue versus expense report
- Cash/bank movement report

Done when:

- Management can understand current revenue, pending money, expenses, and approximate profit from the dashboard.
- Accounting users have restricted access separate from normal staff.

### Phase 6: Salary and Staff Finance

Estimated time: 1 to 2 weeks

Goal:

Track employee salary, advances, deductions, and salary payments.

Modules:

- Employee management
- Salary structure
- Salary generation
- Advance salary
- Deductions
- Salary payment
- Salary slip PDF

Database tables:

- employees
- salary_structures
- salary_records
- salary_advances
- salary_deductions
- salary_payments

Screens:

- Employee list
- Employee create/edit
- Employee detail
- Salary month generation
- Salary payment entry
- Salary slip preview
- Salary report

Important features:

- Maintain employee records.
- Generate monthly salary.
- Record advance salary.
- Record deductions.
- Mark salary as paid or pending.
- Generate salary slip PDF.

Reports:

- Monthly salary payable report
- Salary paid report
- Employee advance report
- Salary expense report

Done when:

- Monthly salary can be calculated and recorded.
- Salary expenses appear in accounts.
- Employee-wise salary history is available.

### Phase 7: Notification and Automation System

Estimated time: 1 to 2 weeks

Goal:

Reduce missed tasks, missed follow-ups, missed invoices, and missed renewals.

Modules:

- In-app notifications
- Email notifications
- Scheduled background jobs
- Reminder rules
- Escalation rules

Technical components:

- Celery
- Redis
- Email service
- Scheduled jobs

Notification types:

- Today task reminder
- Overdue task alert
- Follow-up reminder
- Invoice due reminder
- Invoice overdue reminder
- Subscription renewal reminder
- Vendor payment reminder
- Salary payment reminder

Screens:

- Notification center
- Reminder settings
- Email log
- Automation settings

Important features:

- Daily morning summary to admin.
- Daily task list to staff.
- Follow-up reminders.
- Invoice due reminders.
- Overdue task escalation.
- Subscription renewal reminders.

Done when:

- Important reminders are sent automatically.
- Admin can see which emails/reminders were sent.
- Staff receive daily pending work summary.

### Phase 8: Advanced Productivity

Estimated time: 2 to 3 weeks

Goal:

Make the platform faster and more productive for daily use.

Build:

- Global search
- Quick create menu
- Task templates
- Project templates
- Reusable invoice items
- Bulk task assignment
- Calendar view
- Kanban task view
- File/document management
- Staff workload view
- Advanced filters

Screens:

- Global search results
- Calendar
- Kanban board
- Document library
- Staff workload
- Template settings

Done when:

- Common work can be done with fewer clicks.
- Managers can see who is overloaded.
- Repeated project/task structures can be reused.

### Phase 9: Client Portal

Estimated time: 3 to 4 weeks

Goal:

Give clients limited access to their invoices, payments, and project status.

Modules:

- Client login
- Client dashboard
- Invoice viewing
- Payment status
- Project status
- Approval requests
- Document upload

Screens:

- Client login
- Client dashboard
- My projects
- My invoices
- Payment page
- Approval page
- Document upload

Important features:

- Client can view active projects.
- Client can view and download invoices.
- Client can see payment status.
- Client can upload required documents.
- Client can approve project milestones.
- Optional online payment gateway integration.

Done when:

- Clients can self-check common information.
- Staff receive fewer repeated calls for invoice/project status.

### Phase 10: Mobile, Integrations, and Scale

Estimated time: ongoing

Goal:

Extend the platform after the main system is stable.

Possible additions:

- Mobile-friendly PWA
- WhatsApp reminders
- SMS reminders
- Online payment gateway
- Accounting software export
- Google Calendar sync
- Lead capture from website
- Customer support tickets
- Advanced analytics
- Multi-branch support

Done when:

- The core platform is stable.
- The team is actively using it every day.
- Integrations are selected based on real usage needs, not assumptions.

## 7. UI Plan with shadcn/ui

Design direction:

- Clean internal business dashboard
- Fast data entry
- Tables with filters
- Compact cards for key metrics
- Status badges
- Side navigation
- Top search
- Mobile-friendly views for field staff

Component rule:

- Use shadcn/ui components for buttons, inputs, dialogs, dropdowns, cards, tables, tabs, badges, calendars, sheets, popovers, alerts, and forms.
- Use Tailwind utility classes only for layout and custom spacing.
- Do not introduce another UI kit.

Main screens:

- Dashboard
- Clients
- Client detail
- Projects
- Project detail
- Tasks
- Follow-ups
- Vendors
- Invoices
- Payments
- Subscriptions
- Expenses
- Employees
- Salary
- Reports
- Settings

Important UI features:

- Global search
- Quick create button
- Date filters
- Status filters
- Assigned-to filters
- Export buttons
- Notification bell
- Calendar view for follow-ups
- Kanban or list view for tasks

## 8. Productivity Features to Include

- Daily dashboard for each staff member
- Automatic pending task reminders
- Overdue task escalation
- Client follow-up queue
- One-click invoice email
- Auto invoice numbering
- Payment due reminders
- Subscription renewal alerts
- Project profitability view
- Staff workload view
- Templates for common tasks
- Reusable invoice line items
- Client timeline showing every project, invoice, payment, and follow-up

## 9. Security and Reliability

Must-have:

- Role-based permissions
- Activity logs
- Regular database backup
- Secure password handling
- HTTPS in production
- Input validation
- Invoice number locking to avoid duplicates
- Soft delete or archive for important records

Recommended:

- Daily automated backup
- Error monitoring
- Audit trail for payment and invoice changes
- Separate permissions for accounting data

## 10. Suggested Initial Milestone

Build an MVP in this order:

1. Django project setup with PostgreSQL.
2. Tailwind CSS setup.
3. User login and roles.
4. Client module.
5. Project module.
6. Task and follow-up module.
7. Basic dashboard.
8. Invoice generation with auto number.
9. Payment recording.
10. Email invoice to client.

Once this is stable, add subscriptions, accounts, salary, and automation.

## 11. Final Recommendation

For SignTech, choose Django + PostgreSQL + Tailwind CSS.

This combination gives the best balance of speed, structure, security, and long-term maintainability for a freelance/IT company operations platform. Start with a focused MVP, use it internally, improve the workflow from real daily usage, and then add advanced automation.
