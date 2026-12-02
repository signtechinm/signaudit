# SignTech Platform Phase Progress

## Current Stack

- Next.js
- TypeScript
- shadcn/ui component style only
- Tailwind CSS as the shadcn styling engine
- PostgreSQL
- Prisma

## Phase 0: Foundation

Status: Completed initial foundation

Completed:

- Next.js project setup
- TypeScript setup
- Tailwind setup
- shadcn/ui configuration
- Base theme
- Shared button, card, badge, and input components
- Production build verification
- Local dev server

## Phase 1: Core CRM and Operations

Status: Completed

Completed first slice:

- Shared application shell
- Sidebar navigation
- Dashboard screen
- Client register starter screen
- Project register starter screen
- Task work queue starter screen
- Follow-up schedule starter screen

Completed second slice:

- Prisma installed
- Zod installed
- PostgreSQL-ready Prisma schema added
- Local Prisma config added
- Local environment template added
- Prisma client generation verified
- Client create screen added
- Project create screen added
- Task create screen added
- Follow-up create screen added
- Shared form field components added

Completed third slice:

- Separate `signtech_platform` PostgreSQL database created for this app
- First Prisma migration applied
- Prisma 7 PostgreSQL driver adapter configured
- Database connectivity verified
- Client create form connected to server action
- Project create form connected to server action
- Task create form connected to server action
- Follow-up create form connected to server action
- Client, project, task, and follow-up list pages now read from Prisma
- List pages keep sample fallback data if the database is unavailable or empty

Completed final slice:

- Custom session login added
- Logout added
- App pages protected behind login
- Local Super Admin seed script added
- Local Super Admin user seeded
- Logged-in user and role shown in the header
- Create actions require an authenticated user
- Activity logs are written for client, project, task, and follow-up creation
- Dashboard summary cards now use live database counts
- Dashboard priority queue now reads from tasks and follow-ups
- Client detail page added
- Project detail page added
- Task detail page added
- Follow-up detail page added
- List pages link to detail pages for real database records

Local development login:

- Email: `admin@signtech.local`
- Password: `SignTech@12345`

Next:

- Start Phase 2: invoice and payment collection.
- Add stronger UI validation messages during Phase 2 form work.
- Add user/assignee management before advanced task assignment.
- Expand role permissions as accounting and invoice screens are added.

## Phase 2: Invoice and Payment Collection

Status: Completed

Completed:

- SignTech logo copied into app assets
- Reusable SignTech document letterhead component added
- Invoice document layout matched to supplied sample style
- Invoice watermark added using SignTech logo
- Invoice and payment Prisma models added
- Phase 2 database migration applied
- Invoice auto-numbering added with `ST-YYYY-0001` format
- Payment receipt auto-numbering added with `RCPT-YYYY-0001` format
- Invoice create screen added
- Invoice register added
- Invoice detail screen added
- Print-ready invoice page added
- Payment create screen added
- Payment register added
- Payment entry updates invoice paid amount, balance, and status
- Dashboard outstanding amount now reads from invoices
- Activity logs are written for invoice and payment creation
- Invoice email log added
- Mark invoice as sent action added
- Cancel invoice action added
- Invoice email logging marks invoice as sent
- Invoice CSV export added
- Payment CSV export added
- Print-ready invoice page supports browser PDF saving

## Phase 3: Vendor and Expense Management

Status: Completed

Completed:

- Dark mode made the default app theme
- Header/sidebar updated with supplied SignTech logo
- Dark/light mode toggle added
- Vendor, vendor task, vendor bill, vendor payment models added
- Expense category and expense models added
- Phase 3 database migration applied
- Vendor register added
- Vendor create screen added
- Vendor detail screen added
- Expense register added
- Expense create screen added
- Navigation updated with Expenses
- Activity logs are written for vendor and expense creation
- Vendor task assignment screen added
- Vendor bill creation screen added
- Vendor payment screen added
- Vendor payments update bill balance and status
- Vendor CSV export added
- Expense CSV export added
- Project profitability report added
- Reports navigation added

Next:

- Start Phase 4: subscription and recurring billing.

## Phase 4: Subscription and Recurring Billing

Status: Completed

Completed:

- Subscription plan model added
- Client subscription model added
- Renewal notification model added
- Subscription invoice run model added
- Invoice model linked to subscriptions
- Phase 4 database migration applied
- Subscription navigation added
- Subscription plan register added
- Subscription plan create screen added
- Subscription register added
- Subscription create screen added
- Subscription detail screen added
- One-click invoice generation from subscription added
- Subscription invoice generation advances renewal date
- Renewal notification is created on subscription creation and invoice generation
- Pause subscription action added
- Cancel subscription action added
- Recurring revenue report added
- Subscription dashboard metrics added
- Activity logs are written for subscription actions

