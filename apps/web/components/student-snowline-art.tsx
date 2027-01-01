import {LEARNING_SECTIONS} from '@/lib/learning-platform-sample-data';

// Fixed artwork from the approved Snowline design. The surrounding control
// supplies the localized accessible name for each decorative illustration.
const illustrations = {
  portrait: {
    viewBox: '0 0 56 56',
    image: (
      <>
        <circle cx="28" cy="28" r="28" fill="#ffdda4" />
        <path d="M13 50Q14 39 9 35Q2 22 12 16Q12 6 27 6Q47 6 45 22Q53 31 44 39L44 50Z" fill="#452841" />
        <circle cx="38" cy="11" r="9" fill="#452841" />
        <path d="M11 50Q24 32 45 49Q28 63 11 50" fill="#3870c9" />
        <path d="M23 36H33V43Q28 50 23 43" fill="#cd7851" />
        <ellipse cx="28" cy="27" rx="14" ry="15.5" fill="#f5ac72" />
        <path d="M12 27Q11 9 28 10Q46 8 43 28Q37 26 34 15Q27 23 13 22Z" fill="#452841" />
        <path d="M16 25L14 32M41 25L42 32" stroke="#f5ac72" strokeWidth="5" strokeLinecap="round" />
        <ellipse cx="22" cy="28" rx="1.5" ry="2.3" fill="#3d2437" />
        <ellipse cx="34" cy="28" rx="1.5" ry="2.3" fill="#3d2437" />
        <path d="M25 34Q28 37 31 34" fill="none" stroke="#743132" strokeWidth="1.7" strokeLinecap="round" />
        <path d="M14 15Q24 1 40 13" stroke="#fd7350" strokeWidth="3" fill="none" strokeLinecap="round" />
        <circle cx="41" cy="14" r="3" fill="#ffba50" />
      </>
    ),
  },
  sun: {
    viewBox: '0 0 48 48',
    image: (
      <>
        <g stroke="#ffad27" strokeWidth="3.6" strokeLinecap="round">
          <path d="M24 3V7M24 41V45M3 24H7M41 24H45M9 9L12 12M36 36L39 39M9 39L12 36M36 12L39 9" />
        </g>
        <circle cx="24" cy="24" r="13.3" fill="#ffac2f" />
        <circle cx="23.5" cy="22.8" r="12.1" fill="#ffd348" />
        <path d="M19.5 20.7V23M28 20.7V23M20 27Q24 31 28 27" stroke="#744124" strokeWidth="2.1" strokeLinecap="round" fill="none" />
      </>
    ),
  },
  fire: {
    viewBox: '0 0 32 32',
    image: (
      <>
        <path d="M16 30Q1 29 5 15Q6 12 10 9Q9 15 12 15Q17 8 13 1Q23 4 23 15Q26 13 25 10Q36 26 16 30" fill="#f6632f" />
        <path d="M16 30Q7 26 12 19Q13 24 15 22Q19 19 18 14Q28 24 16 30" fill="#ffbc37" />
        <path d="M14 29L18 23Q21 29 16 30" fill="#ffe486" />
      </>
    ),
  },
  star: {
    viewBox: '0 0 32 32',
    image: (
      <>
        <path d="M14 3Q16 -1 18 3L22 10L29 11Q33 12 30 16L25 21L26 28Q26 32 22 30L16 27L9 30Q4 32 5 27L6 20L2 16Q-2 11 4 11L10 10Z" fill="#fa9f1e" />
        <path d="M14 3Q16 -1 18 3L21 10L29 11Q32 12 29 15L23 20L24 27L16 23L7 27L9 19L3 13L11 11Z" fill="#ffd345" />
        <path d="M14 9L16 5" stroke="#fff4ad" strokeWidth="2.7" strokeLinecap="round" />
        <path d="M12 15V17M20 15V17M14 20Q16 22 18 20" stroke="#7e4c1b" strokeWidth="1.9" strokeLinecap="round" fill="none" />
      </>
    ),
  },
  practice: {
    viewBox: '0 0 100 88',
    image: (
      <>
        <g transform="rotate(-13 53 43)">
          <rect x="15" y="17" width="63" height="62" rx="10" fill="#fdad48" stroke="#bd6727" strokeWidth="2" />
          <rect x="21" y="12" width="62" height="61" rx="9" fill="#fffdf4" stroke="#f0b35f" strokeWidth="2" />
          <path d="M30 28H65M30 39H60M30 51H59M30 62H47" stroke="#d5e3e9" strokeWidth="3.3" strokeLinecap="round" />
          <path d="M29 9V18M43 9V18M58 9V18M73 9V18" stroke="#a95d26" strokeWidth="4" strokeLinecap="round" />
        </g>
        <g transform="rotate(32 66 44)">
          <path d="M58 17Q58 12 66 12Q74 12 74 17V65L66 78L58 65Z" fill="#ffca46" stroke="#9e5324" strokeWidth="2" />
          <path d="M58 18Q58 12 66 12Q74 12 74 18V26H58Z" fill="#fd7956" />
          <path d="M58 65H74L66 78Z" fill="#fff4da" />
          <path d="M68 30V61" stroke="#ea8731" strokeWidth="5" />
          <path d="M62 73H70L66 79Z" fill="#5f412f" />
          <path d="M58 26H74" stroke="#fff" strokeWidth="3" />
        </g>
      </>
    ),
  },
  words: {
    viewBox: '0 0 100 88',
    image: (
      <>
        <g transform="rotate(-15 42 41)">
          <rect x="11" y="13" width="55" height="55" rx="9" fill="#9370de" stroke="#6b51ba" strokeWidth="2" />
          <text x="19" y="41" fontWeight="800" fontFamily="Georgia" fontSize="26" fill="white">A</text>
        </g>
        <g transform="rotate(10 63 50)">
          <rect x="32" y="21" width="55" height="55" rx="10" fill="#e4ddff" stroke="#7655c8" strokeWidth="2" />
          <rect x="32" y="18" width="55" height="55" rx="9" fill="#fff" stroke="#8160d6" strokeWidth="2" />
          <text x="60" y="56" textAnchor="middle" fontWeight="700" fontFamily="Georgia" fontSize="33" fill="#7655c8">ñ</text>
        </g>
      </>
    ),
  },
  skills: {
    viewBox: '0 0 100 88',
    image: (
      <>
        <rect x="8" y="46" width="20" height="30" rx="6" fill="#7ad9cd" />
        <rect x="36" y="34" width="20" height="42" rx="6" fill="#37b9ab" />
        <rect x="64" y="20" width="20" height="56" rx="6" fill="#188e80" />
        <path d="M10 31L32 19L44 21L63 6M50 5H64V18" stroke="#197d79" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" />
        <path d="M80 32L85 44L96 46L87 54L89 67L78 61L67 66L69 54L61 45L74 43Z" fill="#ffce46" stroke="#d58a17" strokeWidth="2" />
      </>
    ),
  },
} as const;

