/** Independent practice, never a lesson placement or an assessment record. */
export type PracticeMode = 'stories' | 'line' | 'daily';
type Pair = readonly [english: string, spanish: string];

export const PRACTICE_SCENES = {
  dive: {
    title: ['Below sea level', 'Bajo el nivel del mar'],
    alt: [
      'Sea level is 0 m. Each mark is one meter. The submarine is three marks below the surface.',
      'El nivel del mar es 0 m. Cada marca vale un metro. El submarino está tres marcas por debajo.',
    ],
    unit: ' m',
  },
  temperature: {
    title: ['At the ski cabin', 'En la cabaña de esquí'],
    alt: [
      'The thermometer has one-degree marks. The red line ends three marks below zero.',
      'Cada marca del termómetro indica un grado. La línea roja termina tres marcas bajo cero.',
    ],
    unit: ' °C',
  },
  elevator: {
    title: ['The elevator ride', 'En el ascensor'],
    alt: [
      'The lobby is floor 0. The elevator is two floors below the lobby.',
      'El vestíbulo está en el piso 0. El ascensor está dos pisos más abajo.',
    ],
    unit: '',
  },
} as const;

export type Scene = keyof typeof PRACTICE_SCENES;
export type StoryProblem = Readonly<{
  id: string;
  scene: Scene;
  skill: 'signed-position' | 'distance-to-zero' | 'signed-change';
  level: 1 | 2 | 3;
  prompt: Pair;
  choices: readonly [number, number, number];
  answer: number;
  hint: Pair;
  explanation: Pair;
}>;

// Stable IDs and explicit skills let a future recommender select the very same
// bilingual activity as the practice picker. Locale never changes the math.
export const STORY_PROBLEMS: readonly StoryProblem[] = [
  {
    id: 'dive-position', scene: 'dive', skill: 'signed-position', level: 1,
    prompt: ['The ocean surface is at 0 m. Which number shows the submarine’s position?',
      'La superficie del mar está a 0 m. ¿Qué número indica la posición del submarino?'],
    choices: [3, -3, 0], answer: -3,
    hint: ['Start at 0 m and count down. Which sign means below zero?',
      'Empieza en 0 m y cuenta hacia abajo. ¿Qué signo indica que estás por debajo de cero?'],
    explanation: ['Each mark is one meter. Count down from 0 m to −1 m, −2 m, then −3 m.',
      'Cada marca vale un metro. Desde 0 m baja a −1 m, −2 m y luego −3 m.'],
  },
  {
    id: 'cabin-distance', scene: 'temperature', skill: 'distance-to-zero', level: 2,
    prompt: ['The air is at −3 °C. How many degrees must it warm up to reach 0 °C?',
      'El aire está a −3 °C. ¿Cuántos grados debe subir la temperatura para llegar a 0 °C?'],
    choices: [2, 4, 3], answer: 3,
    hint: ['Count the spaces between −3 and 0. Leave out the starting mark.',
      'Cuenta los espacios entre −3 y 0. No cuentes la primera marca.'],
    explanation: ['From −3 to −2, then −1, then 0. The temperature rises 3 degrees.',
      'De −3 a −2, luego a −1 y a 0. La temperatura sube 3 grados.'],
  },
  {
    id: 'lift-change', scene: 'elevator', skill: 'signed-change', level: 3,
    prompt: ['The elevator starts at −2 and goes up 3 floors. Where does it stop?',
      'El ascensor sale del piso −2 y sube 3 pisos. ¿Dónde se detiene?'],
    choices: [1, -1, 3], answer: 1,
    hint: ['Count the lobby as one of the stops as you move up.',
      'Al subir, recuerda contar el vestíbulo como un piso.'],
    explanation: ['Start at −2. Three steps up take you to −1, 0 and then +1.',
      'Desde −2, sube tres pisos. Pasas por −1 y 0 y llegas a +1.'],
  },
  {
    id: 'cabin-position', scene: 'temperature', skill: 'signed-position', level: 1,
    prompt: ['What temperature does the thermometer show?',
      '¿Qué temperatura marca el termómetro?'],
    choices: [0, 3, -3], answer: -3,
    hint: ['Find the top of the red line. Is it above or below 0 °C?',
      'Busca el extremo superior de la línea roja. ¿Está por encima o por debajo de 0 °C?'],
    explanation: ['Three marks below zero represent −3 °C.',
      'Tres marcas bajo cero representan −3 °C.'],
  },
  {
    id: 'lift-distance', scene: 'elevator', skill: 'distance-to-zero', level: 2,
    prompt: ['The elevator is at −2. How many floors up is the lobby at 0?',
      'El ascensor está en −2. ¿Cuántos pisos debe subir para llegar al vestíbulo en 0?'],
    choices: [2, 1, 3], answer: 2,
    hint: ['Start on floor −2. Count each move up, not the floor you start on.',
      'Empieza en el piso −2. Cuenta cada subida sin contar el piso inicial.'],
    explanation: ['One floor up reaches −1. Another reaches 0. That makes 2 floors.',
      'Subes un piso hasta −1 y otro hasta 0. Son 2 pisos.'],
  },
  {
    id: 'dive-change', scene: 'dive', skill: 'signed-change', level: 3,
    prompt: ['The submarine starts at −3 m. It rises 2 m. What is its new position?',
      'El submarino parte de −3 m y sube 2 m. ¿Cuál es su nueva posición?'],
    choices: [-5, -1, 1], answer: -1,
    hint: ['Move two marks toward the surface. Do you reach 0 m?',
      'Avanza dos marcas hacia la superficie. ¿Llegas a 0 m?'],
    explanation: ['One meter up takes you to −2 m. Another takes you to −1 m, still below the surface.',
      'Subes un metro hasta −2 m y otro hasta −1 m. Aún estás bajo la superficie.'],
  },
  {
    id: 'lift-position', scene: 'elevator', skill: 'signed-position', level: 1,
    prompt: ['The lobby is floor 0. Which floor is the fox on?',
      'El vestíbulo está en el piso 0. ¿En qué piso está el zorro?'],
    choices: [2, -2, -1], answer: -2,
    hint: ['Look below the lobby and count one floor at a time.',
      'Mira debajo del vestíbulo y cuenta un piso a la vez.'],
    explanation: ['The first floor below the lobby is −1. The next is −2.',
      'El primer piso debajo del vestíbulo es −1. El siguiente es −2.'],
  },
  {
    id: 'dive-distance', scene: 'dive', skill: 'distance-to-zero', level: 2,
    prompt: ['How far must the submarine rise to reach the surface?',
      '¿Cuántos metros debe subir el submarino para llegar a la superficie?'],
    choices: [2, 1, 3], answer: 3,
    hint: ['Count the spaces from the yellow dot up to 0 m. Each space is one meter.',
      'Cuenta los espacios desde el punto amarillo hasta 0 m. Cada espacio vale un metro.'],
    explanation: ['The position is −3 m. The distance to 0 m is 3 m.',
      'La posición es −3 m. La distancia hasta 0 m es de 3 m.'],
  },
  {
    id: 'cabin-change', scene: 'temperature', skill: 'signed-change', level: 3,
    prompt: ['It is −3 °C. The sun warms the air by 5 degrees. What is the new temperature?',
      'La temperatura es de −3 °C y sube 5 grados con el sol. ¿Cuál es la nueva temperatura?'],
    choices: [-2, 2, 5], answer: 2,
    hint: ['First count up to zero. How many of the five steps are left?',
      'Primero sube hasta cero. ¿Cuántos de los cinco pasos te quedan?'],
    explanation: ['Three degrees take you to 0 °C. Two more take you to +2 °C.',
      'Tres grados te llevan a 0 °C. Dos más te llevan a +2 °C.'],
  },
];

