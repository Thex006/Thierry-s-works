# Builds Expense-Log.xlsx: mileage and business expense log for small service businesses (tax-time totals).
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation
import datetime as dt

F = "Arial"
NAVY, CREAM, LINE = "1F3A5F", "FFF6D5", "D9DEE5"
fill = lambda c: PatternFill("solid", fgColor=c)
TITLE = Font(name=F, bold=True, size=18, color="FFFFFF")
SUB = Font(name=F, size=11, color="FFFFFF")
H = Font(name=F, bold=True, color="FFFFFF")
N, B, GREY = Font(name=F), Font(name=F, bold=True), Font(name=F, color="6B7280")
BIG = Font(name=F, bold=True, size=13, color=NAVY)
thin = Side(style="thin", color=LINE)
BOX = Border(top=thin, bottom=thin, left=thin, right=thin)
MONEY, DATE = '$#,##0.00', 'mmm d, yyyy'
CENTER = Alignment(horizontal="center", vertical="center")
ROWS = 500
CATS = ["Materials", "Tools", "Fuel", "Vehicle repair", "Insurance", "Phone / internet",
        "Advertising", "Software", "Subcontractor", "Office", "Other"]


def banner(ws, cols, title, sub):
    for r in (1, 2):
        ws.row_dimensions[r].height = 30 if r == 1 else 20
        for c in range(1, cols + 1):
            ws.cell(r, c).fill = fill(NAVY)
    ws["A1"], ws["A2"] = title, sub
    ws["A1"].font, ws["A2"].font = TITLE, SUB
    ws["A1"].alignment = ws["A2"].alignment = Alignment(vertical="center", indent=1)


def header(ws, row, names, col=1):
    for c, h in enumerate(names, col):
        cell = ws.cell(row, c, h)
        cell.font, cell.fill, cell.alignment, cell.border = H, fill(NAVY), CENTER, BOX


def inputs(ws, first, cols, fmts):
    for r in range(first, first + ROWS):
        for c in range(1, cols + 1):
            cell = ws.cell(r, c)
            cell.font, cell.border, cell.fill = N, BOX, fill(CREAM)
            if c in fmts:
                cell.number_format = fmts[c]


def money(ws, ref, v, font=N):
    c = ws[ref]
    c.value, c.font, c.border, c.number_format = v, font, BOX, MONEY


wb = Workbook()
# --- Mileage
mi = wb.active
mi.title = "Mileage"
mi.sheet_view.showGridLines = False
banner(mi, 7, "Mileage log", "One row per business trip. Deduction = miles x the rate in G4. Rows 6 to 7 are examples.")
mi["F4"], mi["F4"].font = "Rate per mile", B
mi["G4"].value, mi["G4"].font, mi["G4"].fill, mi["G4"].number_format, mi["G4"].border = 0.70, B, fill(CREAM), '$0.000', BOX
mi["F3"], mi["F3"].font = "Check this year's IRS standard rate and type it in G4.", GREY
header(mi, 5, ["Date", "From", "To", "Purpose / job", "Miles", "Deduction"])
inputs(mi, 6, 5, {1: DATE, 5: "0.0"})
for r in range(6, 6 + ROWS):
    money(mi, f"F{r}", f'=IF(E{r}="","",E{r}*$G$4)')
for i, row in enumerate([(dt.date(2026, 12, 1), "Home", "12 Oak St", "Fence repair, J. Smith", 14.2),
                         (dt.date(2026, 12, 1), "12 Oak St", "Hardware store", "Cedar boards", 3.5)]):
    for c, v in enumerate(row, 1):
        mi.cell(6 + i, c, v)
for col, w in zip("ABCDEFG", [14, 18, 18, 30, 10, 14, 12]):
    mi.column_dimensions[col].width = w
mi.freeze_panes = "A6"

