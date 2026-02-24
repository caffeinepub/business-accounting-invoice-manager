import { useState, useEffect, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Upload, X } from 'lucide-react';
import { ExpenseCategory } from '../backend';
import type { Expense } from '../lib/types';
import { getCategoryLabel } from '@/lib/utils';

interface ExpenseFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: {
    amount: bigint;
    category: ExpenseCategory;
    description: string;
    receipt: Uint8Array | null;
    date?: string;
  }) => Promise<void>;
  initialData?: Expense | null;
  isLoading?: boolean;
}

const CATEGORIES = [
  ExpenseCategory.travel,
  ExpenseCategory.supplies,
  ExpenseCategory.software,
  ExpenseCategory.utilities,
  ExpenseCategory.other,
];

export function ExpenseForm({ open, onClose, onSubmit, initialData, isLoading }: ExpenseFormProps) {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>(ExpenseCategory.other);
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);
  const [receiptBytes, setReceiptBytes] = useState<Uint8Array | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialData) {
      setAmount((Number(initialData.amount) / 100).toFixed(2));
      setCategory(initialData.category as ExpenseCategory);
      setDescription(initialData.description);
      const ms = Number(initialData.date / BigInt(1_000_000));
      setDate(new Date(ms).toISOString().split('T')[0]);
      if (initialData.receipt) {
        // Copy into a fresh Uint8Array backed by a plain ArrayBuffer to satisfy Blob constructor
        const copy = new Uint8Array(initialData.receipt);
        const blob = new Blob([copy], { type: 'image/jpeg' });
        setReceiptPreview(URL.createObjectURL(blob));
        setReceiptBytes(copy);
      } else {
        setReceiptPreview(null);
        setReceiptBytes(null);
      }
    } else {
      setAmount('');
      setCategory(ExpenseCategory.other);
      setDescription('');
      setDate(new Date().toISOString().split('T')[0]);
      setReceiptPreview(null);
      setReceiptBytes(null);
    }
  }, [initialData, open]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result;
      if (result instanceof ArrayBuffer) {
        setReceiptBytes(new Uint8Array(result));
        const blob = new Blob([result], { type: file.type });
        setReceiptPreview(URL.createObjectURL(blob));
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const clearReceipt = () => {
    setReceiptPreview(null);
    setReceiptBytes(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountCents = BigInt(Math.round((parseFloat(amount) || 0) * 100));
    await onSubmit({
      amount: amountCents,
      category,
      description,
      receipt: receiptBytes,
      date,
    });
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            {initialData ? 'Edit Expense' : 'Log New Expense'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="amount">Amount ($) *</Label>
              <Input
                id="amount"
                type="number"
                min="0"
                step="0.01"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                placeholder="0.00"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="date">Date *</Label>
              <Input
                id="date"
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Category *</Label>
            <Select value={category} onValueChange={(v) => setCategory(v as ExpenseCategory)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map(cat => (
                  <SelectItem key={cat} value={cat}>
                    {getCategoryLabel(cat)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Brief description of the expense..."
              rows={2}
            />
          </div>

          {/* Receipt Upload */}
          <div className="space-y-2">
            <Label>Receipt (optional)</Label>
            {receiptPreview ? (
              <div className="relative rounded-lg overflow-hidden border border-border">
                <img
                  src={receiptPreview}
                  alt="Receipt preview"
                  className="w-full max-h-40 object-contain bg-muted"
                />
                <button
                  type="button"
                  onClick={clearReceipt}
                  className="absolute top-2 right-2 bg-destructive text-destructive-foreground rounded-full p-1 hover:opacity-90 transition-opacity"
                >
                  <X size={12} />
                </button>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-border rounded-lg p-6 text-center cursor-pointer hover:border-primary/50 hover:bg-muted/50 transition-colors"
              >
                <Upload size={20} className="mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">Click to upload receipt</p>
                <p className="text-xs text-muted-foreground/60 mt-1">PNG, JPG, PDF up to 5MB</p>
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,.pdf"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {initialData ? 'Save Changes' : 'Log Expense'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
