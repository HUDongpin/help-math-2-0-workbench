"""Check content, pagination, geometry, working destinations and form round-trips."""
import argparse
import datetime
import json
import re
import subprocess
from collections import Counter
from itertools import groupby
from pathlib import Path

import pdfplumber
import pypdf
from PIL import Image, ImageChops
from pypdf import PdfReader, PdfWriter
from pypdf.generic import ContentStream

from classroom import H, W, HERE, ROOT, SLUG, TOC, amount, clean, digest, name_for, source

DPI = 90


def flat(text):
    return re.sub(r'\s+', '', clean(text))


def books(data):
    return [(g,list(chunk)) for g,chunk in groupby(data['steps'],key=lambda s:s['grade'])]


def check_links(reader,data,teacher):
    number={page.indirect_reference.idnum:page.page_number+1 for page in reader.pages}
    expected={1:[TOC[g] for g,_ in books(data)]}
    for toc in (2,3,4):
        targets=[1]
        for grade,rows in books(data):
            if TOC[grade]!=toc:
                continue
            targets.append(rows[0]['page'])
            for _,unit in groupby(rows,key=lambda s:s['unit']):
                pages=[s['page'] for s in unit]
                targets.extend([pages[0],*pages])
        targets.append(1)
        expected[toc]=targets
    for s in data['steps']:
        toc=TOC[s['grade']]
        expected[s['page']]=[1,toc,toc]
    count=0
    for n,page in enumerate(reader.pages,start=1):
        targets=[]
        for ref in page['/Annots']:
            a=ref.get_object()
            assert '/AA' not in a and '/A' not in a
            if a['/Subtype']=='/Widget':
                assert not teacher and n>4
                continue
            assert a['/Subtype']=='/Link' and a['/Dest'][1]=='/Fit'
            targets.append(number[a['/Dest'][0].idnum])
            x0,y0,x1,y1=a['/Rect']
            assert 20<=x0<x1<=W-20 and 20<=y0<y1<=H-20
        assert targets==expected[n], (n,targets,expected[n])
        count+=len(targets)
    return count


def check_outline(reader,data,i):
    def flatten(entries,level=0):
        for entry in entries:
            if isinstance(entry,list):
                yield from flatten(entry,level+1)
            else:
                yield level,reader.get_destination_page_number(entry)+1,entry.title
    plan=[(0,n,'') for n in range(1,5)]
    for grade,rows in books(data):
        plan.append((0,rows[0]['page'],('Grade ','Grado ')[i]+str(grade)))
        for uid,unit in groupby(rows,key=lambda s:s['unit']):
            members=list(unit)
            plan.append((1,members[0]['page'],uid+' '+members[0]['title'][i]))
            plan.extend((2,s['page'],s['code']+' '+s['objective'][i]) for s in members)
    actual=list(flatten(reader.outline))
    assert len(plan)==len(actual)==233
    for want,got in zip(plan,actual):
        assert want[:2]==got[:2] and (not want[2] or flat(want[2])==flat(got[2])),(want,got)
    return len(plan)


def graph_text(step,teacher,i):
    rows=step['board']['rows'][1:]
    marks=[
        '3 4 5 6 7' if teacher else '10 11 12 13 14',
        ('Tens Ones','Decenas Unidades')[i]+(' 3 0 3 9' if teacher else ' 5 2 2 7')+(' Key',' Clave')[i]+' 4 | 2 = 42',
        (' · Frequency',' · Frecuencia')[i]+(' 0 2 4 6 8 10 40-49' if teacher else ' 0 1 2 3 4 5 6 7 8 9 10 10-19 20-29'),
        '0 3 6 9 12 15 18 21' if teacher else '9 11 13 15 17 19 21 23 25'
    ]
    for row,mark,field in zip(rows,marks,step['board']['fields'],strict=True):
        yield row[0][i]+mark
        if teacher:
            yield row[1][i]+str(field['answer'])


