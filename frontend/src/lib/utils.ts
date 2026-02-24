import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { InvoiceStatus, ExpenseCategory } from '../backend';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: bigint | number): string {
  const num = typeof amount === 'bigint' ? Number(amount) : amount;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(num / 100);
}

export function formatDate(timestamp: bigint | number): string {
  const ms = typeof timestamp === 'bigint'
    ? Number(timestamp / BigInt(1_000_000))
    : timestamp;
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(ms));
}

export function dateToTimestamp(dateStr: string): bigint {
  return BigInt(new Date(dateStr).getTime()) * BigInt(1_000_000);
}

export function timestampToDateStr(ts: bigint): string {
  const ms = Number(ts / BigInt(1_000_000));
  const d = new Date(ms);
  return d.toISOString().split('T')[0];
}

export function getInvoiceNumber(id: bigint | number): string {
  const num = typeof id === 'bigint' ? Number(id) : id;
  return `INV-${String(num).padStart(4, '0')}`;
}

export function getStatusColor(status: InvoiceStatus): string {
  switch (status) {
    case 'paid': return 'bg-success/15 text-success border-success/30';
    case 'sent': return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'overdue': return 'bg-destructive/10 text-destructive border-destructive/30';
    case 'draft': return 'bg-muted text-muted-foreground border-border';
    default: return 'bg-muted text-muted-foreground border-border';
  }
}

export function getStatusLabel(status: InvoiceStatus): string {
  switch (status) {
    case 'paid': return 'Paid';
    case 'sent': return 'Sent';
    case 'overdue': return 'Overdue';
    case 'draft': return 'Draft';
    default: return status;
  }
}

export function getCategoryLabel(category: ExpenseCategory): string {
  switch (category) {
    case 'travel': return 'Travel';
    case 'supplies': return 'Supplies';
    case 'software': return 'Software';
    case 'utilities': return 'Utilities';
    case 'other': return 'Other';
    default: return category;
  }
}

export function getCategoryColor(category: ExpenseCategory): string {
  switch (category) {
    case 'travel': return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'supplies': return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'software': return 'bg-purple-50 text-purple-700 border-purple-200';
    case 'utilities': return 'bg-green-50 text-green-700 border-green-200';
    case 'other': return 'bg-gray-50 text-gray-700 border-gray-200';
    default: return 'bg-muted text-muted-foreground border-border';
  }
}
