# French Job Tracker dict for build-i18n.py (same keys as the Spanish one).
JOB_FR = dict(file='job-tracker/Suivi-des-Travaux.xlsx', date='dd/mm/yyyy',
 sheets={'Jobs': 'Travaux', 'Summary': 'Synthèse', 'How to use': 'Mode d\'emploi'},
 tokens=[('Jobs!', 'Travaux!'), ('"Quote sent"', '"Devis envoyé"'), ('"Booked"', '"Réservé"'),
         ('"Done"', '"Terminé"'), ('"Paid"', '"Payé"'), ('"Lost"', '"Perdu"'),
         ('Quote sent,Booked,Done,Paid,Lost', 'Devis envoyé,Réservé,Terminé,Payé,Perdu')],
 fmt={'0.0" days"': '0.0" jours"'},
 text={
  'Job & Quote Tracker': 'Suivi des Travaux et Devis',
  'Type in the cream cells, one row per job. Pick a status. Profit and days to pay fill in by themselves.':
    'Saisissez dans les cellules crème, une ligne par chantier. Choisissez un statut. Le bénéfice et les jours de paiement se calculent seuls.',
  'Red row = job done but not paid after 14 days.   Totals are on the Summary tab.   Rows 5 to 7 are examples: type over them.':
    'Ligne rouge = chantier terminé mais non payé après 14 jours.   Les totaux sont dans l\'onglet Synthèse.   Les lignes 5 à 7 sont des exemples : écrivez par-dessus.',
  'Date': 'Date', 'Customer': 'Client', 'Phone / email': 'Téléphone / e-mail', 'Service': 'Prestation',
  'Price quoted': 'Prix du devis', 'Status': 'Statut', 'Materials cost': 'Matériaux', 'Date paid': 'Date de paiement',
  'Profit': 'Bénéfice', 'Days to pay': 'Jours de paiement', 'Notes': 'Notes',
  'J. Smith (example)': 'J. Martin (exemple)', 'R. Lopez (example)': 'R. Dubois (exemple)', 'K. Brown (example)': 'C. Bernard (exemple)',
  'Fence repair': 'Réparation de clôture', 'Gutter cleaning': 'Nettoyage de gouttières', 'Deck staining': 'Lasure de terrasse',
  'Paid by card': 'Payé par carte', 'Friday 9am': 'Vendredi 9h', 'Call back Monday': 'Rappeler lundi',
  'Quote sent': 'Devis envoyé', 'Booked': 'Réservé', 'Done': 'Terminé', 'Paid': 'Payé', 'Lost': 'Perdu',
  'Summary': 'Synthèse', 'Everything here updates by itself from the Jobs tab.': 'Tout se met à jour seul depuis l\'onglet Travaux.',
  'Waiting on quotes': 'Devis en attente', 'Owed to you': 'À encaisser', 'Profit on paid jobs': 'Bénéfice sur chantiers payés',
  'Quotes won': 'Devis gagnés', 'Average days to get paid': 'Délai moyen de paiement (jours)',
  'Jobs': 'Travaux', 'Value': 'Montant', 'Year:': 'Année :', 'type a year to see it': 'saisissez une année pour la voir',
  'Month': 'Mois', 'Jobs paid': 'Chantiers payés', 'Money in': 'Encaissements',
  'How to use this tracker': 'Comment utiliser ce modèle',
  'For handymen, cleaners, landscapers, painters and other service businesses.':
    'Pour bricoleurs, nettoyage, jardiniers, peintres et autres entreprises de services.',
  '1. Every time you give a price, add a row on the Jobs tab and pick the status Quote sent.':
    '1. Chaque fois que vous donnez un prix, ajoutez une ligne dans Travaux et choisissez le statut Devis envoyé.',
  '2. Change the status as the job moves: Booked, Done, then Paid (or Lost if they say no).':
    '2. Changez le statut au fil du chantier : Réservé, Terminé, puis Payé (ou Perdu s\'ils refusent).',
  '3. When they pay, type the date paid and what you spent on materials. Profit appears by itself.':
    '3. Quand ils paient, saisissez la date de paiement et le coût des matériaux. Le bénéfice s\'affiche seul.',
  '4. A row turns red when the job is done but still unpaid after 14 days: time to send a reminder.':
    '4. Une ligne devient rouge si le chantier est terminé mais non payé après 14 jours : il est temps de relancer.',
  "5. The Summary tab shows what is waiting, what you are owed, your profit and each month's money.":
    '5. L\'onglet Synthèse montre ce qui est en attente, ce qu\'on vous doit, votre bénéfice et les encaissements de chaque mois.',
  'Only type in the cream cells. The white ones work out the numbers.': 'Ne saisissez que dans les cellules crème. Les blanches font les calculs.',
  'Delete the three example rows (5 to 7) when you start: select them, press Delete.':
    'Supprimez les trois lignes d\'exemple (5 à 7) au démarrage : sélectionnez-les, appuyez sur Suppr.',
  'Other currency? Select the money columns, right click > Format Cells > Currency.':
    'Autre devise ? Sélectionnez les colonnes d\'argent, clic droit > Format de cellule > Monétaire.',
 })

