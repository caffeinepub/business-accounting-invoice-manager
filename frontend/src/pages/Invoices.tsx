import { useState, useMemo, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Plus, Search, Printer, Edit2, FileText } from 'lucide-react';
import { InvoiceForm } from '@/components/InvoiceForm';
import { InvoicePrintView } from '@/components/InvoicePrintView';
import { useCreateInvoice } from '@/hooks/useQueries';
import { getAllInvoices, addInvoice, getAllClients } from '@/lib/store';
import type { Invoice, LineItem } from '../backend';
import { InvoiceStatus } from '../backend';
import { formatCurrency, formatDate, getInvoiceNumber, getStatusColor, getStatusLabel } from '@/lib/utils';
import { toast } from 'sonner';

export function Invoices() {
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const [printInvoice, setPrintInvoice] = useState<Invoice | null>(null);
  const [, forceUpdate] = useState(0);
  const refresh = () => forceUpdate(n => n + 1);

  const createInvoice = useCreateInvoice();
  const invoices = getAllInvoices();
  const clients = getAllClients();

  const clientMap = useMemo(() => {
    const map = new Map<string, string>();
    clients.forEach(c => map.set(c.id.toString(), c.fullName + (c.companyName ? ` (${c.companyName})` : '')));
    return map;
  }, [clients]);

  const filtered = useMemo(() => {
    if (!search.trim()) return invoices;
    const q = search.toLowerCase();
    return invoices.filter(inv => {
      const clientName = clientMap.get(inv.clientId.toString()) || '';
      return (
        getInvoiceNumber(inv.id).toLowerCase().includes(q) ||
        clientName.toLowerCase().includes(q)
      );
    });
  }, [invoices, search, clientMap]);

  const handleSubmit = async (data: {
    clientId: bigint;
    issueDate: bigint;
    dueDate: bigint;
    lineItems: LineItem[];
    taxRate: bigint;
  }) => {
    if (editingInvoice) {
      // Update locally
      const subtotal = data.lineItems.reduce((s, li) => s + Number(li.lineTotal), 0);
      const taxAmount = Math.round((subtotal * Number(data.taxRate)) / 100);
      const updated: Invoice = {
        ...editingInvoice,
        clientId: data.clientId,
        issueDate: data.issueDate,
        dueDate: data.dueDate,
        lineItems: data.lineItems,
        taxRate: data.taxRate,
        subtotal: BigInt(subtotal),
        taxAmount: BigInt(taxAmount),
        grandTotal: BigInt(subtotal + taxAmount),
      };
      addInvoice(updated);
      toast.success('Invoice updated');
      refresh();
    } else {
      const id = await createInvoice.mutateAsync(data);
      const subtotal = data.lineItems.reduce((s, li) => s + Number(li.lineTotal), 0);
      const taxAmount = Math.round((subtotal * Number(data.taxRate)) / 100);
      const newInvoice: Invoice = {
        id,
        clientId: data.clientId,
        issueDate: data.issueDate,
        dueDate: data.dueDate,
        lineItems: data.lineItems,
        taxRate: data.taxRate,
        subtotal: BigInt(subtotal),
        taxAmount: BigInt(taxAmount),
        grandTotal: BigInt(subtotal + taxAmount),
        status: InvoiceStatus.draft,
      };
      addInvoice(newInvoice);
      toast.success(`Invoice ${getInvoiceNumber(id)} created`);
      refresh();
    }
    setFormOpen(false);
    setEditingInvoice(null);
  };

  const handlePrint = (invoice: Invoice) => {
    setPrintInvoice(invoice);
    setTimeout(() => {
      window.print();
      setPrintInvoice(null);
    }, 300);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">Invoices</h1>
          <p className="text-muted-foreground mt-1">Create and manage your invoices</p>
        </div>
        <Button onClick={() => { setEditingInvoice(null); setFormOpen(true); }} className="gap-2">
          <Plus size={16} />
          New Invoice
        </Button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by invoice # or client..."
          className="pl-9"
        />
      </div>

      {/* Invoice Table */}
      <Card className="shadow-card border-border">
        <CardHeader className="pb-3">
          <CardTitle className="font-display text-lg flex items-center gap-2">
            <FileText size={18} className="text-gold" />
            All Invoices
            <span className="text-sm font-normal text-muted-foreground ml-1">({filtered.length})</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filtered.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <FileText size={48} className="mx-auto mb-4 opacity-30" />
              <p className="font-semibold text-foreground">
                {search ? 'No invoices match your search' : 'No invoices yet'}
              </p>
              <p className="text-sm mt-1">
                {search ? 'Try a different search term' : 'Create your first invoice to get started'}
              </p>
              {!search && (
                <Button onClick={() => setFormOpen(true)} className="mt-4 gap-2">
                  <Plus size={16} /> Create Invoice
                </Button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Invoice #</th>
                    <th className="text-left py-3 px-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Client</th>
                    <th className="text-left py-3 px-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden sm:table-cell">Issue Date</th>
                    <th className="text-left py-3 px-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden md:table-cell">Due Date</th>
                    <th className="text-right py-3 px-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Total</th>
                    <th className="text-center py-3 px-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
                    <th className="text-right py-3 px-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map(invoice => {
                    const clientName = clientMap.get(invoice.clientId.toString()) || 'Unknown Client';
                    return (
                      <tr key={invoice.id.toString()} className="hover:bg-muted/30 transition-colors group">
                        <td className="py-3.5 px-2">
                          <span className="text-sm font-bold text-primary">{getInvoiceNumber(invoice.id)}</span>
                        </td>
                        <td className="py-3.5 px-2">
                          <span className="text-sm font-medium text-foreground">{clientName}</span>
                        </td>
                        <td className="py-3.5 px-2 hidden sm:table-cell">
                          <span className="text-sm text-muted-foreground">{formatDate(invoice.issueDate)}</span>
                        </td>
                        <td className="py-3.5 px-2 hidden md:table-cell">
                          <span className="text-sm text-muted-foreground">{formatDate(invoice.dueDate)}</span>
                        </td>
                        <td className="py-3.5 px-2 text-right">
                          <span className="text-sm font-bold text-foreground">{formatCurrency(invoice.grandTotal)}</span>
                        </td>
                        <td className="py-3.5 px-2 text-center">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStatusColor(invoice.status)}`}>
                            {getStatusLabel(invoice.status)}
                          </span>
                        </td>
                        <td className="py-3.5 px-2">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                              onClick={() => { setEditingInvoice(invoice); setFormOpen(true); }}
                            >
                              <Edit2 size={13} />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground"
                              onClick={() => handlePrint(invoice)}
                            >
                              <Printer size={13} />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Invoice Form */}
      <InvoiceForm
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditingInvoice(null); }}
        onSubmit={handleSubmit}
        clients={clients}
        initialData={editingInvoice}
        isLoading={createInvoice.isPending}
      />

      {/* Print View (hidden, shown only during print) */}
      {printInvoice && (
        <InvoicePrintView
          invoice={printInvoice}
          client={clients.find(c => c.id === printInvoice.clientId) || null}
        />
      )}
    </div>
  );
}