def check_text(reader, data, teacher, i):
    def t(en,es):
        return es if i else en
    book=t('Teacher guide','Guía docente') if teacher else t('Student workbook','Cuaderno del estudiante')
    assert flat(book) in flat(reader.pages[0].extract_text())
    for toc in [2,3,4]:
        content=flat(reader.pages[toc-1].extract_text())
        for s in data['steps']:
            if TOC[s['grade']]==toc:
                assert flat(s['title'][i]) in content and s['code'] in content,(toc,s['code'])
    for step in data['steps']:
        n,code=step['page'],step['code']
        printed=flat(reader.pages[n-1].extract_text())
        r=step['retest']
        parts=['HELP Math 2.0', t('Grade','Grado'),str(step['grade']),'/',t('Unit','Unidad'),step['unit'],
               '/',t('Step','Paso'),str(step['index']),t('of','de'),str(step['count']),
               step['title'][i], 'TEKS',code,step['objective'][i]]
        if teacher:
            board=step['board']
            reason=board['reason']
            parts.extend(['01', t('Model together','Modelar en grupo'),t('Reasoning','Razonamiento'),
                          'ABC'[reason['answer']],*(c[i] for c in step['cues']),r['model'][i]])
            if code=='5.9A':
                for k,title in enumerate([t('Notebooks by cover color','Cuadernos por color de tapa'),
                                          t('Notebooks by page count','Cuadernos por número de páginas')]):
                    parts.append(title)
                    parts.extend(cell[i] for cell in board['rows'][0][k*2:k*2+2])
                    fields=board['fields'][k::2]
                    assert sum(f['answer'] for f in fields)==6
                    for row,field in zip(board['rows'][1:],fields,strict=True):
                        parts.extend([row[2*k][i],str(field['answer'])])
                    parts.extend(['Total','6'])
                parts.append(t('Read the two tables separately. The red notebook is fourth in the original list and has 16 pages.',
                               'Lee las tablas por separado. El cuaderno rojo es el cuarto de la lista original y tiene 16 páginas.'))
            elif code=='6.13A':
                parts.extend(graph_text(step,True,i))
            else:
                values=iter(board['fields'])
                for row in board['rows']:
                    for cell in row:
                        parts.append(amount(next(values)['answer'],code) if cell is None else cell[i])
                assert next(values,None) is None
            parts.extend([reason['prompt'][i],reason['why'][i]])
            for key,heading in (('warmups',t('02 Warm-ups','02 Práctica inicial')),('checks',t('03 Class check','03 Comprobación en clase'))):
                parts.append(heading)
                if key=='checks':
                    parts.append(step['situation'][i])
                for k,q in enumerate(step[key],start=1):
                    parts.extend([str(k),q['prompt'][i],'ABC'[q['answer']],q['choices'][q['answer']][i]])
                    if code=='7.9D' and key=='warmups' and k==2:
                        assert q['choices'][q['answer']][i]=='27, 36'
                        parts.extend(['9','9','9','9','Base'])
            ref=t('Use the graphs on student page','Usa las gráficas de la hoja') if code=='6.13A' else t('Student workbook','Cuaderno del estudiante')+' /'
            parts.extend(['04', t('Independent task','Trabajo independiente'),ref,str(n),r['prompt'][i]])
            for field in r['fields']:
                parts.extend([field['label'][i],amount(field['answer'],code,field['label'][0])])
            parts.extend([r['why'][i],t('Listen for','En qué fijarse'),r['rubric'][i]])
        else:
            parts.extend([t('Name Date','Nombre Fecha'),'01',t('Solve on your own','Resuelve por tu cuenta'),r['prompt'][i],'02'])
            if code=='6.13A':
                parts.extend([t('Read the graphs','Interpreta las gráficas'),*graph_text(step,False,i),'03'])
            parts.extend([t('Record your answers','Anota tus respuestas'),*(f['label'][i] for f in r['fields'])])
            if code!='6.13A':
                parts.extend(['03',t('Show your work','Muestra tu trabajo')])
            if code=='6.12A':
                parts.append(t('Dot plot Stem-and-leaf plot Histogram Box plot',
                               'Diagrama de puntos Diagrama de tallo y hojas Histograma Diagrama de caja'))
            if code=='5.9A':
                parts.append(t('Bar graph Dot plot','Gráfica de barras Diagrama de puntos'))
            if code=='7.6B':
                parts.append(t('Trial 12345678 Paper slips Coin flips','Intento 12345678 Papeles Monedas'))
            if code=='8.11C':
                parts.append(t('Draw 12345678910 Color Yellow so far','Extracción 12345678910 Color Amarillas hasta aquí'))
            if code=='8.6C':
                parts.append(t('Place one right angle at each corner. Point the shorter leg clockwise along each side.',
                               'Coloca un ángulo recto en cada esquina. Orienta el cateto corto en sentido horario en cada lado.'))
            parts.append(t('Explain how you checked your answer.','Explica cómo comprobaste tu respuesta.'))
            assert flat(r['why'][i]) not in printed and flat(r['rubric'][i]) not in printed
        parts.extend([t('Contents','Índice'),book,str(n),'/',str(len(reader.pages))])
        expected=flat(' '.join(parts))
        if expected!=printed:
            where=next((j for j,(a,b) in enumerate(zip(expected,printed)) if a!=b),min(len(expected),len(printed)))
            raise ValueError((book,n,code,where,expected[max(where-20,0):where+55],printed[max(where-20,0):where+55]))