# French Invoice Maker dict for build-i18n.py (same keys as the Spanish one).
INV_FR = dict(file='invoice-maker/Facture-et-Paiements.xlsx', date='dd/mm/yyyy', vat=0.20,
 sheets={'Invoice': 'Facture', 'Payments': 'Paiements', 'How to use': 'Mode d\'emploi'},
 tokens=[('"Y"', '"O"'), ('"Y,N"', '"O,N"')], fmt={},
 text={
  'INVOICE': 'FACTURE', 'Type in the cream cells. Totals add themselves up. The example rows are there to type over.':
    'Saisissez dans les cellules crème. Les totaux se calculent seuls. Les lignes d\'exemple sont à remplacer.',
  'From': 'De', 'Bill to': 'Facturer à', 'Your Business Name': 'Nom de votre entreprise', 'Customer name (example)': 'Nom du client (exemple)',
  'Street address': 'Adresse', 'City, State ZIP': 'Code postal, ville', 'Phone / email': 'Téléphone / e-mail',
  'Invoice #': 'Facture n°', 'Invoice date': 'Date de facture', 'Payment terms (days)': 'Délai de paiement (jours)', 'Due date': 'Échéance',
  'Job / site': 'Travaux / chantier', 'Fence repair': 'Réparation de clôture', 'Sales tax %': 'TVA %', 'Already paid (deposit)': 'Déjà payé (acompte)',
  'One row per item. Qty x Unit price = Amount. Tick Taxable with Y for items that carry sales tax.':
    'Une ligne par article. Qté x Prix unitaire = Montant. Mettez O dans Avec TVA pour les articles soumis à la TVA.',
  'Description': 'Désignation', 'Qty': 'Qté', 'Unit price': 'Prix unitaire', 'Taxable (Y/N)': 'Avec TVA (O/N)', 'Amount': 'Montant',
  'Labor: replace 6 fence boards': 'Main-d\'œuvre : remplacer 6 lames de clôture', 'Cedar boards': 'Lames de cèdre',
  'Stain and sealer': 'Lasure et vernis', 'Haul-away': 'Évacuation des déchets', 'Y': 'O',
  'Subtotal': 'Total HT', 'Sales tax': 'TVA', 'INVOICE TOTAL': 'TOTAL TTC', 'Already paid': 'Déjà payé', 'AMOUNT DUE': 'RESTE À PAYER',
  'How to pay': 'Moyen de paiement', 'Bank transfer / Zelle / check to: (your details)': 'Virement / chèque à : (vos coordonnées, IBAN)',
  'Please put the invoice number in the payment note.': 'Merci d\'indiquer le numéro de facture dans le libellé du paiement.',
  'Thank you for your business!': 'Merci de votre confiance !',
  'Payment log': 'Suivi des paiements', 'One row per invoice. Rows turn red when the due date passes and money is still owed.':
    'Une ligne par facture. Elle devient rouge si l\'échéance est passée et qu\'une somme reste due.',
  'Customer': 'Client', 'Total': 'Total', 'Paid so far': 'Déjà réglé', 'Still owed': 'Reste dû',
  'R. Lopez (example)': 'R. Dubois (exemple)', 'Total still owed': 'Total restant dû', 'Overdue invoices': 'Factures en retard',
  'How to use the Invoice Maker': 'Comment utiliser le modèle de facture',
  'For handymen, cleaners, landscapers, painters and other service businesses.':
    'Pour bricoleurs, nettoyage, jardiniers, peintres et autres entreprises de services.',
  '1. Invoice tab: type your business details once (From), then the customer (Bill to).':
    '1. Onglet Facture : saisissez une fois vos coordonnées (De, avec votre SIRET), puis celles du client (Facturer à).',
  '2. Set the invoice number, date and payment terms. The due date fills itself in.':
    '2. Indiquez le numéro, la date et le délai de paiement. L\'échéance se calcule seule.',
  '3. One row per item: description, quantity, unit price. Put Y in Taxable for items that carry sales tax.':
    '3. Une ligne par article : désignation, quantité, prix unitaire. Mettez O dans Avec TVA si l\'article est soumis à la TVA.',
  '4. Type any deposit already paid. The amount due appears at the bottom right.':
    '4. Saisissez l\'acompte éventuel. Le reste à payer s\'affiche en bas à droite.',
  '5. Fill in How to pay, then File > Print > Save as PDF and send it to your customer.':
    '5. Remplissez Moyen de paiement, puis Fichier > Imprimer > Enregistrer au format PDF et envoyez-la au client.',
  '6. Payments tab: add one row per invoice you send. Type what has been paid as it comes in.':
    '6. Onglet Paiements : une ligne par facture envoyée. Saisissez les règlements au fur et à mesure.',
  '   Rows turn red when the due date passes and money is still owed, green once fully paid.':
    '   La ligne devient rouge si l\'échéance est passée avec un solde dû, verte une fois tout réglé.',
  'New invoice? Right click the Invoice tab > Move or Copy > Create a copy, then raise the invoice number by one.':
    'Nouvelle facture ? Clic droit sur l\'onglet Facture > Déplacer ou copier > Créer une copie, puis augmentez le numéro de un.',
  'Delete the example rows when you start: select the cream cells, press Delete.':
    'Supprimez les exemples au démarrage : sélectionnez les cellules crème, appuyez sur Suppr.',
  'Other currency? Select the money cells, right click > Format Cells > Currency.':
    'Autre devise ? Sélectionnez les cellules d\'argent, clic droit > Format de cellule > Monétaire.',
 })
