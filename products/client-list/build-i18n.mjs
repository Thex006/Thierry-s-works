// Build: node products/client-list/build-i18n.mjs  -> Spanish and German Client List (localisation bet)
import { writeXlsx } from '../lib/xlsx.mjs';

const L = {
  es: {
    file: 'Lista-de-Clientes.xlsx', tabs: ['Clientes', 'Resumen', 'Cómo usar'],
    head: ['Cliente', 'Teléfono', 'Email', 'Dirección', 'Servicio', 'Último trabajo', 'Repetir cada (días)', 'Próxima visita', 'Estado', 'Notas'],
    status: ['Posible', 'Activo', 'Inactivo'],
    example: ['Ana Ejemplo', '600 000 000', 'ana@ejemplo.com', 'Calle Mayor 12', 'Jardinería', 'Fila de ejemplo: bórrela o escriba encima'],
    sum: ['Resumen', 'Clientes (total)', 'Activos', 'Posibles', 'Inactivos', 'Seguimientos atrasados', 'Próximos 7 días', 'Hoy'],
    how: ['Cómo usar',
      '1. Pestaña Clientes: una fila por cliente. Elija un Estado (Posible, Activo, Inactivo).',
      '2. Escriba la fecha del último trabajo y cada cuántos días se repite. La próxima visita se calcula sola.',
      '3. Pestaña Resumen: muestra los seguimientos atrasados y los de esta semana. Si ve números en vez de fechas, dé formato de fecha a esas columnas.',
      'Funciona en Excel, Google Sheets y LibreOffice. Sin macros.'],
  },
  de: {
    file: 'Kundenliste.xlsx', tabs: ['Kunden', 'Übersicht', 'Anleitung'],
    head: ['Kunde', 'Telefon', 'E-Mail', 'Adresse', 'Leistung', 'Letzter Auftrag', 'Wiederholen alle (Tage)', 'Nächster Termin', 'Status', 'Notizen'],
    status: ['Interessent', 'Aktiv', 'Inaktiv'],
    example: ['Anna Beispiel', '0170 0000000', 'anna@beispiel.de', 'Hauptstr. 12', 'Gartenpflege', 'Beispielzeile: löschen oder überschreiben'],
    sum: ['Übersicht', 'Kunden (gesamt)', 'Aktiv', 'Interessenten', 'Inaktiv', 'Überfällige Termine', 'In den nächsten 7 Tagen', 'Heute'],
    how: ['Anleitung',
      '1. Tab Kunden: eine Zeile pro Kunde. Status wählen (Interessent, Aktiv, Inaktiv).',
      '2. Datum des letzten Auftrags und den Abstand in Tagen eintragen. Der nächste Termin rechnet sich selbst.',
      '3. Tab Übersicht: zeigt überfällige Termine und die dieser Woche. Zeigt Ihr Programm Zahlen statt Datum, die Spalten als Datum formatieren.',
      'Funktioniert in Excel, Google Sheets und LibreOffice. Keine Makros.'],
  },
};

const N = 200;
const next = r => ({ f: `IF(OR(F${r}="",G${r}=""),"",F${r}+G${r})` });
for (const t of Object.values(L)) {
  const [act, lead, inact] = [t.status[1], t.status[0], t.status[2]];
  const e = t.example;
  const rows = [t.head, [e[0], e[1], e[2], e[3], e[4], 46000, 30, next(2), act, e[5]]];
  for (let r = 3; r <= N + 1; r++) rows.push(['', '', '', '', '', '', '', next(r), '', '']);
  const s = t.sum, q = `'${t.tabs[0]}'!`, H = `${q}H2:H${N + 1}`, I = `${q}I2:I${N + 1}`;
  const summary = [[s[0], ''],
    [s[1], { f: `COUNTA(${q}A2:A${N + 1})` }],
    [s[2], { f: `COUNTIF(${I},"${act}")` }],
    [s[3], { f: `COUNTIF(${I},"${lead}")` }],
    [s[4], { f: `COUNTIF(${I},"${inact}")` }],
    [s[5], { f: `COUNTIFS(${H},"<"&TODAY(),${I},"${act}")` }],
    [s[6], { f: `COUNTIFS(${H},">="&TODAY(),${H},"<="&TODAY()+7,${I},"${act}")` }],
    [s[7], { f: 'TODAY()' }]];
  writeXlsx(new URL('./' + t.file, import.meta.url), [
    { name: t.tabs[0], cols: [22, 14, 26, 28, 18, 14, 14, 14, 12, 34], rows, freeze: true, lists: [{ ref: `I2:I${N + 1}`, items: t.status }] },
    { name: t.tabs[1], cols: [28, 12], rows: summary },
    { name: t.tabs[2], cols: [110], rows: t.how.map(x => [x]) },
  ]);
  console.log('wrote', t.file);
}