def inspect_forms(reader,data,i,values=None):
    """Canvas creates one merged field/widget per answer. Validate object identity as well as values."""
    fields=reader.get_fields()
    root=reader.root_object['/AcroForm']
    assert '/NeedAppearances' not in root or root['/NeedAppearances'].value is False
    canonical={ref.get_object()['/T']:ref.idnum for ref in root['/Fields']}
    assert len(canonical)==len(root['/Fields'])==len(fields)
    by_page={}
    observed=[]
    for s in data['steps']:
        n=s['page']
        page=reader.pages[n-1]
        widgets=[ref for ref in page.get('/Annots',[]) if ref.get_object()['/Subtype']=='/Widget']
        expected=s['retest']['fields']
        assert len(expected)==len(widgets),(s['code'],len(widgets),len(expected))
        by_page[n]=[]
        for j,(ref,field) in enumerate(zip(widgets,expected)):
            w=ref.get_object()
            key=name_for(s,j)
            assert key==w['/T'] and w['/TU']=='TEKS '+s['code']+' / '+field['label'][i]
            assert w.raw_get('/P').idnum==page.indirect_reference.idnum
            assert w['/FT']=='/Tx' and w.get('/F',0)&4 and not w.get('/Ff',0)&1
            assert w['/MaxLen']==24 and '/Parent' not in w and '/Kids' not in w
            assert canonical[key]==ref.idnum
            value=values[key] if values else ''
            assert fields[key]['/V']==w['/V']==value and fields[key].get('/DV','')==w.get('/DV','')==''
            normal=w['/AP']['/N']
            assert normal.get_data()
            printed=''.join(str(args[0]) for args,op in ContentStream(normal,reader).operations if op==b'Tj')
            assert printed==value,(key,printed,value)
            x0,y0,x1,y1=map(float,w['/Rect'])
            assert 35<x0<x1<W-35 and 75<y0<y1<H-75 and x1-x0>160 and y1-y0>=23.99
            for l,b,r,t in by_page[n]:
                assert r<=x0 or l>=x1 or t<=y0 or b>=y1
            by_page[n].append((x0,y0,x1,y1))
            observed.append(key)
    assert len(set(observed))==len(observed)==len(fields) and set(observed)==set(canonical)==set(fields)
    return by_page,observed


def round_trip(reader,data,i,output,names):
    # Deliberately use test strings unrelated to the mathematical key.
    samples=['-42.375','1234567','17/31','3.000005','0','0.35','-1/32','1,25','1234567890']
    values={key:samples[k%len(samples)] for k,key in enumerate(names)}
    writer=PdfWriter()
    writer.clone_document_from_reader(reader)
    writer.update_page_form_field_values(None,values,auto_regenerate=False,flatten=False)
    with output.open('wb') as f:
        writer.write(f)
    reopened=PdfReader(output)
    assert len(reopened.pages)==len(reader.pages)
    _,mapped=inspect_forms(reopened,data,i,values)
    assert mapped==names



