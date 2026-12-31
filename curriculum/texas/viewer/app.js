(() => {
'use strict';
const $ = id => document.getElementById(id);
const tx = JSON.parse($('curriculum').textContent);
const {standards, courses, library, sources} = tx;
const {pages, items, lessons, holds} = library;
const units = courses.flatMap(c => c.units);
const steps = units.flatMap(u => u.steps);
const stepById = new Map(steps.map(s => [s.id, s]));
const byCode = new Map(steps.flatMap(s => s.codes.map(c => [c,s])));
const bankItems = new Map(), refs = new Map(), pageUses = new Map();
const group = (map, key, v) => {
  if (!map.has(key)) map.set(key, []);
  if (!map.get(key).includes(v)) map.get(key).push(v);
};
for (const q of Object.values(items)) group(bankItems, q.pageId, q);
for (const s of steps) {
  for (const {pageId} of s.pageLinks) group(pageUses, pageId, s);
  for (const l of s.itemLinks) for (const id of l.itemIds) {
    group(refs, id, s);
    group(pageUses, l.pageId, s);
  }
}
const esc = v => String(v).replace(/[&<>"']/g, c =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const two = n => String(n).padStart(2,'0');
let lang, active, unit, course, state;
const t = (zh,en,es) => lang === 'zh' ? zh : lang === 'es' ? es : en;
const local = obj => esc(obj[lang]);
const joined = arr => arr.join(t('、',', ',', '));
const gradeLabel = g => t('三四五六七八'[g-3] + '年级', 'Grade ' + g, 'Grado ' + g);
const title = s => local(standards[s.codes[0]].title);
const caption = s => s.codes.join(' · ');
const tag = s => `<span class="code">${caption(s)}</span>`;
const codeUrl = code => url({s:code});
const unitOf = s => units.find(u => u.id === s.unit);
const url = (params = {}) => '#' + new URLSearchParams({lang,...params}).toString();
const route = (view, extra) => url({v:view,s:active.codes[0],...extra});
const pUrl = (p,q) => route('library',{p:p.id,...(q ? {q:q.number} : {})});
const first = c => c.units[0].steps[0].codes[0];
const marks = {
  search:'<circle cx="10" cy="10" r="6.8"/><path d="m15 15 6 6"/>',
  arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  chevron:'<path d="m9 5 7 7-7 7"/>',
  prev:'<path d="m15 5-7 7 7 7"/>',
  book:'<path d="M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
  print:'<path d="M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1"/>',
  pencil:'<path d="M4 15 16 3l5 5L9 20l-6 1zM13 6l5 5M4 15l5 5"/>',
  bank:'<rect x="6" y="3" width="14" height="15" rx="2"/><path d="M3 7v12q0 2 2 2h11m-6-13h6m-6 4h6"/>',
  close:'<path d="M5 5l14 14M19 5 5 19"/>',
  source:'<path d="M10 5H4v15h15v-6M10 14 21 3M13 3h8v8"/>',
  list:'<path d="M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1"/>',
};
const icon = key => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${marks[key]}</svg>`;
const logo = `<svg width="38" height="38" viewBox="0 0 40 40" aria-hidden="true">
  <rect width="40" height="40" rx="11" fill="#1c4bd8"/><path d="M6.5 12q6-1.4 13.5 3.5 7-4.8 13.5-3.5v17C28 27.1 24.2 28 20 31q-6.5-4.3-13.5-2z" fill="#fff"/>
  <path d="M20 16v14" stroke="#c3d5ff" stroke-width="1.5"/><path d="M20 3l2.4 5 5.6.8-4.1 4 1 5.6-4.9-2.7-4.9 2.7 1-5.6-4.1-4 5.6-.8z" fill="#ffbe38" stroke="#1c4bd8" stroke-width="1.1"/></svg>`;
const roleTitle = role => ({
  context:t('引入','Connect','Conectar'),model:t('讲解','Model','Modelar'),
  practice:t('练习','Practice','Practicar'),review:t('复习','Review','Repasar'),
})[role];
const fitTitle = key => ({
  target:t('相关任务','Related task','Tarea afín'),
  support:t('先修支持','Supporting task','Tarea de apoyo'),
  none:t('待补课页','Page needed','Falta material'),
})[key];
const sourceLink = se => `<a class="source" href="${esc(sources[se.source.part].url)}#page=${se.source.page}" target="_blank" rel="noopener noreferrer">TEA · ${se.source.section} ${icon('source')}</a>`;
const helpLabel = () => t('每个编号指向原题库的固定题位。实际测验可能随机出题。','Q numbers identify bank positions. Live quizzes may draw at random.','Cada Q identifica una pregunta del banco. El orden del examen puede ser aleatorio.');
function header(view) {
  const sections = [
    ['plan',t('教学顺序','Sequence','Secuencia')],
    ['teks',t('标准索引','Standards','Estándares')],
    ['library',t('共享资源','Library','Recursos')],
    ['needs',t('待补内容','Gaps','Pendientes')],
  ];
  $('bar').innerHTML = `<div class="wrap mast">
    <a class="brand" href="${codeUrl(active.codes[0])}">${logo}<span>HELP Math<small>2.0</small></span></a>
    <span class="edition">Texas TEKS</span>
    <nav>${sections.map(([key,text]) => `<a ${key===view?'aria-current="page"':''} href="${route(key)}">${text}</a>`).join('')}</nav>
    <div class="actions">
      <button class="search" data-search aria-label="${t('搜索','Search','Buscar')}">${icon('search')}<span>${t('搜索','Search','Buscar')}</span><kbd>⌘ K</kbd></button>
      <select id="language" aria-label="Language / Idioma / 语言">${[['zh','中文'],['en','English'],['es','Español']].map(([id,s])=>`<option value="${id}" ${lang===id?'selected':''}>${s}</option>`).join('')}</select>
    </div>
  </div>`;
  $('foot').innerHTML = `<div class="wrap foot"><span>HELP Math 2.0 &nbsp; / &nbsp; Texas TEKS &nbsp; · &nbsp; v1</span><span>${t('教师备课草案 · 仅供课程规划','Teacher planning draft · For curriculum review','Borrador docente · Para revisión curricular')}</span><a class="source" href="${sources.index}" target="_blank" rel="noopener noreferrer">19 TAC · Chapter 111 ${icon('source')}</a></div>`;
}
function gradeBar(view) {
  return `<div class="gradebar">
    <div class="grades" role="group" aria-label="${t('年级','Grade','Grado')}">${courses.map(c=>`<a href="${url({v:view,s:first(c)})}" ${course===c?'aria-current="true"':''}>G${c.grade}</a>`).join('')}</div>
    <div class="tools">
      ${view==='plan'? `<a class="overview-toggle" href="${route('overview')}">${icon('list')}${t('年级总览','Grade overview','Resumen')}</a>`:''}
      ${view==='overview'? `<a class="overview-toggle" href="${codeUrl(active.codes[0])}">${icon('prev')}${t('回到备课','To step','Volver')}</a>`:''}
      <button data-csv class="plain">${icon('download')}${t('导出年级表','Grade CSV','CSV del grado')}</button>
      ${view==='overview'?`<button data-print class="primary">${icon('print')}${t('打印六个年级','Print all grades','Imprimir G3–8')}</button>`:''}
      ${view==='plan'?`<button data-print class="primary">${icon('print')}${t('打印本单元','Print unit','Imprimir unidad')}</button>`:''}</div>
  </div>`;
}
function sidebar() {
  const heading=t('单元目录','Units','Unidades');
  return `<aside class="side panel">
    <div class="side-title"><h2>${heading}</h2><span>${course.units.length} ${t('单元','units','unidades')}</span></div>
    <select id="unitSelect" aria-label="${heading}">${course.units.map(u=>`<option value="${u.steps[0].codes[0]}" ${u===unit?'selected':''}>${u.id.slice(2)} · ${local(u.title)}</option>`).join('')}</select>
    <div class="unit-list">${course.units.map(u=>`<a class="unit" href="${codeUrl(u.steps[0].codes[0])}" ${unit===u?'aria-current="true"':''}><span>${u.id.slice(2)}</span><b>${local(u.title)}</b>${unit===u?icon('chevron'):''}</a>`).join('')}</div>
    <div class="pilot"><h3>${t('精选教学示例','Featured sequences','Ejemplos destacados')}</h3>
    ${[['4.5C',t('周长与面积','Perimeter and area','Perímetro y área')],['7.6F',t('抽样与推断','Sampling and inference','Muestreo e inferencia')],['7.13E',t('单利与复利','Simple and compound interest','Interés simple y compuesto')]].map(([c,txt])=>`<a href="${codeUrl(c)}"><span>${c}</span>${txt}</a>`).join('')}</div>
  </aside>`;
}
function diagram() {
  const field = unit.id;
  const finance = unit === course.units.at(-1) || ['7-09'].includes(field);
  const data = ['3-08','4-09','5-08','6-09','7-07','7-08','8-08','8-09'].includes(field);
  let marks='';
  if (finance || data) {
    const values=finance?[30,43,56,77,97]:[36,84,65,102,54];
    marks=values.map((h,i)=>`<rect x="${35+i*32}" y="${126-h}" width="19" height="${h}" rx="4" fill="${i===3?'#fbc14f':'#7ae2d0'}"/>`).join('')+
      '<path d="M21 16v112h192" stroke="#fff" stroke-width="2.7" fill="none"/>';
  } else if (/^(3-0[56]|4-0[67]|5-07|6-08|7-0[456]|8-0[267])$/.test(field)) {
    marks=`<g transform="rotate(-8 123 74)"><rect x="46" y="39" width="150" height="75" fill="#95ecdc" stroke="#fff" stroke-width="2.5"/>
    <path d="M71 39v75m25 0V39m25 0v75m25 0V39m25 0v75M46 64h150M46 89h150" fill="none" stroke="#1e6dc9" stroke-width="1.7"/>
    <rect x="47" y="90" width="23" height="23" fill="#ffc84b"/><path d="M46 30v-8h150v8M205 39h8v75h-8" fill="none" stroke="#fff" stroke-width="2"/></g>`;
  } else {
    marks=`<g stroke="#a8f3df" stroke-width="3" fill="none"><path d="M25 108h185M45 126V20"/><path d="M26 100L202 27" stroke="#fff"/></g><g fill="#ffcf67" stroke="white" stroke-width="2.5"><circle cx="74" cy="80" r="7"/><circle cx="122" cy="60" r="7"/><circle cx="170" cy="40" r="7"/></g>`;
  }
  return `<svg viewBox="0 0 245 148" class="diagram" aria-hidden="true">${marks}</svg>`;
}
function plan() {
  return `<div class="wrap">${gradeBar('plan')}<div class="layout">${sidebar()}<article>
    <section class="hero"><div><div class="overline">${gradeLabel(course.grade)}<i></i>${t('单元','Unit','Unidad')} ${unit.id.slice(2)}
    <i></i>${unit.steps.length} ${t('个教学步骤','steps','pasos')}</div><h1>${local(unit.title)}</h1>
    <div class="process">${t('数学过程','Math practices','Procesos')} ${unit.process.map(c=>`<a title="${local(standards[c].title)}" href="${route('teks',{se:c})}">${c}</a>`).join('')}</div>
    </div>${diagram()}</section>
    <nav class="strip" aria-label="${t('本单元教学步骤','Unit steps','Pasos de la unidad')}">${unit.steps.map((s,i)=>`<a href="${codeUrl(s.codes[0])}" title="${title(s)}" ${s===active?'aria-current="step"':''}><small>${two(i+1)}</small> ${caption(s)}</a>`).join('')}</nav>
    ${stepCard(active)}
  </article></div></div>`;
}
function codeChips(codes) {
  return codes.map(c=>`<a class="chip" title="${local(standards[c].title)}" href="${codeUrl(c)}">${c}</a>`).join(' ');
}
function stepCard(s) {
  const related = tx.concepts[s.concept].filter(id=>id!==s.id).map(id=>stepById.get(id).codes[0]);
  const pos=steps.indexOf(s);
  const next = (step,dir) => !step ? '<span></span>' : `<a href="${codeUrl(step.codes[0])}">${dir<0?icon('prev'):''}
    ${dir<0?t('上一步','Previous','Anterior'):t('下一步','Next','Siguiente')} <b>${caption(step)}</b>${dir>0?icon('chevron'):''}</a>`;
  return `<section class="panel detail">
    <div class="focus-head">
      <div class="meta"><a class="code" href="${route('teks',{se:s.codes[0]})}">${caption(s)}</a>
        <span>${t('年级步骤','Grade step','Paso del grado')} ${two(s.ordinal)} / ${course.units.flatMap(u=>u.steps).length}</span>
        ${sourceLink(standards[s.codes[0]])}</div>
      <h2>${title(s)}</h2>
      <div class="depends">
        ${s.prerequisites.length?`<span>${t('先修知识','Builds on','Conocimientos previos')} ${codeChips(s.prerequisites)}</span>`:''}
        ${related.length?`<span>${t('同一知识点','Same concept','Mismo concepto')} ${codeChips(related)}</span>`:''}
      </div>
    </div>
    <div class="body-grid"><section>
      <h3 class="section-title">${icon('book')}${t('教学活动','Teaching activities','Actividades')}<small>${s.pageLinks.length} ${t('个共享课页','shared pages','páginas compartidas')}</small></h3>
      ${s.teacherModel?`<div class="new-model"><b>${t('新编教师示范','New teacher model','Nuevo ejemplo docente')}</b><p>${local(s.teacherModel)}</p></div>`:''}
      <ol class="path">${s.pageLinks.map((l,i)=>pageCard(l,i)).join('')}</ol>
      ${s.pageEvidence==='support'?`<p class="aside-note">${t('这些课页用于铺垫，请用本步任务补足目标。','Use these pages for preparation. Teach the remaining skill explicitly.','Son actividades de apoyo. Enseña el objetivo restante de forma explícita.')}</p>`:''}
      ${s.codes.includes('6.14E')?`<a href="${sources.creditReporting}" target="_blank" rel="noopener" class="source">CFPB · ${t('报告期限','Reporting periods','Plazos de información')} ${icon('source')}</a>`:''}
    </section><section class="check">
      <h3 class="section-title">${icon('pencil')}${t('课堂检查','Exit check','Comprobación')}<small>${t('新编','New','Nueva')}</small></h3>
      <p>${local(s.check.prompt)}</p>
      <details class="answer"><summary>${t('参考答案与理由','Answer and reasoning','Respuesta y explicación')}</summary><p>${local(s.check.answer)}</p></details>
    </section></div>
    ${questionBlock(s)}
    <div class="step-nav">${next(steps[pos-1],-1)}${next(steps[pos+1],1)}</div>
    </section>`;
}
function pageCard(l,i) {
  const p=pages[l.pageId];
  return `<li><span class="dot">${i+1}</span><div><div class="page-label">
    <b>${roleTitle(l.role)}</b> <a href="${pUrl(p)}">${esc(p.label)} ${icon('chevron')}</a>
    ${l.fit==='support'?`<small>${t('铺垫','Support','Apoyo')}</small>`:''}
    ${l.revisitOf?`<small>${t('回顾','Revisit','Repaso')}</small>`:''}
    </div><p>${local(l.guide)}</p></div></li>`;
}
function itemLabel(id) {
  const q=items[id];
  return pages[q.pageId].label + ' Q' + q.number;
}
function questionBlock(s) {
  const linked = s.itemLinks.flatMap(l=>l.itemIds);
  const short = s.suggestedItemIds;
  const item = id => {
    const q=items[id], p=pages[q.pageId], link=s.itemLinks.find(l=>l.itemIds.includes(id));
    return `<li><a href="${pUrl(p,q)}">${itemLabel(id)} ${icon('chevron')}</a>
      <span class="fit ${link.fit}">${fitTitle(link.fit)}</span>
      <span class="evidence">${local(link.guide)}</span></li>`;
  };
  return `<section class="bank">
    <h3 class="section-title">${icon('bank')}${t('原题库选题','Shared question bank','Banco de preguntas')}
      <small>${linked.length} ${t('道关联题','linked','vinculadas')}</small></h3>
    ${short.length?`<ul class="bank-picks">${short.map(item).join('')}</ul>`:`<p class="aside-note">${linked.length?
       t('相关题已在本年级其他步骤推荐。','These items are suggested in other steps of this grade.','Estas preguntas se sugieren en otros pasos del grado.'):
       t('暂无合适的原题，使用上方新编任务。','No original item selected. Use the new check above.','Sin pregunta original seleccionada. Usa la comprobación anterior.')}</p>`}
    ${linked.length>short.length?`<details><summary>${t('其他关联题','Other linked items','Otras preguntas')} · ${linked.length-short.length}</summary><ul class="bank-picks">${linked.filter(id=>!short.includes(id)).map(item).join('')}</ul></details>`:''}
    ${linked.length?`<p class="fine">${helpLabel()}</p>`:''}
    </section>`;
}

function intro(heading, description) {
  return `<div class="intro"><h1>${heading}</h1><p>${description}</p></div>`;
}
function overview() {
  const all=course.units.flatMap(u=>u.steps);
  const grouping=t('个单元','units','unidades');
  const count=all.flatMap(s=>s.codes).length;
  const top=t('年级总览','Grade overview','Resumen del grado');
  return `<div class="wrap">${gradeBar('overview')}
    <div class="map-hero"><div><p class="overline">Texas TEKS &nbsp; / &nbsp; ${top}</p>
      <h1>${gradeLabel(course.grade)} · ${t('数学教学顺序','Mathematics sequence','Secuencia de matemáticas')}</h1>
      <p>${course.units.length} ${grouping} &nbsp; · &nbsp; ${all.length} ${t('个教学步骤','steps','pasos')} &nbsp; · &nbsp; ${count} ${t('条内容要求','content expectations','expectativas de contenido')}</p></div>
      <div class="map-key">${['target','support','none'].map(k=>`<span><i class="${k}"></i>${fitTitle(k)} <b>${all.filter(s=>s.pageEvidence===k).length}</b></span>`).join('')}</div>
    </div>
    <p class="map-note">${t('依次选择学习目标，查看课页与题目。圆点表示原课页与目标的关系，不代表达标。','Select an objective to open its activities. Dots describe the role of original pages, not mastery.','Selecciona un objetivo para ver las actividades. Los puntos indican el uso del material, no el dominio del contenido.')}</p>
    <div class="panel overview">${course.units.map(u=>`<section>
      <a class="unit-map-title" href="${codeUrl(u.steps[0].codes[0])}"><span>${u.id.slice(2)}</span><div><h2>${local(u.title)}</h2>
        <p>${t('年级步骤','Steps','Pasos')} ${two(u.steps[0].ordinal)}–${two(u.steps.at(-1).ordinal)}</p></div></a>
        <div class="map-targets">${u.steps.map(s=>`<a href="${codeUrl(s.codes[0])}" title="${fitTitle(s.pageEvidence)}">
        <i class="${s.pageEvidence}"></i><span>${caption(s)}</span><strong>${title(s)}</strong>${icon('chevron')}</a>`).join('')}</div>
    </section>`).join('')}</div>
  </div>`;
}
function printOverview() {
  const row = u => `<tr><td>${u.id.slice(2)}</td>
    <td><b>${local(u.title)}</b><small>${t('步骤','Steps','Pasos')} ${two(u.steps[0].ordinal)}–${two(u.steps.at(-1).ordinal)}</small></td>
    <td>${u.steps.map(s=>`<span class="keep">${s.codes.join(' / ')}</span>`).join(' ')}</td>
    <td>${u.steps.filter(s=>s.pageEvidence==='none').map(caption).join(', ') || '—'}</td></tr>`;
  return courses.map(c=>{
    const all=c.units.flatMap(u=>u.steps);
    const se=standards[all[0].codes[0]];
    return `<section class="map-print"><header><strong>HELP Math 2.0 &nbsp;/&nbsp; Texas TEKS</strong><span>${t('教师备课草案','Teacher planning draft','Borrador docente')} &nbsp; · &nbsp; G${c.grade}</span></header>
    <h1>${gradeLabel(c.grade)} · ${t('数学教学顺序','Mathematics sequence','Secuencia de matemáticas')}</h1>
    <p class="counts">${c.units.length} ${t('个单元','units','unidades')} &nbsp; / &nbsp; ${all.length} ${t('个教学步骤','steps','pasos')} &nbsp; / &nbsp; ${all.flatMap(s=>s.codes).length} ${t('条内容要求','content expectations','expectativas de contenido')}</p>
    <table><thead><tr><th>#</th><th>${t('单元与年级步骤','Unit and steps','Unidad y pasos')}</th>
      <th>${t('TEKS 教学顺序','TEKS teaching order','Orden de enseñanza')}</th>
      <th>${t('待补课页','No page','Sin página')}</th></tr></thead>
      <tbody>${c.units.map(row).join('')}</tbody></table>
      <aside><b>${t('数学过程','Math practices','Procesos')}</b> &nbsp; ${c.process.join('  &nbsp; ')}<br>
      ${t('七项数学过程融入本年级各单元。待补课页的条目另配教师示范。','The seven processes are embedded across units. A teacher model is supplied for every missing page.','Los siete procesos se integran en las unidades. Cada objetivo sin página incluye un ejemplo docente.')}
      ${c.grade===7?t('7.6F 与 7.12B 合用一个推断任务。','7.6F and 7.12B share one task.','7.6F y 7.12B comparten una tarea.'):''}</aside>
      <footer><a href="${sources[se.source.part].url}#page=${se.source.page}">Texas Education Agency &nbsp; / &nbsp; 19 TAC ${se.source.section}</a>
        <span>${t('顺序由 HELP Math 编排','Sequence by HELP Math','Secuencia de HELP Math')} &nbsp; · &nbsp; ${c.grade-2} / 6</span></footer>
    </section>`;
  }).join('');
}
function indexPage() {
  const list=Object.values(standards).filter(r=>r.grade===course.grade);
  const row = r => {
    const s=byCode.get(r.code);
    const links = s ? [s] : course.units.filter(u=>u.process.includes(r.code)).map(u=>u.steps[0]);
    return `<div class="std-row" id="se-${r.code}"><b class="code">${r.code}</b>
      <div><strong>${local(r.title)}</strong><div class="inline-links">
       ${links.map(link=>`<a href="${codeUrl(link.codes[0])}">${t('单元','Unit','Unidad')} ${link.unit.slice(2)}${s?' · '+t('步骤','step','paso')+' '+link.ordinal:''} ${icon('chevron')}</a>`).join('')}
       </div></div>${sourceLink(r)}</div>`;
  };
  return `<div class="wrap">${gradeBar('teks')}
    ${intro(t('TEKS 标准索引','TEKS standards','Índice de TEKS'),
      t('德州普通数学课程共 271 项内容要求和 42 项数学过程要求。各条标题为教学摘要。点击 TEA 查原文。','Regular mathematics includes 271 content and 42 process expectations. Labels are teaching summaries. Open TEA for the official text.','Matemáticas regulares incluye 271 expectativas de contenido y 42 de procesos. Los títulos son resúmenes. Consulta la fuente oficial de la TEA.'))}
    ${['content','process'].map(type=>`<section class="panel index">
      <h2>${type==='process'?t('数学过程','Mathematical processes','Procesos matemáticos'):t('课程内容','Content','Contenido')} · ${list.filter(r=>r.type===type).length}</h2>
      ${list.filter(r=>r.type===type).map(row).join('')}</section>`).join('')}</div>`;
}
function resourcePage() {
  const lessonList=Object.values(lessons);
  const p=pages[state.p]?.lessonId ? pages[state.p] : pages[active.pageLinks[0]?.pageId] || Object.values(pages)[0];
  const lesson=lessons[p.lessonId];
  const selectedLessonPages=Object.values(pages).filter(a=>a.lessonId===lesson.id);
  const list=bankItems.get(p.id)||[];
  const selectedItem=list.find(q=>String(q.number)===state.q);
  const linked=(selectedItem ? refs.get(selectedItem.id):pageUses.get(p.id))||[];
  const hold=holds[selectedItem?.id] || holds[p.id];
  const status = q => holds[q.id]?'hold':refs.has(q.id)?'used':'';
  const option = (a,current,key,caption) => `<option value="${esc(a[key])}" ${a===current?'selected':''}>${esc(caption)}</option>`;
  return `<div class="wrap hub">
  ${intro(t('共享课程资源库','Shared lesson library','Biblioteca compartida'),
    t('73 课 · 4,033 个课页位置 · 1,870 个原题位。选课页或题号可反查德州教学步骤。','73 lessons · 4,033 page placements · 1,870 bank positions. Choose a page or an item to see its Texas uses.','73 lecciones · 4,033 posiciones de página · 1,870 preguntas originales. Selecciona una página o pregunta para localizar su uso en Texas.'))}
  <section class="panel picker"><label>${t('原课号与标题','Original lesson','Lección original')}
   <select id="lessonSelect">${lessonList.map(l=>option(l,lesson,'id',l.label+' · '+l.title)).join('')}</select></label>
  <label>${t('原页序与标题','Original page','Página original')}
    <select id="pageSelect">${selectedLessonPages.map(a=>option(a,p,'id',a.label.split(' ').at(-1)+' · '+a.section+' · '+(a.title||'—'))).join('')}</select></label>
    <button data-search class="primary">${icon('search')} ${t('搜索资源','Search','Buscar')}</button></section>
  <div class="hubgrid"><section class="panel library">
    <div class="meta"><span class="code">${esc(p.label)}</span><span>${p.section}</span>
    <span class="pager">${[[-1,'prev'],[1,'chevron']].map(([x,i])=>{
      const pg=selectedLessonPages[p.ordinal-1+x];
      return pg ? `<a class="chip" aria-label="${esc(pg.label)}" href="${pUrl(pg)}">${icon(i)}</a>` : '';
    }).join('')}</span></div>
    <h2>${esc(p.title || lesson.title)}</h2>
    <p class="small">${esc(lesson.title)} · ${p.ordinal} / ${lesson.count}</p>
    ${lesson.planning?`<p class="notice">${t('G7 主用，G8 补充。共享库只计一课。','Primary in Grade 7, supplementary in Grade 8. Counted once.','Principal en 7.º y complementaria en 8.º. Se cuenta una sola vez.')}</p>`:''}
    ${list.length?`<h3>${t('原题号','Bank positions','Preguntas originales')}</h3>
      <div class="numbergrid"><a href="${pUrl(p)}" ${!selectedItem?'aria-current="true"':''}>${t('全部','All','Todas')}</a>${list.map(q=>`<a href="${pUrl(p,q)}" class="${status(q)}" ${selectedItem===q?'aria-current="true"':''}>Q${q.number}</a>`).join('')}</div>
      <p class="fine">${t('蓝色表示有关联，橙色表示暂缓使用。','Blue means linked, amber means on hold.','Azul indica un vínculo, ámbar indica una pregunta en revisión.')} ${helpLabel()}</p>`:''}
    <details class="trace"><summary>${t('来源与固定编号','Source identity','Identidad de la fuente')}</summary>
      <dl><dt>Placement</dt><dd>${esc(p.id)}</dd><dt>Animation</dt><dd>${esc(p.animationId)}</dd>
      <dt>SWF · SHA-256</dt><dd>${p.hash}</dd><dt>XML · SHA-256</dt><dd>${lesson.xmlHash}</dd>
      ${selectedItem?`<dt>Q${selectedItem.number} · Sprite / Frame</dt><dd>${selectedItem.sprite} / ${selectedItem.frame}</dd>`:''}</dl>
    </details></section>
    <section class="panel usage"><h2>${t('用于以下教学步骤','Used in these steps','Pasos vinculados')} ${selectedItem?'· Q'+selectedItem.number:''}</h2>
    ${hold?`<p class="notice">${t('暂缓使用。'+esc(hold),'Held for source review. Excluded from this sequence.','En revisión. Se excluye de la secuencia.')}</p>`:''}
    ${linked.length?linked.map(s=>{
      const pLink=s.pageLinks.find(l=>l.pageId===p.id);
      const qLinks=s.itemLinks.filter(l=>l.pageId===p.id && (!selectedItem||l.itemIds.includes(selectedItem.id)));
      const ids=qLinks.flatMap(l=>l.itemIds);
      const evidence=selectedItem&&qLinks[0]?local(qLinks[0].guide):'';
      return `<a class="use" href="${codeUrl(s.codes[0])}">${tag(s)}<b>${title(s)}</b><p>
        ${pLink?local(pLink.guide):selectedItem?'Q'+selectedItem.number:ids.map(id=>'Q'+items[id].number).join(', ')} ${evidence}
        </p><span class="small">${t('单元','Unit','Unidad')} ${s.unit} · ${t('年级步骤','Step','Paso')} ${s.ordinal}${icon('arrow')}</span></a>`;
    }).join(''):!hold?`<p class="small">${t('本版未选用此资源，仍保留在共享库。','Retained in the library without a link in this edition.','Se conserva en la biblioteca sin vínculo en esta edición.')}</p>`:''}</section></div></div>`;
}
function needsPage() {
  const groups = [
    ['missing', t('缺教学页','No page','Sin página'),s=>!s.pageLinks.length],
    ['support', t('只有先修页','Support pages only','Solo apoyo'),s=>s.pageEvidence==='support'],
    ['noitem',t('缺原题','No original item','Sin pregunta original'),s=>!s.itemLinks.length],
    ['prep',t('原题只作铺垫','Support items only','Preguntas de apoyo'),s=>s.itemEvidence==='support'],
  ];
  const selected=groups.find(g=>g[0]===state.filter)||groups[0];
  const chosen=steps.filter(selected[2]);
  return `<div class="wrap hub">
    ${intro(t('需要补充的教学内容','Teaching gaps','Material por completar'),
    t('按教学步骤统计。原题与课页分开筛选，类别之间可能重叠。新编示范和课堂检查不改变共享库的缺口。','Counted by step. Page and question filters overlap. Draft materials do not close gaps in the shared library.','Recuento por paso. Los filtros de páginas y preguntas se superponen. Los borradores no eliminan las carencias de la biblioteca.'))}
    <div class="filters">${groups.map(([key,label,fn])=>`<a href="${route('needs',{filter:key})}" ${key===selected[0]?'aria-current="true"':''}>${label} <b>${steps.filter(fn).length}</b></a>`).join('')}</div>
    <section class="panel index">${chosen.map(s=>`<a class="gap-row" href="${codeUrl(s.codes[0])}">
      ${tag(s)}<div><strong>${title(s)}</strong><p>${s.teacherModel?local(s.teacherModel):local(s.check.prompt)}</p></div>
      <span>${s.teacherModel?t('教师示范','Teacher model','Ejemplo'):t('课堂检查','Exit check','Comprobación')} ${icon('chevron')}</span></a>`).join('')}</section></div>`;
}
function search() {
  const dlg = $('searchBox');
  dlg.innerHTML = `<div class="dialog-top"><label id="searchLabel" for="query">${t('搜索全部年级','Search all grades','Buscar en todos los grados')}</label>
    <button data-close aria-label="${t('关闭','Close','Cerrar')}">${icon('close')}</button></div>
    <input id="query" type="search" autocomplete="off" spellcheck="false" placeholder="7.12B  /  G4 L10 P045 Q4  /  DAT001  /  ${t('利息','interest','interés')}">
    <div id="results" aria-live="polite"></div>`;
  const input=$('query'), normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim();
  const fmt=s=>normalize(s).replace(/([lpq])0+(\d)/g,'$1$2').replace(/\s/g,'');
  function fill() {
    const needle=normalize(input.value);
    const results=[];
    const add=(href,main,sub)=>results.push(`<a href="${href}" data-result><b>${main}</b><span>${sub}</span></a>`);
    if (!needle) {
      for (const code of ['4.5C','7.12A','7.6F','7.13E','8.12D']) {
        const s=byCode.get(code);add(codeUrl(code),caption(s),title(s));
      }
    } else {
      const qmatch=/(?:^|\s|\d)q0*(\d+)$/i.exec(needle);
      const pageNeedle=fmt(needle.replace(/q0*\d+$/i,''));
      const exact=standards[needle.toUpperCase()];
      const terms=needle.split(' ');
      const matches=text=>terms.every(term=>normalize(text).includes(term));
      const found=Object.values(standards).filter(r=>r===exact || r.code.toLowerCase().includes(needle) ||
        Object.values(r.title).some(matches) || byCode.get(r.code)?.concept.includes(needle));
      found.sort((a,b)=>Number(b===exact)-Number(a===exact));
      const seen=new Set();
      for(const r of found) {
        const s=byCode.get(r.code);
        if(s && seen.has(s.id)) continue;
        if(s) seen.add(s.id);
        add(s?codeUrl(r.code):url({v:'teks',s:first(courses.find(c=>c.grade===r.grade)),se:r.code}),
          s?caption(s):r.code, local(r.title));
      }
      if(!qmatch && !exact && needle.length>1) {
        for (const s of steps) {
          if (seen.has(s.id)) continue;
          const unit=unitOf(s);
          if (matches(unit.title[lang]) || matches(s.check.prompt[lang]) ||
              s.pageLinks.some(l=>matches(l.guide[lang])) || s.itemLinks.some(l=>matches(l.guide[lang])))
            add(codeUrl(s.codes[0]),caption(s),title(s));
        }
      }
      for(const p of Object.values(pages)) {
        if (pageNeedle && ![p.label,p.id,p.animationId,p.title,lessons[p.lessonId].title].some(text=>text&&fmt(text).includes(pageNeedle))) continue;
        const q=qmatch && bankItems.get(p.id)?.find(q=>q.number===Number(qmatch[1]));
        if(qmatch && !q) continue;
        add(pUrl(p,q),esc(p.label)+(q?' Q'+q.number:''), esc(lessons[p.lessonId].title+' · '+p.title));
      }
    }
    $('results').innerHTML=results.length?results.slice(0,60).join('')+
      (results.length>60?`<p class="fine">${t('显示前 60 项，请缩小范围。','Showing the first 60 matches. Refine your search.','Primeros 60 resultados. Precisa la búsqueda.')}</p>`:''):
      `<p>${t('未找到匹配项。试试标准编号或原课号。','No results. Try a TEKS code or lesson number.','Sin resultados. Prueba un código o número de lección.')}</p>`;
  }
  input.oninput=fill;
  input.onkeydown=e=>{
    if(e.key==='Enter' && !e.isComposing){
      // The dialog returns focus to its opener. Do not activate it again.
      e.preventDefault();
      $('results').querySelector('a')?.click();
    }
  };
  fill();
  dlg.showModal();
  input.focus();
}

function gradeCSV() {
  const data = [[t('年级','Grade','Grado'),t('单元','Unit','Unidad'),t('主题','Topic','Tema'),
    t('步骤','Step','Paso'),'TEKS',t('学习目标','Objective','Objetivo'),t('先修','Prerequisites','Requisitos'),
    t('数学过程','Processes','Procesos'),t('课页','Pages','Páginas'),t('教学提示','Guide','Guía'),
    t('推荐原题','Suggested items','Preguntas sugeridas'),t('课堂检查','Exit check','Comprobación'),
    t('参考答案','Answer','Respuesta'),t('用途','Use','Uso')]];
  for (const u of course.units) for (const s of u.steps) {
    data.push([u.grade,'G'+u.grade+' U'+u.id.slice(2),u.title[lang],s.ordinal,caption(s),standards[s.codes[0]].title[lang],
      joined(s.prerequisites),joined(u.process),s.pageLinks.map(l=>pages[l.pageId].label).join(' → '),
      s.teacherModel?.[lang]||s.pageLinks.map(l=>l.guide[lang]).join(' / '),
      joined(s.suggestedItemIds.map(itemLabel)),s.check.prompt[lang],s.check.answer[lang],
      t('教师备课草案','Teacher planning draft','Borrador docente')]);
  }
  const quote = raw => {
    const s=String(raw);
    const safe=/^[\s]*[=+@-]/.test(s)?"'"+s:s;
    return '"'+safe.replaceAll('"','""')+'"';
  };
  const csv = '\uFEFF' + data.map(row=>row.map(quote).join(',')).join('\r\n')+'\r\n';
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
  a.download='HELP-Math-Texas-G'+course.grade+'-'+lang+'.csv';
  document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function printPlan() {
  if(state.v==='overview'){
    $('printPlan').innerHTML=printOverview();
    return;
  }
  $('printPlan').innerHTML = `<header>HELP Math 2.0 · Texas TEKS &nbsp; / &nbsp; ${gradeLabel(course.grade)}
    &nbsp; / &nbsp; ${unit.id} · ${t('教师备课草案','Teacher draft','Borrador docente')}</header>
    <h1>${local(unit.title)}</h1>
    <p class="fine">${helpLabel()}</p>
    <p>${unit.process.map(c=>c+' '+local(standards[c].title)).join(' · ')}</p>
    ${unit.steps.map(s=>`<article>
      <h2>${two(s.ordinal)} &nbsp; ${caption(s)} · ${title(s)}</h2>
      ${s.teacherModel?`<p>${local(s.teacherModel)}</p>`:''}
      ${s.pageLinks.map(l=>`<p><b>${roleTitle(l.role)} · ${esc(pages[l.pageId].label)}</b> &nbsp; ${local(l.guide)}</p>`).join('')}
      ${s.suggestedItemIds.length?`<p>${t('原题库','Bank','Banco')} &nbsp; ${joined(s.suggestedItemIds.map(itemLabel))}</p>`:''}
      <p><strong>${t('新编课堂检查','New exit check','Comprobación nueva')}</strong> &nbsp; ${local(s.check.prompt)}</p>
      <p><strong>${t('参考答案','Answer','Respuesta')}</strong> &nbsp; ${local(s.check.answer)}</p>
    </article>`).join('')}`;
}
function render() {
  if ($('searchBox').open) $('searchBox').close();
  const raw=Object.fromEntries(new URLSearchParams(location.hash.slice(1)));
  state={s:raw.s, v:raw.v, se:raw.se, p:raw.p, q:raw.q, filter:raw.filter};
  lang=['zh','en','es'].includes(raw.lang)?raw.lang:'zh';
  document.documentElement.lang=lang==='zh'?'zh-Hans':lang;
  active=byCode.get(state.s)||byCode.get('4.5C');
  unit=unitOf(active);
  course=courses.find(c=>c.grade===unit.grade);
  const view=['plan','overview','teks','library','needs'].includes(state.v)?state.v:'plan';
  document.body.dataset.view=view;
  header(view==='overview'?'plan':view);
  $('main').innerHTML=({plan,overview,teks:indexPage,library:resourcePage,needs:needsPage})[view]();
  document.title='HELP Math · Texas TEKS · '+(view==='plan'?caption(active):$('main').querySelector('h1').textContent);
  $('main').focus({preventScroll:true});
  if(view==='teks'&&state.se&&$('se-'+state.se)){
    const row=$('se-'+state.se);row.classList.add('emphasis');row.scrollIntoView({block:'center'});
  } else window.scrollTo(0,0);
  if (view==='plan') {
    const strip=document.querySelector('.strip');
    const a=strip.querySelector('[aria-current]');
    strip.scrollLeft=Math.max(0,a.offsetLeft-strip.clientWidth/2+a.offsetWidth/2);
  }
}
document.addEventListener('change',e=>{
  const {id,value}=e.target;
  if(id==='language') {
    const params=new URLSearchParams(location.hash.slice(1));
    params.set('lang',value);
    location.hash=params.toString();
  }
  if(id==='unitSelect')location.hash=codeUrl(value);
  if(id==='lessonSelect')location.hash=pUrl(Object.values(pages).find(p=>p.lessonId===value));
  if(id==='pageSelect')location.hash=pUrl(pages[value]);
});
document.addEventListener('click',e=>{
  if(e.target.closest('[data-search]'))search();
  if(e.target.closest('[data-result], [data-close]') || e.target===$('searchBox'))$('searchBox').close();
  if(e.target.closest('[data-csv]'))gradeCSV();
  if(e.target.closest('[data-print]'))window.print();
});
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
    e.preventDefault();
    if(!$('searchBox').open)search();
  }
});
window.addEventListener('hashchange',render);
window.addEventListener('beforeprint',printPlan);
render();
})();
