import { useState, useEffect, useMemo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import type { Client, Invoice, LineItem } from '../backend';
import { formatCurrency, dateToTimestamp, timestampToDateStr } from '@/lib/utils';

interface LineItemRow {
  description: string;
  quantity: string;
  unitPrice: string;
}

interface InvoiceFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: {
    clientId: bigint;
    issueDate: bigint;
    dueDate: bigint;
    lineItems: LineItem[];
    taxRate: bigint;
  }) => Promise<void>;
  clients: Client[];
  initialData?: Invoice | null;
  isLoading?: boolean;
}

const emptyRow = (): LineItemRow => ({ description: '', quantity: '1', unitPrice: '0' });

export function InvoiceForm({ open, onClose, onSubmit, clients, initialData, isLoading }: InvoiceFormProps) {
  const [clientId, setClientId] = useState('');
  const [issueDate, setIssueDate] = useState(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().split('T')[0];
  });
  const [rows, setRows] = useState<LineItemRow[]>([emptyRow()]);
  const [taxRate, setTaxRate] = useState('0');

  useEffect(() => {
    if (initialData) {
      setClientId(initialData.clientId.toString());
      setIssueDate(timestampToDateStr(initialData.issueDate));
      setDueDate(timestampToDateStr(initialData.dueDate));
      setTaxRate(initialData.taxRate.toString());
      setRows(initialData.lineItems.map(li => ({
        description: li.description,
        quantity: li.quantity.toString(),
        unitPrice: (Number(li.unitPrice) / 100).toFixed(2),
      })));
    } else {
      setClientId('');
      setIssueDate(new Date().toISOString().split('T')[0]);
      const d = new Date();
      d.setDate(d.getDate() + 30);
      setDueDate(d.toISOString().split('T')[0]);
      setRows([emptyRow()]);
      setTaxRate('0');
    }
  }, [initialData, open]);

  const subtotal = useMemo(() => {
    return rows.reduce((sum, row) => {
      const qty = parseFloat(row.quantity) || 0;
      const price = parseFloat(row.unitPrice) || 0;
      return sum + qty * price * 100;
    }, 0);
  }, [rows]);

  const taxAmount = useMemo(() => {
    const rate = parseFloat(taxRate) || 0;
    return (subtotal * rate) / 100;
  }, [subtotal, taxRate]);

  const grandTotal = subtotal + taxAmount;

  const updateRow = (idx: number, field: keyof LineItemRow, value: string) => {
    setRows(prev => prev.map((r, i) => i === idx ? { ...r, [field]: value } : r));
  };

  const addRow = () => setRows(prev => [...prev, emptyRow()]);
  const removeRow = (idx: number) => setRows(prev => prev.filter((_, i) => i !== idx));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientId) return;

    const lineItems: LineItem[] = rows.map(row => {
      const qty = BigInt(Math.round(parseFloat(row.quantity) || 0));
      const price = BigInt(Math.round((parseFloat(row.unitPrice) || 0) * 100));
      return {
        description: row.description,
        quantity: qty,
        unitPrice: price,
        lineTotal: qty * price,
      };
    });

    await onSubmit({
      clientId: BigInt(clientId),
      issueDate: dateToTimestamp(issueDate),
      dueDate: dateToTimestamp(dueDate),
      lineItems,
      taxRate: BigInt(Math.round(parseFloat(taxRate) || 0)),
    });
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            {initialData ? 'Edit Invoice' : 'Create New Invoice'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Client & Dates */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5 sm:col-span-1">
              <Label>Client *</Label>
              <Select value={clientId} onValueChange={setClientId} required>
                <SelectTrigger>
                  <SelectValue placeholder="Select client" />
                </SelectTrigger>
                <SelectContent>
                  {clients.map(c => (
                    <SelectItem key={c.id.toString()} value={c.id.toString()}>
                      {c.fullName} {c.companyName ? `(${c.companyName})` : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Issue Date *</Label>
              <Input type="date" value={issueDate} onChange={e => setIssueDate(e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label>Due Date *</Label>
              <Input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} required />
            </div>
          </div>

          <Separator />

          {/* Line Items */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-semibold">Line Items</Label>
              <Button type="button" variant="outline" size="sm" onClick={addRow}>
                <Plus size={14} className="mr-1" /> Add Row
              </Button>
            </div>

            {/* Header */}
            <div className="grid grid-cols-12 gap-2 text-xs font-semibold text-muted-foreground px-1">
              <span className="col-span-5">Description</span>
              <span className="col-span-2 text-center">Qty</span>
              <span className="col-span-3 text-right">Unit Price</span>
              <span className="col-span-2 text-right">Total</span>
            </div>

            {rows.map((row, idx) => {
              const lineTotal = (parseFloat(row.quantity) || 0) * (parseFloat(row.unitPrice) || 0);
              return (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                  <Input
                    className="col-span-5 text-sm"
                    value={row.description}
                    onChange={e => updateRow(idx, 'description', e.target.value)}
                    placeholder="Service or product"
                    required
                  />
                  <Input
                    className="col-span-2 text-sm text-center"
                    type="number"
                    min="0"
                    step="1"
                    value={row.quantity}
                    onChange={e => updateRow(idx, 'quantity', e.target.value)}
                  />
                  <Input
                    className="col-span-3 text-sm text-right"
                    type="number"
                    min="0"
                    step="0.01"
                    value={row.unitPrice}
                    onChange={e => updateRow(idx, 'unitPrice', e.target.value)}
                    placeholder="0.00"
                  />
                  <div className="col-span-1 text-right text-sm font-medium text-foreground">
                    ${lineTotal.toFixed(2)}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeRow(idx)}
                    disabled={rows.length === 1}
                    className="col-span-1 flex justify-center text-muted-foreground hover:text-destructive disabled:opacity-30 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              );
            })}
          </div>

          <Separator />

          {/* Totals */}
          <div className="flex justify-end">
            <div className="w-64 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium">{formatCurrency(Math.round(subtotal))}</span>
              </div>
              <div className="flex items-center justify-between text-sm gap-3">
                <span className="text-muted-foreground">Tax Rate (%)</span>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  value={taxRate}
                  onChange={e => setTaxRate(e.target.value)}
                  className="w-20 text-right text-sm h-7"
                />
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Tax Amount</span>
                <span className="font-medium">{formatCurrency(Math.round(taxAmount))}</span>
              </div>
              <Separator />
              <div className="flex justify-between font-bold text-base">
                <span>Grand Total</span>
                <span className="text-gold">{formatCurrency(Math.round(grandTotal))}</span>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading || !clientId}>
              {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {initialData ? 'Save Changes' : 'Create Invoice'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