def check_graph_marks(page,teacher):
    # Text extraction cannot tell whether any data were actually drawn.
    center=103.5 if teacher else 169
    dots=[p for p in page.curves if abs(p['width']-7.8)<.02 and abs(p['height']-7.8)<.02]
    assert len(dots)==(4 if teacher else 5) and all(abs((p['x0']+p['x1'])/2-center)<.02 for p in dots)
    assert len(set(p['top'] for p in dots))==len(dots)
    bars=[r for r in page.rects if abs(r['width']-(98 if teacher else 114.5))<.02]
    assert [round(r['height']/(4.4 if teacher else 8),2) for r in bars]==([8] if teacher else [4,9])
    assert len(set(round(r['bottom'],1) for r in bars))==1
    left,unit,start=(455,107/21,0) if teacher else (324,238/16,9)
    boxes=[r for r in page.rects if r['fill'] and r['x0']>left and r['height']==(18 if teacher else 32)]
    assert len(boxes)==1
    assert [round((boxes[0][k]-left)/unit+start,2) for k in ('x0','x1')]==([6,15] if teacher else [13,21])


def geometry(path,widgets,graphs_page):
    count=0
    smallest=100
    with pdfplumber.open(path) as doc:
        for n,page in enumerate(doc.pages,start=1):
            assert (page.width,page.height)==(W,H)
            if n==graphs_page:
                check_graph_marks(page,not widgets)
            visible=[c for c in page.chars if c['text'].strip()]
            assert len(visible)>100
            count+=len(visible)
            smallest=min(smallest,*(c['size'] for c in visible))
            active=[]
            for c in sorted(visible,key=lambda x:x['x0']):
                assert c['x0']>=28 and c['x1']<=W-28 and c['top']>=23 and c['bottom']<=H-23, (n,c)
                assert '\ufffd' not in c['text'] and '(cid:' not in c['text'], (n,c)
                active=[p for p in active if p['x1']-c['x0']>.45]
                for prev in active:
                    overlap=min(prev['bottom'],c['bottom'])-max(prev['top'],c['top'])
                    assert overlap<=.45, (path.name,n,prev['text'],c['text'],round(c['x0'],1),round(c['top'],1),overlap)
                active.append(c)
                for x0,y0,x1,y1 in widgets.get(n,[]):
                    assert c['x1']<=x0 or c['x0']>=x1 or c['y1']<=y0 or c['y0']>=y1, (n,c)
            page.close()
    return {'glyphsChecked':count,'smallestTextPt':round(smallest,2)}


def render(path,scratch):
    output=scratch/path.stem
    output.mkdir(parents=True,exist_ok=True)
    subprocess.run(['pdftoppm','-png','-r',str(DPI),path,output/'p'],check=True)
    assert len(list(output.glob('p-*.png')))==187
    return output


def pixels(blank,filled,widgets):
    scale=DPI/72
    changed=0
    for n in range(1,188):
        name=f'p-{n:03d}.png'
        image=Image.open(blank/name).convert('L')
        assert image.size==(round(W*scale),round(H*scale))
        bounds=image.point(lambda u:255 if u<200 else 0).getbbox()
        assert bounds and min(bounds[0],bounds[1],image.width-bounds[2],image.height-bounds[3])>=25, (n,bounds)
        if not filled:
            continue
        full=Image.open(filled/name).convert('L')
        for x0,y0,x1,y1 in widgets.get(n,[]):
            rect=(round(x0*scale)+2,round((H-y1)*scale)+2,round(x1*scale)-2,round((H-y0)*scale)-2)
            area=image.crop(rect)
            assert area.getextrema()[0]>170, (n,'Unfilled answer box is not blank',rect)
            diff=ImageChops.difference(area,full.crop(rect)).point(lambda u:255 if u>110 else 0)
            box=diff.getbbox()
            assert box and box[1]>=1 and box[2]<diff.width-1 and box[3]<diff.height-1, (n,rect,box)
            assert box[2]-box[0]>=4 and box[3]-box[1]>=7, (n,rect,box)
            changed+=1
    return changed


def check_runtime(docs, runtime_path):
    runtime=json.loads(runtime_path.read_text())
    steps={s['id']:s for t in runtime['topics'] if t['lab']=='investigation' for s in t['steps']}
    assert len(steps)==len(docs['steps'])
    for s in docs['steps']:
        r=steps[s['id']]
        assert r['unit']==s['unit'] and r['codes']==[s['code']]
        for key in ('board','cues','short'):
            assert s[key]==r[key],(s['code'],key)
        assert (r['title'],r['unitTitle'],r['prompt'])==(s['objective'],s['title'],s['situation'])
        assert r['model']==s['retest']['model']
        for key in ('prompt','fields','why','rubric'):
            assert r['retest'][key]==s['retest'][key],(s['code'],'retest',key)
        for guided,source_q in zip(r['questions'],s['warmups']+s['checks'],strict=True):
            for key in ('prompt','choices','answer','hint','why'):
                assert guided[key]==source_q[key],(s['code'],'guided',key)
    return {'revision':runtime['revision'],'sha256':digest(runtime_path),'steps':len(steps)}


