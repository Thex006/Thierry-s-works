# Builds Cleaning-Checklist.xlsx in the kit's house style (replaces the plain build.mjs output).
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.formatting.rule import FormulaRule
from openpyxl.worksheet.datavalidation import DataValidation

F = "Arial"
NAVY, CREAM, LINE = "1F3A5F", "FFF6D5", "D9DEE5"
fill = lambda c: PatternFill("solid", fgColor=c)
H = Font(name=F, bold=True, color="FFFFFF")
N, B, GREY = Font(name=F), Font(name=F, bold=True), Font(name=F, color="6B7280")
BIG = Font(name=F, bold=True, size=13, color=NAVY)
thin = Side(style="thin", color=LINE)
BOX = Border(top=thin, bottom=thin, left=thin, right=thin)
CENTER = Alignment(horizontal="center", vertical="center")
TASKS = {
    "Kitchen": ["Wipe counters and backsplash", "Clean stovetop and knobs", "Wipe microwave inside and out",
                "Wipe cabinet fronts and handles", "Clean sink and faucet", "Wipe fridge exterior",
                "Empty trash and replace liner", "Sweep and mop floor"],
    "Bathroom": ["Clean and disinfect toilet", "Scrub shower and tub", "Clean sink, faucet and counter",
                 "Polish mirror", "Restock paper and soap", "Empty trash", "Mop floor"],
    "Bedroom": ["Make bed / change linens", "Dust surfaces and nightstands", "Dust lamps and frames",
                "Vacuum floor and under bed edges", "Empty trash"],
    "Living areas": ["Dust shelves and surfaces", "Wipe light switches and door handles", "Dust TV and electronics",
                     "Fluff and vacuum couch", "Vacuum rugs and floors", "Mop hard floors"],
    "Deep clean extras": ["Inside oven", "Inside fridge", "Baseboards", "Window sills and tracks",
                          "Inside cabinets", "Ceiling fans and vents"],
}


def banner(ws, cols, title, sub):
    for r in (1, 2):
        ws.row_dimensions[r].height = 30 if r == 1 else 20
        for c in range(1, cols + 1):
            ws.cell(r, c).fill = fill(NAVY)
    ws["A1"], ws["A2"] = title, sub
    ws["A1"].font, ws["A2"].font = Font(name=F, bold=True, size=18, color="FFFFFF"), Font(name=F, size=11, color="FFFFFF")
    ws["A1"].alignment = ws["A2"].alignment = Alignment(vertical="center", indent=1)


def header(ws, row, names):
    for c, h in enumerate(names, 1):
        cell = ws.cell(row, c, h)
        cell.font, cell.fill, cell.alignment, cell.border = H, fill(NAVY), CENTER, BOX


def cell(ws, r, c, v=None, font=N, inp=False, fmt=None):
    x = ws.cell(r, c)
    if v is not None:
        x.value = v
    x.font, x.border = font, BOX
    if inp:
        x.fill = fill(CREAM)
    if fmt:
        x.number_format = fmt
    return x


wb = Workbook()
ck = wb.active
ck.title = "Checklist"
ck.sheet_view.showGridLines = False
banner(ck, 5, "Cleaning checklist", "Pick Yes in Done as you go. Done rows turn green. Print it or use it on a tablet.")
for r, (lab, v) in enumerate([("Client", "J. Smith (example)"), ("Address", "12 Oak St"), ("Date", "")], 4):
    cell(ck, r, 1, lab, B)
    cell(ck, r, 2, v, N, True)
header(ck, 8, ["Room", "Task", "Clean type", "Done", "Notes"])
r = 9
for room, tasks in TASKS.items():
    for t in tasks:
        cell(ck, r, 1, room)
        cell(ck, r, 2, t, N, True)
        cell(ck, r, 3, "Deep / move-out" if room == "Deep clean extras" else "Standard", N, True)
        cell(ck, r, 4, None, N, True).alignment = CENTER
        cell(ck, r, 5, None, N, True)
        r += 1
