import {notFound} from 'next/navigation';
import {isLocale} from '@/content';
import {TexasCatalog} from '@/components/texas-study/catalog';
import {StudyPlayer} from '@/components/texas-study/player';
import {texasReleaseEnabled} from '@/lib/texas-release-access';
import {getTexasRelease} from '@/lib/texas-release.server';
import {studyCards,studyLesson} from '@/lib/texas-study-data.server';
import {gradeHref,unitHref} from '@/lib/texas-study';

export const dynamic='force-dynamic';
export const metadata={title:'Texas TEKS · HELP Math',robots:{index:false,follow:false}};

export default async function TexasPage({params,searchParams}:{
  params:Promise<{locale:string;segments?:string[]}>;
  searchParams:Promise<{part?:string|string[]}>;
}){
  const {locale,segments=[]}=await params;
  if(!texasReleaseEnabled()||!isLocale(locale))notFound();
  const pilot=getTexasRelease();
  const cards=studyCards(pilot);
  const path=['/texas',...segments].join('/');
  const {part}=await searchParams;
  if(segments.length===3){
    const card=cards.find(c=>c.href===path);
    if(!card)notFound();
    const lesson=studyLesson(pilot,cards,card);
    if(part!==undefined&&(typeof part!=='string'||!/^[1-9]\d?$/.test(part)||Number(part)>lesson.step.questions.length+2))notFound();
    return <div data-study-step={card.id}><StudyPlayer key={card.id} lesson={lesson} locale={locale}
      requestedPage={part?Number(part)-1:undefined}/></div>;
  }
  if(part!==undefined||segments.length>2)notFound();
  const selected=cards.find(c=>segments.length===1?gradeHref(c.grade)===path:unitHref(c.unit)===path);
  if(segments.length&&!selected)notFound();
  return <TexasCatalog cards={cards} locale={locale} grade={selected?.grade} unit={segments.length===2?selected?.unit:undefined}/>;
}