def verify(args):
    docs=source()
    generation=json.loads((args.audit/'generation.json').read_text())
    assert generation['contentHash']==docs['contentHash'] and generation['sourceHashes']==docs['sourceHashes']
    assert json.loads((args.audit/'pages.json').read_text())==docs['pages']
    assert all(digest(HERE/name)==sha for name,sha in generation['scripts'].items())
    assert {v['filename'] for v in generation['files']}=={
        f'{SLUG}{aud}-{lang}.pdf' for aud in ['Student','Teacher'] for lang in ['EN','ES']}
    report={'version':'texas-expansion-print-v1','verifierSha256':digest(__file__),
            'compiledSha256':docs['contentHash'],'generationSha256':digest(args.audit/'generation.json'),
            'mapSha256':digest(args.audit/'pages.json'),'pypdf':pypdf.__version__,'pdfplumber':pdfplumber.__version__,
            'poppler':subprocess.run(['pdftoppm','-v'],check=True,capture_output=True,text=True).stderr.splitlines()[0],
            'pagesPerEdition':187,'dpi':DPI,'units':40,'steps':183,'files':[]}
    if args.runtime:
        report['runtime']=check_runtime(docs,args.runtime)
    args.scratch.mkdir(exist_ok=True,parents=True)
    for entry in generation['files']:
        path=args.input/entry['filename']
        print('Verifying',path.name,flush=True)
        assert digest(path)==entry['sha256']
        reader=PdfReader(path)
        assert len(reader.pages)==187 and not reader.is_encrypted
        assert not set(('/OpenAction','/AA','/Names')) & set(reader.root_object)
        teacher='Teacher' in path.name
        i=int('ES.pdf' in path.name)
        assert reader.root_object['/Lang']==('en-US','es-US')[i]
        assert ('/AcroForm' in reader.root_object)==(not teacher)
        result={'filename':path.name,'sha256':digest(path),'bytes':path.stat().st_size,
                'bookmarks':check_outline(reader,docs,i),'internalLinks':check_links(reader,docs,teacher)}
        check_text(reader,docs,teacher,i)
        result['exactStepTextPages']=len(docs['steps'])
        if teacher:
            widgets={}
            names=[]
            filled=None
            result['workedBoards']=len(docs['steps'])
            result['guidedChoiceKeys']=4*len(docs['steps'])
        else:
            widgets,names=inspect_forms(reader,docs,i)
            filled=args.scratch/('roundtrip-'+path.name)
            round_trip(reader,docs,i,filled,names)
            result['blankFields']=result['reopenedFields']=len(names)
        assert len(names)==entry['widgets']
        print('  Content, forms, navigation checked. Inspecting geometry.',flush=True)
        graphs_page=next(s['page'] for s in docs['steps'] if s['code']=='6.13A')
        result.update(geometry(path,widgets,graphs_page))
        result['graphMarksCheckedOnPage']=graphs_page
        print('  Rendering every page with Poppler.',flush=True)
        render_blank=render(path,args.scratch)
        render_full=render(filled,args.scratch) if filled else None
        changed=pixels(render_blank,render_full,widgets)
        assert changed==len(names)
        result['renderedPages']=len(reader.pages)
        result['renderedDisposablePages']=len(reader.pages) if filled else 0
        result['changedFieldAppearances']=changed
        assert digest(path)==entry['sha256']
        print('  Passed',result,flush=True)
        report['files'].append(result)
    assert source()==docs
    if args.runtime:
        assert report['runtime']==check_runtime(docs,args.runtime)
    report['checkedUtc']=datetime.datetime.now(datetime.timezone.utc).isoformat()
    (args.audit/'verification.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--input',type=Path,default=ROOT/'output/pdf')
    parser.add_argument('--audit',type=Path,required=True)
    parser.add_argument('--scratch',type=Path,required=True)
    parser.add_argument('--runtime',type=Path,help='Additionally require an exact match to the built classroom data')
    verify(parser.parse_args())

