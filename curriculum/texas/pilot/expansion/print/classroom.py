"""Render the four matched Texas classroom volumes from the maintained investigations."""
import argparse
import hashlib
import json
import math
import os
import subprocess
import sys
from collections import Counter
from functools import lru_cache
from itertools import groupby
from pathlib import Path

import reportlab
from reportlab.lib.colors import HexColor, white
from reportlab.lib.pagesizes import letter
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
W, H = letter
M = 40
RIGHT = W - M
WIDTH = RIGHT - M
INK = '#132E4D'
BLUE = '#174FAD'
GREEN = '#00665F'
MUTED = '#475F7A'
RULE = '#A8BDD1'
PALE = '#EAF2FD'
MINT = '#E5F5F1'
GOLD = '#EAA53C'
BODY, BOLD, HEAD = 'Book', 'BookBold', 'Heading'
SLUG = 'HELP-Math-Texas-Expansion-'
TOC = {3: 2, 4: 2, 5: 2, 6: 3, 7: 4, 8: 4}


def digest(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def source():
    return json.loads(subprocess.check_output(['node', HERE / 'data.mjs'], cwd=ROOT))


def register_fonts(path):
    defaults = Path(sys.prefix).parent / 'native/libreoffice-headless/libreoffice'
    directory = path or defaults / 'LibreOfficeDev.app/Contents/Resources/fonts/truetype'
    fonts = {BODY: 'DejaVuSansCondensed.ttf', BOLD: 'DejaVuSansCondensed-Bold.ttf', HEAD: 'Rubik-Bold.ttf'}
    for family, name in fonts.items():
        pdfmetrics.registerFont(TTFont(family, str(directory / name)))
    return {name: digest(directory / name) for name in fonts.values()}


def name_for(s, index):
    # PDF field paths use dots as separators. Use a flat, unique, language-independent identifier.
    return 'tx-' + s['unit'] + '-' + s['code'].replace('.', '-') + '-' + str(index + 1)


def clean(text):
    return text.replace('–', '-').replace('—', '-').replace('‑', '-').replace('\u00ad', '')


def amount(value, code, label=''):
    # Preserve explicitly requested precision and ungrouped scientific-notation exercises.
    token = format(value, ',.6f').rstrip('0').rstrip('.')
    if code=='8.2C':
        token = token.replace(',','')
    if code=='5.2C' and label.startswith('Nearest tenth'):
        token = format(value,'.1f')
    if '($)' in label and not float(value).is_integer() and round(value,2)==value:
        token = format(value, ',.2f')
    assert float(token.replace(',',''))==value
    return token.replace('-', '−')


@lru_cache(maxsize=32000)
def width(text, font, size):
    return pdfmetrics.stringWidth(text, font, size)


def wrap(text, limit, font, size):
    words = clean(text).split()
    lines = []
    piece = []
    for word in words:
        if width(word, font, size) > limit + .05:
            raise ValueError(f'Unbreakable text {word!r} exceeds {limit:.1f} pt')
        if piece and width(' '.join(piece + [word]), font, size) > limit:
            # Keep articles with nouns and avoid leaving a bare operation at the end of a line.
            if len(piece) > 1 and piece[-1].lower() in {
                'a','an','the','and','or','of','to','el','la','los','las','y','o','de','en',
                'un','una','sus','al','×','÷','+','−','=','≤','≥','>','<'
            } and width(piece[-1] + ' ' + word, font, size) < limit:
                lines.append(' '.join(piece[:-1]))
                piece = piece[-1:]
            else:
                lines.append(' '.join(piece))
                piece = []
        piece.append(word)
    if piece:
        lines.append(' '.join(piece))
    if len(lines)>1 and len(lines[-1].split())==1 and len(lines[-2].split())>=5:
        before=lines[-2].split()
        end=' '.join(before[-2:]+[lines[-1]])
        if width(end,font,size)<limit and before[-3] not in ('×','÷','+','−','=','≤','≥','>','<'):
            lines[-2:] = [' '.join(before[:-2]), end]
    return lines


def fit(text, max_width, font, size):
    return min(size, size * max_width / max(width(clean(text),font,size),1))


def colors(value):
    return HexColor(value)


class Volume:
    def __init__(self, directory, data, language, audience):
        self.i = 1 if language == 'ES' else 0
        self.teacher = audience == 'Teacher'
        self.steps = data['steps']
        self.n = self.steps[-1]['page']
        self.filename = directory / f'{SLUG}{audience}-{language}.pdf'
        self.c = Canvas(str(self.filename), pagesize=letter, invariant=1, pageCompression=1,
                        lang=language.lower() + '-US', pdfVersion=(1, 7))
        self.title = self.t('Teacher guide', 'Guía docente') if self.teacher else self.t('Student workbook', 'Cuaderno del estudiante')
        self.accent = GREEN if self.teacher else BLUE
        self.c.setTitle('HELP Math 2.0 | Texas TEKS | ' + self.title)
        self.c.setAuthor('HELP Math 2.0')
        self.c.setSubject(self.t('Texas mathematics | Grades 3-8 | 40 units', 'Matemáticas de Texas | Grados 3-8 | 40 unidades'))
        self.c.setCreator('HELP Math 2.0')
        self.c.showOutline()
        self.metrics = []
        self.links = 0
        self.page = 0
        self.fields = 0

    def t(self, en, es):
        return es if self.i else en

    def box(self, x, y, w, h, color):
        self.c.setFillColor(colors(color))
        self.c.rect(x, H-y-h, w, h, fill=1, stroke=0)

    def line(self, x, y, x2, y2, color=RULE, weight=.7):
        self.c.setStrokeColor(colors(color))
        self.c.setLineWidth(weight)
        self.c.line(x, H-y, x2, H-y2)

    def path(self, points, fill=None, stroke=INK, weight=1):
        path = self.c.beginPath()
        path.moveTo(points[0][0], H-points[0][1])
        for x, y in points[1:]:
            path.lineTo(x, H-y)
        if fill:
            path.close()
            self.c.setFillColor(colors(fill))
        if stroke:
            self.c.setStrokeColor(colors(stroke))
            self.c.setLineWidth(weight)
        self.c.drawPath(path, stroke=bool(stroke), fill=bool(fill))

    def text(self, value, x, baseline, size, font=BODY, color=INK, align='left'):
        text = clean(value)
        face = pdfmetrics.getFont(font).face
        missing = [c for c in text if not face.charToGlyph.get(ord(c))]
        if missing and font == HEAD:
            font = BOLD
            missing = [c for c in text if not pdfmetrics.getFont(font).face.charToGlyph.get(ord(c))]
        assert not missing, (self.page, font, missing, text)
        full = width(text,font,size)
        if align == 'center':
            x -= full/2
        if align == 'right':
            x -= full
        assert 29 <= x <= x + full <= W-29 and 26 <= baseline <= H-25, (self.page,x,baseline,text)
        self.c.setFont(font, size)
        self.c.setFillColor(colors(color))
        self.c.drawString(x, H-baseline, text)
        return full

    def lines(self, lines, x, y, size, leading, font=BODY, color=INK):
        for j, line in enumerate(lines):
            self.text(line, x, y+size+j*leading, size, font, color)
        return y + len(lines)*leading

    def paragraph(self, content, x, y, limit, size, leading, font=BODY, color=INK):
        return self.lines(wrap(content, limit, font, size), x, y, size, leading, font, color)

    def link(self, page, x, top, w, h):
        assert 1 <= page <= self.n and w>0 and h>0
        self.c.linkRect('', 'page-'+str(page), (x,H-top-h,x+w,H-top), relative=0, thickness=0)
        self.links += 1

    def brand(self, right):
        self.path([(M,32),(M+8,35),(M+8,47),(M,44)], BLUE, None)
        self.path([(M+10,35),(M+18,32),(M+18,44),(M+10,47)], GREEN, None)
        self.path([(M+4,29),(M+9,27),(M+14,29),(M+9,32)], GOLD, None)
        self.text('HELP Math 2.0', M+25, 45, 14, HEAD, INK)
        self.text(right, RIGHT, 44, 9.2, BOLD, MUTED, 'right')
        self.line(M,55,RIGHT,55,RULE,.8)
        self.line(M,55,M+91,55,self.accent,2)
        if self.page!=1:
            self.link(1, M, 26, 132, 26)

    def start(self, page):
        self.page = page
        assert self.c.getPageNumber()==page
        self.c.bookmarkPage('page-'+str(page))

    def outline(self, title, level=0, collapsed=False):
        key=f'outline-{self.page}-{level}'
        self.c.bookmarkPage(key)
        self.c.addOutlineEntry(clean(title), key, level=level, closed=collapsed)

    def finish(self, toc=None):
        self.line(M,744,RIGHT,744)
        if toc:
            label=self.t('All grades','Todos los grados') if toc==1 else self.t('Contents','Índice')
            self.path([(M+6,751),(M+1,756),(M+6,761)],stroke=BLUE,weight=1.4)
            w=self.text(label, M+13,759,9.2,BOLD,BLUE)
            self.link(toc,M,746,w+20,20)
            self.text(self.title, W/2,759,9.2,BODY,MUTED,'center')
        else:
            self.text(self.t('Texas mathematics','Matemáticas de Texas'),M,759,9.2,BOLD,MUTED)
        self.text(str(self.page)+' / '+str(self.n),RIGHT,759,9.6,BOLD,INK,'right')
        self.c.showPage()

    def front_art(self, top):
        # Native vector artwork at print resolution. The shared grid ties together three representations.
        self.box(M,top,WIDTH,149,'#F2F7FC')
        for j in range(44):
            self.line(M+8+j*12,top+5,M+8+j*12,top+144,'#DCE8F3',.35)
        for j in range(12):
            self.line(M+5,top+8+j*12,RIGHT-5,top+8+j*12,'#DCE8F3',.35)
        # Partitioned disk.
        cx,cy = M+86, top+74
        self.c.setLineWidth(1.8)
        self.c.setStrokeColor(colors('#F2F7FC'))
        for j,shade in enumerate([GOLD, GOLD, '#F6CB76', BLUE, BLUE, '#608FDF', '#258F88', GREEN]):
            self.c.setFillColor(colors(shade))
            self.c.wedge(cx-52,H-cy-52,cx+52,H-cy+52,90+j*45,45,fill=1,stroke=1)
        # Coordinate axes and a rising series.
        x0,y0=M+188,top+121
        self.line(x0,y0,x0+142,y0,INK,1.4)
        self.line(x0,y0,x0,top+20,INK,1.4)
        self.path([(x0-4,top+26),(x0,top+18),(x0+4,top+26)],INK,None)
        self.path([(x0+136,y0-4),(x0+144,y0),(x0+136,y0+4)],INK,None)
        points=[(x0+12,y0-12),(x0+36,y0-48),(x0+72,y0-36),(x0+108,y0-72),(x0+132,y0-84)]
        self.path(points,stroke=BLUE,weight=3.2)
        for j,(x,y) in enumerate(points):
            self.c.setFillColor(colors(GOLD if j in (1,4) else GREEN))
            self.c.setStrokeColor(white)
            self.c.setLineWidth(1.3)
            self.c.circle(x,H-y,5.4,fill=1,stroke=1)
        # Isometric stack, back to front.
        for level in range(3):
            for a,b in ((0,0),(1,0),(0,1),(1,1)):
                if level > 0 and (a+b>1 or (level>1 and a+b>0)):
                    continue
                x=M+443+(a-b)*25
                y=top+61+(a+b)*12-level*24
                self.path([(x,y),(x+25,y+12),(x,y+24),(x-25,y+12)],'#F4C36B','#F2F7FC',1.1)
                self.path([(x-25,y+12),(x,y+24),(x,y+48),(x-25,y+36)],'#237F8A','#F2F7FC',1.1)
                self.path([(x+25,y+12),(x,y+24),(x,y+48),(x+25,y+36)],'#1D54A4','#F2F7FC',1.1)

    def cover(self):
        self.start(1)
        self.outline(self.title)
        self.brand('TEXAS TEKS    /    '+self.t('ENGLISH','ESPAÑOL'))
        self.text(self.t('MATHEMATICS   /   GRADES 3-8','MATEMÁTICAS   /   GRADOS 3-8'), M,89,10.4,BOLD,self.accent)
        self.text(self.title,M,142,fit(self.title,WIDTH,HEAD,43),HEAD)
        self.text(self.t('40 units of independent practice', '40 unidades de práctica independiente') if not self.teacher
                  else self.t('40 units with worked examples and teaching prompts', '40 unidades con ejemplos resueltos y orientaciones didácticas'),
                  M,169,14.3,BODY,MUTED)
        self.front_art(194)
        self.text(self.t('Getting started','Para empezar'), M,378,17,HEAD)
        if self.teacher:
            guide=self.t(
                'Use the same page number in the student workbook. Model the first activity, then try the class problem together. The answer letters match the digital lesson. Give students only their workbook page and ask them to explain their reasoning before you review the key.',
                'Usa la misma página del cuaderno del estudiante. Presenta el modelo y resuelvan juntos el problema de clase. Las letras de las respuestas corresponden a la lección digital. Entrega solo la hoja del estudiante y pide que explique su razonamiento antes de revisar la solución.')
        else:
            guide=self.t(
                'Choose a grade below, then select a unit or TEKS code. Work on your own. Type your numbers in a PDF reader that supports forms and save a copy, or write on a printed page. Use paper to draw your models and explain your reasoning.',
                'Elige un grado y luego una unidad o un código TEKS. Trabaja por tu cuenta. Escribe los números en un lector de PDF compatible con formularios y guarda una copia, o imprime la hoja. Dibuja tus modelos y explica tu razonamiento en papel.')
        end=self.paragraph(guide,M,390,WIDTH,11.5,16.5)
        assert end<=467, end
        headings = [self.t('Grade','Grado'),self.t('Units','Unidades'),self.t('Activities','Actividades'),self.t('Pages','Páginas')]
        xs = [M+12, M+187, M+311, RIGHT-37]
        self.box(M,474,WIDTH,28,PALE if not self.teacher else MINT)
        for j,(x,label) in enumerate(zip(xs,headings)):
            self.text(label,x,492,10.5,BOLD,INK,'left' if not j else 'right')
        for j,(grade,group) in enumerate(groupby(self.steps,key=lambda s:s['grade'])):
            rows = list(group)
            y = 502 + j*32
            values = [self.t('Grade ','Grado ')+str(grade),str(len({s['unit'] for s in rows})),str(len(rows)),
                      str(rows[0]['page'])+' - '+str(rows[-1]['page'])]
            for k,(x,text) in enumerate(zip(xs,values)):
                self.text(text,x,y+20.5,11.4,BOLD if k==0 else BODY,BLUE if k==0 else INK,'left' if k==0 else 'right')
            self.path([(RIGHT-19,y+12),(RIGHT-14,y+16),(RIGHT-19,y+20)],stroke=BLUE,weight=1.6)
            self.line(M,y+32,RIGHT,y+32)
            self.link(TOC[grade],M,y,WIDTH,32)
        self.text(self.t('The English and Spanish editions use the same page numbers.',
                         'Las ediciones en inglés y español usan los mismos números de página.'),
                  M,719,10,BODY,MUTED)
        self.finish()


    def contents(self, page):
        self.start(page)
        self.brand(self.title + '    /    TEXAS TEKS')
        group_name = {2:self.t('Grades 3-5','Grados 3-5'),3:self.t('Grade 6','Grado 6'),
                      4:self.t('Grades 7-8','Grados 7-8')}[page]
        self.outline(self.t('Contents','Índice')+' | '+group_name)
        self.text(self.t('Contents','Índice'), M, 93,27,HEAD)
        self.text(group_name,RIGHT,92,17,HEAD,self.accent,'right')
        self.text(self.t('Select a title to start a unit or a TEKS code to open one activity.',
                         'Elige un título para empezar la unidad o un código TEKS para abrir una actividad.'),
                  M,116,10.8,BODY,MUTED)
        steps=[s for s in self.steps if TOC[s['grade']]==page]
        groups=[(grade,list(rows)) for grade,rows in groupby(steps,key=lambda s:s['grade'])]
        rh=min(52,(725-131-29*len(groups))/len({s['unit'] for s in steps}))
        y=131
        for grade, chunk in groups:
            self.box(M,y,WIDTH,23,PALE if not self.teacher else MINT)
            self.text(self.t('Grade ','Grado ')+str(grade),M+7,y+15,10.6,BOLD)
            self.text(self.t('Pages','Páginas'),RIGHT-8,y+15,9.6,BOLD,INK,'right')
            self.link(chunk[0]['page'],M,y,WIDTH,23)
            y+=24
            for uid,group in groupby(chunk,key=lambda s:s['unit']):
                rows=list(group)
                title=rows[0]['title'][self.i]
                first=rows[0]['page']
                last=rows[-1]['page']
                top=y+(rh-29)/2
                self.text(uid,M+7,top+11.6,10.5,BOLD,self.accent)
                size=fit(title,WIDTH-139,BOLD,10.9 if rh<40 else 11.7)
                self.text(title,M+65,top+11.6,size,BOLD)
                self.text(str(first)+' - '+str(last),RIGHT-8,top+11.6,10,BOLD,BLUE,'right')
                self.link(first,M,y,WIDTH,top+15-y)
                x=M+65
                for s in rows:
                    w=self.text(s['code'],x,top+25,9.7,BOLD,BLUE)
                    self.link(s['page'],x-3,top+15,w+8,14)
                    x+=w+17
                assert x < RIGHT+3
                y+=rh
                self.line(M,y-.7,RIGHT,y-.7,'#CCDAE6',.55)
            y+=5
        assert y < 727
        self.finish(1)

    def heading(self, s):
        self.start(s['page'])
        g, uid = s['grade'],s['unit']
        if s['page']==next(i['page'] for i in self.steps if i['grade']==g):
            self.outline(self.t('Grade ','Grado ')+str(g),0,True)
        if s['index']==1:
            self.outline(uid+'  '+s['title'][self.i],1,True)
        self.outline(s['code']+'  '+s['objective'][self.i],2)
        self.brand(self.t('Grade ', 'Grado ')+str(g)+'    /    '+self.t('Unit ','Unidad ')+uid+
                   '    /    '+self.t('Step ','Paso ')+str(s['index'])+' '+self.t('of','de')+' '+str(s['count']))
        title = s['title'][self.i]
        size = fit(title,WIDTH-105,HEAD,20.7)
        assert size>=12.4,(size,title)
        self.text(title, M, 84, size, HEAD)
        self.box(RIGHT-92,64,92,25,MINT if self.teacher else PALE)
        self.text('TEKS '+s['code'],RIGHT-46,81,11.2,BOLD,self.accent,'center')
        self.link(TOC[g], RIGHT-92,64,92,25)
        sz=10.6 if self.teacher else 11.5
        return self.paragraph(s['objective'][self.i], M,93, WIDTH, sz,sz*1.29, BODY, MUTED)

    def section(self, number, title, y, extra='', student=False):
        h = 22 if student else 18
        self.box(M,y,3,h-2,self.accent)
        size = 14 if student else 12.5
        x=M+11
        num=self.text(str(number).zfill(2),x,y+h-6,size,BOLD,self.accent)
        x+=num+9
        tw=self.text(title,x,y+h-6,size,HEAD)
        extra_w=self.text(extra,RIGHT,y+h-6,9.5,BOLD,MUTED,'right') if extra else 0
        x+=tw+11
        if RIGHT-extra_w-x>20:
            self.line(x,y+(h-3)/2,RIGHT-extra_w-(12 if extra else 0),y+(h-3)/2,'#B9CBDC',.6)
        return y+h

    def field(self,s,index,x,top,w,h):
        label = s['retest']['fields'][index]['label'][self.i]
        name=name_for(s,index)
        self.c.acroForm.textfield(
            name=name, tooltip='TEKS '+s['code']+' / '+label, value='', x=x, y=H-top-h, width=w,height=h,
            fontName='Helvetica',fontSize=12 if w<200 else 14,maxlen=24,textColor=colors(INK),fillColor=white,
            borderColor=colors('#54769B'),borderWidth=.85,borderStyle='solid',
            forceBorder=False,annotationFlags='print',fieldFlags='doNotSpellCheck')
        self.fields+=1

    def grid(self,x,y,w,h,spacing=13,subdivisions=False):
        columns,rows=math.floor(w/spacing+1e-5),math.floor(h/spacing+1e-5)
        x0=x+(w-columns*spacing)/2
        y0=y+(h-rows*spacing)/2
        for j in range(columns+1):
            color='#ACC1D4' if subdivisions and j%5==0 else '#CAD8E4'
            self.line(x0+j*spacing,y0,x0+j*spacing,y0+rows*spacing,color,.52)
        for k in range(rows+1):
            color='#ACC1D4' if subdivisions and k%5==0 else '#CAD8E4'
            self.line(x0,y0+k*spacing,x0+columns*spacing,y0+k*spacing,color,.52)

    def rulings(self,x,y,w,h,count):
        for j in range(count):
            y0=y+(j+1)*h/count
            self.line(x,y0,x+w,y0,'#AFC3D7',.6)

    def distributions(self,s,y):
        # Use the same observations and scale marks as the interactive graphs.
        # Only the teacher's worked example has a row of answers.
        lab=self.teacher
        data=s['graphs']['lab' if lab else 'retest']
        cols=4 if lab else 2
        gap=8 if lab else 16
        w=(WIDTH-(cols-1)*gap)/cols
        fs=8.5 if lab else 10.5
        for j,row in enumerate(s['board']['rows'][1:]):
            x=M+(j%cols)*(w+gap)
            top=y+(96 if not lab and j>=2 else 0)
            base=top+(65 if lab else 101 if j>=2 else 72)
            center=x+w/2
            self.box(x,top,w,15,PALE)
            title=row[0][self.i]+(self.t(' · Frequency',' · Frecuencia') if j==2 else '')
            self.text(title,center,top+11,fit(title,w-6,BOLD,fs),BOLD,INK,'center')
            if j==0:
                dot=data['dot']
                self.line(x+6,base,x+w-6,base,INK,1)
                for k in range(-2,3):
                    pos=center+k*w/5
                    self.line(pos,base-3,pos,base+3,INK,1)
                    self.text(str(dot['value']+k),pos,base+13,fs,BODY,INK,'center')
                self.c.setFillColor(colors(GREEN))
                for k in range(dot['count']):
                    self.c.circle(center,H-base+8+10*k,3.9,fill=1,stroke=0)
            elif j==1:
                self.text(self.t('Tens','Decenas'),x+.22*w,top+29,fs,BOLD,MUTED,'center')
                self.text(self.t('Ones','Unidades'),x+.72*w,top+29,fs,BOLD,MUTED,'center')
                self.line(x+5,top+34,x+w-5,top+34,INK)
                self.line(x+.44*w,top+19,x+.44*w,top+58,INK)
                self.text(str(data['stem']),x+.22*w,top+51,13,BOLD,INK,'center')
                for k,n in enumerate(data['leaves']):
                    self.text(str(n),x+(.56+.16*k)*w,top+51,13,BOLD,GREEN,'center')
                self.text(self.t('Key','Clave')+'   4 | 2 = 42',center,base+11,fs,BODY,INK,'center')
            elif j==2:
                left,right=x+22,x+w-7
                unit=(base-top-21)/10
                for k in range(11):
                    pos=base-unit*k
                    self.line(left,pos,right,pos,RULE,.6)
                    if not lab or k%2==0:
                        self.text(str(k),left-4,pos+2.7,8,BODY,INK,'right')
                bar=(right-left)/len(data['bars'])
                for k,b in enumerate(data['bars']):
                    height=unit*b['height']
                    edge=left+k*bar
                    self.box(edge,base-height,bar,height,BLUE if k==0 else GREEN)
                    self.text(f"{b['from']}-{b['to']}",edge+bar/2,base+13,fs,BOLD,INK,'center')
                self.line(left,base,left,top+19,INK,1)
                self.line(left,base,right,base,INK,1)
            else:
                low,q1,median,q3,high=data['box']
                first,span,stride=(0,21,3) if lab else (9,16,2)
                def at(n):
                    return x+10+(n-first)*(w-20)/span
                mid=(top+15+base)/2
                h=9 if lab else 16
                self.line(at(low),mid,at(high),mid,INK,1.3)
                for n in (low,high):
                    self.line(at(n),mid-h/2,at(n),mid+h/2,INK,1.3)
                self.box(at(q1),mid-h,at(q3)-at(q1),2*h,MINT)
                self.path([(at(q1),mid-h),(at(q3),mid-h),(at(q3),mid+h),
                           (at(q1),mid+h),(at(q1),mid-h)],stroke=GREEN,weight=1.5)
                self.line(at(median),mid-h,at(median),mid+h,INK,1.7)
                for n in (q1,q3):
                    self.c.setDash(2,2)
                    self.line(at(n),mid+h,at(n),base,GREEN,1)
                    self.c.setDash()
                self.line(at(first)-5,base,at(first+span)+5,base,INK,1)
                for k in range(span+1):
                    pos=at(first+k)
                    tick=2 if k%stride else 3.5
                    self.line(pos,base-tick,pos,base+tick,INK,.8)
                    if k%stride==0:
                        self.text(str(first+k),pos,base+13,fs,BODY,INK,'center')
            if lab:
                answer=s['board']['fields'][j]['answer']
                self.box(x,top+83,w,17,MINT)
                self.text(row[1][self.i]+'   '+str(answer),center,top+95,8.6,BOLD,GREEN,'center')
        return y+(100 if lab else 214)

    def notebook_tables(self,s,y):
        # Each frequency distribution counts all six notebooks on its own.
        w=(WIDTH-22)/2
        for group,title in enumerate((self.t('Notebooks by cover color','Cuadernos por color de tapa'),
                                      self.t('Notebooks by page count','Cuadernos por número de páginas'))):
            x=M+group*(w+22)
            self.box(x,y,w,15,GREEN if group else INK)
            self.text(title,x+w/2,y+11,9.5,BOLD,'#FFFFFF','center')
            counts=[f['answer'] for f in s['board']['fields'][group::2]]
            for j,row in enumerate(s['board']['rows']):
                top=y+15+14*j
                if not j:
                    self.box(x,top,w,14,PALE)
                self.text(row[group*2][self.i],x+7,top+10,9.5,BOLD if not j else BODY)
                self.text(str(counts[j-1]) if j else row[group*2+1][self.i],x+w*.7,top+10,
                          9.5,BOLD,GREEN if j else INK,'center')
                self.line(x,top+14,x+w,top+14)
            self.box(x,y+71,w,14,MINT)
            self.text('Total',x+7,y+81,9.5,BOLD,GREEN)
            self.text(str(sum(counts)),x+w*.7,y+81,9.5,BOLD,GREEN,'center')
        self.text(self.t('Read the two tables separately. The red notebook is fourth in the original list and has 16 pages.',
                         'Lee las tablas por separado. El cuaderno rojo es el cuarto de la lista original y tiene 16 páginas.'),
                  M,y+97,9.5,BODY,INK)
        return y+100

    def workspace(self, code, y, h):
        # Unsolved writing surfaces. Neither ticks nor sample marks disclose an answer.
        if code in ('5.3D','6.4F'):
            side=min(205,h-14)
            self.grid(M+2,y+4,side,side,side/10,True)
            x=M+side+20
            self.rulings(x,y,RIGHT-x,h-6, max(3,int(h/33)))
            return 'hundred-grid'
        if code in ('6.12A','5.9A'):
            names=[self.t('Dot plot','Diagrama de puntos'),self.t('Stem-and-leaf plot','Diagrama de tallo y hojas'),
                   self.t('Histogram','Histograma'),self.t('Box plot','Diagrama de caja')]
            if code=='5.9A':
                names=[self.t('Bar graph','Gráfica de barras'),names[0]]
            high=h/(len(names)/2)
            wide=(WIDTH-18)/2
            for j,name in enumerate(names):
                x=M+(j%2)*(wide+18)
                top=y+high*(j//2)
                self.text(name,x,top+11,9.4,BOLD,MUTED)
                self.grid(x,top+15,wide,high-18,min(12,(high-19)/8))
            return 'data-displays'
        if code in ('7.6B','8.11C'):
            n=8 if code=='7.6B' else 10
            w=(WIDTH-108)/n
            labels = ([self.t('Trial','Intento'),self.t('Paper slips','Papeles'),self.t('Coin flips','Monedas')]
                      if n==8 else [self.t('Draw','Extracción'),self.t('Color','Color'),self.t('Yellow so far','Amarillas hasta aquí')])
            for j,label in enumerate(labels):
                top=y+6+28*j
                if not j:
                    self.box(M,top,WIDTH,28,PALE)
                self.text(label,M+7,top+18,fit(label,94,BOLD,10.6),BOLD,INK)
                if not j:
                    for k in range(n):
                        self.text(str(k+1),M+108+(k+.5)*w,top+18,10.5,BOLD,INK,'center')
                self.line(M,top+28,RIGHT,top+28)
            for k in range(n+1):
                self.line(M+108+k*w,y+6,M+108+k*w,y+90)
            self.rulings(M,y+95,WIDTH,h-100,max(2,int((h-100)/30)))
            return 'trial-log'
        if code in ('4.3E','5.2C','6.2B','6.2C','6.9B','7.10B','8.2B','8.2D'):
            n=2 if code in ('5.2C','6.9B','7.10B') else 1
            for j in range(n):
                pos=y+(j+.62)*h/(n+1)
                self.line(M+13,pos,RIGHT-13,pos,MUTED,1.1)
                self.path([(M+20,pos-4),(M+12,pos),(M+20,pos+4)],stroke=MUTED)
                self.path([(RIGHT-20,pos-4),(RIGHT-12,pos),(RIGHT-20,pos+4)],stroke=MUTED)
            self.rulings(M,y+h- min(94,h/(n+1)),WIDTH,min(94,h/(n+1))-6,2)
            return 'number-lines'
        if code=='8.6C':
            note=self.t('Place one right angle at each corner. Point the shorter leg clockwise along each side.',
                        'Coloca un ángulo recto en cada esquina. Orienta el cateto corto en sentido horario en cada lado.')
            end=self.paragraph(note,M,y+1,WIDTH,10,13,BODY,MUTED)
            self.grid(M,end+2,WIDTH,y+h-end-3,min(11,(y+h-end-5)/20),True)
            return 'construction-grid'
        if code.startswith(('5.8','5.6','6.8','7.9','8.3','8.4','8.5','8.7','8.10')) or code in {
            '4.3A','4.3B','4.3C','4.3D','4.3F','4.8B','4.9A','4.9B','5.2A','5.2B','5.3B','5.3C',
            '5.3F','5.3G','5.3H','5.3I','5.3J','5.4C','5.4D','5.4G','5.4H','5.9B','5.9C','5.10D',
            '6.2D','6.3B','6.4C','6.5A','6.4E','6.5C','6.4G','6.5B','6.11','6.6A','6.4A','6.6C',
            '6.12B','6.12C','6.12D','6.14C','7.3B','7.4A','7.7','7.5A','7.5C','8.9','8.11A','8.11B'
        }:
            # Unlabelled square paper lets the learner choose scale and axis placement.
            spacing=10.0 if code in ('5.3F','6.11','8.3B','8.10C','8.4A','8.7D') else 12.5
            self.grid(M,y+3,WIDTH,h-6,min(spacing,(h-7)/17),True)
            return 'square-grid'
        if code in ('5.5','6.2A','7.2','8.2A','7.6A','7.6E','7.8C','7.8A','7.8B','7.11C','8.8D','8.6A','8.6B','6.7A','6.7C','6.3C','6.2E','4.8A','4.8C'):
            for x in (M,RIGHT):
                for top in (y+6,y+h-6):
                    self.line(x,top,x+(12 if x==M else -12),top)
                    self.line(x,top,x,top+(12 if top==y+6 else -12))
            return 'drawing'
        self.rulings(M,y,WIDTH,h-6,max(4,int(h/31)))
        return 'ruled'

    def student_page(self,s):
        start=self.heading(s)
        i=self.i
        task=s['retest']
        y=start+14
        for x,x2,text in ((M,M+310,self.t('Name','Nombre')),(M+332,RIGHT,self.t('Date','Fecha'))):
            size=self.text(text,x,y+11,10.8,BOLD,MUTED)
            self.line(x+size+10,y+13,x2,y+13)
        y=self.section(1,self.t('Solve on your own','Resuelve por tu cuenta'),y+33,student=True)
        y=self.paragraph(task['prompt'][i],M,y+5,WIDTH,13.1,18.1)
        if 'graphs' in s:
            y=self.section(2,self.t('Read the graphs','Interpreta las gráficas'),y+8,student=True)
            y=self.distributions(s,y+4)
        y=self.section(3 if 'graphs' in s else 2,self.t('Record your answers','Anota tus respuestas'),
                       y+(9 if 'graphs' in s else 15),student=True)
        fields=task['fields']
        # Keep matching x/y coordinates and corresponding quantities on one row.
        # Six-value displays such as the pair of slope triangles need triples instead.
        code=s['code']
        group_sizes = {
            '5.9A':(2,3), '6.10B':(3,2), '6.12A':(3,3), '6.12D':(3,2),
            '6.14B':(1,2,2), '8.4A':(3,3), '8.11C':(1,3,1),
        }.get(code, (2,)*(len(fields)//2)+(1,)*(len(fields)%2))
        assert sum(group_sizes)==len(fields)
        begin=0
        fh=24 if len(group_sizes)==3 else 29.5
        gap=18
        for count in group_sizes:
            fw=(WIDTH-gap*(count-1))/count
            labels=[wrap(f['label'][i],fw,BOLD,10.6) for f in fields[begin:begin+count]]
            label_h=max(map(len,labels))*13.2
            for j,lines in enumerate(labels):
                x=M+j*(fw+gap)
                self.lines(lines,x,y+4,10.6,13.2,BOLD,INK)
                self.field(s,begin+j,x,y+label_h+9,fw,fh)
            begin+=count
            y+=label_h+fh+16.5
        foot=642
        if 'graphs' in s:
            assert y<=foot,(s['code'],y)
            kind='read-graphs'
        else:
            y=self.section(3,self.t('Show your work','Muestra tu trabajo'),y+6,student=True)
            assert foot-y>=140,(s['code'],y)
            kind=self.workspace(s['code'],y,foot-y)
        self.text(self.t('Explain how you checked your answer.','Explica cómo comprobaste tu respuesta.'),M,foot+16,10.8,BOLD,INK)
        self.rulings(M,foot+20,WIDTH,69,3)
        self.metrics.append({'page':s['page'],'surface':kind,'workHeight':214 if 'graphs' in s else round(foot-y,1),'fields':len(fields)})
        self.finish(TOC[s['grade']])


    def board_plan(self, s, size, pad):
        # The completed chart preserves the source order. Shading identifies learner entries.
        rows=s['board']['rows']
        answers=iter(f['answer'] for f in s['board']['fields'])
        cells=[]
        for j,row in enumerate(rows):
            cells.append([(amount(next(answers), s['code']) if t is None else t[self.i],t is None) for t in row])
        assert next(answers,None) is None
        font_size=min(10.9,size-.25)
        lead=font_size*1.18
        minimum=[]
        preferred=[]
        for col in zip(*cells):
            minimum.append(max(43,12+max(width(w,BOLD,font_size) for val,_ in col for w in clean(val).split())))
            preferred.append(max(width(clean(val),BOLD,font_size) for val,_ in col))
        free=WIDTH-sum(minimum)
        assert free>=0,(s['code'],minimum)
        weights=[math.sqrt(x) for x in preferred]
        widths=[m+free*w/sum(weights) for m,w in zip(minimum,weights)]
        plans=[]
        for j,row in enumerate(cells):
            contents=[]
            for k,(label,is_answer) in enumerate(row):
                face=BOLD if is_answer or j==0 else BODY
                lines=wrap(label,widths[k]-10,face,font_size)
                contents.append((lines,is_answer,face))
            rh=max(len(entry[0]) for entry in contents)*lead+2*pad
            plans.append((rh,contents))
        return (sum(h for h,_ in plans),plans,widths,font_size,lead)

    def board(self,plan,y):
        _,rows,widths,sz,lead=plan
        for j,(h,cols) in enumerate(rows):
            x=M
            self.box(x,y,WIDTH,h,PALE if j==0 else ('#F4F7FB' if j%2==0 else '#FFFFFF'))
            for k,(lines,is_answer,face) in enumerate(cols):
                w=widths[k]
                if is_answer:
                    self.box(x,y,w,h,MINT)
                if k:
                    self.line(x,y,x,y+h,'#CDDAE5',.45)
                pos=y+(h-len(lines)*lead)/2-.5
                for n,value in enumerate(lines):
                    self.text(value,x+5 if k==0 else x+w/2,pos+sz+n*lead,sz,face,
                              GREEN if is_answer else INK,'left' if k==0 else 'center')
                x+=w
            y+=h
            self.line(M,y,RIGHT,y,'#BED0DF',.5)
        return y

    def pyramid_net(self,x,y):
        # Same four congruent equilateral faces as the 7.9D digital warm-up.
        # Mark the designated base explicitly for readers using grayscale.
        half=30
        h=half*math.sqrt(3)
        self.path([(x+half,y),(x,y+h),(x+2*half,y+h)],PALE,INK,.85)
        self.c.setDash(2,1.2)
        self.path([(x+half/2,y+h/2),(x+1.5*half,y+h/2),(x+half,y+h)],'#FFDF91',INK,.8)
        self.c.setDash()
        for u,v in [(1,.37),(.5,.88),(1.5,.88)]:
            self.text('9',x+u*half,y+v*h,8.2,BOLD,INK,'center')
        self.text('9',x+half,y+.7*h,8.2,BOLD,INK,'center')
        self.line(x+half+4,y+.64*h,x+2*half+2,y+.36*h,INK,.65)
        self.text('Base',x+2*half+5,y+.36*h+3,8.5,BOLD,INK)

    def teacher_layout(self,s,start):
        # Keep every objective, demonstration, solved table, selected check answer,
        # independent task, key and teacher rubric on the matching student page.
        i=self.i
        r=s['retest']
        for size in (11.35,11.1,10.85,10.6,10.35,10.1,9.85,9.6):
            lead=1.25*size
            small=size-.35
            small_lead=small*1.22
            pad=3.3 if size>=10.6 else 2.4
            board=self.board_plan(s,size,pad)
            paragraph=lambda t: wrap(t[i],WIDTH,BODY,size)
            model=paragraph(r['model'])
            cues=wrap(' '.join(c[i] for c in s['cues']),WIDTH,BODY,size)
            question=s['board']['reason']
            reason=wrap(question['prompt'][i]+' '+question['why'][i],WIDTH,BODY,size)
            situation=paragraph(s['situation'])
            checks=[]
            for n,q in enumerate(s['warmups']+s['checks']):
                letter=chr(65+q['answer'])
                question=wrap(q['prompt'][i],WIDTH*.53-17,BODY,small)
                answer=wrap(q['choices'][q['answer']][i],WIDTH*.47-32,BOLD,small)
                height=max(len(question),len(answer))*small_lead+5
                if s['code']=='7.9D' and n==1:
                    height=max(61,height)
                checks.append((height,question,letter,answer))
            prompt=paragraph(r['prompt'])
            solution=paragraph(r['why'])
            answers=[]
            for j in range(0,len(r['fields']),2):
                row=[]
                for field in r['fields'][j:j+2]:
                    val=amount(field['answer'],s['code'],field['label'][0])
                    available=WIDTH/2-30-width(val,BOLD,small)
                    row.append((wrap(field['label'][i],available,BODY,small),val))
                answers.append((max(len(item[0]) for item in row)*small_lead+5,row))
            teacher=wrap(r['rubric'][i],WIDTH-110,BODY,size)
            follow_height=max(2*lead,len(teacher)*lead)+12
            board_height=100 if s['code'] in ('5.9A','6.13A') else board[0]
            used=4*18+board_height+sum(len(p)*lead for p in (model,cues,reason,situation,prompt,solution))+\
                sum(check[0] for check in checks)+sum(row[0] for row in answers)+follow_height
            # Allocate the spare height, with larger gaps before numbered headings.
            gap=(730-start-used)/15
            if gap>=4.15:
                return dict(size=size,lead=lead,small=small,small_lead=small_lead,gap=min(gap,12),
                            board=board,model=model,cues=cues,reason=reason,situation=situation,checks=checks,
                            prompt=prompt,solution=solution,answers=answers,rubric=teacher,follow=follow_height)
        raise ValueError(f'Guide layout too tall on {self.filename.name} / {s["code"]} at {size} pt, gap {gap:.1f}')

    def teacher_page(self,s):
        y=self.heading(s)
        plan=self.teacher_layout(s,y)
        size,lead=plan['size'],plan['lead']
        small,sl=plan['small'],plan['small_lead']
        gap=plan['gap']
        reason=chr(65+s['board']['reason']['answer'])
        y=self.section(1,self.t('Model together','Modelar en grupo'),y+1.3*gap,
                       self.t('Reasoning','Razonamiento')+'   '+reason)
        y=self.lines(plan['cues'],M,y+.65*gap,size,lead)
        y=self.lines(plan['model'],M,y+.7*gap,size,lead,BODY,GREEN)
        if s['code']=='5.9A':
            y=self.notebook_tables(s,y+gap)
        elif 'graphs' in s:
            y=self.distributions(s,y+gap)
        else:
            y=self.board(plan['board'],y+gap)
        y=self.lines(plan['reason'],M,y+.65*gap,size,lead)
        for block, title in enumerate([self.t('Warm-ups','Práctica inicial'),self.t('Class check','Comprobación en clase')]):
            y=self.section(2+block,title,y+1.35*gap)
            if block:
                y=self.lines(plan['situation'],M,y+.6*gap,size,lead)
            y+=.65*gap
            for j,(h,q,letter,answer) in enumerate(plan['checks'][2*block:2*block+2]):
                self.line(M,y,RIGHT,y,'#C7D7E6',.55)
                self.text(str(j+1),M,y+small+1.5,small,BOLD,BLUE)
                self.lines(q,M+15,y+1.5,small,sl,BODY,INK)
                x=M+WIDTH*.53
                self.box(x,y+1,WIDTH*.47,h-1,'#F2F6FA')
                self.text(letter,x+7,y+small+1.5,small,BOLD,GREEN)
                self.lines(answer,x+24,y+1.5,small,sl,BOLD,INK)
                if s['code']=='7.9D' and block==0 and j==1:
                    self.pyramid_net(RIGHT-112,y+(h-30*math.sqrt(3))/2)
                y+=h
            self.line(M,y,RIGHT,y,'#C7D7E6',.55)
        reference=self.t('Use the graphs on student page','Usa las gráficas de la hoja') if 'graphs' in s else self.t('Student workbook','Cuaderno del estudiante')+'   /'
        y=self.section(4,self.t('Independent task','Trabajo independiente'),y+1.5*gap,
                       reference+'   '+str(s['page']))
        y=self.lines(plan['prompt'],M,y+.65*gap,size,lead)
        y+=.7*gap
        for h,items in plan['answers']:
            for j,(lab,val) in enumerate(items):
                x=M+j*WIDTH/2
                self.box(x,y,WIDTH/2-4,h-1.3,MINT)
                self.lines(lab,x+6,y+1.65,small,sl,BODY,INK)
                self.text(val,x+WIDTH/2-12,y+(h-sl)/2+small-.5,small,BOLD,GREEN,'right')
            y+=h
        y=self.lines(plan['solution'],M,y+.75*gap,size,lead)
        y+=1.35*gap
        self.box(M,y,WIDTH,plan['follow'],PALE)
        self.box(M,y,3,plan['follow'],BLUE)
        label=self.t('Listen for','En qué fijarse')
        self.text(label,M+11,y+size+5,min(size,10.6),BOLD,BLUE)
        self.lines(plan['rubric'],M+100,y+5,size,lead)
        y+=plan['follow']
        assert y<=730.001,(s['code'],y,size)
        self.metrics.append({'page':s['page'],'size':size,'lowestEdge':round(y,1),'gap':round(gap,2)})
        self.finish(TOC[s['grade']])

    def render(self):
        self.cover()
        for page in [2,3,4]:
            self.contents(page)
        for s in self.steps:
            if self.teacher:
                self.teacher_page(s)
            else:
                self.student_page(s)
        assert self.page==187
        self.c.save()
        return {'filename':self.filename.name,'sha256':digest(self.filename),'pages':self.page,
                'widgets':self.fields,'links':self.links,'layouts':self.metrics}


def build(args):
    docs=source()
    args.output.mkdir(exist_ok=True,parents=True)
    args.audit.mkdir(exist_ok=True,parents=True)
    epoch=max(int(p.stat().st_mtime) for p in [HERE/'data.mjs',Path(__file__),*(ROOT/f for f in docs['sourceHashes'])])
    os.environ.setdefault('SOURCE_DATE_EPOCH',str(epoch))
    fonts=register_fonts(args.fonts)
    report={'contentHash':docs['contentHash'],'sourceHashes':docs['sourceHashes'],'fontHashes':fonts,
            'scripts':{p.name:digest(p) for p in [HERE/'data.mjs',Path(__file__)]},
            'sourceEpoch':os.environ['SOURCE_DATE_EPOCH'],'reportlab':reportlab.Version,'python':sys.version.split()[0],'files':[]}
    for audience in ('Student','Teacher'):
        for locale in ('EN','ES'):
            file=Volume(args.output,docs,locale,audience).render()
            report['files'].append(file)
            print(file['filename'],file['pages'],'pages',file['widgets'],'fields',file['links'],'links',
                  dict(Counter(row.get('size',row.get('surface')) for row in file['layouts'])),flush=True)
    if source()!=docs:
        raise RuntimeError('The source changed during PDF generation. Regenerate from the current sources.')
    (args.audit/'pages.json').write_text(json.dumps(docs['pages'],indent=2,ensure_ascii=False)+'\n')
    (args.audit/'generation.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output',default=ROOT/'output/pdf',type=Path)
    parser.add_argument('--audit',required=True,type=Path)
    parser.add_argument('--fonts',type=Path,help='TrueType folder containing DejaVu Sans Condensed and Rubik Bold')
    build(parser.parse_args())

