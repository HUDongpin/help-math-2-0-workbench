import {strict as assert} from 'node:assert';
import test from 'node:test';
import {arithmeticSpeech,decimalSpeech,fractionSpeech,gradeFourSpeech,patternSpeech,speechKey,timeDataSpeech} from './narrate.mjs';

test('4-04 distinguishes letters in rules, conjunctions and money in both languages',()=>{
  assert.equal(patternSpeech('y = x × 8 y 3 × n + 2','es'),'ye es igual a equis por 8 y 3 por ene más 2');
  assert.equal(patternSpeech('Use b for the beads and r for $14.','en'),'Use B for the beads and R for 14 dollars.');
  assert.equal(patternSpeech('La letra r y la letra b, con $8.','es'),'La letra erre y la letra be, con 8 dólares.');
  assert.equal(patternSpeech('Use y = x + 3.','en'),'Use Y equals X plus 3.');
  assert.equal(patternSpeech('En la posición n, escribe la ecuación.','es'),'En la posición ene, escribe la ecuación.');
  assert.equal(patternSpeech('El total, t.','es'),'El total, te.');
});

test('4-02 keeps hundredths, fraction units and decimal points distinct',()=>{
  assert.equal(decimalSpeech('6/10 and 0.65.','en'),'six tenths and zero point six five.');
  assert.equal(decimalSpeech('3/10 y 43/100.','es'),'tres décimos y cuarenta y tres centésimos.');
  assert.equal(decimalSpeech('1/10, 1/100','es'),'un décimo, un centésimo');
  assert.equal(decimalSpeech('32.00 − 7.68','en'),'thirty-two point zero zero minus seven point six eight');
  assert.equal(decimalSpeech('2.54 y 2.60','es'),'dos punto cinco cuatro y dos punto seis cero');
});
test('4-02 speaks money, thousands and named points without reading punctuation',()=>{
  assert.equal(decimalSpeech('$0.36 and $1','en'),'36 cents and one dollar');
  assert.equal(decimalSpeech('$8.57','es'),'8 dólares y 57 centavos');
  assert.equal(decimalSpeech('5,143 y 3,892','es'),'cinco mil ciento cuarenta y tres y tres mil ochocientos noventa y dos');
  assert.equal(decimalSpeech('Marca P cuatro pasos y Q dos.','es'),'Marca el punto pe, cuatro pasos y el punto cu, dos.');
  assert.equal(decimalSpeech('0.4 < 0.43','en'),'zero point four less than zero point four three');
});

test('intervals, times and customary units keep their meaning in both locales',()=>{
  assert.equal(timeDataSpeech('9:45 a.m.','en'),'nine forty-five in the morning.');
  assert.equal(timeDataSpeech('9:45 a. m.','es'),'nueve y cuarenta y cinco de la mañana.');
  assert.equal(timeDataSpeech('10:05','en'),'ten oh five');
  assert.equal(timeDataSpeech('10:00','es'),'diez en punto');
  assert.equal(timeDataSpeech('100 mL, 1 lb, 4 lb, 8 L','en'),'one hundred milliliters, one pound, four pounds, eight liters');
  assert.equal(timeDataSpeech('100 mL, 1 lb, 4 lb, 8 L','es'),'cien mililitros, una libra, cuatro libras, ocho litros');
  assert.equal(timeDataSpeech('2006','es'),'dos mil seis');
  assert.equal(timeDataSpeech('Water reaches the third 100 mL mark above 0 in a measuring cup.','en'),
    'On a measuring cup, each space is one hundred milliliters. The water reaches the third mark above zero.');
  assert.match(timeDataSpeech('A scale points to the fourth 1 lb mark above 0 for a bag.','en'),
    /each space is one pound.*fourth mark above zero/);
});

test('picture-graph narration reads the key and counts symbols without answering the problem',()=>{
 assert.equal(timeDataSpeech('Each ● means 2 books. Fiction ●●●●, science ●●●, art ●●.','en'),
   'Each dot means 2 books. Fiction four dots, science three dots, art two dots.');
 assert.equal(timeDataSpeech('Cada ● representa 2 libros. Ficción ●●●●, ciencias ●●●, arte ●●.','es'),
   'Cada punto representa 2 libros. Ficción cuatro puntos, ciencias tres puntos, arte dos puntos.');
});

