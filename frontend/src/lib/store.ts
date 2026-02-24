// Local data store for full CRUD operations.
// Since the backend lacks list/update/delete, we maintain a local store
// that syncs with the backend on create operations.

import type { Client, Invoice, InvoiceStatus } from '../backend';
import type { Expense } from './types';
import {
  getStoredClients, setStoredClients,
  getStoredInvoices, setStoredInvoices,
  getStoredExpenses, setStoredExpenses,
} from '../hooks/useQueries';

// ─── Client Store ─────────────────────────────────────────────────────────────

export function addClient(client: Client): void {
  const clients = getStoredClients();
  const existing = clients.findIndex(c => c.id === client.id);
  if (existing >= 0) {
    clients[existing] = client;
  } else {
    clients.push(client);
  }
  setStoredClients(clients);
}

export function updateClientLocal(id: bigint, data: Partial<Client>): void {
  const clients = getStoredClients();
  const idx = clients.findIndex(c => c.id === id);
  if (idx >= 0) {
    clients[idx] = { ...clients[idx], ...data };
    setStoredClients(clients);
  }
}

export function deleteClientLocal(id: bigint): void {
  const clients = getStoredClients();
  setStoredClients(clients.filter(c => c.id !== id));
}

export function getAllClients(): Client[] {
  return getStoredClients();
}

// ─── Invoice Store ────────────────────────────────────────────────────────────

export function addInvoice(invoice: Invoice): void {
  const invoices = getStoredInvoices();
  const existing = invoices.findIndex(i => i.id === invoice.id);
  if (existing >= 0) {
    invoices[existing] = invoice;
  } else {
    invoices.push(invoice);
  }
  setStoredInvoices(invoices);
}

export function updateInvoiceStatus(id: bigint, status: InvoiceStatus): void {
  const invoices = getStoredInvoices();
  const idx = invoices.findIndex(i => i.id === id);
  if (idx >= 0) {
    invoices[idx] = { ...invoices[idx], status };
    setStoredInvoices(invoices);
  }
}

export function updateInvoiceLocal(id: bigint, data: Partial<Invoice>): void {
  const invoices = getStoredInvoices();
  const idx = invoices.findIndex(i => i.id === id);
  if (idx >= 0) {
    invoices[idx] = { ...invoices[idx], ...data };
    setStoredInvoices(invoices);
  }
}

export function getAllInvoices(): Invoice[] {
  return getStoredInvoices();
}

// ─── Expense Store ────────────────────────────────────────────────────────────

export function addExpense(expense: Expense): void {
  const expenses = getStoredExpenses();
  const existing = expenses.findIndex(e => e.id === expense.id);
  if (existing >= 0) {
    expenses[existing] = expense;
  } else {
    expenses.push(expense);
  }
  setStoredExpenses(expenses);
}

export function updateExpenseLocal(id: bigint, data: Partial<Expense>): void {
  const expenses = getStoredExpenses();
  const idx = expenses.findIndex(e => e.id === id);
  if (idx >= 0) {
    expenses[idx] = { ...expenses[idx], ...data };
    setStoredExpenses(expenses);
  }
}

export function deleteExpenseLocal(id: bigint): void {
  const expenses = getStoredExpenses();
  setStoredExpenses(expenses.filter(e => e.id !== id));
}

export function getAllExpenses(): Expense[] {
  return getStoredExpenses();
}
