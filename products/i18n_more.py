# Spanish and German dicts for Expense Log and Inventory Tracker, used by build-i18n.py.
HOW_ES = 'Para manitas, limpieza, jardinería, pintores y otros negocios de servicios.'
HOW_DE = 'Für Handwerker, Reinigung, Gartenpflege, Maler und andere Dienstleister.'

EXP = {
 'src': 'expense-log/Expense-Log.xlsx',
 'es': dict(file='expense-log/Gastos-y-Kilometraje.xlsx', date='dd/mm/yyyy', fmt={},
  sheets={'Summary': 'Resumen', 'Mileage': 'Kilometraje', 'Expenses': 'Gastos', 'How to use': 'Cómo usar'},
  set={('Mileage', 'G4'): 0.26},
  tokens=[('Expenses!', 'Gastos!'), ('Mileage!', 'Kilometraje!'), ('Summary!', 'Resumen!'), ('"Y,N"', '"S,N"')],
  text={
   'Year summary': 'Resumen del año', 'Totals for your tax return or accountant. Type a year in B3.':
     'Totales para su declaración o su gestoría. Escriba un año en B3.',
   'Year': 'Año', 'Category': 'Categoría', 'Total': 'Total', 'Materials': 'Materiales', 'Tools': 'Herramientas',
   'Fuel': 'Combustible', 'Vehicle repair': 'Taller del vehículo', 'Insurance': 'Seguros', 'Phone / internet': 'Teléfono / internet',
   'Advertising': 'Publicidad', 'Software': 'Software', 'Subcontractor': 'Subcontratas', 'Office': 'Oficina', 'Other': 'Otros',
   'All expenses': 'Total gastos', 'Business miles': 'Kilómetros de trabajo', 'Mileage deduction': 'Importe por kilometraje',
   'Receipts missing': 'Tickets que faltan',
   'Not tax advice. Ask your accountant which costs you can deduct, and whether to use the mileage rate or actual vehicle costs.':
     'No es asesoramiento fiscal. Pregunte a su gestoría qué gastos puede deducir y cómo declarar los kilómetros.',
   'Mileage log': 'Registro de kilómetros',
   'One row per business trip. Deduction = miles x the rate in G4. Rows 6 to 7 are examples.':
     'Una fila por desplazamiento de trabajo. Importe = km x el precio en G4. Las filas 6 y 7 son ejemplos.',
   "Check this year's IRS standard rate and type it in G4.": 'Compruebe el precio por km de este año con su gestoría y escríbalo en G4.',
   'Rate per mile': 'Precio por km', 'Date': 'Fecha', 'From': 'Desde', 'To': 'Hasta', 'Purpose / job': 'Motivo / trabajo',
   'Miles': 'Km', 'Deduction': 'Importe', 'Home': 'Casa', '12 Oak St': 'C/ Mayor 12', 'Fence repair, J. Smith': 'Reparar valla, J. García',
   'Hardware store': 'Ferretería', 'Cedar boards': 'Tablas de madera', 'Expense log': 'Registro de gastos',
   'One row per receipt. Pick a category. Rows 5 to 6 are examples.': 'Una fila por ticket o factura. Elija una categoría. Las filas 5 y 6 son ejemplos.',
   'Paid to': 'Pagado a', 'What for / job': 'Concepto / trabajo', 'Amount': 'Importe', 'Receipt kept? (Y/N)': '¿Ticket guardado? (S/N)',
   'Home Depot': 'Leroy Merlin', 'Cedar boards, J. Smith job': 'Tablas de madera, trabajo J. García', 'Y': 'S',
   'Shell': 'Repsol', 'Van fuel': 'Combustible furgoneta',
   'How to use the Expense and Mileage Log': 'Cómo usar el registro de gastos y kilómetros', 'For handymen, cleaners, landscapers, painters and other service businesses.': HOW_ES,
   '1. Expenses tab: one row per receipt. Pick a category from the list. Mark Y if you kept the receipt.':
     '1. Pestaña Gastos: una fila por ticket. Elija una categoría de la lista. Ponga S si guardó el ticket.',
   "2. Mileage tab: one row per business trip. Type this year's IRS standard mileage rate in G4 once.":
     '2. Pestaña Kilometraje: una fila por desplazamiento. Escriba una vez el precio por km en G4.',
   '3. Summary tab: totals by category, business miles and the mileage deduction for the year in B3.':
     '3. Pestaña Resumen: totales por categoría, kilómetros e importe del año escrito en B3.',
   '4. At tax time, send the Summary tab (and the two logs) to your accountant.':
     '4. Para la declaración, envíe el Resumen (y los dos registros) a su gestoría.',
   'Rename a category: change it on the Summary tab (A6 to A16); the dropdown follows.':
     'Para renombrar una categoría, cámbiela en Resumen (A6 a A16); la lista se actualiza sola.',
   'Delete the example rows when you start: select the cream cells, press Delete.':
     'Borre los ejemplos al empezar: seleccione las celdas crema y pulse Suprimir.',
   'Other currency or km? Change the money format, and type your per-km rate in G4.':
     '¿Otra moneda? Cambie el formato de las celdas de dinero.',
  }),
 'de': dict(file='expense-log/Ausgaben-und-Fahrtenbuch.xlsx', date='dd.mm.yyyy', fmt={},
  sheets={'Summary': 'Übersicht', 'Mileage': 'Fahrtenbuch', 'Expenses': 'Ausgaben', 'How to use': 'Anleitung'},
  set={('Mileage', 'G4'): 0.30},
  tokens=[('Expenses!', 'Ausgaben!'), ('Mileage!', 'Fahrtenbuch!'), ('Summary!', "'Übersicht'!"), ('"Y,N"', '"J,N"')],
  text={
   'Year summary': 'Jahresübersicht', 'Totals for your tax return or accountant. Type a year in B3.':
     'Summen für die Steuererklärung oder den Steuerberater. Jahr in B3 eintragen.',
   'Year': 'Jahr', 'Category': 'Kategorie', 'Total': 'Summe', 'Materials': 'Material', 'Tools': 'Werkzeug',
   'Fuel': 'Kraftstoff', 'Vehicle repair': 'Kfz-Reparatur', 'Insurance': 'Versicherungen', 'Phone / internet': 'Telefon / Internet',
   'Advertising': 'Werbung', 'Software': 'Software', 'Subcontractor': 'Fremdleistungen', 'Office': 'Büro', 'Other': 'Sonstiges',
   'All expenses': 'Alle Ausgaben', 'Business miles': 'Geschäftliche km', 'Mileage deduction': 'Fahrtkosten (Pauschale)',
   'Receipts missing': 'Fehlende Belege',
   'Not tax advice. Ask your accountant which costs you can deduct, and whether to use the mileage rate or actual vehicle costs.':
     'Keine Steuerberatung. Fragen Sie Ihren Steuerberater, welche Kosten absetzbar sind und ob Pauschale oder tatsächliche Kfz-Kosten.',
   'Mileage log': 'Fahrtenbuch',
   'One row per business trip. Deduction = miles x the rate in G4. Rows 6 to 7 are examples.':
     'Eine Zeile pro Geschäftsfahrt. Betrag = km x Satz in G4. Zeilen 6 und 7 sind Beispiele.',
   "Check this year's IRS standard rate and type it in G4.": 'Aktuellen km-Satz prüfen (z. B. 0,30 €) und in G4 eintragen.',
   'Rate per mile': 'Satz pro km', 'Date': 'Datum', 'From': 'Von', 'To': 'Nach', 'Purpose / job': 'Zweck / Auftrag',
   'Miles': 'km', 'Deduction': 'Betrag', 'Home': 'Zuhause', '12 Oak St': 'Hauptstr. 12', 'Fence repair, J. Smith': 'Zaun reparieren, J. Müller',
   'Hardware store': 'Baumarkt', 'Cedar boards': 'Holzlatten', 'Expense log': 'Ausgabenbuch',
   'One row per receipt. Pick a category. Rows 5 to 6 are examples.': 'Eine Zeile pro Beleg. Kategorie wählen. Zeilen 5 und 6 sind Beispiele.',
   'Paid to': 'Bezahlt an', 'What for / job': 'Wofür / Auftrag', 'Amount': 'Betrag', 'Receipt kept? (Y/N)': 'Beleg da? (J/N)',
   'Home Depot': 'OBI', 'Cedar boards, J. Smith job': 'Holzlatten, Auftrag J. Müller', 'Y': 'J',
   'Shell': 'Aral', 'Van fuel': 'Diesel Transporter',
   'How to use the Expense and Mileage Log': 'So nutzen Sie Ausgabenbuch und Fahrtenbuch', 'For handymen, cleaners, landscapers, painters and other service businesses.': HOW_DE,
   '1. Expenses tab: one row per receipt. Pick a category from the list. Mark Y if you kept the receipt.':
     '1. Tab Ausgaben: eine Zeile pro Beleg. Kategorie aus der Liste wählen. J, wenn der Beleg aufbewahrt ist.',
   "2. Mileage tab: one row per business trip. Type this year's IRS standard mileage rate in G4 once.":
     '2. Tab Fahrtenbuch: eine Zeile pro Geschäftsfahrt. Den km-Satz einmal in G4 eintragen.',
   '3. Summary tab: totals by category, business miles and the mileage deduction for the year in B3.':
     '3. Tab Übersicht: Summen je Kategorie, geschäftliche km und Fahrtkosten für das Jahr in B3.',
   '4. At tax time, send the Summary tab (and the two logs) to your accountant.':
     '4. Zur Steuererklärung die Übersicht (und beide Listen) an den Steuerberater schicken.',
   'Rename a category: change it on the Summary tab (A6 to A16); the dropdown follows.':
     'Kategorie umbenennen: in der Übersicht ändern (A6 bis A16); die Auswahlliste folgt.',
   'Delete the example rows when you start: select the cream cells, press Delete.':
     'Zum Start die Beispiele löschen: cremefarbene Zellen markieren, Entf drücken.',
   'Other currency or km? Change the money format, and type your per-km rate in G4.':
     'Andere Währung? Das Zahlenformat der Geldzellen ändern.',
  }),
}

