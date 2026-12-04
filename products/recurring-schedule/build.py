# Builds Recurring-Schedule.xlsx: who is due for a visit next (lawn care, cleaning).
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import FormulaRule
from datetime import date

F = "Arial"
NAVY, CREAM, LINE = "1F3A5F", "FFF6D5", "D9DEE5"
fill = lambda c: PatternFill("solid", fgColor=c)
N, B, GREY = Font(name=F), Font(name=F, bold=True), Font(name=F, color="6B7280")
thin = Side(style="thin", color=LINE)
BOX = Border(top=thin, bottom=thin, left=thin, right=thin)
MONEY = '$#,##0.00;($#,##0.00);"-"'
CENTER = Alignment(horizontal="center", vertical="center")
ROWS = 200  # shortcut: 200 clients, enough for a one-person route business
LAST = 5 + ROWS - 1
VROWS = 2000
VLAST = 5 + VROWS - 1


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
c = wb.active
c.title = "Clients"
c.sheet_view.showGridLines = False
banner(c, 10, "Recurring clients", "Type in the cream cells. Next visit and status work out by themselves.")
c["A3"] = "Repeat every = days between visits (7 weekly, 14 every two weeks, 30 monthly). Rows 5 to 7 are examples."
c["A3"].font = GREY
header(c, 4, ["Client", "Address", "Service", "Repeat every (days)", "Price per visit", "Last visit",
              "Next visit", "Days to go", "Status", "Notes"], [22, 26, 18, 13, 13, 13, 13, 10, 12, 28])
c.freeze_panes = "A5"
for r in range(5, LAST + 1):
    for col in range(1, 11):
        cell = c.cell(r, col)
        cell.font, cell.border = N, BOX
        if col not in (7, 8, 9):
            cell.fill = fill(CREAM)
    c.cell(r, 5).number_format = MONEY
    c.cell(r, 6).number_format = c.cell(r, 7).number_format = "ddd mmm d"
    c[f"G{r}"] = f'=IF(OR(A{r}="",F{r}="",D{r}=""),"",F{r}+D{r})'
    c[f"H{r}"] = f'=IF(G{r}="","",G{r}-TODAY())'
    c[f"I{r}"] = f'=IF(G{r}="","",IF(H{r}<0,"Overdue",IF(H{r}=0,"Today",IF(H{r}<=3,"Soon","OK"))))'
    c[f"I{r}"].alignment = CENTER
ex = [("Mrs Carter (example)", "12 Oak St", "Lawn mowing", 7, 40, date(2026, 11, 27)),
      ("Dental Practice (example)", "3 High St", "Office cleaning", 14, 120, date(2026, 11, 20)),
      ("Mr Lee (example)", "8 Elm Rd", "Hedge trimming", 30, 75, date(2026, 11, 10))]
for i, row in enumerate(ex):
    for col, v in enumerate(row, 1):
        c.cell(5 + i, col, v)
rng = f"A5:J{LAST}"
for word, color in (("Overdue", "F8C9C4"), ("Today", "FFE08A"), ("Soon", "FFF3C4")):
    c.conditional_formatting.add(rng, FormulaRule(formula=[f'$I5="{word}"'], fill=fill(color)))

# --- Visits
v = wb.create_sheet("Visits")
v.sheet_view.showGridLines = False
banner(v, 5, "Visit log", "A record of each visit and what was paid. Update Last visit on Clients too.")
header(v, 4, ["Date", "Client", "Done", "Paid", "Notes"], [13, 24, 10, 12, 30])
v.freeze_panes = "A5"
for r in range(5, VLAST + 1):
    for col in range(1, 6):
        cell = v.cell(r, col)
        cell.font, cell.border, cell.fill = N, BOX, fill(CREAM)
    v.cell(r, 1).number_format = "ddd mmm d"
    v.cell(r, 4).number_format = MONEY
v["A5"], v["B5"], v["C5"], v["D5"] = date(2026, 11, 27), "Mrs Carter (example)", "Yes", 40
dv = DataValidation(type="list", formula1=f"=Clients!$A$5:$A${LAST}", allow_blank=True)
v.add_data_validation(dv)
dv.add(f"B5:B{VLAST}")
dv2 = DataValidation(type="list", formula1='"Yes,No"', allow_blank=True)
v.add_data_validation(dv2)
dv2.add(f"C5:C{VLAST}")

# --- This week
w = wb.create_sheet("This week")
w.sheet_view.showGridLines = False
banner(w, 4, "Due this week", "Type a start date. Every client due in the next 7 days, plus expected income.")
w["A4"], w["B4"] = "From:", date(2026, 11, 30)
w["A4"].font = B
w["B4"].font, w["B4"].fill, w["B4"].border = B, fill(CREAM), BOX
w["B4"].number_format = "ddd mmm d, yyyy"
header(w, 6, ["Client", "Service", "Next visit", "Price"], [28, 22, 14, 14])
for i in range(25):
    r = 7 + i
    k = i + 1
    # k-th client whose next visit is inside the week
    idx = f'AGGREGATE(15,6,(ROW(Clients!$G$5:$G${LAST})-4)/((Clients!$G$5:$G${LAST}<>"")*(Clients!$G$5:$G${LAST}>=$B$4)*(Clients!$G$5:$G${LAST}<$B$4+7)),{k})'
    w[f"A{r}"] = f'=IFERROR(INDEX(Clients!$A$5:$A${LAST},{idx}),"")'
    w[f"B{r}"] = f'=IFERROR(INDEX(Clients!$C$5:$C${LAST},{idx}),"")'
    w[f"C{r}"] = f'=IFERROR(INDEX(Clients!$G$5:$G${LAST},{idx}),"")'
    w[f"D{r}"] = f'=IFERROR(INDEX(Clients!$E$5:$E${LAST},{idx}),"")'
    for col in range(1, 5):
        cell = w.cell(r, col)
        cell.font, cell.border = N, BOX
    w[f"C{r}"].number_format = "ddd mmm d"
    w[f"D{r}"].number_format = MONEY
w["A32"] = "Expected this week"
w["A32"].font = B
w["D32"] = "=SUM(D7:D31)"
w["D32"].font, w["D32"].number_format = B, MONEY

# --- How to use
s = wb.create_sheet("How to use")
s.sheet_view.showGridLines = False
banner(s, 1, "How to use this schedule", "For lawn care, cleaning, pool, window and other repeat jobs.")
steps = [
    "1. On the Clients tab, add each client: address, service, how many days between visits, and price.",
    "2. Type the date of the last visit. Next visit, days to go and a colour status appear by themselves.",
    "3. After each visit, type the new date in 'Last visit' (or log it on the Visits tab to keep a record and what was paid).",
    "4. On the This week tab, type a Monday: you see every client due that week and the income to expect.",
    "",
    "Red = overdue, yellow = today, light yellow = within 3 days.",
    "Only type in the cream cells. The white ones work out the numbers.",
    "Delete the example rows when you start (Clients rows 5 to 7, Visits row 5).",
    "Other currency? Select the money columns, right click > Format Cells > Currency.",
]
for i, t in enumerate(steps, 4):
    s.cell(i, 1, t).font = N
s.column_dimensions["A"].width = 110
wb.save("Recurring-Schedule.xlsx")
