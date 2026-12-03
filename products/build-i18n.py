# Build: python products/build-i18n.py -> Spanish and German Job Tracker and Invoice Maker (localisation bet).
# Loads the English xlsx and swaps text, sheet names, quoted formula tokens and number formats.
# Self-check: fails if any English text cell is left untranslated.
from pathlib import Path
from openpyxl import load_workbook

HERE = Path(__file__).parent
EUR = {'$0.000': '0.00 €', '$#,##0;($#,##0);"-"': '#,##0 €;-#,##0 €;"-"', '$#,##0.00': '#,##0.00 €'}

JOB = {
 'src': 'job-tracker/Job-Tracker.xlsx',
 'es': dict(file='job-tracker/Control-de-Trabajos.xlsx', date='dd/mm/yyyy',
  sheets={'Jobs': 'Trabajos', 'Summary': 'Resumen', 'How to use': 'Cómo usar'},
  tokens=[('Jobs!', 'Trabajos!'), ('"Quote sent"', '"Presupuesto enviado"'), ('"Booked"', '"Reservado"'),
          ('"Done"', '"Terminado"'), ('"Paid"', '"Cobrado"'), ('"Lost"', '"Perdido"'),
          ('Quote sent,Booked,Done,Paid,Lost', 'Presupuesto enviado,Reservado,Terminado,Cobrado,Perdido')],
  fmt={'0.0" days"': '0.0" días"'},
  text={
   'Job & Quote Tracker': 'Control de Trabajos y Presupuestos',
   'Type in the cream cells, one row per job. Pick a status. Profit and days to pay fill in by themselves.':
     'Escriba en las celdas crema, una fila por trabajo. Elija un estado. El beneficio y los días de cobro se calculan solos.',
   'Red row = job done but not paid after 14 days.   Totals are on the Summary tab.   Rows 5 to 7 are examples: type over them.':
     'Fila roja = trabajo terminado y sin cobrar tras 14 días.   Los totales están en la pestaña Resumen.   Las filas 5 a 7 son ejemplos: escriba encima.',
   'Date': 'Fecha', 'Customer': 'Cliente', 'Phone / email': 'Teléfono / email', 'Service': 'Servicio',
   'Price quoted': 'Precio', 'Status': 'Estado', 'Materials cost': 'Materiales', 'Date paid': 'Fecha de cobro',
   'Profit': 'Beneficio', 'Days to pay': 'Días de cobro', 'Notes': 'Notas',
   'J. Smith (example)': 'J. García (ejemplo)', 'R. Lopez (example)': 'R. López (ejemplo)', 'K. Brown (example)': 'C. Martín (ejemplo)',
   'Fence repair': 'Reparar valla', 'Gutter cleaning': 'Limpiar canalones', 'Deck staining': 'Barnizar tarima',
   'Paid by card': 'Pagado con tarjeta', 'Friday 9am': 'Viernes 9:00', 'Call back Monday': 'Llamar el lunes',
   'Quote sent': 'Presupuesto enviado', 'Booked': 'Reservado', 'Done': 'Terminado', 'Paid': 'Cobrado', 'Lost': 'Perdido',
   'Summary': 'Resumen', 'Everything here updates by itself from the Jobs tab.': 'Todo se actualiza solo desde la pestaña Trabajos.',
   'Waiting on quotes': 'Presupuestos pendientes', 'Owed to you': 'Le deben', 'Profit on paid jobs': 'Beneficio cobrado',
   'Quotes won': 'Presupuestos ganados', 'Average days to get paid': 'Días medios hasta cobrar',
   'Jobs': 'Trabajos', 'Value': 'Importe', 'Year:': 'Año:', 'type a year to see it': 'escriba un año para verlo',
   'Month': 'Mes', 'Jobs paid': 'Trabajos cobrados', 'Money in': 'Ingresos',
   'How to use this tracker': 'Cómo usar esta plantilla',
   'For handymen, cleaners, landscapers, painters and other service businesses.':
     'Para manitas, limpieza, jardinería, pintores y otros negocios de servicios.',
   '1. Every time you give a price, add a row on the Jobs tab and pick the status Quote sent.':
     '1. Cada vez que dé un precio, añada una fila en Trabajos y elija el estado Presupuesto enviado.',
   '2. Change the status as the job moves: Booked, Done, then Paid (or Lost if they say no).':
     '2. Cambie el estado según avance: Reservado, Terminado y Cobrado (o Perdido si dicen que no).',
   '3. When they pay, type the date paid and what you spent on materials. Profit appears by itself.':
     '3. Cuando le paguen, escriba la fecha de cobro y el gasto en materiales. El beneficio sale solo.',
   '4. A row turns red when the job is done but still unpaid after 14 days: time to send a reminder.':
     '4. Una fila se pone roja si el trabajo está terminado y sin cobrar tras 14 días: toca recordárselo al cliente.',
   "5. The Summary tab shows what is waiting, what you are owed, your profit and each month's money.":
     '5. La pestaña Resumen muestra lo pendiente, lo que le deben, su beneficio y los ingresos de cada mes.',
   'Only type in the cream cells. The white ones work out the numbers.': 'Escriba solo en las celdas crema. Las blancas hacen las cuentas.',
   'Delete the three example rows (5 to 7) when you start: select them, press Delete.':
     'Borre las tres filas de ejemplo (5 a 7) al empezar: selecciónelas y pulse Suprimir.',
   'Other currency? Select the money columns, right click > Format Cells > Currency.':
     '¿Otra moneda? Seleccione las columnas de dinero, clic derecho > Formato de celdas > Moneda.',
  }),
 'de': dict(file='job-tracker/Auftragsliste.xlsx', date='dd.mm.yyyy',
  sheets={'Jobs': 'Aufträge', 'Summary': 'Übersicht', 'How to use': 'Anleitung'},
  tokens=[('Jobs!', "'Aufträge'!"), ('"Quote sent"', '"Angebot raus"'), ('"Booked"', '"Gebucht"'),
          ('"Done"', '"Erledigt"'), ('"Paid"', '"Bezahlt"'), ('"Lost"', '"Verloren"'),
          ('Quote sent,Booked,Done,Paid,Lost', 'Angebot raus,Gebucht,Erledigt,Bezahlt,Verloren')],
  fmt={'0.0" days"': '0.0" Tage"'},
  text={
   'Job & Quote Tracker': 'Auftrags- und Angebotsliste',
   'Type in the cream cells, one row per job. Pick a status. Profit and days to pay fill in by themselves.':
     'In die cremefarbenen Zellen tippen, eine Zeile pro Auftrag. Status wählen. Gewinn und Zahlungsdauer rechnen sich selbst.',
   'Red row = job done but not paid after 14 days.   Totals are on the Summary tab.   Rows 5 to 7 are examples: type over them.':
     'Rote Zeile = Auftrag erledigt, nach 14 Tagen nicht bezahlt.   Summen im Tab Übersicht.   Zeilen 5 bis 7 sind Beispiele: einfach überschreiben.',
   'Date': 'Datum', 'Customer': 'Kunde', 'Phone / email': 'Telefon / E-Mail', 'Service': 'Leistung',
   'Price quoted': 'Angebotspreis', 'Status': 'Status', 'Materials cost': 'Materialkosten', 'Date paid': 'Bezahlt am',
   'Profit': 'Gewinn', 'Days to pay': 'Tage bis Zahlung', 'Notes': 'Notizen',
   'J. Smith (example)': 'J. Müller (Beispiel)', 'R. Lopez (example)': 'R. Schmidt (Beispiel)', 'K. Brown (example)': 'K. Weber (Beispiel)',
   'Fence repair': 'Zaun reparieren', 'Gutter cleaning': 'Dachrinne reinigen', 'Deck staining': 'Terrasse lasieren',
   'Paid by card': 'Mit Karte bezahlt', 'Friday 9am': 'Freitag 9 Uhr', 'Call back Monday': 'Montag zurückrufen',
   'Quote sent': 'Angebot raus', 'Booked': 'Gebucht', 'Done': 'Erledigt', 'Paid': 'Bezahlt', 'Lost': 'Verloren',
   'Summary': 'Übersicht', 'Everything here updates by itself from the Jobs tab.': 'Alles hier aktualisiert sich selbst aus dem Tab Aufträge.',
   'Waiting on quotes': 'Offene Angebote', 'Owed to you': 'Offene Forderungen', 'Profit on paid jobs': 'Gewinn (bezahlt)',
   'Quotes won': 'Angebote gewonnen', 'Average days to get paid': 'Durchschnittliche Tage bis Zahlung',
   'Jobs': 'Aufträge', 'Value': 'Wert', 'Year:': 'Jahr:', 'type a year to see it': 'Jahr eintippen zum Anzeigen',
   'Month': 'Monat', 'Jobs paid': 'Bezahlte Aufträge', 'Money in': 'Einnahmen',
   'How to use this tracker': 'So nutzen Sie die Vorlage',
   'For handymen, cleaners, landscapers, painters and other service businesses.':
     'Für Handwerker, Reinigung, Gartenpflege, Maler und andere Dienstleister.',
   '1. Every time you give a price, add a row on the Jobs tab and pick the status Quote sent.':
     '1. Bei jedem Angebot eine Zeile im Tab Aufträge anlegen und den Status Angebot raus wählen.',
   '2. Change the status as the job moves: Booked, Done, then Paid (or Lost if they say no).':
     '2. Status mitziehen: Gebucht, Erledigt, dann Bezahlt (oder Verloren bei einer Absage).',
   '3. When they pay, type the date paid and what you spent on materials. Profit appears by itself.':
     '3. Bei Zahlung das Datum und die Materialkosten eintragen. Der Gewinn erscheint von selbst.',
   '4. A row turns red when the job is done but still unpaid after 14 days: time to send a reminder.':
     '4. Eine Zeile wird rot, wenn der Auftrag erledigt und nach 14 Tagen nicht bezahlt ist: Zeit für eine Erinnerung.',
   "5. The Summary tab shows what is waiting, what you are owed, your profit and each month's money.":
     '5. Der Tab Übersicht zeigt offene Angebote, offene Forderungen, Ihren Gewinn und die Einnahmen pro Monat.',
   'Only type in the cream cells. The white ones work out the numbers.': 'Nur in die cremefarbenen Zellen tippen. Die weißen rechnen.',
   'Delete the three example rows (5 to 7) when you start: select them, press Delete.':
     'Zum Start die drei Beispielzeilen (5 bis 7) markieren und Entf drücken.',
   'Other currency? Select the money columns, right click > Format Cells > Currency.':
     'Andere Währung? Geldspalten markieren, Rechtsklick > Zellen formatieren > Währung.',
  }),
}

