# Builds Profit-and-Loss.xlsx: income and expenses by month and category for sole traders.
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation
from datetime import date

F = "Arial"
NAVY, CREAM, LINE = "1F3A5F", "FFF6D5", "D9DEE5"
fill = lambda c: PatternFill("solid", fgColor=c)
N, B, GREY = Font(name=F), Font(name=F, bold=True), Font(name=F, color="6B7280")
thin = Side(style="thin", color=LINE)
BOX = Border(top=thin, bottom=thin, left=thin, right=thin)
MONEY = '$#,##0.00;($#,##0.00);"-"'
CENTER = Alignment(horizontal="center", vertical="center")
ROWS = 2000  # shortcut: 2000 entries, about a year for a busy sole trader
LAST = 5 + ROWS - 1
INC = ["Sales", "Services", "Other income"]
EXP = ["Materials", "Tools", "Fuel and vehicle", "Insurance", "Phone and internet",
       "Advertising", "Software", "Subcontractors", "Rent and office", "Other expense"]


def banner(ws, cols, title, sub):
    for r in (1, 2):
        ws.row_dimensions[r].height = 30 if r == 1 else 20
        for c in range(1, cols + 1):
            ws.cell(r, c).fill = fill(NAVY)
    ws["A1"], ws["A2"] = title, sub
    ws["A1"].font = Font(name=F, bold=True, size=18, color="FFFFFF")
    ws["A2"].font = Font(name=F, size=11, color="FFFFFF")
    ws["A1"].alignment = ws["A2"].alignment = Alignment(vertical="center", indent=1)


def header(ws, row, names, widths):
    for c, (h, w) in enumerate(zip(names, widths), 1):
        cell = ws.cell(row, c, h)
        cell.font, cell.fill, cell.alignment, cell.border = Font(name=F, bold=True, color="FFFFFF"), fill(NAVY), CENTER, BOX
        ws.column_dimensions[cell.column_letter].width = w
    ws.row_dimensions[row].height = 22


wb = Workbook()
t = wb.active
t.title = "Entries"
t.sheet_view.showGridLines = False
banner(t, 5, "Money in and money out", "One row per sale or cost. Type in the cream cells.")
t["A3"] = "Type = Income or Expense. Amounts are always positive. Rows 5 to 8 are examples."
t["A3"].font = GREY
header(t, 4, ["Date", "Type", "Category", "Description", "Amount"], [13, 11, 20, 34, 14])
t.freeze_panes = "A5"
for r in range(5, LAST + 1):
    for col in range(1, 6):
        cell = t.cell(r, col)
        cell.font, cell.border, cell.fill = N, BOX, fill(CREAM)
    t.cell(r, 1).number_format = "mmm d, yyyy"
    t.cell(r, 5).number_format = MONEY
ex = [(date(2026, 1, 8), "Income", "Services", "Job for Mrs Carter", 450),
      (date(2026, 1, 12), "Expense", "Materials", "Timber and screws", 120.5),
      (date(2026, 2, 3), "Income", "Sales", "Invoice 1042", 980),
      (date(2026, 2, 9), "Expense", "Fuel and vehicle", "Diesel", 64.2)]
for i, row in enumerate(ex):
    for col, v in enumerate(row, 1):
        t.cell(5 + i, col, v)
d1 = DataValidation(type="list", formula1='"Income,Expense"', allow_blank=True)
d2 = DataValidation(type="list", formula1="=Lists!$A$2:$A$30", allow_blank=True)
for d, rng in ((d1, f"B5:B{LAST}"), (d2, f"C5:C{LAST}")):
    t.add_data_validation(d)
    d.add(rng)

# --- Lists (categories; edit freely)
li = wb.create_sheet("Lists")
li["A1"] = "Categories (edit the cream cells)"
li["A1"].font = B
li.column_dimensions["A"].width = 26
for i, name in enumerate(INC + EXP, 2):
    li.cell(i, 1, name).fill = fill(CREAM)
    li.cell(i, 1).font = N
for i in range(len(INC + EXP) + 2, 31):
    li.cell(i, 1).fill = fill(CREAM)