export function SnowlineArt({name, className}: {
  name: keyof typeof illustrations;
  className?: string;
}) {
  const {viewBox, image} = illustrations[name];
  return (
    <svg aria-hidden="true" className={className} focusable="false" viewBox={viewBox}>
      {image}
    </svg>
  );
}

// Aligned with LEARNING_SECTIONS, from Introduction through Final Quiz.
const badges = [
  { // Start here
    background: '#dbf0ff',
    ink: '#2562b2',
    image: (
      <>
        <path fill="#88c8ff" d="M2 30L15 5L21 17L25 11L35 30Z" />
        <path d="M10 14L15 5L20 15L15 12Z" fill="#fff" />
        <path d="M16 30L25 11L35 30Z" fill="#5095ff" />
        <path d="M15 7V2L24 4L15 6" stroke="#dc5a3d" strokeWidth="2" fill="#fe8261" />
      </>
    ),
  },
  { // Your world
    background: '#d8f8ed',
    ink: '#14776c',
    image: (
      <>
        <circle cx="18" cy="18" r="14" fill="#7cd0ff" />
        <path d="M7 13Q11 4 20 5L19 11L14 12L12 17L6 17ZM15 19L23 21L19 26L17 31L14 25L11 22ZM26 8L24 16L29 20L31 16Z" fill="#42c299" stroke="#1c9276" strokeWidth="1.25" />
      </>
    ),
  },
  { // Words
    background: '#ece4ff',
    ink: '#7243be',
    image: (
      <>
        <path d="M7 6H27Q33 6 33 13V21Q33 27 26 27H17L8 32L9 27Q3 26 3 21V12Q3 6 7 6Z" fill="#bd9af8" />
        <path d="M11 16H11.1M18 16H18.1M25 16H25.1" stroke="#fff" strokeWidth="4" />
      </>
    ),
  },
  { // Learn it
    background: '#fff3c4',
    ink: '#99551a',
    image: (
      <>
        <path d="M12 24C12 20 6 19 6 13A12 12 0 0 1 30 13C30 19 24 20 24 24Z" fill="#ffcf35" stroke="#df8418" />
        <path d="M16 23L13 14L18 17L23 14L20 23" stroke="#fffbda" strokeWidth="2.4" />
        <path d="M13 26H23M14 30H22M17 33H19" stroke="#765247" strokeWidth="2.5" />
        <path d="M10 10Q12 6 16 6" stroke="#fff8d1" strokeWidth="2.8" />
      </>
    ),
  },
  { // Try it
    background: '#ffebdc',
    ink: '#b74724',
    image: (
      <>
        <path d="M4 31L6 22L24 4Q26 2 29 5L31 7Q34 9 31 12L13 30Z" fill="#ffb847" />
        <path d="M20 8L28 16L32 11Q34 9 29 5Q26 2 24 4Z" fill="#ff7b62" />
        <path d="M4 31L6 22L13 30Z" fill="#fff8e0" />
        <path d="M19 10L26 17" stroke="#fff5d8" strokeWidth="2.5" />
      </>
    ),
  },
  { // Play it
    background: '#dce9ff',
    ink: '#2d5cbd',
    image: (
      <>
        <g transform="rotate(12 18 18)">
          <rect x="5" y="5" width="26" height="26" rx="6" fill="#90b4ff" />
          <path d="M12 12h.1M24 12h.1M18 18h.1M12 24h.1M24 24h.1" stroke="white" strokeWidth="4.5" />
        </g>
      </>
    ),
  },
  { // Practice
    background: '#e3e1ff',
    ink: '#5754b3',
    image: (
      <>
        <rect x="6" y="6" width="24" height="27" rx="3" fill="#9e99ff" />
        <rect x="9" y="9" width="18" height="21" rx="2" fill="white" stroke="none" />
        <rect x="12" y="3" width="12" height="6" rx="2" fill="#ccc8ff" />
        <path d="M13 19L17 23L24 15" strokeWidth="2.6" />
      </>
    ),
  },
  { // Final quiz
    background: '#ffefcb',
    ink: '#a15f05',
    image: (
      <>
        <path d="M8 7H2Q2 18 11 18M27 7H34Q34 18 25 18M18 22V30M11 31H25" strokeWidth="3" />
        <path d="M8 4H28Q28 23 18 23Q8 23 8 4Z" fill="#ffcb39" />
        <path d="M18 7L20 11L24 11L21 14L22 18L18 16L14 18L15 14L12 11L16 11Z" fill="white" stroke="none" />
      </>
    ),
  },
] as const;

export function SnowlineBadge({index, className}: {
  index: number;
  className?: string;
}) {
  const badge = badges[index];
  if (!badge) return null;
  return (
    <span
      aria-hidden="true"
      className={className}
      style={{backgroundColor: `var(--snowline-badge-bg, ${badge.background})`}}
    >
      <svg
        focusable="false"
        width="58%"
        height="58%"
        viewBox="0 0 36 36"
        stroke={badge.ink}
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        {badge.image}
      </svg>
    </span>
  );
}

/** The student dashboard's picture for a section, or its fallback text. */
export function LessonSectionBadge({className, code, fallback}: {
  className?: string;
  code: string;
  fallback: string | number;
}) {
  const index = LEARNING_SECTIONS.findIndex((step) => step.code === code);
  return index < 0
    ? <span aria-hidden="true" className={className}>{fallback}</span>
    : <SnowlineBadge className={className} index={index} />;
}
