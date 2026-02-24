import { useState, useMemo } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DollarSign, FileText, Clock, CheckCircle, AlertCircle, TrendingUp } from 'lucide-react';
import { InvoiceStatus } from '../backend';
import type { Invoice, Client } from '../backend';
import {
  getAllInvoices, updateInvoiceStatus, getAllClients,
} from '@/lib/store';
import { formatCurrency, formatDate, getInvoiceNumber, getStatusColor, getStatusLabel } from '@/lib/utils';

const STATUS_TABS = ['all', 'draft', 'sent', 'paid', 'overdue'] as const;
type StatusTab = typeof STATUS_TABS[number];

export function Dashboard() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<StatusTab>('all');

  const invoices = getAllInvoices();
  const clients = getAllClients();

  const clientMap = useMemo(() => {
    const map = new Map<string, Client>();
    clients.forEach(c => map.set(c.id.toString(), c));
    return map;
  }, [clients]);

  const stats = useMemo(() => {
    const paid = invoices.filter(i => i.status === InvoiceStatus.paid);
    const sent = invoices.filter(i => i.status === InvoiceStatus.sent);
    const overdue = invoices.filter(i => i.status === InvoiceStatus.overdue);
    const draft = invoices.filter(i => i.status === InvoiceStatus.draft);

    const sum = (arr: Invoice[]) => arr.reduce((s, i) => s + Number(i.grandTotal), 0);

    return {
      paid: { count: paid.length, total: sum(paid) },
      sent: { count: sent.length, total: sum(sent) },
      overdue: { count: overdue.length, total: sum(overdue) },
      draft: { count: draft.length, total: sum(draft) },
      all: { count: invoices.length, total: sum(invoices) },
    };
  }, [invoices]);

  const filteredInvoices = useMemo(() => {
    if (activeTab === 'all') return invoices;
    return invoices.filter(i => i.status === activeTab);
  }, [invoices, activeTab]);

  const handleStatusChange = (invoiceId: bigint, newStatus: InvoiceStatus) => {
    updateInvoiceStatus(invoiceId, newStatus);
    queryClient.invalidateQueries({ queryKey: ['invoices'] });
    // Force re-render
    window.dispatchEvent(new Event('storage'));
  };

  const [, forceUpdate] = useState(0);
  const refresh = () => forceUpdate(n => n + 1);

  const handleStatusChangeWithRefresh = (invoiceId: bigint, newStatus: InvoiceStatus) => {
    updateInvoiceStatus(invoiceId, newStatus);
    refresh();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div>
        <h1 className="font-display text-3xl font-bold text-foreground">Payment Dashboard</h1>
        <p className="text-muted-foreground mt-1">Track and manage invoice payment statuses</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="shadow-card border-border">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 rounded-lg bg-success/10">
                <CheckCircle size={18} className="text-success" />
              </div>
              <span className="text-xs font-semibold text-success bg-success/10 px-2 py-0.5 rounded-full">
                {stats.paid.count} invoices
              </span>
            </div>
            <p className="text-2xl font-bold text-foreground">{formatCurrency(stats.paid.total)}</p>
            <p className="text-xs text-muted-foreground mt-1 font-medium">Paid</p>
          </CardContent>
        </Card>

        <Card className="shadow-card border-border">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 rounded-lg bg-blue-100">
                <FileText size={18} className="text-blue-600" />
              </div>
              <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                {stats.sent.count} invoices
              </span>
            </div>
            <p className="text-2xl font-bold text-foreground">{formatCurrency(stats.sent.total)}</p>
            <p className="text-xs text-muted-foreground mt-1 font-medium">Sent</p>
          </CardContent>
        </Card>

        <Card className="shadow-card border-border">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 rounded-lg bg-destructive/10">
                <AlertCircle size={18} className="text-destructive" />
              </div>
              <span className="text-xs font-semibold text-destructive bg-destructive/10 px-2 py-0.5 rounded-full">
                {stats.overdue.count} invoices
              </span>
            </div>
            <p className="text-2xl font-bold text-foreground">{formatCurrency(stats.overdue.total)}</p>
            <p className="text-xs text-muted-foreground mt-1 font-medium">Overdue</p>
          </CardContent>
        </Card>

        <Card className="shadow-card border-border">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 rounded-lg bg-gold/10">
                <TrendingUp size={18} className="text-gold" />
              </div>
              <span className="text-xs font-semibold text-gold bg-gold/10 px-2 py-0.5 rounded-full">
                {stats.all.count} total
              </span>
            </div>
            <p className="text-2xl font-bold text-foreground">{formatCurrency(stats.all.total)}</p>
            <p className="text-xs text-muted-foreground mt-1 font-medium">All Invoices</p>
          </CardContent>
        </Card>
      </div>

      {/* Invoice List with Tabs */}
      <Card className="shadow-card border-border">
        <CardHeader className="pb-3">
          <CardTitle className="font-display text-lg">Invoice Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as StatusTab)}>
            <TabsList className="mb-4">
              <TabsTrigger value="all">All ({stats.all.count})</TabsTrigger>
              <TabsTrigger value="sent">Sent ({stats.sent.count})</TabsTrigger>
              <TabsTrigger value="paid">Paid ({stats.paid.count})</TabsTrigger>
              <TabsTrigger value="overdue">Overdue ({stats.overdue.count})</TabsTrigger>
              <TabsTrigger value="draft">Draft ({stats.draft.count})</TabsTrigger>
            </TabsList>

            {STATUS_TABS.map(tab => (
              <TabsContent key={tab} value={tab}>
                {filteredInvoices.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <FileText size={40} className="mx-auto mb-3 opacity-30" />
                    <p className="font-medium">No invoices found</p>
                    <p className="text-sm mt-1">Create invoices from the Invoices page</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {filteredInvoices.map(invoice => {
                      const client = clientMap.get(invoice.clientId.toString());
                      return (
                        <div
                          key={invoice.id.toString()}
                          className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-muted/30 transition-colors"
                        >
                          <div className="flex items-center gap-4 min-w-0">
                            <div className="shrink-0">
                              <p className="text-sm font-bold text-primary">{getInvoiceNumber(invoice.id)}</p>
                              <p className="text-xs text-muted-foreground">{formatDate(invoice.issueDate)}</p>
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-foreground truncate">
                                {client?.fullName || 'Unknown Client'}
                              </p>
                              {client?.companyName && (
                                <p className="text-xs text-muted-foreground truncate">{client.companyName}</p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <span className="text-sm font-bold text-foreground hidden sm:block">
                              {formatCurrency(invoice.grandTotal)}
                            </span>
                            <Select
                              value={invoice.status}
                              onValueChange={(v) => handleStatusChangeWithRefresh(invoice.id, v as InvoiceStatus)}
                            >
                              <SelectTrigger className={`w-28 h-7 text-xs border ${getStatusColor(invoice.status)}`}>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value={InvoiceStatus.draft}>Draft</SelectItem>
                                <SelectItem value={InvoiceStatus.sent}>Sent</SelectItem>
                                <SelectItem value={InvoiceStatus.paid}>Paid</SelectItem>
                                <SelectItem value={InvoiceStatus.overdue}>Overdue</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