test('Grade 3 fractions are spoken with their original numerators and denominators',()=>{
  assert.equal(fractionSpeech('1/2, 1/3, 1/4, 1/6, 1/8','en'),'one half, one third, one fourth, one sixth, one eighth');
  assert.equal(fractionSpeech('1/2, 1/3, 1/4, 1/6, 1/8','es'),'un medio, un tercio, un cuarto, un sexto, un octavo');
  assert.equal(fractionSpeech('1/2 + 1/2 = 2/2','en'),'one half plus one half equals two halves');
  assert.equal(fractionSpeech('2/3 = 4/6','es'),'dos tercios es igual a cuatro sextos');
  assert.equal(fractionSpeech('3/4 > 3/8','en'),'three fourths is greater than three eighths');
  assert.equal(fractionSpeech('3/8 < 3/4','es'),'tres octavos es menor que tres cuartos');
  assert.equal(fractionSpeech('El punto P representa 5/8.','es'),'El punto pe representa cinco octavos.');
  assert.match(fractionSpeech('Usa < o > y explica.','es'),/signo menor que o el signo mayor que/);
  for(const f of ['1/0','1/5','9/8'])assert.throws(()=>fractionSpeech(f,'en'));
});

test('a standalone meter unit expands but the m in más stays intact',()=>{
  assert.equal(speechKey(['12 m.'],'es'),speechKey(['12 metros.'],'es'));
  assert.equal(speechKey(['12 m.'],'en'),speechKey(['12 meters.'],'en'));
  for(const n of [82,95,187]){
    assert.notEqual(speechKey([n+' más'],'es'),speechKey([n+' metrosás'],'es'));
    assert.notEqual(speechKey([n+' más'],'es'),speechKey([n+' metrosas'],'es'));
  }
});

test('spoken counts agree with the objects, including repeated measurements',()=>{
  assert.equal(arithmeticSpeech('536 millas el sábado y 319 el domingo.','es'),
    'quinientas treinta y seis millas el sábado y trescientas diecinueve el domingo.');
  assert.equal(arithmeticSpeech('600 semillas, vende 238 y compra 95 más.','es'),
    'seiscientas semillas, vende doscientas treinta y ocho y compra 95 más.');
  assert.equal(arithmeticSpeech('31 calcetines y 101 botones.','es'),'treinta y un calcetines y ciento un botones.');
  assert.equal(arithmeticSpeech('1 auto','es'),'un auto');
});

test('equation placeholders and the name of an L shape remain audible in both languages',()=>{
  assert.equal(arithmeticSpeech('7 × □ = 56','en'),'7 times box equals 56');
  assert.equal(arithmeticSpeech('56 ÷ □ = 8','es'),'56 entre casilla es igual a 8');
  assert.equal(arithmeticSpeech('Divide la L en dos rectángulos.','es'),'Divide la ele en dos rectángulos.');
  assert.equal(arithmeticSpeech('Split the remaining L into two rectangles.','en'),'Split the remaining L shape into two rectangles.');
  assert.equal(speechKey(['9 cm de ancho'],'es'),speechKey(['9 centímetros de ancho'],'es'));
});

test('Grade 4 voice scripts distinguish grouped quantities, degrees and the two smaller areas',()=>{
  assert.equal(gradeFourSpeech('4,218 ÷ 6','en'),'four thousand two hundred eighteen divided by 6');
  assert.equal(gradeFourSpeech('2,306 × 4','es'),'dos mil trescientos seis por 4');
  assert.equal(gradeFourSpeech('125°','es'),'125 grados');
  assert.equal(gradeFourSpeech('1°','en'),'1 degree');
  assert.match(gradeFourSpeech('divide el área en 1,200, 40 y 8.','es'),/otra de cuarenta y otra de ocho/);
});

test('local coin amounts, notes and operation signs are spoken as math',()=>{
  assert.equal(arithmeticSpeech('two $1 bills','en'),'two one-dollar bills');
  assert.equal(arithmeticSpeech('dos billetes de $1','es'),'dos billetes de un dólar');
  assert.equal(arithmeticSpeech('287¢ = $2.87','en'),'287 cents equals 2 dollars and 87 cents');
  assert.equal(arithmeticSpeech('27 × 4','es'),'27 por 4');
  assert.equal(arithmeticSpeech('20×4+7×4','en'),'20 times 4 plus 7 times 4');
  assert.equal(arithmeticSpeech('457 − 95','es'),'457 menos 95');
});
