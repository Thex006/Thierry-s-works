# Builds the 3 Fiverr gig images (1280x769) from simple mock tables. Run from the repo root.
from PIL import Image, ImageDraw, ImageFont

F = 'C:/Windows/Fonts/'
def font(n, s): return ImageFont.truetype(F + n, s)
INK, CREAM, GREEN, RED, AMBER, LINE = '#1d2a2f', '#fbf6e9', '#2f7d5b', '#c84a3a', '#d99a2b', '#d9d3c3'

def card(name, title, sub, cols, rows, tints):
    im = Image.new('RGB', (1280, 769), '#f3efe4')
    d = ImageDraw.Draw(im)
    d.text((64, 70), title, font=font('segoeuib.ttf', 58), fill=INK, spacing=6)
    d.text((64, 70 + 70 * (title.count('\n') + 1) + 10), sub, font=font('segoeui.ttf', 28), fill='#4b585c', spacing=8)
    x0, y0, w = 64, 400, 1152
    cw = w // len(cols)
    d.rounded_rectangle((x0 - 16, y0 - 16, x0 + w + 16, y0 + 56 * (len(rows) + 1) + 16), 18, fill='white', outline=LINE, width=2)
    for i, c in enumerate(cols):
        d.text((x0 + i * cw + 12, y0 + 12), c, font=font('segoeuib.ttf', 24), fill=INK)
    for r, row in enumerate(rows):
        y = y0 + 56 * (r + 1)
        d.rectangle((x0, y, x0 + w, y + 54), fill=tints[r] or CREAM)
        for i, v in enumerate(row):
            d.text((x0 + i * cw + 12, y + 12), str(v), font=font('segoeui.ttf', 24), fill=INK)
    d.text((64, 712), 'Excel + Google Sheets  ·  formulas do the math  ·  How-to tab included', font=font('segoeui.ttf', 24), fill=GREEN)
    im.save(f'products/fiverr/{name}.png')

card('gig-1-tracker', 'Custom Excel / Google Sheets\ntrackers for small businesses',
     'Job trackers, quote calculators, invoices, expense logs.',
     ['Date', 'Customer', 'Service', 'Quoted', 'Status', 'Profit'],
     [['Nov 3', 'J. Smith', 'Fence repair', '$450', 'Paid', '$330'],
      ['Nov 12', 'R. Lopez', 'Gutters', '$220', 'Booked', ''],
      ['Oct 20', 'M. Diaz', 'Painting', '$1,200', 'Done, unpaid', '']],
     [None, None, '#f6d5cf'])
card('gig-2-quote', 'Quote calculator that\nadds itself up',
     'Your rate, markup, travel and tax set once. Every quote is instant.',
     ['Item', 'Hours', 'Rate', 'Materials', 'Markup', 'Total'],
     [['Deck staining', '6', '$55', '$140', '20%', '$564'],
      ['Faucet swap', '1.5', '$55', '$60', '20%', '$171'],
      ['Min. charge', '', '', '', '', '$95']],
     [None, None, '#e4efe6'])
card('gig-3-invoice', 'Invoices + payment log\nthat flags late payers',
     'One-page invoice to PDF. Overdue rows turn red by themselves.',
     ['Invoice', 'Customer', 'Amount', 'Due', 'Paid', 'Status'],
     [['#1042', 'K. Brown', '$900', 'Nov 30', '$900', 'Paid'],
      ['#1043', 'A. Chen', '$310', 'Dec 2', '$0', 'Open'],
      ['#1039', 'T. Ward', '$640', 'Nov 15', '$0', 'OVERDUE']],
     [None, None, '#f6d5cf'])
print('3 images saved in products/fiverr')
