# Builds Mileage-Log.xlsx: business trips, miles and deduction by month for sole traders.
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
ROWS = 1500  # shortcut: 1500 trips, about a year for a busy trade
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
t.title = "Trips"
t.sheet_view.showGridLines = False
banner(t, 6, "Mileage log", "One row per business trip. Type in the cream cells.")
t["A3"] = "Odometer start and end give the miles. Rows 5 to 7 are examples."
t["A3"].font = GREY
header(t, 4, ["Date", "From", "To", "Purpose", "Miles", "Deduction"], [13, 20, 20, 28, 10, 14])
t.freeze_panes = "A5"
for r in range(5, LAST + 1):
    for col in range(1, 7):
        cell = t.cell(r, col)
        cell.font, cell.border = N, BOX
        if col < 6:
            cell.fill = fill(CREAM)
    t.cell(r, 1).number_format = "mmm d, yyyy"
    t.cell(r, 5).number_format = "#,##0.0"
    t.cell(r, 6).number_format = MONEY
    t.cell(r, 6).value = f'=IF(E{r}="","",E{r}*Settings!$B$4)'
ex = [(date(2026, 1, 8), "Home", "Hardware store", "Buy materials", 12.4),
      (date(2026, 1, 8), "Hardware store", "Carter job", "Job site", 8.1),
      (date(2026, 1, 15), "Home", "Client meeting", "Quote visit", 22)]
for i, row in enumerate(ex):
    for col, v in enumerate(row, 1):
        t.cell(5 + i, col, v)

st = wb.create_sheet("Settings")
st.sheet_view.showGridLines = False
banner(st, 2, "Settings", "Set your rate once.")
st["A4"], st["B4"] = "Rate per mile", 0.70
st["A5"], st["B5"] = "Year", 2026
for r in (4, 5):
    st[f"A{r}"].font = B
    st[f"B{r}"].font, st[f"B{r}"].fill, st[f"B{r}"].border = B, fill(CREAM), BOX
st["B4"].number_format = '$0.000'
st["A7"] = "Check the current rate with your tax office (the US IRS rate changes each year)."
st["A7"].font = GREY
st.column_dimensions["A"].width = 18
st.column_dimensions["B"].width = 14

s = wb.create_sheet("Summary")
s.sheet_view.showGridLines = False
banner(s, 4, "Miles and deduction by month", "Uses the year and rate on the Settings tab.")
header(s, 4, ["Month", "Trips", "Miles", "Deduction"], [16, 10, 12, 15])
rng = lambda col: f"Trips!${col}$5:${col}${LAST}"
for m in range(1, 13):
    r = 4 + m
    s[f"A{r}"] = f"=DATE(Settings!$B$5,{m},1)"
    s[f"A{r}"].number_format = "mmmm"
    crit = f'{rng("A")},">="&$A{r},{rng("A")},"<"&EDATE($A{r},1)'
    s[f"B{r}"] = f"=COUNTIFS({rng('E')},\">0\",{crit})"
    s[f"C{r}"] = f"=SUMIFS({rng('E')},{crit})"
    s[f"D{r}"] = f"=C{r}*Settings!$B$4"
    s[f"C{r}"].number_format = "#,##0.0"
    s[f"D{r}"].number_format = MONEY
    for col in "ABCD":
        s[f"{col}{r}"].font, s[f"{col}{r}"].border = N, BOX
s["A17"] = "Year total"
for col in "BCD":
    s[f"{col}17"] = f"=SUM({col}5:{col}16)"
s["C17"].number_format = "#,##0.0"
s["D17"].number_format = MONEY
for col in "ABCD":
    s[f"{col}17"].font, s[f"{col}17"].border = B, BOX

h = wb.create_sheet("How to use")
h.sheet_view.showGridLines = False
banner(h, 1, "How to use this mileage log", "For sole traders and small crews. Excel, Google Sheets, LibreOffice.")
steps = [
    "1. On the Settings tab, type the year and your rate per mile.",
    "2. On the Trips tab, add one row per business trip: date, from, to, purpose, miles.",
    "3. The Deduction column works out miles times your rate.",
    "4. The Summary tab shows trips, miles and deduction for each month and the year.",
    "",
    "Only type in the cream cells. The white ones work out the numbers.",
    "Delete the example rows when you start (Trips rows 5 to 7).",
    "Keep a record of the purpose of each trip: tax offices expect it.",
    "Kilometres instead? Type km and set the rate per km. Ask your accountant what you can claim.",
]
for i, tx in enumerate(steps, 4):
    h.cell(i, 1, tx).font = N
h.column_dimensions["A"].width = 110
wb.save("Mileage-Log.xlsx")
