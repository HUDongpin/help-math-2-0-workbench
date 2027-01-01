import {useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {LegacyExitPrompt} from '../../components/legacy-exit-prompt';
import {LegacyResumePrompt} from '../../components/legacy-resume-prompt';
import type {WholeLessonResumePromptVisualEvidence} from '../../lib/whole-lesson-player-descriptor';

const evidence: WholeLessonResumePromptVisualEvidence = {
  kind: 'source-derived-ffdec-static-nested-timeline', asset: '/synthetic-unused.png',
  assetSha256: '0'.repeat(64), manifestPath: 'synthetic-fixture', manifestSha256: '0'.repeat(64),
  sourceAnimationId: 'synthetic-resume-focus-fixture', sourceSwfSha256: '0'.repeat(64),
  sourceCharacterId: 1, sourceInstanceName: 'synthetic', rootFrame: 1, localFrame: 1,
  exporterCanvas: {width: 800, height: 600}, rootCompositionOffset: {x: 0, y: 0},
  sourceEnglishText: 'Synthetic focus test only', spanishTranslationSupplied: false,
  runtimeAuthority: 'static-structural-candidate-original-runtime-not-established',
};

function Fixture() {
  // Focus after decisions belongs to the production hosts: cancelExit in
  // LegacyResponsiveLessonShell and finishResumeDecision in G4L3WholeLessonPlayer.
  // This isolated fixture models those callbacks; it is not a whole-host test.
  const exitTrigger = useRef<HTMLButtonElement>(null);
  const lessonHeading = useRef<HTMLHeadingElement>(null);
  const [dialog, setDialog] = useState<'exit' | 'resume' | 'available' | null>(null);
  const [removeTrigger, setRemoveTrigger] = useState(false);
  const [decisions, setDecisions] = useState<string[]>([]);
  const close = (decision: string) => {setDecisions(values => [...values, decision]);setDialog(null);};
  return <>
    <h1 ref={lessonHeading} tabIndex={-1}>Synthetic lesson keyboard fixtures</h1>
    <p>No source, audio or acceptance evidence is produced.</p>
    <button ref={exitTrigger} onClick={() => setDialog('exit')}>Open exit</button>
    <button onClick={() => setDialog('resume')}>Open resume</button>
    {!removeTrigger && <button onClick={() => setDialog('available')}>Open available resume</button>}
    <button onClick={() => {setRemoveTrigger(true);setDialog(null);}}>Remove opener and close</button>
    <button onClick={() => close('outside')}>Outside decision</button>
    {dialog === 'exit' && <LegacyExitPrompt authoredStage={{width: 800, height: 600}}
      id="synthetic-exit" locale="en" onCancel={() => {
        close('stay');
        requestAnimationFrame(() => exitTrigger.current?.focus());
      }} onConfirmExit={() => close('exit')} />}
    {(dialog === 'resume' || dialog === 'available') && <LegacyResumePrompt evidence={evidence}
      lessonControlsRemainAvailable={dialog === 'available'} locale="en" resumePage={2}
      onContinue={() => {
        close('continue');
        requestAnimationFrame(() => lessonHeading.current?.focus({preventScroll: true}));
      }} onStartAtBeginning={() => {
        close('beginning');
        requestAnimationFrame(() => lessonHeading.current?.focus({preventScroll: true}));
      }} />}
    <output aria-label="Decisions">{decisions.join(',')}</output>
  </>;
}
createRoot(document.getElementById('root')!).render(<Fixture />);
