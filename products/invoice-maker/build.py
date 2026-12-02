# Builds Invoice-Maker.xlsx: an invoice + payment log for small home-service businesses.
# Same look as the Price Calculator and Job Tracker so the three sell as one kit.
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.formatting.rule import FormulaRule
from openpyxl.worksheet.datavalidation import DataValidation
import datetime as dt

F = "Arial"
NAVY, CREAM, LINE = "1F3A5F", "FFF6D5", "D9DEE5"
fill = lambda c: PatternFill("solid", fgColor=c)
TITLE = Font(name=F, bold=True, size=18, color="FFFFFF")
SUB = Font(name=F, size=11, color="FFFFFF")
H = Font(name=F, bold=True, color="FFFFFF")
N, B, GREY = Font(name=F), Font(name=F, bold=True), Font(name=F, color="6B7280")
thin = Side(style="thin", color=LINE)
BOX = Border(top=thin, bottom=thin, left=thin, right=thin)
MONEY, DATE = '$#,##0.00', 'mmm d, yyyy'
CENTER = Alignment(horizontal="center", vertical="center")
ITEMS = 12  # shortcut: 12 lines per invoice, enough for a typical job; copy the tab for more
FIRST = 16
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


def header(ws, row, names):
    for c, h in enumerate(names, 1):
        cell = ws.cell(row, c, h)
        cell.font, cell.fill, cell.alignment, cell.border = H, fill(NAVY), CENTER, BOX


wb = Workbook()
inv = wb.active
inv.title = "Invoice"
inv.sheet_view.showGridLines = False
banner(inv, 5, "INVOICE", "Type in the cream cells. Totals add themselves up. The example rows are there to type over.")

# From / bill to
put(inv, "A4", "From", B)
put(inv, "D4", "Bill to", B)
for i, (a, d) in enumerate([("Your Business Name", "Customer name (example)"),
                            ("Street address", "Street address"),
                            ("City, State ZIP", "City, State ZIP"),
                            ("Phone / email", "Phone / email")], 5):
    put(inv, f"A{i}", a, N, None, True)
    inv.merge_cells(f"A{i}:B{i}")
    put(inv, f"D{i}", d, N, None, True)
    inv.merge_cells(f"D{i}:E{i}")

today = dt.date(2026, 12, 1)
meta = [("Invoice #", 1001, "0"), ("Invoice date", today, DATE),
        ("Payment terms (days)", 14, "0"), ("Due date", "=B11+B12", DATE)]
for i, (label, v, fmt) in enumerate(meta, 10):
    put(inv, f"A{i}", label)
    put(inv, f"B{i}", v, B if label == "Due date" else N, fmt, label != "Due date")
put(inv, "D10", "Job / site", N)
put(inv, "E10", "Fence repair", N, None, True)
put(inv, "D11", "Sales tax %", N)
put(inv, "E11", 0.075, N, "0.0%", True)
put(inv, "D12", "Already paid (deposit)", N)
put(inv, "E12", 60, N, MONEY, True)

inv["A14"] = "One row per item. Qty x Unit price = Amount. Tick Taxable with Y for items that carry sales tax."
inv["A14"].font = GREY
header(inv, 15, ["Description", "Qty", "Unit price", "Taxable (Y/N)", "Amount"])
yn = DataValidation(type="list", formula1='"Y,N"', allow_blank=True)
inv.add_data_validation(yn)
for r in range(FIRST, LAST + 1):
    for c in range(1, 5):
        cell = inv.cell(r, c)
        cell.font, cell.border, cell.fill = N, BOX, fill(CREAM)
    inv.cell(r, 2).number_format = "General"
    inv.cell(r, 3).number_format = MONEY
    inv.cell(r, 4).alignment = CENTER
    yn.add(f"D{r}")
    put(inv, f"E{r}", f'=IF(C{r}="","",IF(B{r}="",1,B{r})*C{r})', N, MONEY)
for i, row in enumerate([("Labor: replace 6 fence boards", 2.5, 55, "N"),
                         ("Cedar boards", 6, 8.4, "Y"),
                         ("Stain and sealer", 1, 18, "Y"),
                         ("Haul-away", 1, 25, "N")]):
    for c, v in enumerate(row, 1):
        inv.cell(FIRST + i, c, v)

T = LAST + 2
tot = [("Subtotal", f"=SUM(E{FIRST}:E{LAST})"),
       ("Sales tax", f'=SUMIF(D{FIRST}:D{LAST},"Y",E{FIRST}:E{LAST})*E11'),
       ("INVOICE TOTAL", f"=E{T}+E{T+1}"),
       ("Already paid", "=E12"),
       ("AMOUNT DUE", f"=E{T+2}-E{T+3}")]
