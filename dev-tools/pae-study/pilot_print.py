"""Build the proposal and listening cards around the actual print form. See build_pae_pilot_pdf.cjs."""

import base64
import io
import json
import math
import sys
from pathlib import Path

from reportlab.pdfgen import canvas
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import ImageReader
from pypdf import PdfReader, PdfWriter

inputs = json.load(sys.stdin.buffer)
sheet = PdfReader(io.BytesIO(base64.b64decode(inputs['observation'], validate=True)))
if len(sheet.pages) != 1:
    raise ValueError('The observation sheet must fit on one Letter page.')

# Keep the primary and bold faces together when moving between machines.
for root, regular, bold in [
    ('C:/Windows/Fonts', 'segoeui.ttf', 'segoeuib.ttf'),
    ('/usr/share/fonts/truetype/liberation2', 'LiberationSans-Regular.ttf', 'LiberationSans-Bold.ttf'),
    ('/System/Library/Fonts/Supplemental', 'Arial.ttf', 'Arial Bold.ttf'),
]:
    if all((Path(root) / face).is_file() for face in (regular, bold)):
        for key, face in [('Main', regular), ('Bold', bold)]:
            pdfmetrics.registerFont(TTFont(key, str(Path(root) / face)))
        break
else:
    raise RuntimeError('Pilot PDF requires Segoe UI, Liberation Sans or Arial.')

teal = '#00695f'
navy = '#132f45'
grey = '#3b5463'
line = '#abcbc2'
pale = '#e6f4ef'
gold = '#ffbe43'
width, height = letter
buf = io.BytesIO()
c = canvas.Canvas(buf, pagesize=letter, invariant=1)
C = colors.HexColor

def text(x, y, s, size=11, bold=False, ink=navy, anchor='left'):
    face = 'Bold' if bold else 'Main'
    c.setFont(face, size)
    c.setFillColor(C(ink))
    {'left': c.drawString, 'center': c.drawCentredString, 'right': c.drawRightString}[anchor](x, height - y, s)

def box(x, y, w, h, bg=None, stroke=None, r=0, lw=0.7):
    c.setLineWidth(lw)
    if bg:
        c.setFillColor(C(bg))
    if stroke:
        c.setStrokeColor(C(stroke))
    c.roundRect(x, height - y - h, w, h, r, fill=bool(bg), stroke=bool(stroke))

def bar(x0, y0, x1, y1, color=line, lw=0.75):
    c.setStrokeColor(C(color))
    c.setLineWidth(lw)
    c.line(x0, height - y0, x1, height - y1)

def para(x, y, s, w=300, size=11, leading=15.5, fill=navy):
    line = ''
    for word in s.split():
        prospect = (line + ' ' + word).strip()
        if pdfmetrics.stringWidth(prospect, 'Main', size) > w:
            text(x, y, line, size, ink=fill)
            y += leading
            line = word
        else:
            line = prospect
    text(x, y, line, size, ink=fill)
    return y + leading

def top(section, page):
    box(42, 32, 528, 5, teal)
    text(42, 58, 'ALLOFLOW   /   WAITLIST BRIDGE', 10, True, teal)
    text(570, 58, section + '     ' + page, 9, True, grey, 'right')

def bottom(s):
    bar(42, 738, 570, 738)
    text(42, 754, s, 9, False, grey)

def dot(x, y, r, fill=navy, stroke=None, lw=1):
    c.setFillColor(C(fill))
    c.setLineWidth(lw)
    if stroke:
        c.setStrokeColor(C(stroke))
    c.circle(x, height - y, r, stroke=bool(stroke), fill=1)

top('PILOT PROPOSAL', '01')
text(42, 99, 'Start learning while you wait', 27, True)
text(42, 122, 'A six-week proposal for Portland Adult Education', 13, True, teal)
para(42, 157, 'Invite 30 to 50 volunteers to begin everyday English practice before their first class. The guide would extend the reach of the existing Learning Lab. It requires no placement result, sign-in or email.', 312, 11.5, 16.6)
text(42, 245, 'What a learner can do', 15, True)
steps = [
    ('Start', 'Scan a welcome card. Choose a language, then Learn English. The first lesson opens immediately.'),
    ('Practice', 'Listen and point, use quiet mode or choose a three-minute session. Download lessons on Wi-Fi.'),
    ('Return', 'Continue on the same phone. The learner decides whether to show a personal record to a teacher.'),
]
for i, (key, body) in enumerate(steps):
    y = 273 + i * 58
    dot(54, y - 4, 11, pale)
    text(54, y, str(i + 1), 10, True, teal, 'center')
    text(76, y, key, 11, True, teal)
    para(76, y + 15, body, 288, 10.4, 14.2)
