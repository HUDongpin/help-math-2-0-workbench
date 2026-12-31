# Writing the next Texas investigations

Use one maintained module per unit named e.g. `5-01.mjs` here. Export a plain object keyed by the exact step code from progression.tsv, no imports. Use the example structure below. A pair is a string 'English|Español' (exactly one vertical bar). Optionally use a language-neutral string for a purely mathematical choice or table cell like '3 × 5'. Do not use | to mean absolute value. No whitespace around the separator. Use math glyphs (× ÷ − √ ² ³ ≤ ≥ π) and US decimals in both languages. Prefer natural, concise speech to notation in narration and prompts. Say "per" in prose. No markdown, HTML or SSML.

```js
export default {
  '5.2A': {
    short:'Name the places|Nombra las posiciones',
    terms:[
      ['Thousandth|Milésimo','One of a thousand equal parts of a whole.|Una de mil partes iguales de una unidad.'],
      ['...|...','...|...']
    ],
    cues:['...|...', '...|...', '...|...'],
    board:[
      ['Number|Número','Tenths|Décimos','Thousandths|Milésimos'],
      ['0.402','4','2'],
      ['0.309','?','?']
    ],
    build:[['Tenths in 0.309|Décimos en 0.309',3],['Thousandths in 0.309|Milésimos en 0.309',9]],
    reason:['Which sum matches 0.309?|¿Cuál suma equivale a 0.309?', '0.3 + 0.009', '0.3 + 0.09', '0.03 + 0.009', 'Keep the zero in its place.|Conserva el cero en su lugar.', '...|...'],
    warmups:[ ['...|...','...|...','...|...','...|...','...|...','...|...'], [/* same structure */] ],
    checks:[ [/* same structure */], [/* same structure */] ],
    model:'...|...',
    task:'...|...',
    fields:[['...|...',5],['...|...',1]],
    why:'...|...',
    rubric:'...|...'
  }
};
```
- Both **terms** are specific vocabulary pairs [word, child-friendly definition]. Three short **cues** narrate the lab, each one sentence or two short ones. Introduce a specific situation, model a method, ask the learner to finish and justify. No talk about the UI unless accurate.
- The **board** is a real table of mathematical data, header row and 1–6 data rows, 2–5 columns, rectangular. Fill gaps with literal '?' in row-major order matching **build** numeric fields (1–6). Include all needed givens, no answer leaks. Learners type into these gaps, then choose an explanation. Use a meaningful representation, equation table, values or diagram data specific to the content. Tell me if an additional diagram is essential. The **reason** and 4 questions all use [prompt, CORRECT, wrong, wrong, non-giveaway hint, why]. The compiler varies choice order. Ensure the correct answer is unique. Use meaningful distractors. Test mathematical thinking with explanations and error analysis.
- The two **warmups** are new exercises specific to TEKS or its prerequisites. They are independent, not claimed from a legacy bank. The two **checks** follow the existing bilingual shared situation in checks-34/56/78.tsv, displayed above BOTH checks. Resolve its actual task and go deeper. Prompts should stand alone with this context. Ensure old data is correct, report any errata. Do not ask "Which is correct?" without an actual question. Multiple choice and models should teach rather than echo answers.
- **model** is a specific teacher demonstration and question for this step. **task** is a *new*, self-contained, independent transfer problem with 1-6 unambiguous numeric **fields** [paired label, actual number]. Ask for oral or paper work too, especially for qualitative objectives. **why** gives the full worked solution, **rubric** names evidence/likely misconception and an actionable teacher follow-up. Avoid selecting A/B/C by artificial numeric codes. All numeric fields accept signed whole numbers, decimals up to six places, simple fractions. Prefer exact finite values within ±9,999,999,999 with at most six decimal places. Specify rounding when needed and avoid near-tie ambiguity. Use fictional scenarios and stated rates for financial education. No personal advice. Choose student-friendly, idiomatic EN / US Spanish, age appropriate, aligned to standards.tsv. Use explicit, concrete math, units, labels, and situations. No copy-paste template filler.
- Test each file with `node curriculum/texas/pilot/expansion/validate.mjs 5-01` after the coordinator supplies it. Review work on both languages, solve independently. Preserve existing work. Only the coordinator integrates, changes shared files, builds, narrates and runs browsers.
