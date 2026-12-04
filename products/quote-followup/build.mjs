// Build: node products/quote-followup/build.mjs
import { writeXlsx } from '../lib/xlsx.mjs';

const N = 200;
const quotes = [['Client', 'Phone / email', 'Job', 'Quote amount', 'Date sent', 'Status', 'Last follow-up', 'Next follow-up', 'Follow up today?', 'Notes']];
const row = r => [{ f: `IF(OR(E${r}="",F${r}<>"Open"),"",IF(G${r}="",E${r},G${r})+3)` }, { f: `IF(H${r}="","",IF(H${r}<=TODAY(),"YES",""))` }];
quotes.push(['Jane Example', '555-0101', 'Deck repair', 1800, 46360, 'Open', '', ...row(2), 'Wants it before spring']);
quotes.push(['Mark Sample', 'mark@example.com', 'Bathroom tile', 3200, 46355, 'Won', '', ...row(3), '']);
for (let r = 4; r <= N + 1; r++) quotes.push(['', '', '', '', '', '', '', ...row(r), '']);

const Q = c => `Quotes!${c}2:${c}${N + 1}`;
const summary = [['Summary', 'Value'],
  ['Quotes sent', { f: `COUNTA(${Q('A')})` }],
  ['Open', { f: `COUNTIF(${Q('F')},"Open")` }],
  ['Won', { f: `COUNTIF(${Q('F')},"Won")` }],
  ['Lost', { f: `COUNTIF(${Q('F')},"Lost")` }],
  ['Win rate % (won of decided)', { f: 'IF(B4+B5=0,"",ROUND(B4/(B4+B5)*100,0))' }],
  ['Value quoted', { f: `SUM(${Q('D')})` }],
  ['Value won', { f: `SUMIF(${Q('F')},"Won",${Q('D')})` }],
  ['Value still open', { f: `SUMIF(${Q('F')},"Open",${Q('D')})` }],
  ['Follow-ups due today', { f: `COUNTIF(${Q('I')},"YES")` }]];

const howTo = [['How to use'],
  ['1. Quotes tab: add a row for every estimate you send (client, contact, job, amount, date sent). Status starts as Open.'],
  ['2. Next follow-up fills itself: 3 days after the quote, or 3 days after your last follow-up. "YES" means call or email today.'],
  ['3. After each follow-up, type the date in Last follow-up. When the client decides, set Status to Won or Lost.'],
  ['4. Summary tab: win rate, money won and money still on the table, plus how many follow-ups are due today.'],
  ['Tip: sort or filter the Quotes tab by "Follow up today?" each morning. Works in Excel, Google Sheets and LibreOffice. No macros. Format date cells as dates if your app shows numbers.']];

writeXlsx(new URL('./Quote-Follow-Up-Tracker.xlsx', import.meta.url), [
  { name: 'Quotes', cols: [20, 20, 24, 13, 12, 10, 14, 14, 15, 30], rows: quotes, freeze: true, lists: [{ ref: `F2:F${N + 1}`, items: ['Open', 'Won', 'Lost'] }] },
  { name: 'Summary', cols: [30, 14], rows: summary },
  { name: 'How to use', cols: [120], rows: howTo },
]);
console.log('wrote Quote-Follow-Up-Tracker.xlsx');
