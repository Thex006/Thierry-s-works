// Build: node products/estimate-invoice/build.mjs
import { writeXlsx } from '../lib/xlsx.mjs';

const N = 40;
const items = [['Description', 'Qty', 'Unit', 'Unit price', 'Line total']];
items.push(['Example: interior painting, living room', 1, 'job', 450, { f: 'IF(B2="","",B2*D2)' }]);
items.push(['Example: paint and supplies', 6, 'gal', 38, { f: 'IF(B3="","",B3*D3)' }]);
for (let r = 4; r <= N + 1; r++) items.push(['', '', '', '', { f: `IF(B${r}="","",B${r}*D${r})` }]);

const L = `Items!E2:E${N + 1}`;
const doc = [['Estimate / Invoice', 'Fill the cream cells'],
  ['Document type (Estimate or Invoice)', 'Estimate'],
  ['Number', 'E-1001'],
  ['Date', 46360],
  ['Valid / due until', 46390],
  ['Your business', 'Your Business Name'],
  ['Client', 'Jane Example'],
  ['Client address', '12 Oak St'],
  ['Subtotal', { f: `SUM(${L})` }],
  ['Discount %', 0],
  ['Tax %', 8],
  ['Discount', { f: 'B9*B10/100' }],
  ['Tax', { f: '(B9-B12)*B11/100' }],
  ['Total', { f: 'B9-B12+B13' }],
  ['Deposit paid', 0],
  ['Balance due', { f: 'B14-B15' }],
  ['Heading for printing', { f: 'UPPER(B2)&" "&B3' }],
  ['Terms / notes', 'Estimate valid 30 days. Invoice payable within 14 days.']];

const howTo = [['How to use'],
  ['1. Items tab: type each line (description, quantity, unit, unit price). Up to 40 lines. Line totals fill themselves.'],
  ['2. Estimate tab: pick Estimate, enter your details, the client, the discount and tax %. Total and balance due fill themselves.'],
  ['3. The job is approved? Change the type to Invoice, set a new number, enter any deposit paid. The same lines carry over, no retyping.'],
  ['4. Print or save as PDF from the Estimate tab and send it. Format the date cells as dates if your app shows numbers.'],
  ['Works in Excel, Google Sheets and LibreOffice. No macros. Check tax rules for your area.']];

writeXlsx(new URL('./Estimate-to-Invoice.xlsx', import.meta.url), [
  { name: 'Estimate', cols: [34, 40], rows: doc, lists: [{ ref: 'B2', items: ['Estimate', 'Invoice'] }] },
  { name: 'Items', cols: [44, 8, 8, 12, 14], rows: items, freeze: true },
  { name: 'How to use', cols: [110], rows: howTo },
]);
console.log('wrote Estimate-to-Invoice.xlsx');
