// Local type definitions for data structures not exported by the backend interface
import type { ExpenseCategory } from '../backend';

export interface Expense {
  id: bigint;
  date: bigint;
  amount: bigint;
  category: ExpenseCategory;
  description: string;
  receipt?: Uint8Array;
}