for i, (label, f) in enumerate(tot):
    r = T + i
    big = label.isupper()
    put(inv, f"D{r}", label, B if big else N)
    put(inv, f"E{r}", f, Font(name=F, bold=True, size=13, color=NAVY) if big else N, MONEY)
    if big:
        inv[f"D{r}"].fill = inv[f"E{r}"].fill = fill("DBEAFE")
put(inv, f"A{T}", "How to pay", B)
for i, t in enumerate(["Bank transfer / Zelle / check to: (your details)",
                       "Please put the invoice number in the payment note.",
                       "Thank you for your business!"], T + 1):
    put(inv, f"A{i}", t, N, None, True)
    inv.merge_cells(f"A{i}:C{i}")
for col, w in zip("ABCDE", [34, 16, 14, 26, 16]):
    inv.column_dimensions[col].width = w
inv.print_area = f"A1:E{T + 4}"
inv.page_setup.fitToWidth = 1
inv.sheet_properties.pageSetUpPr.fitToPage = True

# Payment log: one row per invoice sent, flags overdue ones.
lg = wb.create_sheet("Payments")
lg.sheet_view.showGridLines = False
banner(lg, 7, "Payment log", "One row per invoice. Rows turn red when the due date passes and money is still owed.")
header(lg, 4, ["Invoice #", "Customer", "Invoice date", "Due date", "Total", "Paid so far", "Still owed"])
LOGROWS = 200
for r in range(5, 5 + LOGROWS):
    for c in range(1, 7):
        cell = lg.cell(r, c)
        cell.font, cell.border, cell.fill = N, BOX, fill(CREAM)
    for c in (3, 4):
        lg.cell(r, c).number_format = DATE
    for c in (5, 6):
        lg.cell(r, c).number_format = MONEY
    put(lg, f"G{r}", f'=IF(E{r}="","",E{r}-N(F{r}))', N, MONEY)
for i, row in enumerate([(1000, "R. Lopez (example)", dt.date(2026, 11, 10), dt.date(2026, 11, 24), 420, 420),
                         (1001, "Customer name (example)", today, dt.date(2026, 12, 15), 236.03, 60)]):
    for c, v in enumerate(row, 1):
        lg.cell(5 + i, c, v)
rng = f"A5:G{4 + LOGROWS}"
lg.conditional_formatting.add(rng, FormulaRule(formula=['AND($D5<>"",$D5<TODAY(),N($G5)>0)'], fill=fill("FDE2E2")))
lg.conditional_formatting.add(rng, FormulaRule(formula=['AND($E5<>"",N($G5)<=0)'], fill=fill("DCFCE7")))
put(lg, "I4", "Total still owed", B)
put(lg, "I5", f"=SUM(G5:G{4 + LOGROWS})", Font(name=F, bold=True, size=13, color=NAVY), MONEY)
put(lg, "I7", "Overdue invoices", B)
put(lg, "I8", f'=SUMPRODUCT((D5:D{4 + LOGROWS}<>"")*(D5:D{4 + LOGROWS}<TODAY())*(G5:G{4 + LOGROWS}>0))', B, "0")
for col, w in zip("ABCDEFGHI", [12, 28, 15, 15, 14, 14, 14, 3, 20]):
    lg.column_dimensions[col].width = w
lg.freeze_panes = "A5"

s = wb.create_sheet("How to use")
s.sheet_view.showGridLines = False
banner(s, 1, "How to use the Invoice Maker", "For handymen, cleaners, landscapers, painters and other service businesses.")
for i, t in enumerate([
    "1. Invoice tab: type your business details once (From), then the customer (Bill to).",
    "2. Set the invoice number, date and payment terms. The due date fills itself in.",
    "3. One row per item: description, quantity, unit price. Put Y in Taxable for items that carry sales tax.",
    "4. Type any deposit already paid. The amount due appears at the bottom right.",
    "5. Fill in How to pay, then File > Print > Save as PDF and send it to your customer.",
    "6. Payments tab: add one row per invoice you send. Type what has been paid as it comes in.",
    "   Rows turn red when the due date passes and money is still owed, green once fully paid.",
    "",
    "New invoice? Right click the Invoice tab > Move or Copy > Create a copy, then raise the invoice number by one.",
    "Delete the example rows when you start: select the cream cells, press Delete.",
    "Other currency? Select the money cells, right click > Format Cells > Currency.",
], 4):
    s.cell(i, 1, t).font = N
s.column_dimensions["A"].width = 120
wb.save("Invoice-Maker.xlsx")
