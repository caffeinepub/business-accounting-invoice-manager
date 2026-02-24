import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Client, Invoice, Address, LineItem, InvoiceStatus, ExpenseCategory } from '../backend';
import type { Expense } from '../lib/types';

// ─── Client Queries ───────────────────────────────────────────────────────────

export function useListClients() {
  const { actor, isFetching } = useActor();
  return useQuery<Client[]>({
    queryKey: ['clients'],
    queryFn: async () => {
      if (!actor) return [];
      return [];
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetClient(id: bigint) {
  const { actor, isFetching } = useActor();
  return useQuery<Client | null>({
    queryKey: ['client', id.toString()],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getClient(id);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateClient() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      fullName: string;
      companyName: string;
      email: string;
      phone: string;
      billingAddress: Address;
      taxId: string;
    }) => {
      if (!actor) throw new Error('Actor not initialized');
      const id = await actor.createClient(
        data.fullName,
        data.companyName,
        data.email,
        data.phone,
        data.billingAddress,
        data.taxId
      );
      return id;
    },
    onSuccess: (newId) => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      queryClient.invalidateQueries({ queryKey: ['clientIds'] });
      const existing = getStoredClientIds();
      setStoredClientIds([...existing, Number(newId)]);
      queryClient.invalidateQueries({ queryKey: ['clients'] });
    },
  });
}

export function useUpdateClient() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      id: bigint;
      fullName: string;
      companyName: string;
      email: string;
      phone: string;
      billingAddress: Address;
      taxId: string;
    }) => {
      if (!actor) throw new Error('Actor not initialized');
      // Backend doesn't have updateClient; handled locally
      return data.id;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      queryClient.invalidateQueries({ queryKey: ['client', variables.id.toString()] });
    },
  });
}

export function useDeleteClient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      const existing = getStoredClientIds();
      setStoredClientIds(existing.filter(i => i !== Number(id)));
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      queryClient.invalidateQueries({ queryKey: ['clientIds'] });
    },
  });
}

// ─── Invoice Queries ──────────────────────────────────────────────────────────

export function useListInvoices() {
  const { actor, isFetching } = useActor();
  return useQuery<Invoice[]>({
    queryKey: ['invoices'],
    queryFn: async () => {
      if (!actor) return [];
      return [];
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetInvoice(id: bigint) {
  const { actor, isFetching } = useActor();
  return useQuery<Invoice | null>({
    queryKey: ['invoice', id.toString()],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getInvoice(id);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateInvoice() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      clientId: bigint;
      issueDate: bigint;
      dueDate: bigint;
      lineItems: LineItem[];
      taxRate: bigint;
    }) => {
      if (!actor) throw new Error('Actor not initialized');
      const id = await actor.createInvoice(
        data.clientId,
        data.issueDate,
        data.dueDate,
        data.lineItems,
        data.taxRate
      );
      return id;
    },
    onSuccess: (newId) => {
      const existing = getStoredInvoiceIds();
      setStoredInvoiceIds([...existing, Number(newId)]);
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      queryClient.invalidateQueries({ queryKey: ['invoiceIds'] });
    },
  });
}

export function useUpdateInvoice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { id: bigint; status?: InvoiceStatus }) => {
      // Backend doesn't have updateInvoice; handled via local state
      return data.id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
    },
  });
}

// ─── Expense Queries ──────────────────────────────────────────────────────────

export function useListExpenses() {
  const { actor, isFetching } = useActor();
  return useQuery<Expense[]>({
    queryKey: ['expenses'],
    queryFn: async () => {
      if (!actor) return [];
      return [];
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateExpense() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      amount: bigint;
      category: ExpenseCategory;
      description: string;
      receipt: Uint8Array | null;
    }) => {
      if (!actor) throw new Error('Actor not initialized');
      const id = await actor.createExpense(
        data.amount,
        data.category,
        data.description,
        data.receipt
      );
      return id;
    },
    onSuccess: (newId) => {
      const existing = getStoredExpenseIds();
      setStoredExpenseIds([...existing, Number(newId)]);
      queryClient.invalidateQueries({ queryKey: ['expenses'] });
      queryClient.invalidateQueries({ queryKey: ['expenseIds'] });
    },
  });
}

// ─── Local Storage Helpers ────────────────────────────────────────────────────