pic = ImageReader(io.BytesIO(base64.b64decode(inputs['goals'], validate=True)))
w, h = pic.getSize()
scale = min(166 / w, 318 / h)
a, b = (w * scale, h * scale)
box(385, 137, 177, 330, '#faf9f4', line, 13)
c.drawImage(pic, 385 + (177 - a) / 2, height - 144 - b, width=a, height=b)
text(474, 482, 'Goal selection on a phone', 9, False, grey, 'center')
text(42, 492, 'Proposed pilot targets', 15, True)
rows = [
    ('Start without staff help', 'At least 80%'),
    ('Reach first activity', 'Under 60 sec'),
    ('Finish first lesson', 'At least 75%'),
    ('Return within 7 days', 'At least 50%'),
    ('Practice at least 1 hour', 'At least 40%'),
    ('Complete offline with sound', 'At least 95%'),
    ('Staff time per attempt', 'Under 3 min'),
]
for i, (key, measure) in enumerate(rows):
    x = 42 + i // 4 * 270
    y = 506 + i % 4 * 24
    box(x, y, 257, 23, pale if i % 2 == 0 else '#f6faf9')
    text(x + 7, y + 15, key, 9.7)
    text(x + 250, y + 15, measure, 9.7, True, teal, 'right')
text(319, 594, 'Time targets use the median.', 9, False, grey)
text(42, 632, 'What we need from the program', 14, True)
para(42, 653, 'Name a Lab lead and a teacher. Review the languages, privacy process, device tests, web address and costs before inviting volunteers. Compare practical skills at the start and at week six. Review the evidence before expanding.', 518, 10.8, 15.2)
para(42, 708, 'Participation is optional. It cannot change waitlist order. Independent practice does not award attendance, placement or academic credit.', 523, 10.4, 14.2, teal)
bottom('For discussion with PAE. See the pilot guide for definitions, sources and follow-up procedures.')
c.showPage()

top('LISTENING CARDS', '03')
text(42, 98, 'Listen and point', 25, True)
para(42, 124, 'Cut out one row of cards. Ask the learner to point to a time or a bus number. Accept a gesture. Change the prompt and shuffle the cards at follow-up. Use these fictional examples only.', 519, 11, 15.5)
text(42, 178, 'Appointment times', 14, True, teal)
text(42, 198, 'Say “Your appointment is at ten.” At follow-up, try “Your appointment is at three.”', 10.6)

def clockcard(x, y, num):
    box(x, y, 168, 178, '#ffffff', grey, 3, 0.9)
    cx = x + 84
    cy = y + 89
    dot(cx, cy, 68, '#ffffff', navy, 3)
    for n in range(1, 13):
        a = n * math.pi / 6
        text(cx + 53 * math.sin(a), cy - 53 * math.cos(a) + 4, str(n), 12, True, navy, 'center')
    c.setLineCap(1)
    bar(cx, cy, cx, cy - 40, navy, 4)
    a = num * math.pi / 6
    bar(cx, cy, cx + 29 * math.sin(a), cy - 29 * math.cos(a), teal, 8)
    dot(cx, cy, 5, navy)
    c.setLineCap(0)

def buscard(x, y, n):
    box(x, y, 168, 173, '#ffffff', grey, 3, 0.9)
    for offset in [42, 107]:
        box(x + offset, y + 124, 19, 23, navy, None, 5)
    box(x + 28, y + 19, 112, 115, gold, navy, 11, 3)
    box(x + 43, y + 27, 82, 41, '#ffffff', navy, 4, 2)
    text(x + 84, y + 60, str(n), 34, True, navy, 'center')
    box(x + 35, y + 74, 98, 31, '#dcefed', navy, 3, 2)
    bar(x + 84, y + 74, x + 84, y + 105, navy, 2)
    for offset in [46, 122]:
        dot(x + offset, y + 119, 7, '#ffffff', navy, 2)
    for r in [115, 121]:
        bar(x + 70, y + r, x + 98, y + r, navy, 2)
for i, n in enumerate((3, 9, 10)):
    clockcard(42 + 180 * i, 216, n)
text(42, 431, 'Bus numbers', 14, True, teal)
text(42, 451, 'Say “Take bus two.” At follow-up, try “Take bus five.”', 10.6)
for i, n in enumerate((5, 2, 10)):
    buscard(42 + 180 * i, 469, n)
text(42, 676, 'Record one observation for the same skill at each visit.', 12, True)
para(42, 698, 'Use 2 for an independent response, 1 after one prompt and 0 if still incorrect. Mark skipped responses separately. Thank the learner and ask what helped.', 522, 10.5, 14)
bottom('These cards are for practice. They do not show live bus schedules or real appointments.')
c.showPage()
c.save()
pages = PdfReader(io.BytesIO(buf.getvalue())).pages

out = PdfWriter()
out.add_page(pages[0])
out.add_page(sheet.pages[0])
out.add_page(pages[1])
for i, h in enumerate(('Proposal', 'Volunteer observation', 'Listening cards')):
    out.add_outline_item(h, i)
out.add_metadata({'/Title': 'Start learning while you wait | Pilot kit', '/Author': 'AlloFlow'})
result = io.BytesIO()
out.write(result)
doc = PdfReader(io.BytesIO(result.getvalue()))
if len(doc.pages) != 3 or any(tuple(page.mediabox)[2:] != letter for page in doc.pages):
    raise ValueError('Pilot kit must contain three Letter pages.')
if any('\ufffd' in page.extract_text() for page in doc.pages):
    raise ValueError('Invalid character in the print kit.')
sys.stdout.buffer.write(result.getvalue())
