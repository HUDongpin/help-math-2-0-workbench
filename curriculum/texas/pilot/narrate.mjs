// Generate only new, local teaching audio from bilingual Texas text. Never touch source media.
import assert from 'node:assert/strict';
import {promisify} from 'node:util';
import {execFile,execFileSync} from 'node:child_process';
import {mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {sha} from '../../shared/library.mjs';

export const folder = import.meta.dirname;
export const data = name => JSON.parse(readFileSync(join(folder,name+'.json'),'utf8'));
export const voices = {en:'Samantha',es:'Paulina'};
const rate = 166;
const sr = 24000;
// Read groups of three as quantities, not as phone numbers or Spanish
// decimal commas. The Texas learner display uses US grouping in both locales.
const small=[
  'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '),
  'cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte veintiuno veintidós veintitrés veinticuatro veinticinco veintiséis veintisiete veintiocho veintinueve'.split(' '),
];
function group(n,es){
  const words=small[es?1:0];
  if(n<words.length)return words[n];
  const tens=Math.floor(n/10),ones=n%10;
  if(n<100){
    const name=(es?['','','','treinta','cuarenta','cincuenta','sesenta','setenta','ochenta','noventa']:
      ['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'])[tens];
    return name+(ones?(es?' y ':'-')+words[ones]:'');
  }
  const h=Math.floor(n/100);
  const name=es?(n===100?'cien':['','ciento','doscientos','trescientos','cuatrocientos','quinientos',
    'seiscientos','setecientos','ochocientos','novecientos'][h]):words[h]+' hundred';
  return name+(n%100?' '+group(n%100,es):'');
}
export function placeSpeech(text,lang){
  const es=lang==='es';
  return text.replace('Use < or = to order','Use the less-than sign or the equals sign to order')
    .replace('Usa < o = para ordenar','Usa el signo menor que o el signo igual para ordenar')
    .replace('Use < to order','Use the less-than sign to order')
    .replace(/\b\d{1,3}(?:,\d{3})+(?:\.\d+)?\b/g,value=>{
    const [whole,decimal]=value.split('.');
    const parts=whole.split(',').map(Number).reverse();
    if(whole==='1,000,000,000')return es?'mil millones':'one billion';
    assert(parts.length<=3,value);
    const spoken=parts.map((n,index)=>{
      if(!n)return '';
      if(!index)return group(n,es);
      if(es&&n===1)return index===1?'mil':'un millón';
      const count=group(n,es).replace(/veintiuno$/,'veintiún').replace(/uno$/,'un');
      return count+(es?['',' mil',' millones']:['',' thousand',' million'])[index];
    }).reverse().filter(Boolean).join(' ');
    return spoken+(decimal?(es?' punto ':' point ')+[...decimal].map(n=>group(Number(n),es)).join(' '):'');
  }).replaceAll('÷',es?'entre':'divided by').replaceAll('<',es?'menor que':'less than')
    .replaceAll('=',es?'igual a':'equal to').replaceAll('4s?', 'fours?');
}
// Only the arithmetic paths read money and operation signs this way.
// Keep the existing paths' speech and recordings byte-for-byte stable.
export function arithmeticSpeech(text,lang){
  const es=lang==='es';
  // Samantha can shorten "quotient" toward "cushion". Use the same spoken
  // syllables for elementary division and later investigations, never in print.
  if(!es)text=text.replace(/\bquotient(s?)\b/gi,'quo-shent$1');
  // The same units carry over to the other quantities in these stories
  // (e.g. "536 millas el sábado y 319 el domingo"). Paulina otherwise
  // reads all hundreds as masculine, including numbers before feminine nouns.
  if(es && /\b(latas|millas|calcomanías|flores|semillas)\b/.test(text)){
    text=text.replace(/\b[2-9]\d\d\b/g,n=>group(Number(n),true).replace(/ientos\b/,'ientas').replace(/uno$/,'una'));
  }
  if(es)text=text.replace(/\b(1|31|101)(?= (?:auto|calcetines|botones)\b)/g,
    n=>group(Number(n),true).replace(/uno$/,'un'));
  return text.replaceAll('□',es?'casilla':'box')
    .replace('Divide la L en','Divide la ele en').replace('remaining L into','remaining L shape into')
    .replace(/\$1 bills/g,'one-dollar bills').replace(/billetes de \$1\b/g,'billetes de un dólar')
    .replace(/\$(\d+)(?:\.(\d\d))?/g,(_,whole,cents)=>{
      const dollars=Number(whole)===1?(es?'un dólar':'one dollar'):whole+(es?' dólares':' dollars');
      if(!Number(cents))return dollars;
      const coins=Number(cents)===1?(es?'un centavo':'one cent'):Number(cents)+(es?' centavos':' cents');
      return Number(whole)?dollars+(es?' y ':' and ')+coins:coins;
    }).replace(/(\d+)¢/g,'$1'+(es?' centavos':' cents'))
    .replaceAll('+',es?' más ':' plus ').replace(/[−–]|(?<=\d)\s*-\s*(?=\d)/g,es?' menos ':' minus ')
    .replaceAll('×',es?' por ':' times ').replaceAll('÷',es?' entre ':' divided by ')
    .replaceAll('=',es?' es igual a ':' equals ').replaceAll('≈',es?' es aproximadamente ':' is about ')
    .replace(/\s+/g,' ').trim();
}
// In the algebra lessons y is a variable at the start of a rule and
// a conjunction elsewhere in Spanish. Read the letters one at a time.
export function patternSpeech(text,lang){
  const es=lang==='es';
  const names=es?{x:'equis',n:'ene',r:'erre',b:'be',t:'te'}:{x:'X',n:'N',r:'R',b:'B',t:'T'};
  const spoken=text.replace(/\by(?=\s*=)/g,es?'ye':'Y')
    .replace(/(?<![\p{L}\p{M}\d'’])[xnrbt](?![\p{L}\p{M}\d])/gu,c=>names[c])
    .replace('qué significa el 1.','qué significa el uno.');
  return arithmeticSpeech(spoken,lang);
}

// Grade 4 uses both grouped whole numbers and protractor markings.
// Keep written notation in the course, but read the scale and point names aloud.
export function gradeFourSpeech(text,lang){
  const es=lang==='es';
  const spoken=text.replace('divide el área en 1,200, 40 y 8.',
    'divide el área en tres partes. Una de mil doscientas unidades cuadradas, otra de cuarenta y otra de ocho.')
    .replace('split the area into 1,200, 40 and 8.', 'split the area into three parts. One of 1,200, one of 40 and one of 8.')
    .replace(/(\d+)°/g,(_,n)=>n+(n==='1'?(es?' grado':' degree'):(es?' grados':' degrees')))
    .replace(/\bAB\b/g,es?'a, be':'A, B').replace(/\bOP\b/g,es?'o, pe':'O, P')
    .replace('Mark P 4 squares','Mark point P, four squares')
    .replace('Marca P a 4 cuadros','Marca el punto pe, a cuatro cuadros')
    .replace('Llama A y B','Llama a y be');
  return placeSpeech(arithmeticSpeech(spoken,lang),lang);
}
// Treat symbols in these prompts as fraction names, never dates or division.
// Use the same unit for equivalent fractions without simplifying the spoken name.
export function fractionSpeech(text,lang){
  const es=lang==='es';
  const units=es?{2:'medio',3:'tercio',4:'cuarto',6:'sexto',8:'octavo'}:
    {2:'half',3:'third',4:'fourth',6:'sixth',8:'eighth'};
  const spoken=text.replace(/\b(\d+)\s*\/\s*(\d+)\b/g,(_,a,b)=>{
    const n=Number(a), d=Number(b);
    assert(n>0 && n<=d && Object.hasOwn(units,d),'Check grade 3 fraction '+a+'/'+b);
    const count=es&&n===1?'un':group(n,es);
    const name=n===1?units[d]:!es&&d===2?'halves':units[d]+'s';
    return count+' '+name;
  }).replace('Write < or >','Write the less-than sign or the greater-than sign')
    .replace('Usa < o >','Usa el signo menor que o el signo mayor que')
    .replaceAll('<',es?' es menor que ':' is less than ')
    .replaceAll('>',es?' es mayor que ':' is greater than ')
    .replace(/\b0[–-]1\b/g,es?'cero a uno':'zero to one')
    .replace(/\b[PQKR]\b/g,l=>es?({P:'pe',Q:'cu',K:'ka',R:'erre'})[l]:l)
    .replace(/\b1(?= (?:pieza|parte|tira|casilla|barra|porción)\b)/g,es?'una':'one');
  return arithmeticSpeech(spoken,lang);
}
// Speak times, calibrated intervals and the key of a picture graph separately.
// A run of dots gives a symbol count, never the converted quantity of books.
export function timeDataSpeech(text,lang){
  const es=lang==='es';
  const names=es?{mL:['mililitro','mililitros'],L:['litro','litros'],lb:['libra','libras']}:
    {mL:['milliliter','milliliters'],L:['liter','liters'],lb:['pound','pounds']};
  const words=text
    .replace('Water reaches the third 100 mL mark above 0 in a measuring cup.',
      'On a measuring cup, each space is one hundred milliliters. The water reaches the third mark above zero.')
    .replace('A scale points to the fourth 1 lb mark above 0 for a bag.',
      'On a scale, each space is one pound. With a bag on it, the pointer reaches the fourth mark above zero.')
    .replace(/\b(\d{1,2}):([0-5]\d)\b/g,(_,h,m)=>{
      const hour=group(Number(h),es),min=group(Number(m),es);
      if(!Number(m))return hour+(es?' en punto':" o’clock");
      return hour+(es?' y ':Number(m)<10?' oh ':' ')+min;
    })
    .replace(/\b([ap])\.\s*m\./gi,(_,a)=>a.toLowerCase()==='a'?(es?'de la mañana.':'in the morning.'):(es?'de la tarde.':'in the afternoon.'))
    .replace(/\b2006\b/g,es?'dos mil seis':'two thousand six')
    .replace(/\b(\d+)\s*(mL|lb|L)\b/g,(_,n,symbol)=>{
      const value=Number(n);
      return (es&&value===1?(symbol==='lb'?'una':'un'):group(value,es))+' '+names[symbol][value===1?0:1];
    })
    .replace(/\bmL\b/g,names.mL[1]).replace(/\blb\b/g,names.lb[1]).replace(/\bL\b/g,names.L[1])
    .replace(/\b(?:Each|Cada) ●/g,es?'Cada punto':'Each dot')
    .replace(/●+/gu,dots=>dots.length===1?(es?'un punto':'one dot'):group(dots.length,es)+(es?' puntos':' dots'))
    .replace(/\b(\d+) (?=min\b)/g,(_,n)=>group(Number(n),es)+' ')
    .replace(/\bmin\b/g,es?'minutos':'minutes');
  return arithmeticSpeech(words,lang);
}

// Keep trailing zeroes audible. A point or grid label is not an article,
// and a distance in hundredths must not be read as a calendar date.
export function decimalSpeech(text,lang){
  const es=lang==='es';
  const named=es?text.replace('Marca A a','Marca el punto a, a').replace('B a 43','el punto be, a 43')
    .replace('separan A y B','separan los puntos a y be')
    .replace('Marca P cuatro','Marca el punto pe, cuatro').replace('y Q dos','y el punto cu, dos')
    .replace('punto T ','punto te ').replace('punto K ','punto ka ')
    .replace('cuadrícula A,','cuadrícula a,').replace('de la B y','de la be y').replace('de la C.','de la ce.')
    .replace('de 10 y de 1 centavo','de diez centavos y de un centavo'):
    text.replace('Mark A at','Mark point A at').replace('and B at','and point B at')
      .replace('separate A and B','separate points A and B').replace('Mark P four','Mark point P, four')
      .replace('and Q two','and point Q, two');
  const spoken=arithmeticSpeech(named,lang)
    .replace(/\b(\d+)\/(100|10)\b/g,(_,n,d)=>{
      const term=es?(d==='10'?'décimo':'centésimo'):(d==='10'?'tenth':'hundredth');
      return (es&&Number(n)===1?'un':group(Number(n),es))+' '+term+(Number(n)===1?'':'s');
    })
    .replace(/\b(\d{1,3})\.(\d{1,2})\b/g,(_,whole,part)=>
      group(Number(whole),es)+(es?' punto ':' point ')+[...part].map(n=>group(Number(n),es)).join(' '));
  return placeSpeech(spoken,lang).replaceAll('>',es?'mayor que':'greater than');
}

const localeText=(s,lang) => {
  const es=lang==='es';
  return s.replace(/\$(\d[\d,]*(?:\.\d+)?)/g,(_,amount)=>amount.replaceAll(',','')+(es?' dólares':' dollars'))
    .replace(/(\d)\.(\d+)/g,(_,whole,part)=>whole+(es?' punto ':' point ')+part.split('').join(' '))
    .replaceAll('%',es?' por ciento':' percent')
    .replaceAll('×',es?' por ':' times ').replaceAll('²',es?' cuadrados':' squared')
    .replace(/\bcm\b/g,es?'centímetros':'centimeters').replace(/\bft\b/g,es?'pies':'feet')
    // JavaScript's ASCII word boundary would match the m in "95 más".
    .replace(/(\d) m(?![\p{L}\p{N}_])/gu,'$1 '+(es?'metros':'meters'))
    .replaceAll('length l and width w','length L and width W').replace('largo l y ancho w','largo ele y ancho doble u');
};
export function speechKey(lines,lang) {
  return sha(JSON.stringify({lang,voice:voices[lang],rate,lines:lines.map(s=>localeText(s,lang)),sr}));
}
const runVoice=promisify(execFile);
export async function speak(lines,lang,dir,audioFolder=join(folder,'audio')) {
  const wav=join(dir,'part.aiff');
  const pcm=[], starts=[];
  let samples=0;
  for(const sentence of lines) {
    // Separate instructions without creating extra cue changes in the player.
    starts.push(samples/sr);
    for(const script of localeText(sentence,lang).split('\n')){
      assert(script.trim() && !script.includes('[['));
      await runVoice('/usr/bin/say',['-r',String(rate),'-v',voices[lang],'-o',wav,'--',script]);
      const chunk=execFileSync('ffmpeg',['-loglevel','error','-i',wav,'-ac','1','-ar',String(sr),'-f','s16le','pipe:1'],{maxBuffer:8_000_000});
      const padding=Buffer.alloc(sr*2*.18);
      assert(chunk.length>sr,script);
      pcm.push(chunk,padding);
      samples+=(chunk.length+padding.length)/2;
    }
  }
  const file=join(dir,'clip.mp3');
  execFileSync('ffmpeg',['-loglevel','error','-y','-ar',String(sr),'-ac','1','-f','s16le','-i','pipe:0',
    '-map_metadata','-1','-af','loudnorm=I=-18:LRA=7:TP=-2','-ar',String(sr),'-ac','1','-c:a','libmp3lame','-b:a','64k',file],{input:Buffer.concat(pcm)});
  const decoded=execFileSync('ffmpeg',['-loglevel','error','-i',file,'-f','s16le','pipe:1'],{maxBuffer:8_000_000});
  const duration=decoded.length/2/sr;
  assert(Math.abs(duration-samples/sr)<.02);
  for(const [i,start] of starts.entries()){
    let energy=0;
    const end=Math.round((starts[i+1]??duration)*sr);
    for(let n=Math.round(start*sr);n<end;n++) energy+=Math.abs(decoded.readInt16LE(2*n));
    assert(energy/(end-start*sr)>100,'Silent cue');
  }
  const bytes=readFileSync(file);
  const hash=sha(bytes);
  const name=lang+'-'+hash.slice(0,24)+'.mp3';
  writeFileSync(join(audioFolder,name),bytes);
  return {name,sha256:hash,bytes:bytes.length,starts,duration,voice:voices[lang],speechKey:speechKey(lines,lang)};
}

export async function prepare(requests,write) {
  const dir=write?mkdtempSync(join(tmpdir(),'help-math-texas-')):null;
  if(write)mkdirSync(join(folder,'audio'),{recursive:true});
  const index=join(folder,'narration.json');
  let tracks={};
  try{tracks=JSON.parse(readFileSync(index,'utf8'));}catch(e){if(e.code!=='ENOENT')throw e;}
  try {
    const pending=[];
    for(const [key,lines] of Object.entries(requests)){
      const lang=key.split('/')[0];
      const current=tracks[key];
      if(current?.speechKey===speechKey(lines,lang)){
        const bytes=readFileSync(join(folder,'audio',current.name));
        assert.equal(sha(bytes),current.sha256,current.name);
        continue;
      }
      assert(write,'Missing or changed narration for '+key);
      pending.push({key,lines,lang});
    }
    // Isolate the temporary waveform of each voice job. One writer commits
    // verified clips in request order and never publishes a partial index.
    const width=4;
    let fresh=0;
    for(let start=0;start<pending.length;start+=width){
      const batch=pending.slice(start,start+width);
      const completed=await Promise.allSettled(batch.map(({lines,lang},i)=>{
        const slot=join(dir,String(i));
        mkdirSync(slot,{recursive:true});
        return speak(lines,lang,slot);
      }));
      for(const [i,outcome] of completed.entries()){
        if(outcome.status==='rejected')throw outcome.reason;
        tracks[batch[i].key]=outcome.value;
        fresh++;
      }
      writeFileSync(index+'.tmp',JSON.stringify(tracks,null,2)+'\n');
      renameSync(index+'.tmp',index);
      if(fresh%20===0)console.log('Rendered',fresh,batch.at(-1).key);
    }
    console.log('Narration',Object.keys(requests).length,'verified,',fresh,'new');
    return Object.fromEntries(Object.keys(requests).map(key=>[key,tracks[key]]));
  } finally {
    if(dir)rmSync(dir,{recursive:true});
  }
}