STOCK = {
 'src': 'inventory/Inventory-Tracker.xlsx',
 'es': dict(file='inventory/Control-de-Inventario.xlsx', date='dd/mm/yyyy', fmt={},
  sheets={'Items': 'Artículos', 'Summary': 'Resumen', 'Stock log': 'Movimientos', 'How to use': 'Cómo usar'},
  tokens=[('Items!', "'Artículos'!"), ('"REORDER"', '"PEDIR"')],
  text={
   'Item': 'Artículo', 'SKU / code': 'Código', 'Location': 'Ubicación', 'In stock': 'En stock', 'Reorder at': 'Pedir con',
   'Unit cost': 'Coste unidad', 'Stock value': 'Valor en stock', 'Reorder?': '¿Pedir?', 'Supplier': 'Proveedor', 'Notes': 'Notas',
   'Paint roller 9in': 'Rodillo de pintura 22 cm', 'PR-09': 'RP-22', 'Van shelf 1': 'Furgoneta, estante 1', 'Hardware store': 'Ferretería',
   'Example row: delete or overwrite': 'Fila de ejemplo: bórrela o escriba encima', 'Summary': 'Resumen', 'Items tracked': 'Artículos',
   'Total units in stock': 'Unidades en stock', 'Total stock value': 'Valor total del stock', 'Items to reorder': 'Artículos por pedir',
   'Date': 'Fecha', 'Change (+ in / - out)': 'Cambio (+ entra / - sale)', 'Reason / job': 'Motivo / trabajo', 'How to use': 'Cómo usar',
   '1. Items tab: one row per item. Enter what is in stock, the level at which you reorder, and the unit cost.':
     '1. Pestaña Artículos: una fila por artículo. Escriba lo que hay en stock, el nivel al que hace pedido y el coste por unidad.',
   '2. Stock value and Reorder? fill themselves. REORDER shows when stock is at or below your level.':
     '2. Valor en stock y ¿Pedir? se calculan solos. Sale PEDIR cuando el stock llega a su nivel o baja de él.',
   '3. Summary tab: total value and how many items need reordering.': '3. Pestaña Resumen: valor total y cuántos artículos hay que pedir.',
   '4. Stock log tab: optional notebook of what came in and went out. Update the In stock number on the Items tab after each change.':
     '4. Pestaña Movimientos: cuaderno opcional de entradas y salidas. Actualice En stock en Artículos tras cada cambio.',
   'Works in Excel, Google Sheets and LibreOffice. No macros. Prices in your own currency.':
     'Funciona en Excel, Google Sheets y LibreOffice. Sin macros. Precios en su propia moneda.',
  }),
 'de': dict(file='inventory/Lagerbestand.xlsx', date='dd.mm.yyyy', fmt={},
  sheets={'Items': 'Artikel', 'Summary': 'Übersicht', 'Stock log': 'Lagerbuch', 'How to use': 'Anleitung'},
  tokens=[('Items!', 'Artikel!'), ('"REORDER"', '"NACHBESTELLEN"')],
  text={
   'Item': 'Artikel', 'SKU / code': 'Artikelnr.', 'Location': 'Lagerort', 'In stock': 'Bestand', 'Reorder at': 'Mindestbestand',
   'Unit cost': 'Stückpreis', 'Stock value': 'Lagerwert', 'Reorder?': 'Nachbestellen?', 'Supplier': 'Lieferant', 'Notes': 'Notizen',
   'Paint roller 9in': 'Farbroller 22 cm', 'PR-09': 'FR-22', 'Van shelf 1': 'Transporter, Regal 1', 'Hardware store': 'Baumarkt',
   'Example row: delete or overwrite': 'Beispielzeile: löschen oder überschreiben', 'Summary': 'Übersicht', 'Items tracked': 'Artikel',
   'Total units in stock': 'Stück auf Lager', 'Total stock value': 'Lagerwert gesamt', 'Items to reorder': 'Nachzubestellen',
   'Date': 'Datum', 'Change (+ in / - out)': 'Änderung (+ rein / - raus)', 'Reason / job': 'Grund / Auftrag', 'How to use': 'Anleitung',
   '1. Items tab: one row per item. Enter what is in stock, the level at which you reorder, and the unit cost.':
     '1. Tab Artikel: eine Zeile pro Artikel. Bestand, Mindestbestand und Stückpreis eintragen.',
   '2. Stock value and Reorder? fill themselves. REORDER shows when stock is at or below your level.':
     '2. Lagerwert und Nachbestellen? rechnen sich selbst. NACHBESTELLEN erscheint, wenn der Bestand den Mindestbestand erreicht.',
   '3. Summary tab: total value and how many items need reordering.': '3. Tab Übersicht: Lagerwert und wie viele Artikel nachzubestellen sind.',
   '4. Stock log tab: optional notebook of what came in and went out. Update the In stock number on the Items tab after each change.':
     '4. Tab Lagerbuch: optionales Heft für Zu- und Abgänge. Danach den Bestand im Tab Artikel anpassen.',
   'Works in Excel, Google Sheets and LibreOffice. No macros. Prices in your own currency.':
     'Funktioniert in Excel, Google Sheets und LibreOffice. Keine Makros. Preise in Ihrer Währung.',
  }),
}
