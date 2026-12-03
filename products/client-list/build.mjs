// Build: node products/client-list/build.mjs
import { writeXlsx } from '../lib/xlsx.mjs';

const N = 200;
const clients = [['Client', 'Phone', 'Email', 'Address', 'Service', 'Last job', 'Repeat every (days)', 'Next due', 'Status', 'Notes']];
clients.push(['Jane Example', '555-0100', 'jane@example.com', '12 Oak St', 'Lawn care', 46000, 30,
  { f: 'IF(OR(F2="",G2=""),"",F2+G2)' }, 'Active', 'Example row: delete or overwrite']);
for (let r = 3; r <= N + 1; r++) clients.push(['', '', '', '', '', '', '', { f: `IF(OR(F${r}="",G${r}=""),"",F${r}+G${r})` }, '', '']);

const today = { f: 'TODAY()' };
const summary = [['Summary', ''],
  ['Clients (total)', { f: `COUNTA(Clients!A2:A${N + 1})` }],
  ['Active', { f: `COUNTIF(Clients!I2:I${N + 1},"Active")` }],
  ['Leads', { f: `COUNTIF(Clients!I2:I${N + 1},"Lead")` }],
  ['Inactive', { f: `COUNTIF(Clients!I2:I${N + 1},"Inactive")` }],
  ['Follow-ups overdue', { f: `COUNTIFS(Clients!H2:H${N + 1},"<"&TODAY(),Clients!I2:I${N + 1},"Active")` }],
  ['Due in next 7 days', { f: `COUNTIFS(Clients!H2:H${N + 1},">="&TODAY(),Clients!H2:H${N + 1},"<="&TODAY()+7,Clients!I2:I${N + 1},"Active")` }],
  ['Today', today]];

const howTo = [['How to use'],
  ['1. Clients tab: one row per client. Pick a Status (Lead, Active, Inactive).'],
  ['2. Enter the date of the last job and how often it repeats (in days). Next due fills itself.'],
  ['3. Summary tab: shows how many follow-ups are overdue or due this week. Format the Last job and Next due columns as dates if your app shows numbers.'],
  ['Works in Excel, Google Sheets and LibreOffice. No macros.']];

writeXlsx(new URL('./Client-List.xlsx', import.meta.url), [
  { name: 'Clients', cols: [22, 14, 26, 28, 18, 12, 12, 12, 10, 34], rows: clients, freeze: true, lists: [{ ref: `I2:I${N + 1}`, items: ['Lead', 'Active', 'Inactive'] }] },
  { name: 'Summary', cols: [26, 12], rows: summary },
  { name: 'How to use', cols: [110], rows: howTo },
]);
console.log('wrote Client-List.xlsx');
