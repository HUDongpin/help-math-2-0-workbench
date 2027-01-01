import {arithmeticSpeech,placeSpeech} from '../narrate.mjs';

// The display uses US thousands separators and decimal points in both languages.
// Read the mathematical content, including negative signs and powers, as words.
const units={
  mm:['millimeter','milímetro'], cm:['centimeter','centímetro'], dm:['decimeter','decímetro'],
  m:['meter','metro'],km:['kilometer','kilómetro'], kg:['kilogram','kilogramo'],
  g:['gram','gramo'], mL:['milliliter','mililitro'], L:['liter','litro'],
  yd:['yard','yarda'], ft:['foot','pie'], lb:['pound','libra'], in:['inch','pulgada'],
  oz:['ounce','onza'], h:['hour','hora'], min:['minute','minuto'],
};
const digits=['zero one two three four five six seven eight nine'.split(' '),
  'cero uno dos tres cuatro cinco seis siete ocho nueve'.split(' ')];
export function investigationSpeech(text,locale) {
  const es=locale==='es', i=es?1:0;
  const word=(en,esText)=>es?esText:en;
  let s=text
    // Give the mathematical roles before the generic coordinate and minus rules.
    .replace(/\bvolume V after t minutes\b/g,'volume, represented by the letter vee, after tee minutes')
    .replace(/\bred–green pairs\b/g,'pairs in which red comes first and green comes second')
    .replace(/The measured pairs \(circumference, diameter\) for two circles are \(([\d.]+), ([\d.]+)\) and \(([\d.]+), ([\d.]+)\) in cm\./g,
      'Measurements are in centimeters. The first circle has a circumference of $1 and a diameter of $2. The second has a circumference of $3 and a diameter of $4.')
    .replace(/Para dos círculos, los pares \(circunferencia, diámetro\) medidos en cm son \(([\d.]+), ([\d.]+)\) y \(([\d.]+), ([\d.]+)\)\./g,
      'Las medidas están en centímetros. La primera circunferencia mide $1 y su diámetro mide $2. La segunda mide $3 y su diámetro mide $4.')
    .replace(/(\d)–(?=\d)/g,'$1'+word(' through ',' a '))
    .replace(/(\d+)\s+([•●]+)/gu,(_,n,dots)=>word('at ','en ')+n+', '+dots)
    .replaceAll('→',word(' maps to ',' se relaciona con '))
    .replaceAll('•','●')
    .replace(/●+/gu,dots=>dots.length===1?word('one dot','un punto'):dots.length+word(' dots',' puntos'))
    .replace(/\b(\d{1,3}(?:,\d{3})+)\b/g,n=>n.replaceAll(',',''))
    .replace(/(\d+)\s+(?=\d+\/\d+)/g,'$1'+word(' and ',' y '))
    .replace(/(\d+)\s*:\s*(\d+)/g,(_,a,b)=>a+word(' to ',' a ')+b)
    .replaceAll('km/h',word('kilometers per hour','kilómetros por hora'))
    .replaceAll('mi/h',word('miles per hour','millas por hora'))
    .replaceAll('y/x',word('Y divided by X','ye entre equis'))
    .replaceAll('Bh',word('B times H','be por hache'))
    .replace(/\blwh\b/g,word('L times W times H','ele por doble u por hache'))
    .replace(/\bmx\b/g,word('M times X','eme por equis'))
    .replace(/\bkx\b/g,word('K times X','ka por equis'))
    .replace(/\b([ABC])\((?=[−\d])/g,'$1 (')
    .replace(/\(([−\d./]+),\s*([−\d./]+)\)/g,word(' point $1, $2 ',' punto $1, $2 '))
    .replace(/(\d+)°/g,(_,n)=>n+(n==='1'?word(' degree',' grado'):word(' degrees',' grados')))
    .replaceAll('°',word(' degrees ',' grados '))
    .replace(/(\d+(?:\.\d+)?(?:\/\d+)?|π)\s+(mm|cm|dm|m|km|kg|g|mL|L|yd|ft|lb|oz|min)([²³]?)(?![\p{L}\p{N}])/gu,(_,n,u,power)=>{
      const one=n==='1';
      let name=units[u][i];
      if(!one) name=!es&&u==='ft'?'feet':name+'s';
      if(power)name=es?name+(power==='²'?' cuadrado':' cúbico')+(one?'':'s'):(power==='²'?'square ':'cubic ')+name;
      return (one&&es?(['yd','oz'].includes(u)?'una':'un'):n)+' '+name;
    })
    .replace(/\b(\d+)\/(\d+)\b/g,'$1'+word(' over ',' sobre ')+'$2')
    .replace(/(\d)([xkntb])\b/g,'$1'+word(' times ',' por ')+'$2')
    .replace(/\by(?=\s*[=<>≤≥\/]|-axis|-intercept)/g,word('Y','ye'))
    .replace(/\bx\b/g,word('X','equis'))
    .replace(/\bABC\b/g,word('A B C','a, be, ce'))
    .replace(/\bAB\b/g,word('A B','a, be'))
    .replaceAll('π',word(' pi ',' pi '))
    .replaceAll('√',word(' square root of ',' raíz cuadrada de '))
    .replaceAll('²',word(' squared ',' al cuadrado '))
    .replaceAll('³',word(' cubed ',' al cubo '))
    .replace(/([⁻⁰¹⁴⁵⁶⁷⁸⁹]+)/g,(_,v)=>word(' to the power of ',' elevado a ')+[...v].map(c=>c==='⁻'?word('negative ','menos '):'⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join('')+' ')
    .replaceAll('≤',word(' is less than or equal to ',' es menor o igual que '))
    .replaceAll('≥',word(' is greater than or equal to ',' es mayor o igual que '))
    .replaceAll('<',word(' less than ',' menor que '))
    .replaceAll('>',word(' greater than ',' mayor que '))
    .replaceAll('≠',word(' does not equal ',' es distinto de '))
    .replaceAll('[',word(' open bracket ',' abre corchete '))
    .replaceAll(']',word(' close bracket ',' cierra corchete '))
    .replaceAll('(',word(' open parenthesis ',' abre paréntesis '))
    .replaceAll(')',word(' close parenthesis ',' cierra paréntesis '))
    .replace(/−(?=[0-9Xπ])/g,word(' negative ',' menos '));
  s=arithmeticSpeech(s,locale)
    .replace(/\b(\d+)\.(\d+)/g,(_,n,tail)=>n+word(' point ',' punto ')+[...tail].map(v=>digits[i][v]).join(' '))
    .replace(/\b\d{4,9}\b/g,n=>placeSpeech(Number(n).toLocaleString('en-US'),locale))
    .replace(/%/g,word(' percent',' por ciento'));
  if(!es)s=s
    .replace(/\b([Aa]) (\d+) dollars and (\d+) cents (withdrawal|transfer|deposit|payment)/g,'$1 $4 of $2 dollars and $3 cents')
    .replace(/\b([Aa]) (\d+) dollars (?=[a-z])/g,'$1 $2-dollar ')
    .replace('an 8 centimeters by 6 centimeters rectangle','a rectangle measuring eight centimeters by six centimeters')
    .replace('3 over 4 liters','three fourths of a liter')
    .replace('3 over 4 meters','three fourths of a meter')
    .replace('3 over 4 L','three fourths of a liter')
    .replace('X- and y-axes','X and Y axes');
  return s.replace(/\b(point|punto)\s+\1\b/gi,'$1').replace(/\s+([,.;?])/g,'$1').replace(/\s+/g,' ').trim();
}
