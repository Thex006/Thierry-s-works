# Builds Material-Estimate.xlsx: job material list with waste, markup, tax and total quote for tradespeople.
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side

F = "Arial"
NAVY, CREAM, LINE = "1F3A5F", "FFF6D5", "D9DEE5"
fill = lambda c: PatternFill("solid", fgColor=c)
N, B, GREY = Font(name=F), Font(name=F, bold=True), Font(name=F, color="6B7280")
thin = Side(style="thin", color=LINE)
BOX = Border(top=thin, bottom=thin, left=thin, right=thin)
MONEY = '$#,##0.00;($#,##0.00);"-"'
CENTER = Alignment(horizontal="center", vertical="center")
LAST = 64  # shortcut: 60 material lines per job, copy the file for a second job


def banner(ws, cols, title, sub):
    for r in (1, 2):
        for c in range(1, cols + 1):
            ws.cell(r, c).fill = fill(NAVY)
    ws["A1"], ws["A2"] = title, sub
    ws["A1"].font = Font(name=F, bold=True, size=18, color="FFFFFF")
    ws["A2"].font = Font(name=F, size=11, color="FFFFFF")
    ws.row_dimensions[1].height = 30
    ws.row_dimensions[2].height = 20


wb = Workbook()
t = wb.active
t.title = "Materials"
t.sheet_view.showGridLines = False
banner(t, 7, "Material list for the job", "Type in the cream cells. Waste and totals work out by themselves.")
t["A3"] = "Rows 5 to 8 are examples. Delete them when you start."
t["A3"].font = GREY
heads = ["Item", "Unit", "Qty needed", "Waste %", "Qty to buy", "Cost per unit", "Line cost"]
for c, (h, w) in enumerate(zip(heads, [34, 10, 12, 10, 12, 14, 14]), 1):
    cell = t.cell(4, c, h)
    cell.font, cell.fill, cell.alignment, cell.border = Font(name=F, bold=True, color="FFFFFF"), fill(NAVY), CENTER, BOX
    t.column_dimensions[cell.column_letter].width = w
t.freeze_panes = "A5"
ex = [("Plywood sheet 4x8", "sheet", 12, 0.10, 38), ("Deck screws box", "box", 3, 0, 24.5),
      ("Paint 1 gal", "gal", 4, 0.05, 41), ("Tile", "sq ft", 120, 0.12, 3.2)]
for r in range(5, LAST + 1):
    for col in range(1, 8):
        cell = t.cell(r, col)
        cell.font, cell.border = N, BOX
        if col in (1, 2, 3, 4, 6):
            cell.fill = fill(CREAM)
    i = r - 5
    if i < len(ex):
        for col, v in zip((1, 2, 3, 4, 6), ex[i]):
            t.cell(r, col, v)
    t.cell(r, 4).number_format = "0%"
    t.cell(r, 5, f'=IF(C{r}="","",ROUNDUP(C{r}*(1+D{r}),0))')
    t.cell(r, 7, f'=IF(E{r}="","",E{r}*F{r})')
    t.cell(r, 6).number_format = t.cell(r, 7).number_format = MONEY

s = wb.create_sheet("Quote")
s.sheet_view.showGridLines = False
banner(s, 3, "Quote summary", "Materials plus labour, markup and tax.")
s.column_dimensions["A"].width = 30
s.column_dimensions["B"].width = 16
s.column_dimensions["C"].width = 44
rows = [
    ("Job name", "Smith kitchen", None), ("Materials cost", f"=SUM(Materials!G5:G{LAST})", "From the Materials tab"),
    ("Labour hours", 24, None), ("Hourly rate", 45, None), ("Labour cost", "=B6*B7", None),
    ("Other costs (hire, delivery)", 150, None), ("Cost before markup", "=B5+B8+B9", None),
    ("Markup %", 0.15, "Your margin on top of cost"), ("Markup", "=B10*B11", None),
    ("Subtotal", "=B10+B12", None), ("Tax %", 0.08, "Sales tax or VAT, 0 if none"),
    ("Tax", "=B13*B14", None), ("QUOTE TOTAL", "=B13+B15", None),
]
inputs = {4, 6, 7, 9, 11, 14}
for i, (k, v, note) in enumerate(rows, 4):
    s.cell(i, 1, k).font = B if k == "QUOTE TOTAL" else N
    c = s.cell(i, 2, v)
    c.font, c.border = (B if k == "QUOTE TOTAL" else N), BOX
    if i in inputs:
        c.fill = fill(CREAM)
    c.number_format = "0%" if "%" in k else ("0.##" if k == "Labour hours" else MONEY)
    if note:
        s.cell(i, 3, note).font = GREY
s["B4"].number_format = "General"

h = wb.create_sheet("How to use")
h.sheet_view.showGridLines = False
banner(h, 1, "How to use this material estimate", "For builders, painters, landscapers and handymen. Excel, Google Sheets, LibreOffice.")
steps = [
    "1. On the Materials tab list each item, its unit, how much you need and the cost per unit.",
    "2. Add a waste % (cuts, breakage, spare). Qty to buy rounds up to whole units.",
    "3. Open the Quote tab: type the job name, labour hours, hourly rate and other costs.",
    "4. Set your markup % and tax %. The quote total is at the bottom.",
    "",
    "Only type in the cream cells. The white ones work out the numbers.",
    "One job per file: save a copy for each new job.",
    "Other currency? Select the money cells, right click > Format Cells > Currency.",
]
for i, tx in enumerate(steps, 4):
    h.cell(i, 1, tx).font = N
h.column_dimensions["A"].width = 110
wb.save("Material-Estimate.xlsx")