INV = {
 'src': 'invoice-maker/Invoice-Maker.xlsx',
 'es': dict(file='invoice-maker/Factura-y-Cobros.xlsx', date='dd/mm/yyyy', vat=0.21,
  sheets={'Invoice': 'Factura', 'Payments': 'Cobros', 'How to use': 'Cómo usar'},
  tokens=[('"Y"', '"S"'), ('"Y,N"', '"S,N"')], fmt={},
  text={
   'INVOICE': 'FACTURA', 'Type in the cream cells. Totals add themselves up. The example rows are there to type over.':
     'Escriba en las celdas crema. Los totales se suman solos. Las filas de ejemplo están para escribir encima.',
   'From': 'De', 'Bill to': 'Facturar a', 'Your Business Name': 'Nombre de su negocio', 'Customer name (example)': 'Nombre del cliente (ejemplo)',
   'Street address': 'Dirección', 'City, State ZIP': 'Código postal, ciudad', 'Phone / email': 'Teléfono / email',
   'Invoice #': 'Factura nº', 'Invoice date': 'Fecha de factura', 'Payment terms (days)': 'Plazo de pago (días)', 'Due date': 'Vencimiento',
   'Job / site': 'Trabajo / obra', 'Fence repair': 'Reparar valla', 'Sales tax %': 'IVA %', 'Already paid (deposit)': 'Ya pagado (anticipo)',
   'One row per item. Qty x Unit price = Amount. Tick Taxable with Y for items that carry sales tax.':
     'Una fila por concepto. Cant. x Precio = Importe. Ponga S en Con IVA para los conceptos que llevan IVA.',
   'Description': 'Concepto', 'Qty': 'Cant.', 'Unit price': 'Precio unidad', 'Taxable (Y/N)': 'Con IVA (S/N)', 'Amount': 'Importe',
   'Labor: replace 6 fence boards': 'Mano de obra: cambiar 6 tablas de la valla', 'Cedar boards': 'Tablas de madera',
   'Stain and sealer': 'Barniz y sellador', 'Haul-away': 'Retirada de escombros', 'Y': 'S',
   'Subtotal': 'Base imponible', 'Sales tax': 'IVA', 'INVOICE TOTAL': 'TOTAL FACTURA', 'Already paid': 'Ya pagado', 'AMOUNT DUE': 'A PAGAR',
   'How to pay': 'Forma de pago', 'Bank transfer / Zelle / check to: (your details)': 'Transferencia / Bizum a: (sus datos, IBAN)',
   'Please put the invoice number in the payment note.': 'Indique el número de factura en el concepto del pago.',
   'Thank you for your business!': '¡Gracias por su confianza!',
   'Payment log': 'Registro de cobros', 'One row per invoice. Rows turn red when the due date passes and money is still owed.':
     'Una fila por factura. Se pone roja si vence y aún se debe dinero.',
   'Customer': 'Cliente', 'Total': 'Total', 'Paid so far': 'Cobrado', 'Still owed': 'Pendiente',
   'R. Lopez (example)': 'R. López (ejemplo)', 'Total still owed': 'Total pendiente', 'Overdue invoices': 'Facturas vencidas',
   'How to use the Invoice Maker': 'Cómo usar la plantilla de facturas',
   'For handymen, cleaners, landscapers, painters and other service businesses.':
     'Para manitas, limpieza, jardinería, pintores y otros negocios de servicios.',
   '1. Invoice tab: type your business details once (From), then the customer (Bill to).':
     '1. Pestaña Factura: escriba sus datos una vez (De, con su NIF) y después los del cliente (Facturar a).',
   '2. Set the invoice number, date and payment terms. The due date fills itself in.':
     '2. Ponga el número, la fecha y el plazo de pago. El vencimiento se calcula solo.',
   '3. One row per item: description, quantity, unit price. Put Y in Taxable for items that carry sales tax.':
     '3. Una fila por concepto: descripción, cantidad, precio. Ponga S en Con IVA si el concepto lleva IVA.',
   '4. Type any deposit already paid. The amount due appears at the bottom right.':
     '4. Escriba el anticipo si lo hubo. El importe a pagar aparece abajo a la derecha.',
   '5. Fill in How to pay, then File > Print > Save as PDF and send it to your customer.':
     '5. Rellene Forma de pago y luego Archivo > Imprimir > Guardar como PDF y envíela al cliente.',
   '6. Payments tab: add one row per invoice you send. Type what has been paid as it comes in.':
     '6. Pestaña Cobros: una fila por factura enviada. Anote lo cobrado según llegue.',
   '   Rows turn red when the due date passes and money is still owed, green once fully paid.':
     '   La fila se pone roja si vence con dinero pendiente y verde cuando está cobrada del todo.',
   'New invoice? Right click the Invoice tab > Move or Copy > Create a copy, then raise the invoice number by one.':
     '¿Nueva factura? Clic derecho en la pestaña Factura > Mover o copiar > Crear una copia, y suba el número en uno.',
   'Delete the example rows when you start: select the cream cells, press Delete.':
     'Borre los ejemplos al empezar: seleccione las celdas crema y pulse Suprimir.',
   'Other currency? Select the money cells, right click > Format Cells > Currency.':
     '¿Otra moneda? Seleccione las celdas de dinero, clic derecho > Formato de celdas > Moneda.',
  }),
 'de': dict(file='invoice-maker/Rechnung-und-Zahlungen.xlsx', date='dd.mm.yyyy', vat=0.19,
  sheets={'Invoice': 'Rechnung', 'Payments': 'Zahlungen', 'How to use': 'Anleitung'},
  tokens=[('"Y"', '"J"'), ('"Y,N"', '"J,N"')], fmt={},
  text={
   'INVOICE': 'RECHNUNG', 'Type in the cream cells. Totals add themselves up. The example rows are there to type over.':
     'In die cremefarbenen Zellen tippen. Summen rechnen sich selbst. Die Beispielzeilen einfach überschreiben.',
   'From': 'Von', 'Bill to': 'Rechnung an', 'Your Business Name': 'Ihr Firmenname', 'Customer name (example)': 'Kundenname (Beispiel)',
   'Street address': 'Straße und Hausnummer', 'City, State ZIP': 'PLZ Ort', 'Phone / email': 'Telefon / E-Mail',
   'Invoice #': 'Rechnungsnr.', 'Invoice date': 'Rechnungsdatum', 'Payment terms (days)': 'Zahlungsziel (Tage)', 'Due date': 'Fällig am',
   'Job / site': 'Auftrag / Ort', 'Fence repair': 'Zaun reparieren', 'Sales tax %': 'MwSt. %', 'Already paid (deposit)': 'Bereits bezahlt (Anzahlung)',
   'One row per item. Qty x Unit price = Amount. Tick Taxable with Y for items that carry sales tax.':
     'Eine Zeile pro Position. Menge x Einzelpreis = Betrag. J in MwSt.-pflichtig für Positionen mit Mehrwertsteuer.',
   'Description': 'Beschreibung', 'Qty': 'Menge', 'Unit price': 'Einzelpreis', 'Taxable (Y/N)': 'MwSt.-pflichtig (J/N)', 'Amount': 'Betrag',
   'Labor: replace 6 fence boards': 'Arbeitszeit: 6 Zaunlatten tauschen', 'Cedar boards': 'Holzlatten',
   'Stain and sealer': 'Lasur und Versiegelung', 'Haul-away': 'Entsorgung', 'Y': 'J',
   'Subtotal': 'Nettobetrag', 'Sales tax': 'MwSt.', 'INVOICE TOTAL': 'RECHNUNGSBETRAG', 'Already paid': 'Bereits bezahlt', 'AMOUNT DUE': 'ZU ZAHLEN',
   'How to pay': 'Zahlung', 'Bank transfer / Zelle / check to: (your details)': 'Überweisung an: (Ihre Bankverbindung, IBAN)',
   'Please put the invoice number in the payment note.': 'Bitte die Rechnungsnummer im Verwendungszweck angeben.',
   'Thank you for your business!': 'Vielen Dank für Ihren Auftrag!',
   'Payment log': 'Zahlungsübersicht', 'One row per invoice. Rows turn red when the due date passes and money is still owed.':
     'Eine Zeile pro Rechnung. Rot, wenn fällig und noch offen.',
   'Customer': 'Kunde', 'Total': 'Gesamt', 'Paid so far': 'Bisher bezahlt', 'Still owed': 'Noch offen',
   'R. Lopez (example)': 'R. Schmidt (Beispiel)', 'Total still owed': 'Summe offen', 'Overdue invoices': 'Überfällige Rechnungen',
   'How to use the Invoice Maker': 'So nutzen Sie die Rechnungsvorlage',
   'For handymen, cleaners, landscapers, painters and other service businesses.':
     'Für Handwerker, Reinigung, Gartenpflege, Maler und andere Dienstleister.',
   '1. Invoice tab: type your business details once (From), then the customer (Bill to).':
     '1. Tab Rechnung: Ihre Firmendaten einmal eintragen (Von, mit Steuernummer), dann den Kunden (Rechnung an).',
   '2. Set the invoice number, date and payment terms. The due date fills itself in.':
     '2. Rechnungsnummer, Datum und Zahlungsziel eintragen. Das Fälligkeitsdatum rechnet sich selbst.',
   '3. One row per item: description, quantity, unit price. Put Y in Taxable for items that carry sales tax.':
     '3. Eine Zeile pro Position: Beschreibung, Menge, Einzelpreis. J in MwSt.-pflichtig, wenn Mehrwertsteuer anfällt.',
   '4. Type any deposit already paid. The amount due appears at the bottom right.':
     '4. Eine Anzahlung eintragen. Der offene Betrag steht unten rechts.',
   '5. Fill in How to pay, then File > Print > Save as PDF and send it to your customer.':
     '5. Zahlung ausfüllen, dann Datei > Drucken > Als PDF speichern und an den Kunden senden.',
   '6. Payments tab: add one row per invoice you send. Type what has been paid as it comes in.':
     '6. Tab Zahlungen: eine Zeile pro Rechnung. Zahlungseingänge laufend eintragen.',
   '   Rows turn red when the due date passes and money is still owed, green once fully paid.':
     '   Rot, wenn fällig und noch offen, grün, wenn komplett bezahlt.',
   'New invoice? Right click the Invoice tab > Move or Copy > Create a copy, then raise the invoice number by one.':
     'Neue Rechnung? Rechtsklick auf den Tab Rechnung > Verschieben oder kopieren > Kopie erstellen, dann die Nummer um eins erhöhen.',
   'Delete the example rows when you start: select the cream cells, press Delete.':
     'Zum Start die Beispiele löschen: cremefarbene Zellen markieren, Entf drücken.',
   'Other currency? Select the money cells, right click > Format Cells > Currency.':
     'Andere Währung? Geldzellen markieren, Rechtsklick > Zellen formatieren > Währung.',
  }),
}