last = r - 1
yn = DataValidation(type="list", formula1='"Yes,No"', allow_blank=True)
ck.add_data_validation(yn)
yn.add(f"D9:D{last}")
ck.conditional_formatting.add(f"A9:E{last}", FormulaRule(formula=['$D9="Yes"'], fill=fill("DCFCE7")))
cell(ck, last + 2, 1, "Progress", B)
cell(ck, last + 2, 2, f'=COUNTIF(D9:D{last},"Yes")&" of "&COUNTA(B9:B{last})&" done"', BIG)
for col, w in zip("ABCDE", [18, 38, 16, 8, 30]):
    ck.column_dimensions[col].width = w
ck.print_area = f"A1:E{last + 2}"
ck.page_setup.fitToWidth = 1
ck.page_setup.fitToHeight = 1
ck.sheet_properties.pageSetUpPr.fitToPage = True

jb = wb.create_sheet("Jobs")
jb.sheet_view.showGridLines = False
banner(jb, 8, "Jobs and pay", "One row per clean. Hours x rate = total. Unpaid rows turn red after 14 days.")
header(jb, 4, ["Date", "Client", "Address", "Clean type", "Hours", "Rate / hr", "Total", "Paid"])
for r in range(5, 205):
    for c in range(1, 7):
        cell(jb, r, c, None, N, True)
    cell(jb, r, 8, None, N, True).alignment = CENTER
    jb.cell(r, 1).number_format = "mmm d, yyyy"
    jb.cell(r, 6).number_format = "$#,##0.00"
    cell(jb, r, 7, f'=IF(E{r}="","",E{r}*F{r})', N, False, "$#,##0.00")
types = DataValidation(type="list", formula1='"Standard,Deep,Move-out"', allow_blank=True)
paid = DataValidation(type="list", formula1='"Yes,No"', allow_blank=True)
jb.add_data_validation(types)
jb.add_data_validation(paid)
types.add("D5:D204")
paid.add("H5:H204")
jb.conditional_formatting.add("A5:H204", FormulaRule(formula=['$H5="Yes"'], fill=fill("DCFCE7")))
jb.conditional_formatting.add("A5:H204", FormulaRule(formula=['AND($A5<>"",$H5<>"Yes",TODAY()-$A5>14)'], fill=fill("FDE2E2")))
cell(jb, 4, 10, "Total earned", B)
cell(jb, 5, 10, '=SUMIF(H5:H204,"Yes",G5:G204)', BIG, False, "$#,##0.00")
cell(jb, 7, 10, "Still owed", B)
cell(jb, 8, 10, '=SUM(G5:G204)-J5', BIG, False, "$#,##0.00")
for col, w in zip("ABCDEFGHIJ", [14, 20, 26, 14, 8, 10, 12, 8, 3, 16]):
    jb.column_dimensions[col].width = w
jb.freeze_panes = "A5"

s = wb.create_sheet("How to use")
s.sheet_view.showGridLines = False
banner(s, 1, "How to use", "For house cleaners, maid services and move-out cleaning.")
for i, t in enumerate([
    "1. Checklist tab: type the client and date, then pick Yes in Done as you go. The progress line counts for you.",
    "2. Add, remove or rename tasks to match your service. Deep clean extras are for deep and move-out jobs.",
    "3. Make one copy of the tab per client or per job: right click the tab > Move or Copy > Create a copy.",
    "4. Jobs tab: one row per clean. Hours x rate fills the total. Pick Yes in Paid when the client pays.",
    "   Unpaid jobs turn red after 14 days. Total earned and still owed are at the top right.",
    "Works in Excel and Google Sheets (File > Import). No macros.",
], 4):
    s.cell(i, 1, t).font = N
s.column_dimensions["A"].width = 120
wb.save("Cleaning-Checklist.xlsx")
