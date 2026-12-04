# Builds Timesheet-Payroll.xlsx: hours and weekly pay for a small crew.
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation
from datetime import date, time

F = "Arial"
NAVY, CREAM, LINE = "1F3A5F", "FFF6D5", "D9DEE5"
fill = lambda c: PatternFill("solid", fgColor=c)
TITLE = Font(name=F, bold=True, size=18, color="FFFFFF")
SUB = Font(name=F, size=11, color="FFFFFF")
H = Font(name=F, bold=True, color="FFFFFF")
N, B, GREY = Font(name=F), Font(name=F, bold=True), Font(name=F, color="6B7280")
thin = Side(style="thin", color=LINE)
BOX = Border(top=thin, bottom=thin, left=thin, right=thin)
MONEY = '$#,##0.00;($#,##0.00);"-"'
CENTER = Alignment(horizontal="center", vertical="center")
CREW = 15  # shortcut: 15 crew rows, enough for a small business
ROWS = 1000  # shortcut: 1000 shift rows, about a year for a 4-person crew
TOP, LAST = 5, 5 + ROWS - 1


def banner(ws, cols, title, sub):
    for r in (1, 2):
        ws.row_dimensions[r].height = 30 if r == 1 else 20
        for c in range(1, cols + 1):
            ws.cell(r, c).fill = fill(NAVY)
    ws["A1"], ws["A2"] = title, sub
    ws["A1"].font, ws["A2"].font = TITLE, SUB
    ws["A1"].alignment = ws["A2"].alignment = Alignment(vertical="center", indent=1)


def header(ws, row, names):
    for c, h in enumerate(names, 1):
        cell = ws.cell(row, c, h)
        cell.font, cell.fill, cell.alignment, cell.border = H, fill(NAVY), CENTER, BOX
    ws.row_dimensions[row].height = 22


wb = Workbook()

# --- Hours (opens first)
h = wb.active
h.title = "Hours"
h.sheet_view.showGridLines = False
cols = [("Date", 13), ("Worker", 20), ("Job / site", 24), ("Start", 9), ("Finish", 9),
        ("Break (min)", 11), ("Hours", 9), ("Notes", 30)]
banner(h, len(cols), "Timesheet",
       "One row per shift. Type in the cream cells; hours work out by themselves.")
h["A3"] = "Times like 7:30 or 16:15. Pick the worker from the list (add names on the Crew tab). Rows 5 to 7 are examples."
h["A3"].font = GREY
header(h, 4, [c for c, _ in cols])
for c, (_, w) in enumerate(cols, 1):
    h.column_dimensions[h.cell(4, c).column_letter].width = w
h.freeze_panes = f"A{TOP}"
for r in range(TOP, LAST + 1):
    for c in range(1, 9):
        cell = h.cell(r, c)
        cell.font, cell.border = N, BOX
        if c != 7:
            cell.fill = fill(CREAM)
    h.cell(r, 1).number_format = "ddd mmm d"
    h.cell(r, 4).number_format = h.cell(r, 5).number_format = "h:mm"
    h.cell(r, 7).number_format = "0.00"
    # MOD handles shifts past midnight
    h[f"G{r}"] = f'=IF(AND(D{r}<>"",E{r}<>""),MAX(0,MOD(E{r}-D{r},1)*24-N(F{r})/60),"")'
examples = [
    [date(2026, 11, 30), "Alex (example)", "Kitchen refit, Oak St", time(7, 30), time(16, 0), 30, None, ""],
    [date(2026, 11, 30), "Sam (example)", "Kitchen refit, Oak St", time(8, 0), time(17, 0), 45, None, "Picked up tiles"],
    [date(2026, 12, 1), "Alex (example)", "Gutters, Elm Rd", time(7, 0), time(18, 30), 30, None, "Long day"],
]
for i, row in enumerate(examples):
    for c, v in enumerate(row, 1):
        if v not in (None, ""):
            h.cell(TOP + i, c, v)
dv = DataValidation(type="list", formula1=f"=Crew!$A$5:$A${4 + CREW}", allow_blank=True)
h.add_data_validation(dv)
dv.add(f"B{TOP}:B{LAST}")