# --- Expenses
ex = wb.create_sheet("Expenses")
ex.sheet_view.showGridLines = False
banner(ex, 6, "Expense log", "One row per receipt. Pick a category. Rows 5 to 6 are examples.")
header(ex, 4, ["Date", "Paid to", "What for / job", "Category", "Amount", "Receipt kept? (Y/N)"])
inputs(ex, 5, 6, {1: DATE, 5: MONEY})
cat = DataValidation(type="list", formula1="=Summary!$A$6:$A$16", allow_blank=True)
yn = DataValidation(type="list", formula1='"Y,N"', allow_blank=True)
ex.add_data_validation(cat)
ex.add_data_validation(yn)
cat.add(f"D5:D{4 + ROWS}")
yn.add(f"F5:F{4 + ROWS}")
for i, row in enumerate([(dt.date(2026, 12, 1), "Home Depot", "Cedar boards, J. Smith job", "Materials", 50.40, "Y"),
                         (dt.date(2026, 12, 2), "Shell", "Van fuel", "Fuel", 42.10, "Y")]):
    for c, v in enumerate(row, 1):
        ex.cell(5 + i, c, v)
for col, w in zip("ABCDEF", [14, 20, 30, 18, 12, 18]):
    ex.column_dimensions[col].width = w
ex.freeze_panes = "A5"

# --- Summary (for tax time)
sm = wb.create_sheet("Summary", 0)
sm.sheet_view.showGridLines = False
banner(sm, 5, "Year summary", "Totals for your tax return or accountant. Type a year in B3.")
sm["A3"], sm["A3"].font = "Year", B
sm["B3"].value, sm["B3"].font, sm["B3"].fill, sm["B3"].border = "=YEAR(TODAY())", B, fill(CREAM), BOX
ER = f"Expenses!$A$5:$A${4 + ROWS}"
MR = f"Mileage!$A$6:$A${5 + ROWS}"
yr = lambda rng: f'">="&DATE($B$3,1,1),{rng},"<="&DATE($B$3,12,31)'
header(sm, 5, ["Category", "Total"])
for i, c in enumerate(CATS, 6):
    sm.cell(i, 1, c).font = N
    sm.cell(i, 1).border = BOX
    money(sm, f"B{i}", f"=SUMIFS(Expenses!$E$5:$E${4 + ROWS},Expenses!$D$5:$D${4 + ROWS},A{i},{ER},{yr(ER)})")
T = 6 + len(CATS)
sm[f"A{T}"], sm[f"A{T}"].font = "All expenses", B
money(sm, f"B{T}", f"=SUM(B6:B{T - 1})", BIG)
sm[f"A{T + 2}"], sm[f"A{T + 2}"].font = "Business miles", B
sm[f"B{T + 2}"].value = f"=SUMIFS(Mileage!$E$6:$E${5 + ROWS},{MR},{yr(MR)})"
sm[f"B{T + 2}"].number_format, sm[f"B{T + 2}"].border = "#,##0.0", BOX
sm[f"A{T + 3}"], sm[f"A{T + 3}"].font = "Mileage deduction", B
money(sm, f"B{T + 3}", f"=SUMIFS(Mileage!$F$6:$F${5 + ROWS},{MR},{yr(MR)})", BIG)
sm[f"A{T + 5}"], sm[f"A{T + 5}"].font = "Receipts missing", B
sm[f"B{T + 5}"].value = f'=COUNTIFS(Expenses!$F$5:$F${4 + ROWS},"N",{ER},{yr(ER)})'
sm[f"B{T + 5}"].border = BOX
sm[f"A{T + 7}"] = "Not tax advice. Ask your accountant which costs you can deduct, and whether to use the mileage rate or actual vehicle costs."
sm[f"A{T + 7}"].font = GREY
sm.column_dimensions["A"].width = 24
sm.column_dimensions["B"].width = 16

s = wb.create_sheet("How to use")
s.sheet_view.showGridLines = False
banner(s, 1, "How to use the Expense and Mileage Log", "For handymen, cleaners, landscapers, painters and other service businesses.")
for i, t in enumerate([
    "1. Expenses tab: one row per receipt. Pick a category from the list. Mark Y if you kept the receipt.",
    "2. Mileage tab: one row per business trip. Type this year's IRS standard mileage rate in G4 once.",
    "3. Summary tab: totals by category, business miles and the mileage deduction for the year in B3.",
    "4. At tax time, send the Summary tab (and the two logs) to your accountant.",
    "",
    "Rename a category: change it on the Summary tab (A6 to A16); the dropdown follows.",
    "Delete the example rows when you start: select the cream cells, press Delete.",
    "Other currency or km? Change the money format, and type your per-km rate in G4.",
], 4):
    s.cell(i, 1, t).font = N
s.column_dimensions["A"].width = 120
wb.save("Expense-Log.xlsx")
