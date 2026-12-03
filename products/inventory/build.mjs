// Build: node products/inventory/build.mjs
import { writeXlsx } from '../lib/xlsx.mjs';

const N = 200;
const items = [['Item', 'SKU / code', 'Location', 'In stock', 'Reorder at', 'Unit cost', 'Stock value', 'Reorder?', 'Supplier', 'Notes']];
const row = (r) => [{ f: `IF(OR(D${r}="",F${r}=""),"",D${r}*F${r})` }, { f: `IF(OR(D${r}="",E${r}=""),"",IF(D${r}<=E${r},"REORDER","OK"))` }];
items.push(['Paint roller 9in', 'PR-09', 'Van shelf 1', 4, 5, 3.5, ...row(2), 'Hardware store', 'Example row: delete or overwrite']);
for (let r = 3; r <= N + 1; r++) items.push(['', '', '', '', '', '', ...row(r), '', '']);

const summary = [['Summary', ''],
  ['Items tracked', { f: `COUNTA(Items!A2:A${N + 1})` }],
  ['Total units in stock', { f: `SUM(Items!D2:D${N + 1})` }],
  ['Total stock value', { f: `SUM(Items!G2:G${N + 1})` }],
  ['Items to reorder', { f: `COUNTIF(Items!H2:H${N + 1},"REORDER")` }]];

const log = [['Date', 'Item', 'Change (+ in / - out)', 'Reason / job']];
for (let r = 2; r <= 201; r++) log.push(['', '', '', '']);

const howTo = [['How to use'],
  ['1. Items tab: one row per item. Enter what is in stock, the level at which you reorder, and the unit cost.'],
  ['2. Stock value and Reorder? fill themselves. REORDER shows when stock is at or below your level.'],
  ['3. Summary tab: total value and how many items need reordering.'],
  ['4. Stock log tab: optional notebook of what came in and went out. Update the In stock number on the Items tab after each change.'],
  ['Works in Excel, Google Sheets and LibreOffice. No macros. Prices in your own currency.']];

writeXlsx(new URL('./Inventory-Tracker.xlsx', import.meta.url), [
  { name: 'Items', cols: [24, 14, 16, 10, 11, 11, 12, 11, 20, 34], rows: items, freeze: true },
  { name: 'Summary', cols: [24, 14], rows: summary },
  { name: 'Stock log', cols: [12, 24, 20, 34], rows: log, freeze: true },
  { name: 'How to use', cols: [110], rows: howTo },
]);
console.log('wrote Inventory-Tracker.xlsx');