Next:

- Start Phase 5: accounts and management reports.

## Phase 5: Accounts and Management Reports

Status: Completed

Completed:

- Account category model added
- Cash/bank account model added
- Manual account transaction model added
- Phase 5 database migration applied
- Accounts navigation added
- Accounts dashboard added
- Cash/bank account create screen added
- Manual ledger register added
- Manual ledger transaction create screen added
- Ledger CSV export added
- Profit/loss report added
- Profit/loss CSV export added
- Outstanding receivables/payables report added
- Account dashboard summarizes collected revenue, outstanding invoices, expenses, vendor payables, and approximate profit
- Activity logs are written for account and ledger actions

Next:

- Start Phase 6: salary and staff finance.

## Phase 6: Salary and Staff Finance

Status: Completed

Completed:

- Employee model added
- Salary structure model added
- Salary record model added
- Salary advance model added
- Salary payment model added
- Phase 6 database migration applied
- Salary navigation added
- Employee register added
- Employee create screen added
- Employee detail screen added
- Salary generation screen added
- Salary register/dashboard added
- Salary advance register added
- Salary advance create screen added
- Salary detail/payment screen added
- Salary slip print page added using SignTech letterhead style
- Salary report added
- Salary payments create account ledger expense entries
- Activity logs are written for salary and staff finance actions

Next:

- Start Phase 7: notifications and automation.

## Phase 7: Notifications and Automation

Status: Completed

Completed:

- Notification model added
- Reminder setting model added
- Automation log model added
- Phase 7 database migration applied
- Notifications navigation added
- Header notification bell linked to inbox
- Notification inbox added
- Mark-as-read and dismiss actions added
- Reminder settings screen added
- Automation log screen added
- Manual reminder automation run action added
- Reminder automation service added for tasks, follow-ups, invoices, subscriptions, vendor bills, and salary records
- Automation API route added for scheduler/cron usage
- `npm run automation:run` script added as the worker foundation
- Production build verified

Next:

- Start Phase 8: documents, templates, and advanced exports.

## Phase 8: Documents, Templates, and Advanced Exports

Status: Completed

Completed:

- Business document type enum added
- Business document status enum added
- Business document model added
- Business document item model added
- Phase 8 database migration applied
- Document auto-numbering added with type-based prefixes
- Documents navigation added
- Document register added
- Document dashboard metrics added
- Document create screen added
- Document detail screen added
- Print-ready business document component added using SignTech letterhead style
- Document print page added
- Document CSV export added
- Document status actions added for sent, accepted, and cancelled states
- Activity logs are written for document creation and status updates
- Production build verified

Next:

- Start Phase 9: user management, roles, and permissions.

## Phase 9: User Management, Roles, and Permissions

Status: Completed

Completed:

- Admin role helper added
- Role permission matrix added
- Admin-only route guard added
- User creation validation added
- User access update validation added
- User password reset validation added
- User create action added
- User role/status update action added
- User password reset action added
- Users navigation added for admins only
- User register/dashboard added
- User create screen added
- User detail/access control screen added
- Role permissions shown on user detail pages
- User activity and workload summaries added
- Activity logs are written for user creation, access updates, and password resets
- Production build verified

Next:

- Start Phase 10: settings, audit hardening, and deployment readiness.

## Phase 10: Settings, Audit Hardening, and Deployment Readiness

Status: Completed

Completed:

- App settings model added
- Phase 10 database migration applied
- Settings validation added
- Settings save action added
- Admin-only Settings navigation added
- Company profile settings screen added
- Bank/payment settings added
- Document footer settings added
- Deployment URL settings added
- Audit trail screen added
- Deployment readiness checklist screen added
- Health check API route added at `/api/health`
- Environment example updated with automation variables
- Deployment guide added
- Activity logs are written for settings updates
- Production build verified

Next:

- Start Phase 11: QA polish, workflow tightening, and handoff review.

## Added Modules: General Reminders and Password Vault

Status: Completed

Completed:

- Reminder frequency enum added
- General reminder category master added
- General reminder model added
- Password vault model added
- Database migration applied
- Password encryption helper added
- General Reminders navigation added
- Reminder category master screen added
- General reminder register/dashboard added
- General reminder create screen added
- General reminder detail screen added
- General reminders include category, type, link, username, password, expiry date, notification period, and frequency
- General reminders are included in automation and notification generation
- Password Vault admin navigation added
- Password vault register/dashboard added
- Password vault create screen added
- Password vault detail/update screen added
- Password vault includes name, type, link, username, password, status, and notes
- Passwords are encrypted at rest using `PASSWORD_VAULT_SECRET` or `NEXTAUTH_SECRET`
- `.env.example` updated with `PASSWORD_VAULT_SECRET`
- Production build verified