# --- Crew
c = wb.create_sheet("Crew")
c.sheet_view.showGridLines = False
banner(c, 3, "Crew", "Names and hourly rates. Used by the Hours and Pay tabs.")
header(c, 4, ["Worker", "Hourly rate", "Overtime x"])
crew = [("Alex (example)", 25, 1.5), ("Sam (example)", 20, 1.5)]
for r in range(5, 5 + CREW):
    for col in (1, 2, 3):
        cell = c.cell(r, col)
        cell.font, cell.border, cell.fill = N, BOX, fill(CREAM)
    c.cell(r, 2).number_format = MONEY
    c.cell(r, 3).number_format = "0.0"
for i, row in enumerate(crew):
    for col, v in enumerate(row, 1):
        c.cell(5 + i, col, v)
for col, w in zip("ABC", [24, 14, 12]):
    c.column_dimensions[col].width = w

# --- Pay (weekly)
p = wb.create_sheet("Pay")
p.sheet_view.showGridLines = False
banner(p, 7, "Weekly pay", "Type the first day of the week. Overtime starts after the hours in B5.")
p["A4"], p["B4"] = "Week starting:", date(2026, 11, 30)
p["A5"], p["B5"] = "Overtime after (hours/week):", 40
for a in ("A4", "A5"):
    p[a].font = B
for a in ("B4", "B5"):
    p[a].font, p[a].fill, p[a].border = B, fill(CREAM), BOX
p["B4"].number_format = "ddd mmm d, yyyy"
p["C4"] = '="to "&TEXT(B4+6,"ddd mmm d")'
p["C4"].font = GREY
header(p, 7, ["Worker", "Hours", "Regular", "Overtime", "Rate", "Gross pay", "Shifts"])
hr = lambda col: f"Hours!${col}${TOP}:${col}${LAST}"
week = f'{hr("B")},$A{{r}},{hr("A")},">="&$B$4,{hr("A")},"<"&$B$4+7'
for i in range(CREW):
    r = 8 + i
    w = week.format(r=r)
    vals = [(f'=IF(Crew!A{5 + i}="","",Crew!A{5 + i})', "@"),
            (f'=IF(A{r}="","",SUMIFS({hr("G")},{w}))', "0.00"),
            (f'=IF(A{r}="","",MIN(B{r},$B$5))', "0.00"),
            (f'=IF(A{r}="","",MAX(0,B{r}-$B$5))', "0.00"),
            (f'=IF(A{r}="","",Crew!B{5 + i})', MONEY),
            (f'=IF(A{r}="","",C{r}*E{r}+D{r}*E{r}*Crew!C{5 + i})', MONEY),
            (f'=IF(A{r}="","",COUNTIFS({w}))', "0")]
    for col, (f, fmt) in enumerate(vals, 1):
        cell = p.cell(r, col, f)
        cell.font, cell.border, cell.number_format = N, BOX, fmt
tr = 8 + CREW
p.cell(tr, 1, "Total").font = B
for col, fmt in ((2, "0.00"), (4, "0.00"), (6, MONEY)):
    L = p.cell(tr, col).column_letter
    cell = p.cell(tr, col, f"=SUM({L}8:{L}{tr - 1})")
    cell.font, cell.number_format, cell.border = B, fmt, BOX
for col, w in zip("ABCDEFG", [30, 19, 11, 11, 12, 14, 9]):
    p.column_dimensions[col].width = w

# --- How to use (last)
s = wb.create_sheet("How to use")
s.sheet_view.showGridLines = False
banner(s, 1, "How to use this timesheet", "For small crews: builders, cleaners, landscapers, painters, handymen.")
steps = [
    "1. On the Crew tab, type each worker's name, hourly rate and overtime multiplier (1.5 = time and a half).",
    "2. On the Hours tab, add one row per shift: date, worker, job, start, finish and unpaid break in minutes.",
    "3. On the Pay tab, type the first day of the week. Hours, overtime and gross pay fill in for everyone.",
    "4. Change the overtime limit (40 hours) if your state or country uses a different one.",
    "",
    "Only type in the cream cells. The white ones work out the numbers.",
    "Shifts past midnight work too (start 22:00, finish 6:00 = 8 hours).",
    "Delete the example rows when you start: Hours rows 5 to 7 and the two Crew examples.",
    "Gross pay is before tax and deductions. Check local payroll rules with your accountant.",
    "Other currency? Select the money columns, right click > Format Cells > Currency.",
]
for i, t in enumerate(steps, 4):
    s.cell(i, 1, t).font = N
s.column_dimensions["A"].width = 100

wb.save("Timesheet-Payroll.xlsx")
