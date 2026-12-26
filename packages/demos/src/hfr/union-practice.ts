import {MovieClip, type DisplayObject, type Matrix} from './display';
import type {MathLanguage} from './math-corrections';

const ID = 'shared-dat001-l07-p035';

export function paintUnionPractice(c:CanvasRenderingContext2D, o:DisplayObject, lang:MathLanguage, matrix:Matrix) {
  if (o.rtx.page.placement.animationId!==ID) return false;
  const es=lang==='es';
  function label(value:string,x:number,y:number,width:number,size=18,color='#10243b',bold=false) {
    c.font=(bold?'bold ':'')+size+'px Arial, Helvetica, sans-serif';
    c.textAlign='left';c.textBaseline='alphabetic';c.fillStyle=color;
    c.fillText(value,x,y,width);
    return true;
  }
  const {charId:id,parentClip:parent}=o;
  if(id===10 && parent===o.rtx.page_) {
    c.font='bold 21px Arial, Helvetica, sans-serif';
    c.fillStyle='#103f7a';c.textAlign='center';c.textBaseline='alphabetic';
    c.fillText(es?'Predicciones y conclusiones    /    Practica':'Predictions and Conclusions    /    Try It',400,46,685);
    return true;
  }
  if(parent?.charId===216){
    if(parent.frame===205 && parent.childByName('Mc_Popup')?.visible) {
      if(id===12)return label(es?'Ejemplo resuelto':'Worked example',100,101,395,19,'#103f7a',true);
      if(id===18||o.name==='NMHBtn')return true;
    }
    if(id===12) {
      label(es?'En un grupo de 40 personas, 9 andan en bicicleta y 11 conducen un auto.':
        'Of 40 people, 9 ride bicycles and 11 drive cars.',97,101,658,20);
      label(es?'Hay 5 personas que hacen ambas cosas.':'There are 5 people who do both.',97,127,500,20);
      if(!parent.sortedChildren().some(o=>o instanceof MovieClip && o.frame>1 && o.name.startsWith('Mc_Wrong_')))
        label(es?'¿Cuántas hacen al menos una de las dos cosas?':
          'How many do at least one of these activities?',97,153,498,20);
      return label(es?'inferir':'infer',616,128,46,18,'#0637ae');
    }
    if(id===18)return label(es?'inferir':'infer',616,128,46,18,'#0637ae',true);
    // The authored masks reveal these three lines at different times.
    if(id===213)return label(es?'Al menos una actividad = ciclistas + conductores':
      'At least one activity = bicycle riders + drivers',121,269,530,19);
    if(id===215)return label(es?'− personas que hacen ambas cosas':'− people who do both',121,295,405,19);
    if(id===214)return label(es?'9 + 11 − 5 = 15 personas':'9 + 11 − 5 = 15 people',121,335,440,20,'#063f60',true);
  }
  if (parent?.charId===55) {
    // The Venn diagram shows disjoint counts. 50 and 75 include the 25 in both sets.
    if(id===53||id===54)return label(id===53?'25':'50',id===53?271:405,364,30,17, '#10243b',true);
    if(id===52)return label('25',338,344,22,17, '#10243b',true);
    if(id===50)return label(es?'Fútbol americano':'Football',es?248:260,319,es?88:71,14);
    if(id===51)return label(es?'Baloncesto':'Basketball',367,319,85,14);
    if(id===46) {
      label(es?'50 estudiantes juegan al fútbol americano y 75 al baloncesto.':
        '50 students play football and 75 play basketball.',72,135,630,17);
      return label(es?'25 juegan a ambos. ¿Cuántos practican al menos uno de los dos deportes?':
        '25 play both sports. How many students play at least one of these sports?',72,160,631,17);
    }
    if(id===48)return label(es?'Total = fútbol americano + baloncesto − ambos deportes':
      'Total = football players + basketball players − students who play both',72,202,625,17);
    if(id===47)return label(es?'50 + 75 − 25 = 100 estudiantes':'50 + 75 − 25 = 100 students',72,244,600,18,'#063f60',true);
    if(id===45) {
      label(es?'Solo fútbol americano':'Football only',543,292,154,15);
      label('50 − 25 = 25',543,312,154,16,'#063f60',true);
      label(es?'Ambos deportes':'Both sports',543,340,154,15);
      label('25',543,360,154,16,'#063f60',true);
      label(es?'Solo baloncesto':'Basketball only',543,388,154,15);
      label('75 − 25 = 50',543,408,154,16,'#063f60',true);
      label(es?'Cuenta una sola vez a los 25 que practican ambos deportes.':
        'Count the 25 students who play both sports only once.',72,445,631,16);
      return label(es?'Comprobación   25 + 25 + 50 = 100 estudiantes':
        'Check   25 + 25 + 50 = 100 students',72,468,630,16,'#063f60',true);
    }
  }
  if (!es) return false;
  if (id===4||id===5)return label('Más ayuda',642,155,87,16,'#10255a',true);
  if (id===39) {
    // Both help and answer feedback place this text in a button state.
    // The child's own world matrix omits the parent button's transform.
    const {a,b,c:skew,d,tx,ty}=matrix;
    const box=o.localBounds();
    if(!box)return false;
    c.setTransform(a*20,b*20,skew*20,d*20,tx,ty);
    c.textAlign='center';c.textBaseline='middle';c.fillStyle='#112957';c.font='bold 14px Arial, Helvetica, sans-serif';
    c.fillText('Cerrar',(box.xmin+box.xmax)/40-4,(box.ymin+box.ymax)/40,39);
    return true;
  }
  if ([62,78,107,108,151,152,186,187,209,210].includes(id)) {
    const s:Record<number,string>={62:'¡Otra vez!',78:'¡Incorrecto!',
      107:'¡OH, NO!',108:'¡OH, NO!',151:'¡Excelente!',152:'¡Excelente!',186:'¡Muy bien!',187:'¡Muy bien!',209:'¡Bien hecho!',210:'¡Bien hecho!'};
    const m=o.worldMatrix(), b=o.localBounds();
    if(!b)return false;
    c.transform(m.a,m.b,m.c,m.d,m.tx/20,m.ty/20);
    const size=(o.def.runs?.[0]?.h??320)/20;
    c.textAlign='center';c.fillStyle=[107,151,186,209].includes(id)?'#fff':'#10255a';
    c.font='bold '+size+'px Arial, sans-serif';
    c.fillText(s[id],(b.xmin+b.xmax)/40,(b.ymin+b.ymax)/40+size*.32,(b.xmax-b.xmin)/20);
    return true;
  }
  return false;
}
