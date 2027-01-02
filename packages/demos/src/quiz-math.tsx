import React from 'react';

// These seven prompts and answer labels accompany the reviewed place-value
// readings. Both banks use the same source item numbers, regardless of draw.
type Item = {prompt: string; choices: string[]; columns?: boolean; top?: number};
function itemFor(n: number, es: boolean): Item | undefined {
  const t = (en: string, spanish: string) => es ? spanish : en;
  if (n >= 4 && n <= 6) {
    const en = ['four thousand three hundred ten','forty-two thousand two hundred forty-one','fifty-five thousand five hundred fifty-one'];
    const sp = ['cuatro mil trescientos diez','cuarenta y dos mil doscientos cuarenta y uno','cincuenta y cinco mil quinientos cincuenta y uno'];
    return {prompt: es ? `¿Qué opción muestra ${sp[n-4]} en forma ampliada, con un término por cada dígito distinto de cero?`
      : `Which choice shows ${en[n-4]} in expanded form, with a separate term for each nonzero digit?`,
      choices: [['4,000 + 310','400 + 300 + 10','4,000 + 300 + 10','4,000 + 310 + 10'],
        ['4,000 + 200 + 40 + 1','40,000 + 200 + 40 + 1','40,000 + 2,000 + 200 + 40 + 1','42,000 + 2,000 + 200 + 40 + 1'],
        ['5,000 + 500 + 50 + 1','5,500 + 500 + 50 + 1','5,000 + 5,000 + 500 + 50 + 1','50,000 + 5,000 + 500 + 50 + 1']][n-4], columns:false, top:235};
  }
  if (n===11) return {
    prompt: es?'¿Qué número es mayor que 432?':'Which number is greater than 432?',
    choices: es ? ['cuarenta y dos','cuatrocientos treinta y dos','cuatrocientos','quinientos treinta y dos']
      : ['forty-two','four hundred thirty-two','four hundred','five hundred thirty-two'], columns:false,
  };
  if (n === 14) return {prompt: t('Which number is less than 15,015?', '¿Qué número es menor que 15,015?'), choices: ['14,515', '15,515', '15,526', '15,615']};
  if (n === 19) return {prompt: t('What is 28,372 rounded to the nearest ten?', 'Redondea 28,372 a la decena más cercana.'), choices: ['28,000', '28,300', '28,370', '28,400']};
  if (n === 20) return {prompt: t('What is 33,512 rounded to the nearest thousand?', 'Redondea 33,512 al millar más cercano.'), choices: ['30,000', '33,000', '34,000', '34,500']};
}

function lines(text: string) {
  const result = [''];
  for (const word of text.split(' ')) {
    const last = result.length - 1;
    if (result[last].length + word.length > 52) result.push(word);
    else result[last] += (result[last] ? ' ' : '') + word;
  }
  return result;
}

export function reviewedQuizDrawing(id: string, swf: string, n: number, es: boolean) {
  const source = id === 'course-g03-l01-fq-002'
    ? '8b2642a760cbe301f629fe5f66b88f551cb06944a3d4d2cd9c5125cc42e009f0'
    : id === 'course-g03-l01-fq-003'
      ? '0c05c6d63f3ab70c59757000b63fba1dada801210bef7f6486c0fbe0521148fe'
      : null;
  if (!source) return null;
  if (source !== swf) throw new Error('Quiz source changed for ' + id);
  const item = itemFor(n, es);
  if (!item) return null;
  const grid = item.columns ?? true;
  const top = item.top ?? 219;
  const step = grid ? 105 : 71;
  return <svg role="group" aria-label={item.prompt} lang={es ? 'es' : 'en'} viewBox="0 0 800 600"
    data-math-quiz-item={n} data-math-language={es ? 'es' : 'en'}
    style={{display: 'block', width: '100%', height: '100%', background: '#b8d8f7'}}
    fill="#143857" fontFamily="Arial, sans-serif">
    <rect x="18" y="20" width="764" height="560" rx="22" fill="#f8fcff"/>
    <text fontWeight="bold" fontSize="24" data-quiz-prompt="true">
      {lines(item.prompt).map((line, i) => <tspan x="45" y={62 + i*31} key={i}>{line}</tspan>)}
    </text>
    {item.choices.map((value, i) => {
      const id = 'ABCD'[i];
      const x = grid ? 73 + i%2 * 370 : 85;
      const y = top + Math.floor(i/(grid ? 2 : 1)) * step;
      return <g key={id} data-quiz-alternative={id} transform={`translate(${x} ${y})`}>
        <circle r="22" fill="#ffce58" stroke="#aa620c" strokeWidth="1.6"/>
        <text y="8" fontSize="24" fontWeight="bold" textAnchor="middle">{id}</text>
        <text x="41" y="9" fontSize="26">{value}</text>
      </g>;
    })}
  </svg>;
}