export function practiceMode(value?: string): PracticeMode {
  return value === 'line' || value === 'daily' ? value : 'stories';
}

// Calendar dates, including short/long days at a daylight saving transition.
export function localPracticeDay(now: Date): number {
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86_400_000;
}

export function dailyProblem(day: number) {
  return STORY_PROBLEMS[((day % STORY_PROBLEMS.length) + STORY_PROBLEMS.length) % STORY_PROBLEMS.length]!;
}

export type DailyStreak = Readonly<{lastDay: number; days: number}>;

export function readDailyStreak(value: string | null, today: number): DailyStreak | null {
  if (!value) return null;
  try {
    const data = JSON.parse(value);
    if ((data?.lastDay === today || data?.lastDay === today - 1) &&
      Number.isSafeInteger(data.days) && data.days >= 1 && data.days <= data.lastDay + 1) {
      return {lastDay: data.lastDay, days: data.days};
    }
  } catch {
    // An invalid local counter must not prevent the student from practicing.
  }
  return null;
}

export function solveDailyChallenge(previous: DailyStreak | null, today: number): DailyStreak {
  if (previous?.lastDay === today) return previous;
  return {lastDay: today, days: previous?.lastDay === today - 1 ? previous.days + 1 : 1};
}

/**
 * Credits a solved challenge to the day it was shown, even when local midnight
 * has passed since. A newer day already saved by another tab is never replaced.
 */
export function recordDailyCompletion(
  stored: string | null, memory: DailyStreak | null, day: number, today: number,
): DailyStreak {
  const newest = readDailyStreak(stored, today);
  if (newest && newest.lastDay > day) return newest;
  const previous = memory?.lastDay === day ? memory : readDailyStreak(stored, day) ?? memory;
  return solveDailyChallenge(previous, day);
}

/** One transparent follow-up rule. No model, learner profile or history is inferred. */
export function followUpProblem(problem: StoryProblem, neededHelp: boolean): StoryProblem {
  const candidates = STORY_PROBLEMS.filter(candidate => candidate.scene !== problem.scene);
  const start = STORY_PROBLEMS.indexOf(problem) + 1;
  const order = [...STORY_PROBLEMS.slice(start), ...STORY_PROBLEMS.slice(0, start)];
  if (neededHelp) {
    return order.find(candidate => candidate.skill === problem.skill && candidate.scene !== problem.scene)!;
  }
  return order.find(candidate => candidate.level === problem.level % 3 + 1 && candidate.scene !== problem.scene)
    ?? candidates[0]!;
}