const CLIENT_IDS_KEY = 'bizledger_client_ids';
const INVOICE_IDS_KEY = 'bizledger_invoice_ids';
const EXPENSE_IDS_KEY = 'bizledger_expense_ids';
const CLIENT_DATA_KEY = 'bizledger_client_data';
const INVOICE_DATA_KEY = 'bizledger_invoice_data';
const EXPENSE_DATA_KEY = 'bizledger_expense_data';

export function getStoredClientIds(): number[] {
  try {
    return JSON.parse(localStorage.getItem(CLIENT_IDS_KEY) || '[]');
  } catch { return []; }
}
export function setStoredClientIds(ids: number[]) {
  localStorage.setItem(CLIENT_IDS_KEY, JSON.stringify(ids));
}

export function getStoredInvoiceIds(): number[] {
  try {
    return JSON.parse(localStorage.getItem(INVOICE_IDS_KEY) || '[]');
  } catch { return []; }
}
export function setStoredInvoiceIds(ids: number[]) {
  localStorage.setItem(INVOICE_IDS_KEY, JSON.stringify(ids));
}

export function getStoredExpenseIds(): number[] {
  try {
    return JSON.parse(localStorage.getItem(EXPENSE_IDS_KEY) || '[]');
  } catch { return []; }
}
export function setStoredExpenseIds(ids: number[]) {
  localStorage.setItem(EXPENSE_IDS_KEY, JSON.stringify(ids));
}

export function getStoredClients(): Client[] {
  try {
    return JSON.parse(localStorage.getItem(CLIENT_DATA_KEY) || '[]');
  } catch { return []; }
}
export function setStoredClients(clients: Client[]) {
  localStorage.setItem(CLIENT_DATA_KEY, JSON.stringify(clients));
}

export function getStoredInvoices(): Invoice[] {
  try {
    const raw = JSON.parse(localStorage.getItem(INVOICE_DATA_KEY) || '[]');
    return raw.map((inv: Record<string, unknown>) => ({
      ...inv,
      id: BigInt(inv.id as string),
      clientId: BigInt(inv.clientId as string),
      issueDate: BigInt(inv.issueDate as string),
      dueDate: BigInt(inv.dueDate as string),
      grandTotal: BigInt(inv.grandTotal as string),
      taxAmount: BigInt(inv.taxAmount as string),
      taxRate: BigInt(inv.taxRate as string),
      subtotal: BigInt(inv.subtotal as string),
      lineItems: (inv.lineItems as Record<string, unknown>[]).map((li) => ({
        ...li,
        lineTotal: BigInt(li.lineTotal as string),
        quantity: BigInt(li.quantity as string),
        unitPrice: BigInt(li.unitPrice as string),
      })),
    }));
  } catch { return []; }
}
export function setStoredInvoices(invoices: Invoice[]) {
  const serializable = invoices.map(inv => ({
    ...inv,
    id: inv.id.toString(),
    clientId: inv.clientId.toString(),
    issueDate: inv.issueDate.toString(),
    dueDate: inv.dueDate.toString(),
    grandTotal: inv.grandTotal.toString(),
    taxAmount: inv.taxAmount.toString(),
    taxRate: inv.taxRate.toString(),
    subtotal: inv.subtotal.toString(),
    lineItems: inv.lineItems.map(li => ({
      ...li,
      lineTotal: li.lineTotal.toString(),
      quantity: li.quantity.toString(),
      unitPrice: li.unitPrice.toString(),
    })),
  }));
  localStorage.setItem(INVOICE_DATA_KEY, JSON.stringify(serializable));
}

export function getStoredExpenses(): Expense[] {
  try {
    const raw = JSON.parse(localStorage.getItem(EXPENSE_DATA_KEY) || '[]');
    return raw.map((exp: Record<string, unknown>) => ({
      ...exp,
      id: BigInt(exp.id as string),
      date: BigInt(exp.date as string),
      amount: BigInt(exp.amount as string),
      receipt: exp.receipt ? new Uint8Array(exp.receipt as number[]) : undefined,
    }));
  } catch { return []; }
}
export function setStoredExpenses(expenses: Expense[]) {
  const serializable = expenses.map(exp => ({
    ...exp,
    id: exp.id.toString(),
    date: exp.date.toString(),
    amount: exp.amount.toString(),
    receipt: exp.receipt ? Array.from(exp.receipt) : null,
  }));
  localStorage.setItem(EXPENSE_DATA_KEY, JSON.stringify(serializable));
}
