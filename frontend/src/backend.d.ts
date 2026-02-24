import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Time = bigint;
export interface LineItem {
    lineTotal: bigint;
    description: string;
    quantity: bigint;
    unitPrice: bigint;
}
export interface Invoice {
    id: bigint;
    issueDate: Time;
    status: InvoiceStatus;
    lineItems: Array<LineItem>;
    clientId: bigint;
    dueDate: Time;
    grandTotal: bigint;
    taxAmount: bigint;
    taxRate: bigint;
    subtotal: bigint;
}
export interface Client {
    id: bigint;
    taxId: string;
    billingAddress: Address;
    fullName: string;
    email: string;
    companyName: string;
    phone: string;
}
export interface Address {
    zip: string;
    street: string;
    country: string;
    city: string;
    state: string;
}
export enum ExpenseCategory {
    other = "other",
    supplies = "supplies",
    travel = "travel",
    utilities = "utilities",
    software = "software"
}
export enum InvoiceStatus {
    paid = "paid",
    sent = "sent",
    overdue = "overdue",
    draft = "draft"
}
export interface backendInterface {
    createClient(fullName: string, companyName: string, email: string, phone: string, billingAddress: Address, taxId: string): Promise<bigint>;
    createExpense(amount: bigint, category: ExpenseCategory, description: string, receipt: Uint8Array | null): Promise<bigint>;
    createInvoice(clientId: bigint, issueDate: Time, dueDate: Time, lineItems: Array<LineItem>, taxRate: bigint): Promise<bigint>;
    getClient(id: bigint): Promise<Client | null>;
    getInvoice(id: bigint): Promise<Invoice | null>;
}
