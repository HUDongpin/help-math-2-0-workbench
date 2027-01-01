import type {Localized, PilotClip, PilotQuestion, PilotStep, PilotTopic, Retest} from './texas-pilot';

export type StudyCard = {
  id:string; grade:number; unit:string; unitTitle:Localized; title:Localized;
  objective:Localized; codes:string[]; href:string; revision:string;
};
export const gradeHref = (grade:number) => '/texas/grade-' + grade;
export const unitHref = (unit:string) => gradeHref(Number(unit[0])) + '/unit-' + unit.slice(2);
export const studyKey = (card:Pick<StudyCard,'id'|'revision'>) =>
  'helpmath:texas-study:' + card.id + ':' + card.revision;

type PracticeItem = Pick<PilotQuestion,'id'|'kind'|'prompt'|'choices'|'hint'|'clip'>;
export type StudyLesson = {
  card:StudyCard;
  siblings:StudyCard[];
  prior:StudyCard[];
  lab:PilotTopic['lab'];
  tracks:Record<string,PilotClip>;
  step:Pick<PilotStep,'id'|'revision'|'unit'|'grade'|'codes'|'unitTitle'|'lessonTitle'|'title'|'short'|
    'board'|'terms'|'cues'|'clip'|'prompt'|'concept'> & {
    questions:PracticeItem[];
    retest:Pick<Retest,'id'|'clip'|'prompt'> & {fields:{label:Localized}[]};
  };
};
export type StudyFeedback = {correct:boolean; why?:Localized};
