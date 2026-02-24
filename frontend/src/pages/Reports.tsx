import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, TrendingDown, DollarSign, BarChart3 } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import { getAllInvoices, getAllExpenses } from '@/lib/store';
import { InvoiceStatus, ExpenseCategory } from '../backend';
import { formatCurrency, getCategoryLabel } from '@/lib/utils';
import { cn } from '@/lib/utils';

type PeriodType = 'monthly' | 'yearly';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const CATEGORY_COLORS: Record<string, string> = {
  travel: '#3b82f6',
  supplies: '#f59e0b',
  software: '#8b5cf6',
  utilities: '#10b981',
  other: '#6b7280',
};

export function Reports() {
  const now = new Date();
  const [periodType, setPeriodType] = useState<PeriodType>('monthly');
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth());
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());

  const invoices = getAllInvoices();
  const expenses = getAllExpenses();

  const years = useMemo(() => {
    const currentYear = now.getFullYear();
    return Array.from({ length: 5 }, (_, i) => currentYear - i);
  }, []);

  const report = useMemo(() => {
    const isInPeriod = (ts: bigint) => {
      const ms = Number(ts / BigInt(1_000_000));
      const d = new Date(ms);
      if (periodType === 'monthly') {
        return d.getFullYear() === selectedYear && d.getMonth() === selectedMonth;
      } else {
        return d.getFullYear() === selectedYear;
      }
    };

    // Revenue: sum of paid invoices in period
    const paidInvoices = invoices.filter(
      inv => inv.status === InvoiceStatus.paid && isInPeriod(inv.issueDate)
    );
    const totalRevenue = paidInvoices.reduce((s, inv) => s + Number(inv.grandTotal), 0);

    // Expenses in period
    const periodExpenses = expenses.filter(exp => isInPeriod(exp.date));
    const totalExpenses = periodExpenses.reduce((s, exp) => s + Number(exp.amount), 0);

    const netProfit = totalRevenue - totalExpenses;

    // Category breakdown
    const breakdown: Record<string, number> = {
      travel: 0, supplies: 0, software: 0, utilities: 0, other: 0,
    };
    periodExpenses.forEach(exp => {
      const cat = exp.category as string;
      if (cat in breakdown) breakdown[cat] += Number(exp.amount);
    });

    const categoryData = Object.entries(breakdown)
      .map(([cat, amount]) => ({
        name: getCategoryLabel(cat as ExpenseCategory),
        value: amount,
        category: cat,
        formatted: formatCurrency(amount),
      }))
      .filter(d => d.value > 0);

    // Monthly trend (for yearly view)
    const monthlyTrend = MONTHS.map((month, idx) => {
      const monthInvoices = invoices.filter(inv => {
        const ms = Number(inv.issueDate / BigInt(1_000_000));
        const d = new Date(ms);
        return inv.status === InvoiceStatus.paid && d.getFullYear() === selectedYear && d.getMonth() === idx;
      });
      const monthExpenses = expenses.filter(exp => {
        const ms = Number(exp.date / BigInt(1_000_000));
        const d = new Date(ms);
        return d.getFullYear() === selectedYear && d.getMonth() === idx;
      });
      return {
        month: month.slice(0, 3),
        revenue: monthInvoices.reduce((s, inv) => s + Number(inv.grandTotal), 0) / 100,
        expenses: monthExpenses.reduce((s, exp) => s + Number(exp.amount), 0) / 100,
      };
    });

    return { totalRevenue, totalExpenses, netProfit, categoryData, monthlyTrend };
  }, [invoices, expenses, periodType, selectedMonth, selectedYear]);

  const isProfit = report.netProfit >= 0;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">Financial Reports</h1>
          <p className="text-muted-foreground mt-1">Overview of your business finances</p>
        </div>

        {/* Period Selector */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex rounded-lg border border-border overflow-hidden">
            <button
              onClick={() => setPeriodType('monthly')}
              className={cn(
                'px-4 py-2 text-sm font-medium transition-colors',
                periodType === 'monthly'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-card text-muted-foreground hover:bg-muted'
              )}
            >
              Monthly
            </button>
            <button
              onClick={() => setPeriodType('yearly')}
              className={cn(
                'px-4 py-2 text-sm font-medium transition-colors',
                periodType === 'yearly'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-card text-muted-foreground hover:bg-muted'
              )}
            >
              Yearly
            </button>
          </div>

          {periodType === 'monthly' && (
            <select
              value={selectedMonth}
              onChange={e => setSelectedMonth(Number(e.target.value))}
              className="h-9 rounded-lg border border-border bg-card text-foreground text-sm px-3 focus:outline-none focus:ring-2 focus:ring-ring"
            >
              {MONTHS.map((m, i) => (
                <option key={i} value={i}>{m}</option>
              ))}
            </select>
          )}

          <select
            value={selectedYear}
            onChange={e => setSelectedYear(Number(e.target.value))}
            className="h-9 rounded-lg border border-border bg-card text-foreground text-sm px-3 focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {years.map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Total Revenue */}
        <Card className="shadow-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2.5 rounded-xl bg-success/10">
                <DollarSign size={20} className="text-success" />
              </div>
              <span className="text-xs font-semibold text-success bg-success/10 px-2.5 py-1 rounded-full">
                Revenue
              </span>
            </div>
            <p className="text-3xl font-bold text-foreground">{formatCurrency(report.totalRevenue)}</p>
            <p className="text-sm text-muted-foreground mt-1">
              Total Revenue
              {periodType === 'monthly'
                ? ` · ${MONTHS[selectedMonth].slice(0, 3)} ${selectedYear}`
                : ` · ${selectedYear}`}
            </p>
          </CardContent>
        </Card>

        {/* Total Expenses */}
        <Card className="shadow-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2.5 rounded-xl bg-destructive/10">
                <BarChart3 size={20} className="text-destructive" />
              </div>
              <span className="text-xs font-semibold text-destructive bg-destructive/10 px-2.5 py-1 rounded-full">
                Expenses
              </span>
            </div>
            <p className="text-3xl font-bold text-foreground">{formatCurrency(report.totalExpenses)}</p>
            <p className="text-sm text-muted-foreground mt-1">
              Total Expenses
              {periodType === 'monthly'
                ? ` · ${MONTHS[selectedMonth].slice(0, 3)} ${selectedYear}`
                : ` · ${selectedYear}`}
            </p>
          </CardContent>
        </Card>

        {/* Net Profit */}
        <Card className={cn(
          'shadow-card border-border',
          isProfit ? 'bg-success/5' : 'bg-destructive/5'
        )}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className={cn(
                'p-2.5 rounded-xl',
                isProfit ? 'bg-success/10' : 'bg-destructive/10'
              )}>
                {isProfit
                  ? <TrendingUp size={20} className="text-success" />
                  : <TrendingDown size={20} className="text-destructive" />
                }
              </div>
              <span className={cn(
                'text-xs font-semibold px-2.5 py-1 rounded-full',
                isProfit
                  ? 'text-success bg-success/10'
                  : 'text-destructive bg-destructive/10'
              )}>
                {isProfit ? 'Profit' : 'Loss'}
              </span>
            </div>
            <p className={cn(
              'text-3xl font-bold',
              isProfit ? 'text-success' : 'text-destructive'
            )}>
              {isProfit ? '' : '-'}{formatCurrency(Math.abs(report.netProfit))}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Net Profit
              {periodType === 'monthly'
                ? ` · ${MONTHS[selectedMonth].slice(0, 3)} ${selectedYear}`
                : ` · ${selectedYear}`}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Trend Chart (yearly view) or Category Breakdown */}
        {periodType === 'yearly' && (
          <Card className="shadow-card border-border lg:col-span-2">
            <CardHeader className="pb-2">
              <CardTitle className="font-display text-lg">Monthly Revenue vs Expenses ({selectedYear})</CardTitle>
            </CardHeader>
            <CardContent>
              {report.monthlyTrend.every(d => d.revenue === 0 && d.expenses === 0) ? (
                <div className="flex items-center justify-center h-48 text-muted-foreground">
                  <p className="text-sm">No data available for {selectedYear}</p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={report.monthlyTrend} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.88 0.015 240)" />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `$${v}`} />
                    <Tooltip
                      formatter={(value: number) => [`$${value.toFixed(2)}`, '']}
                      contentStyle={{ borderRadius: '8px', border: '1px solid oklch(0.88 0.015 240)' }}
                    />
                    <Legend />
                    <Bar dataKey="revenue" name="Revenue" fill="#10b981" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="expenses" name="Expenses" fill="#ef4444" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        )}

        {/* Expense Breakdown by Category */}
        <Card className={cn('shadow-card border-border', periodType === 'yearly' ? '' : 'lg:col-span-1')}>
          <CardHeader className="pb-2">
            <CardTitle className="font-display text-lg">Expense Breakdown by Category</CardTitle>
          </CardHeader>
          <CardContent>
            {report.categoryData.length === 0 ? (
              <div className="flex items-center justify-center h-48 text-muted-foreground">
                <p className="text-sm">No expense data for this period</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={report.categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {report.categoryData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={CATEGORY_COLORS[entry.category] || '#6b7280'}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => [formatCurrency(value), 'Amount']}
                    contentStyle={{ borderRadius: '8px', border: '1px solid oklch(0.88 0.015 240)' }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Category Breakdown Table */}
        <Card className={cn('shadow-card border-border', periodType === 'yearly' ? '' : 'lg:col-span-1')}>
          <CardHeader className="pb-2">
            <CardTitle className="font-display text-lg">Category Details</CardTitle>
          </CardHeader>
          <CardContent>
            {report.categoryData.length === 0 ? (
              <div className="flex items-center justify-center h-48 text-muted-foreground">
                <p className="text-sm">No expense data for this period</p>
              </div>
            ) : (
              <div className="space-y-3">
                {report.categoryData.map(item => {
                  const pct = report.totalExpenses > 0
                    ? Math.round((item.value / report.totalExpenses) * 100)
                    : 0;
                  return (
                    <div key={item.category}>
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-3 h-3 rounded-full shrink-0"
                            style={{ backgroundColor: CATEGORY_COLORS[item.category] || '#6b7280' }}
                          />
                          <span className="text-sm font-medium text-foreground">{item.name}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-muted-foreground">{pct}%</span>
                          <span className="text-sm font-bold text-foreground">{item.formatted}</span>
                        </div>
                      </div>
                      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: CATEGORY_COLORS[item.category] || '#6b7280',
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
                <div className="pt-3 border-t border-border flex justify-between">
                  <span className="text-sm font-semibold text-foreground">Total</span>
                  <span className="text-sm font-bold text-foreground">{formatCurrency(report.totalExpenses)}</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