# --- Summary by month
s = wb.create_sheet("Summary")
s.sheet_view.showGridLines = False
banner(s, 5, "Profit and loss", "Pick the year. Income, expenses and profit for each month.")
s["A4"], s["B4"] = "Year:", 2026
s["A4"].font = B
s["B4"].font, s["B4"].fill, s["B4"].border = B, fill(CREAM), BOX
header(s, 6, ["Month", "Income", "Expenses", "Profit", "Margin"], [16, 15, 15, 15, 10])
rng = lambda col: f"Entries!${col}$5:${col}${LAST}"
for m in range(1, 13):
    r = 6 + m
    s[f"A{r}"] = f"=DATE($B$4,{m},1)"
    s[f"A{r}"].number_format = "mmmm"
    for col, typ in (("B", "Income"), ("C", "Expense")):
        s[f"{col}{r}"] = (f'=SUMIFS({rng("E")},{rng("B")},"{typ}",{rng("A")},">="&$A{r},'
                          f'{rng("A")},"<"&EDATE($A{r},1))')
    s[f"D{r}"] = f"=B{r}-C{r}"
    s[f"E{r}"] = f'=IF(B{r}=0,"",D{r}/B{r})'
    s[f"E{r}"].number_format = "0%"
    for col in "ABCDE":
        s[f"{col}{r}"].font, s[f"{col}{r}"].border = N, BOX
    for col in "BCD":
        s[f"{col}{r}"].number_format = MONEY
s["A19"] = "Year total"
for col in "BCD":
    s[f"{col}19"] = f"=SUM({col}7:{col}18)"
    s[f"{col}19"].number_format = MONEY
s["E19"] = '=IF(B19=0,"",D19/B19)'
s["E19"].number_format = "0%"
for col in "ABCDE":
    s[f"{col}19"].font = B
    s[f"{col}19"].border = BOX

# --- By category for the year
header_row = 22
s["A21"] = "Where the money goes and comes from, for the year"
s["A21"].font = B
for c, h in enumerate(["Category", "Type", "Total"], 1):
    cell = s.cell(header_row, c, h)
    cell.font, cell.fill, cell.alignment, cell.border = Font(name=F, bold=True, color="FFFFFF"), fill(NAVY), CENTER, BOX
for i in range(29):
    r = header_row + 1 + i
    s[f"A{r}"] = f'=IF(Lists!A{i+2}="","",Lists!A{i+2})'
    s[f"B{r}"] = (f'=IF(A{r}="","",IF(COUNTIFS({rng("C")},A{r},{rng("B")},"Income")>=COUNTIFS({rng("C")},A{r},{rng("B")},"Expense"),"Income","Expense"))')
    s[f"C{r}"] = (f'=IF(A{r}="","",SUMIFS({rng("E")},{rng("C")},A{r},{rng("A")},">="&DATE($B$4,1,1),'
                  f'{rng("A")},"<"&DATE($B$4+1,1,1)))')
    s[f"C{r}"].number_format = MONEY
    for col in "ABC":
        s[f"{col}{r}"].font, s[f"{col}{r}"].border = N, BOX

# --- How to use
h = wb.create_sheet("How to use")
h.sheet_view.showGridLines = False
banner(h, 1, "How to use this profit and loss sheet", "For sole traders and small crews. Excel, Google Sheets, LibreOffice.")
steps = [
    "1. On the Entries tab, add one row for every payment you receive (Income) and every cost (Expense).",
    "2. Pick the category from the list. Edit the category names on the Lists tab if you want your own.",
    "3. Open the Summary tab and type the year. Income, expenses, profit and margin appear for each month.",
    "4. Below that you see the total for each category, handy at tax time.",
    "",
    "Only type in the cream cells. The white ones work out the numbers.",
    "Amounts are always positive: the Type column says if it is money in or money out.",
    "Delete the example rows when you start (Entries rows 5 to 8).",
    "Profit here is income minus expenses, before tax. Ask your accountant what counts as deductible.",
    "Other currency? Select the money columns, right click > Format Cells > Currency.",
]
for i, tx in enumerate(steps, 4):
    h.cell(i, 1, tx).font = N
h.column_dimensions["A"].width = 110
wb.save("Profit-and-Loss.xlsx")
