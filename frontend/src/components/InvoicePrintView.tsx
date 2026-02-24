import { forwardRef } from 'react';
import type { Invoice, Client } from '../backend';
import { formatCurrency, formatDate, getInvoiceNumber } from '@/lib/utils';

interface InvoicePrintViewProps {
  invoice: Invoice;
  client: Client | null;
}

export const InvoicePrintView = forwardRef<HTMLDivElement, InvoicePrintViewProps>(
  ({ invoice, client }, ref) => {
    return (
      <div ref={ref} className="print-only bg-white text-gray-900 p-12 max-w-3xl mx-auto font-sans">
        {/* Header */}
        <div className="flex justify-between items-start mb-10">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-1">INVOICE</h1>
            <p className="text-lg font-semibold text-amber-600">{getInvoiceNumber(invoice.id)}</p>
          </div>
          <div className="text-right">
            <p className="text-xl font-bold text-gray-900">Your Business Name</p>
            <p className="text-sm text-gray-500 mt-1">123 Business Street</p>
            <p className="text-sm text-gray-500">City, State 00000</p>
            <p className="text-sm text-gray-500">billing@yourbusiness.com</p>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t-2 border-amber-500 mb-8" />

        {/* Bill To & Dates */}
        <div className="flex justify-between mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Bill To</p>
            {client ? (
              <>
                <p className="font-semibold text-gray-900">{client.fullName}</p>
                {client.companyName && <p className="text-gray-600">{client.companyName}</p>}
                {client.taxId && <p className="text-sm text-gray-500">Tax ID: {client.taxId}</p>}
                <p className="text-sm text-gray-500 mt-1">{client.billingAddress.street}</p>
                <p className="text-sm text-gray-500">
                  {client.billingAddress.city}, {client.billingAddress.state} {client.billingAddress.zip}
                </p>
                <p className="text-sm text-gray-500">{client.billingAddress.country}</p>
                <p className="text-sm text-gray-500 mt-1">{client.email}</p>
              </>
            ) : (
              <p className="text-gray-500">Client information unavailable</p>
            )}
          </div>
          <div className="text-right">
            <div className="mb-3">
              <p className="text-xs font-bold uppercase tracking-widest text-gray-400">Issue Date</p>
              <p className="font-medium text-gray-900">{formatDate(invoice.issueDate)}</p>
            </div>
            <div className="mb-3">
              <p className="text-xs font-bold uppercase tracking-widest text-gray-400">Due Date</p>
              <p className="font-medium text-gray-900">{formatDate(invoice.dueDate)}</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-gray-400">Status</p>
              <p className="font-semibold capitalize text-gray-900">{invoice.status}</p>
            </div>
          </div>
        </div>

        {/* Line Items Table */}
        <table className="w-full mb-8">
          <thead>
            <tr className="bg-gray-900 text-white">
              <th className="text-left py-3 px-4 text-sm font-semibold">Description</th>
              <th className="text-center py-3 px-4 text-sm font-semibold">Qty</th>
              <th className="text-right py-3 px-4 text-sm font-semibold">Unit Price</th>
              <th className="text-right py-3 px-4 text-sm font-semibold">Total</th>
            </tr>
          </thead>
          <tbody>
            {invoice.lineItems.map((item, idx) => (
              <tr key={idx} className={idx % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                <td className="py-3 px-4 text-sm text-gray-700">{item.description}</td>
                <td className="py-3 px-4 text-sm text-center text-gray-700">{item.quantity.toString()}</td>
                <td className="py-3 px-4 text-sm text-right text-gray-700">{formatCurrency(item.unitPrice)}</td>
                <td className="py-3 px-4 text-sm text-right font-medium text-gray-900">{formatCurrency(item.lineTotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals */}
        <div className="flex justify-end">
          <div className="w-64">
            <div className="flex justify-between py-2 text-sm">
              <span className="text-gray-500">Subtotal</span>
              <span className="font-medium text-gray-900">{formatCurrency(invoice.subtotal)}</span>
            </div>
            <div className="flex justify-between py-2 text-sm">
              <span className="text-gray-500">Tax ({invoice.taxRate.toString()}%)</span>
              <span className="font-medium text-gray-900">{formatCurrency(invoice.taxAmount)}</span>
            </div>
            <div className="border-t-2 border-gray-900 mt-2 pt-3 flex justify-between">
              <span className="font-bold text-gray-900 text-base">Grand Total</span>
              <span className="font-bold text-amber-600 text-lg">{formatCurrency(invoice.grandTotal)}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-16 pt-6 border-t border-gray-200 text-center">
          <p className="text-xs text-gray-400">Thank you for your business!</p>
        </div>
      </div>
    );
  }
);

InvoicePrintView.displayName = 'InvoicePrintView';
