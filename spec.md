# Specification

## Summary
**Goal:** Build BizLedger Pro, a full-featured business accounting and invoice management app with a professional navy/gold visual theme, covering client management, invoicing, expense tracking, payment tracking, and financial reporting.

**Planned changes:**
- Apply a cohesive deep navy/slate + gold/amber visual theme with card-based layouts and sharp typography across all pages
- Add a sidebar navigation with links to Dashboard, Clients, Invoices, Expenses, and Reports, with active route highlighting and app logo
- Backend: Client Management module with CRUD (name, company, email, phone, billing address, tax ID)
- Frontend: Client Management page with searchable/sortable table, add/edit modal, and delete confirmation
- Backend: Invoicing module with auto-incremented invoice numbers (INV-0001), line items, tax calculations, grand totals, and statuses (Draft, Sent, Paid, Overdue)
- Frontend: Invoices page with status badges, dynamic line item rows, real-time tax/total calculation, and browser print dialog for PDF export
- Frontend: Payment Tracking dashboard with status tabs (All, Sent, Paid, Overdue), summary cards per status, and inline status update actions
- Backend: Expense Logging module with CRUD and filters by category/date range (Travel, Supplies, Software, Utilities, Other), receipt stored as base64 blob
- Frontend: Expenses page with filterable/sortable list, add/edit form with receipt image upload and preview, and running total display
- Backend: Financial Reporting query accepting month or year period, returning total revenue, total expenses, net profit, and per-category expense breakdown
- Frontend: Financial Reports page with period selector, summary cards (Net Profit green/red), and expense breakdown chart

**User-visible outcome:** Users can manage clients, create and send professional invoices with PDF print support, track payments by status, log and categorize business expenses with receipt uploads, and view financial summaries with revenue, expenses, and net profit charts for any month or year.
