import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Plus, Receipt, Edit2, Trash2, Image } from 'lucide-react';
import { ExpenseForm } from '@/components/ExpenseForm';
import { useCreateExpense } from '@/hooks/useQueries';
import { getAllExpenses, addExpense, updateExpenseLocal, deleteExpenseLocal } from '@/lib/store';
import type { Expense } from '@/lib/types';
import { ExpenseCategory } from '../backend';
import { formatCurrency, formatDate, getCategoryLabel, getCategoryColor } from '@/lib/utils';
import { toast } from 'sonner';

const ALL_CATEGORIES = 'all';

export function Expenses() {
  const [formOpen, setFormOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [deletingId, setDeletingId] = useState<bigint | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>(ALL_CATEGORIES);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [, forceUpdate] = useState(0);
  const refresh = () => forceUpdate(n => n + 1);

  const createExpense = useCreateExpense();
  const expenses = getAllExpenses();

  const filtered = useMemo(() => {
    return expenses.filter(exp => {
      if (categoryFilter !== ALL_CATEGORIES && exp.category !== categoryFilter) return false;
      if (dateFrom) {
        const expMs = Number(exp.date / BigInt(1_000_000));
        if (expMs < new Date(dateFrom).getTime()) return false;
      }
      if (dateTo) {
        const expMs = Number(exp.date / BigInt(1_000_000));
        if (expMs > new Date(dateTo + 'T23:59:59').getTime()) return false;
      }
      return true;
    });
  }, [expenses, categoryFilter, dateFrom, dateTo]);

  const runningTotal = useMemo(() => {
    return filtered.reduce((sum, e) => sum + Number(e.amount), 0);
  }, [filtered]);

  const handleSubmit = async (data: {
    amount: bigint;
    category: ExpenseCategory;
    description: string;
    receipt: Uint8Array | null;
    date?: string;
  }) => {
    if (editingExpense) {
      const dateTs = data.date
        ? BigInt(new Date(data.date).getTime()) * BigInt(1_000_000)
        : editingExpense.date;
      updateExpenseLocal(editingExpense.id, {
        amount: data.amount,
        category: data.category,
        description: data.description,
        receipt: data.receipt ?? undefined,
        date: dateTs,
      });
      toast.success('Expense updated');
      refresh();
    } else {
      const id = await createExpense.mutateAsync({
        amount: data.amount,
        category: data.category,
        description: data.description,
        receipt: data.receipt,
      });
      const dateTs = data.date
        ? BigInt(new Date(data.date).getTime()) * BigInt(1_000_000)
        : BigInt(Date.now()) * BigInt(1_000_000);
      const newExpense: Expense = {
        id,
        date: dateTs,
        amount: data.amount,
        category: data.category,
        description: data.description,
        receipt: data.receipt ?? undefined,
      };
      addExpense(newExpense);
      toast.success('Expense logged');
      refresh();
    }
    setFormOpen(false);
    setEditingExpense(null);
  };

  const handleDelete = () => {
    if (deletingId === null) return;
    deleteExpenseLocal(deletingId);
    toast.success('Expense deleted');
    setDeletingId(null);
    refresh();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">Expenses</h1>
          <p className="text-muted-foreground mt-1">Track and categorize your business expenses</p>
        </div>
        <Button onClick={() => { setEditingExpense(null); setFormOpen(true); }} className="gap-2">
          <Plus size={16} />
          Log Expense
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_CATEGORIES}>All Categories</SelectItem>
            {Object.values(ExpenseCategory).map(cat => (
              <SelectItem key={cat} value={cat}>{getCategoryLabel(cat)}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex items-center gap-2">
          <Input
            type="date"
            value={dateFrom}
            onChange={e => setDateFrom(e.target.value)}
            className="w-36 text-sm"
          />
          <span className="text-muted-foreground text-sm">to</span>
          <Input
            type="date"
            value={dateTo}
            onChange={e => setDateTo(e.target.value)}
            className="w-36 text-sm"
          />
        </div>
        {(categoryFilter !== ALL_CATEGORIES || dateFrom || dateTo) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => { setCategoryFilter(ALL_CATEGORIES); setDateFrom(''); setDateTo(''); }}
            className="text-muted-foreground"
          >
            Clear filters
          </Button>
        )}
      </div>

      {/* Running Total */}
      <Card className="shadow-card border-border bg-primary/5">
        <CardContent className="p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Receipt size={18} className="text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                {filtered.length} expense{filtered.length !== 1 ? 's' : ''}
                {categoryFilter !== ALL_CATEGORIES && ` · ${getCategoryLabel(categoryFilter as ExpenseCategory)}`}
              </p>
              <p className="text-xs text-muted-foreground/70">Running total</p>
            </div>
          </div>
          <p className="text-2xl font-bold text-foreground">{formatCurrency(runningTotal)}</p>
        </CardContent>
      </Card>

      {/* Expense List */}
      <Card className="shadow-card border-border">
        <CardHeader className="pb-3">
          <CardTitle className="font-display text-lg">Expense Log</CardTitle>
        </CardHeader>
        <CardContent>
          {filtered.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <Receipt size={48} className="mx-auto mb-4 opacity-30" />
              <p className="font-semibold text-foreground">
                {expenses.length === 0 ? 'No expenses logged yet' : 'No expenses match your filters'}
              </p>
              <p className="text-sm mt-1">
                {expenses.length === 0 ? 'Start tracking your business expenses' : 'Try adjusting your filters'}
              </p>
              {expenses.length === 0 && (
                <Button onClick={() => setFormOpen(true)} className="mt-4 gap-2">
                  <Plus size={16} /> Log Expense
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              {[...filtered].sort((a, b) => Number(b.date - a.date)).map(expense => (
                <div
                  key={expense.id.toString()}
                  className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-muted/30 transition-colors group"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="shrink-0 text-center">
                      <p className="text-xs font-semibold text-muted-foreground">{formatDate(expense.date)}</p>
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate">
                        {expense.description || getCategoryLabel(expense.category)}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${getCategoryColor(expense.category)}`}>
                          {getCategoryLabel(expense.category)}
                        </span>
                        {expense.receipt && (
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Image size={10} /> Receipt
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-sm font-bold text-foreground">{formatCurrency(expense.amount)}</span>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => { setEditingExpense(expense); setFormOpen(true); }}
                      >
                        <Edit2 size={13} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive hover:text-destructive"
                        onClick={() => setDeletingId(expense.id)}
                      >
                        <Trash2 size={13} />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Expense Form */}
      <ExpenseForm
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditingExpense(null); }}
        onSubmit={handleSubmit}
        initialData={editingExpense}
        isLoading={createExpense.isPending}
      />

      {/* Delete Confirmation */}
      <AlertDialog open={deletingId !== null} onOpenChange={(o) => !o && setDeletingId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Expense</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this expense? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
