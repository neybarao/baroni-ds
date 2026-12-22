// Sample data for the Table stories (not a story).
import { html } from 'lit';

export const INVOICES = [
  { number: 'INV-1042', client: 'Acme Corp', status: 'Paid', date: '2026-12-01', amount: 1200 },
  { number: 'INV-1043', client: 'Globex', status: 'Pending', date: '2026-12-04', amount: 860.5 },
  { number: 'INV-1044', client: 'Initech', status: 'Overdue', date: '2026-11-18', amount: 3150 },
  { number: 'INV-1045', client: 'Umbrella', status: 'Paid', date: '2026-12-09', amount: 95 },
  { number: 'INV-1046', client: 'Hooli', status: 'Pending', date: '', amount: 12400 },
];

const usd = new Intl.NumberFormat('en', { style: 'currency', currency: 'USD' });
const tone = { Paid: 'success', Pending: 'warning', Overdue: 'danger' };

export const COLUMNS = [
  { key: 'number', label: 'Invoice', rowHeader: true },
  { key: 'client', label: 'Client', sortable: true },
  { key: 'status', label: 'Status', sortable: true, render: (r) => html`<baroni-badge variant=${tone[r.status]}>${r.status}</baroni-badge>` },
  { key: 'date', label: 'Date', sortable: true },
  { key: 'amount', label: 'Amount', sortable: true, align: 'end', render: (r) => usd.format(r.amount) },
];