from i18n_more import EXP, STOCK  # Expense Log and Inventory dicts
from i18n_more2 import CLEAN, PRICE
from i18n_fr import JOB_FR, INV_FR


def sub(s, tokens):
    for a, b in tokens:
        s = s.replace(a, b)
    return s


def build(prod, lang):
    t = prod[lang]
    wb = load_workbook(HERE / prod['src'])
    left = []
    for ws in wb.worksheets:
        for row in ws.iter_rows():
            for c in row:
                v = c.value
                if isinstance(v, str) and v.startswith('='):
                    c.value = sub(v, t['tokens'])
                elif isinstance(v, str) and v.strip():
                    if v in t['text']:
                        c.value = t['text'][v]
                    elif any(ch.isalpha() for ch in v) and not v.isupper() or v in ('Y',):
                        left.append(v)
                if c.value == 0.075 and 'vat' in t:  # US sales tax example -> local VAT rate
                    c.value = t['vat']
                f = c.number_format
                c.number_format = EUR.get(f) or t['fmt'].get(f) or (t['date'] if f == 'mmm d, yyyy' else f)
        for dv in ws.data_validations.dataValidation:
            dv.formula1 = sub(dv.formula1, t['tokens'])
        for cf in ws.conditional_formatting:
            for rule in cf.rules:
                rule.formula = [sub(x, t['tokens']) for x in rule.formula]
    for (sh, ref), v in t.get('set', {}).items():
        wb[sh][ref] = v
    for ws in wb.worksheets:
        ws.title = t['sheets'].get(ws.title, ws.title)
    assert not left, f"{t['file']}: untranslated {left}"
    wb.save(HERE / t['file'])
    print('wrote', t['file'])


for p in (CLEAN, PRICE):
    for lang in ('es', 'de'):
        build(p, lang)

build({'src': JOB['src'], 'fr': JOB_FR}, 'fr')
build({'src': INV['src'], 'fr': INV_FR}, 'fr')
