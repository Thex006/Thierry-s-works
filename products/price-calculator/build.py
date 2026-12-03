# Builds Price-Calculator.xlsx: a job quote calculator for small home-service businesses.
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side

F = "Arial"
NAVY, CREAM, LINE = "1F3A5F", "FFF6D5", "D9DEE5"
fill = lambda c: PatternFill("solid", fgColor=c)
TITLE = Font(name=F, bold=True, size=18, color="FFFFFF")
SUB = Font(name=F, size=11, color="FFFFFF")
H = Font(name=F, bold=True, color="FFFFFF")
N, B, GREY = Font(name=F), Font(name=F, bold=True), Font(name=F, color="6B7280")
thin = Side(style="thin", color=LINE)
BOX = Border(top=thin, bottom=thin, left=thin, right=thin)
MONEY = '$#,##0.00'
CENTER = Alignment(horizontal="center", vertical="center")
ITEMS = 10  # shortcut: 10 line items per quote, enough for a typical job; copy the tab for more
FIRST = 13
LAST = FIRST + ITEMS - 1


def banner(ws, cols, title, sub):
    for r in (1, 2):
        ws.row_dimensions[r].height = 30 if r == 1 else 20
        for c in range(1, cols + 1):
            ws.cell(r, c).fill = fill(NAVY)
    ws["A1"], ws["A2"] = title, sub
    ws["A1"].font, ws["A2"].font = TITLE, SUB
    ws["A1"].alignment = ws["A2"].alignment = Alignment(vertical="center", indent=1)


def put(ws, ref, v, font=N, fmt=None, inp=False):
    c = ws[ref]
    c.value, c.font, c.border = v, font, BOX
    if fmt:
        c.number_format = fmt
    if inp:
        c.fill = fill(CREAM)
    return c


wb = Workbook()
q = wb.active
q.title = "Quote"
q.sheet_view.showGridLines = False
banner(q, 6, "Price Calculator", "Type in the cream cells. The quote adds itself up. Rows 13 to 15 are examples: type over them.")

q["A4"] = "Your rates"
q["A4"].font = B
rows = [("Hourly rate", 55, MONEY, "What you charge per hour of work."),
        ("Materials markup %", 0.20, "0%", "Added on top of what you pay for materials."),
        ("Travel / fuel charge", 15, MONEY, "One flat charge per job. Type 0 to skip."),
        ("Sales tax %", 0.075, "0.0%", "Your local rate. Type 0 if you don't charge tax."),
        ("Minimum job price", 85, MONEY, "If the subtotal is lower than this, the minimum is charged."),
        ("Deposit %", 0.30, "0%", "Share asked up front to book the job.")]
for i, (label, v, fmt, hint) in enumerate(rows, 5):
    put(q, f"A{i}", label)
    put(q, f"B{i}", v, N, fmt, True)
    q[f"C{i}"], q[f"C{i}"].font = hint, GREY

put(q, "D4", "Customer", B)
put(q, "E4", "J. Smith (example)", N, None, True)
q.merge_cells("E4:F4")

q["A11"] = "Job items: one row per task. Hours = your labor. Material cost = what you pay per unit. Qty = how many units."
q["A11"].font = GREY
for c, h in enumerate(["What", "Hours", "Material cost", "Qty", "Line price"], 1):
    cell = q.cell(12, c, h)
    cell.font, cell.fill, cell.alignment, cell.border = H, fill(NAVY), CENTER, BOX
for r in range(FIRST, LAST + 1):
    for c in range(1, 5):
        cell = q.cell(r, c)
        cell.font, cell.border, cell.fill = N, BOX, fill(CREAM)
    q.cell(r, 2).number_format = "0.0"
    q.cell(r, 3).number_format = MONEY
    put(q, f"E{r}", f'=IF(AND(B{r}="",C{r}=""),"",N(B{r})*$B$5+N(C{r})*(1+$B$6)*IF(D{r}="",1,D{r}))', N, MONEY)
examples = [("Replace 6 fence boards", 2.5, 42, 1), ("Stain and seal gate", 1.5, 18, 1), ("Haul away old boards", 0.5, None, None)]
for i, row in enumerate(examples):
    for c, v in enumerate(row, 1):
        if v is not None:
            q.cell(FIRST + i, c, v)

T = LAST + 2
tot = [("Work and materials", f"=SUM(E{FIRST}:E{LAST})"),
       ("Travel / fuel", f"=IF(B{T}>0,$B$7,0)"),
       ("Subtotal", f"=B{T}+B{T+1}"),
       ("Minimum job top-up", f"=IF(B{T}>0,MAX(0,$B$9-B{T+2}),0)"),
       ("Sales tax", f"=(B{T+2}+B{T+3})*$B$8"),
       ("QUOTE TOTAL", f"=B{T+2}+B{T+3}+B{T+4}"),
       ("Deposit to book", f"=B{T+5}*$B$10"),
       ("Balance when done", f"=B{T+5}-B{T+6}")]
for i, (label, f) in enumerate(tot):
    r = T + i
    big = label == "QUOTE TOTAL"
    put(q, f"A{r}", label, B if big else N)
    put(q, f"B{r}", f, Font(name=F, bold=True, size=13, color=NAVY) if big else N, MONEY)
    if big:
        q[f"A{r}"].fill = q[f"B{r}"].fill = fill("DBEAFE")
q[f"C{T}"], q[f"C{T}"].font = "Total hours:", GREY
put(q, f"D{T}", f"=SUM(B{FIRST}:B{LAST})", N, "0.0")
for col, w in zip("ABCDEF", [34, 14, 16, 12, 14, 20]):
    q.column_dimensions[col].width = w
q.freeze_panes = "A4"

s = wb.create_sheet("How to use")
s.sheet_view.showGridLines = False
banner(s, 1, "How to use this calculator", "For handymen, cleaners, landscapers, painters and other service businesses.")
steps = [
    "1. Set your rates once at the top of the Quote tab: hourly rate, markup on materials, travel charge, tax, minimum job and deposit.",
    "2. For each job, type the customer name and one row per task.",
    "3. Hours = time you will work. Material cost = what you pay per unit. Qty = how many units.",
    "4. Line price = hours x your rate + materials with your markup. Leave a column empty if it does not apply.",
    "5. The quote total, deposit and balance appear at the bottom. Read them out or send them to your customer.",
    "",
    "Quoting a second customer? Right click the Quote tab > Move or Copy > Create a copy.",
    "Delete the three example rows (13 to 15) when you start: select the cream cells, press Delete.",
    "Other currency? Select the money cells, right click > Format Cells > Currency.",
    "Not sure of your hourly rate? Add up your yearly costs and wanted pay, divide by the hours you can bill.",
]
for i, t in enumerate(steps, 4):
    s.cell(i, 1, t).font = N
s.column_dimensions["A"].width = 120
wb.save("Price-Calculator.xlsx")
