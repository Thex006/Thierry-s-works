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
