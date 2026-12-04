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
    d.text((64, 712), 'Excel + Google Sheets  ·  formulas do the math  ·  Example rows included', font=font('segoeui.ttf', 24), fill=GREEN)
    im.save(f'products/covers/{name}.png')

card('timesheet', 'Timesheet + Payroll\nfor small crews', 'Log hours, see weekly pay with overtime. No macros.',
     ['Date', 'Worker', 'Job', 'Hours', 'Overtime', 'Pay'],
     [['Mon', 'J. Smith', 'Deck build', '8', '0', '$160'],
      ['Tue', 'R. Lopez', 'Gutters', '10', '2', '$230'],
      ['Wed', 'M. Diaz', 'Painting', '9', '1', '$195']], [None, None, '#e4efe6'])
card('recurring', 'Recurring Client Schedule\nlawn care and cleaning', 'Next visit and status colours appear by themselves.',
     ['Client', 'Service', 'Every', 'Last visit', 'Next visit', 'Status'],
     [['K. Brown', 'Mowing', '14 days', 'Nov 20', 'Dec 4', 'Today'],
      ['A. Chen', 'Cleaning', '7 days', 'Nov 25', 'Dec 2', 'OVERDUE'],
      ['T. Ward', 'Mowing', '14 days', 'Dec 1', 'Dec 15', 'OK']], [None, '#f6d5cf', None])
card('profit-loss', 'Simple Profit and Loss\nfor sole traders', 'Type each sale and cost once. Monthly profit appears by itself.',
     ['Month', 'Income', 'Expenses', 'Profit', 'Margin'],
     [['January', '$4,200', '$2,650', '$1,550', '37%'],
      ['February', '$3,800', '$2,900', '$900', '24%'],
      ['March', '$5,100', '$2,700', '$2,400', '47%']], [None, '#f6d5cf', '#e4efe6'])
card('material-estimate', 'Material Estimate + Quote\nfor contractors', 'List materials with waste %. Quantity to buy and the quote total appear by themselves.',
     ['Item', 'Qty', 'Waste', 'To buy', 'Unit cost', 'Total'],
     [['2x4 stud', '40', '10%', '44', '$3.80', '$167'],
      ['Drywall sheet', '18', '12%', '21', '$14.50', '$305'],
      ['Screws box', '3', '0%', '3', '$9.00', '$27']], [None, None, '#e4efe6'])
card('mileage-log', 'Mileage Log\nfor the self-employed', 'Log each trip once. Deductible amount per month appears by itself.',
     ['Date', 'From', 'To', 'Purpose', 'Miles', 'Deduction'],
     [['Dec 1', 'Office', 'Client A', 'Quote visit', '18.4', '$12.88'],
      ['Dec 2', 'Home', 'Supplier', 'Materials', '9.2', '$6.44'],
      ['Dec 3', 'Client A', 'Site B', 'Job start', '24.0', '$16.80']], [None, None, '#e4efe6'])
card('client-list', 'Client List + Follow-ups\nfor service businesses', 'Every client in one list. Overdue follow-ups turn red by themselves.',
     ['Client', 'Phone', 'Last job', 'Value', 'Follow-up', 'Status'],
     [['A. Brown', '555-0142', 'Nov 12', '$480', 'Dec 20', 'Active'],
      ['Green Cafe', '555-0177', 'Oct 30', '$1,250', 'Nov 30', 'Overdue'],
      ['M. Lopez', '555-0119', 'Dec 2', '$220', 'Jan 10', 'Active']], [None, '#f3d9d4', '#e4efe6'])
card('inventory', 'Inventory Tracker\nfor small shops and crews', 'Stock in, stock out. Low items turn red and show what to reorder.',
     ['Item', 'In stock', 'Min', 'Unit cost', 'Value', 'Reorder'],
     [['Paint 5L', '4', '6', '$38', '$152', 'Yes'],
      ['Gloves box', '12', '5', '$9', '$108', 'No'],
      ['Sandpaper', '30', '20', '$0.80', '$24', 'No']], ['#f3d9d4', None, '#e4efe6'])
