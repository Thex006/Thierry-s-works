// Build: node products/cleaning-checklist/build.mjs
import { writeXlsx } from '../lib/xlsx.mjs';

const tasks = {
  Kitchen: ['Wipe counters and backsplash', 'Clean stovetop and knobs', 'Wipe microwave inside and out', 'Wipe cabinet fronts and handles', 'Clean sink and faucet', 'Wipe fridge exterior', 'Empty trash and replace liner', 'Sweep and mop floor'],
  Bathroom: ['Clean and disinfect toilet', 'Scrub shower and tub', 'Clean sink, faucet and counter', 'Polish mirror', 'Restock paper and soap', 'Empty trash', 'Mop floor'],
  Bedroom: ['Make bed / change linens', 'Dust surfaces and nightstands', 'Dust lamps and frames', 'Vacuum floor and under bed edges', 'Empty trash'],
  'Living areas': ['Dust shelves and surfaces', 'Wipe light switches and door handles', 'Dust TV and electronics', 'Fluff and vacuum couch', 'Vacuum rugs and floors', 'Mop hard floors'],
  'Deep clean extras': ['Inside oven', 'Inside fridge', 'Baseboards', 'Window sills and tracks', 'Inside cabinets', 'Ceiling fans and vents'],
};
const freq = { 'Deep clean extras': 'Deep / move-out' };

const checklist = [['Room', 'Task', 'Clean type', 'Done', 'Notes']];
for (const [room, list] of Object.entries(tasks)) for (const t of list) checklist.push([room, t, freq[room] || 'Standard', '', '']);
const n = checklist.length;
checklist.push([], ['Progress', { f: `COUNTIF(D2:D${n},"Yes")&" of "&COUNTA(B2:B${n})&" done"` }]);

const jobs = [['Date', 'Client', 'Address', 'Clean type', 'Hours', 'Rate / hr', 'Total', 'Paid']];
for (let r = 2; r <= 101; r++) jobs.push(['', '', '', '', '', '', { f: `IF(E${r}="","",E${r}*F${r})` }, '']);
jobs.push([], ['', '', '', '', 'Totals', '', { f: 'SUM(G2:G101)' }, { f: 'COUNTIF(H2:H101,"Yes")&" paid"' }]);

const howTo = [['How to use'],
  ['1. Checklist tab: print it or use it on a tablet. Pick Yes in the Done column as you go; the progress line updates.'],
  ['2. Add or remove tasks to match your service. Deep clean extras are for deep and move-out jobs.'],
  ['3. Jobs tab: one row per job. Enter hours and your hourly rate; the total fills itself. Mark Paid when the client pays.'],
  ['Works in Excel, Google Sheets and LibreOffice. No macros.']];

writeXlsx(new URL('./Cleaning-Checklist.xlsx', import.meta.url), [
  { name: 'Checklist', cols: [18, 40, 16, 8, 30], rows: checklist, freeze: true, lists: [{ ref: `D2:D${n}`, items: ['Yes', 'No'] }] },
  { name: 'Jobs', cols: [12, 22, 30, 16, 8, 10, 10, 8], rows: jobs, freeze: true, lists: [{ ref: 'D2:D101', items: ['Standard', 'Deep', 'Move-out'] }, { ref: 'H2:H101', items: ['Yes', 'No'] }] },
  { name: 'How to use', cols: [100], rows: howTo },
]);
console.log('wrote Cleaning-Checklist.xlsx,', n - 1, 'tasks');
