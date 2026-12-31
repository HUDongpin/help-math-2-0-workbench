// Build a relocatable classroom folder. Student practice runs from file:// and
// reads its MP3s and printable workbooks from inside the Students directory.
import {build} from 'esbuild';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {compileTexas} from '../../../sequence.mjs';
import {root,sha} from '../../../../shared/library.mjs';
import {data,folder} from '../../narrate.mjs';

const pilot=data('runtime');
const {revision,...contents}=pilot;
assert.equal(sha(JSON.stringify(contents)),revision);
const units=compileTexas().courses.flatMap(c=>c.units);
const topics=pilot.topics.filter(t=>t.lab==='investigation');
assert.equal(topics.length,40);
const base=resolve(root,'outputs/texas-teks-expansion');
const files={};
const save=(path,bytes)=>{
  const file=join(base,path);
  writeFileSync(file,bytes);
  files[path]={sha256:sha(bytes),bytes:Buffer.byteLength(bytes)};
};
mkdirSync(join(base,'Students/audio'),{recursive:true});
const tracks={};
let sheet=5;
for(const topic of topics){
  const u=units.find(u=>u.id===topic.steps[0].unit);
  assert.deepEqual(topic.steps.map(s=>s.id),u.steps.map(s=>s.id));
  topic.zh=u.title.zh;
  for(const step of topic.steps) {
    step.sheet=sheet++;
    for(const item of [step,...step.questions,step.retest]){
      for(const key of item.clip){
        const clip=pilot.tracks[key];
        const bytes=readFileSync(join(folder,'audio',clip.name));
        assert.equal(sha(bytes),clip.sha256);
        assert.equal(bytes.length,clip.bytes);
        assert(!tracks[key]);
        tracks[key]={name:clip.name,starts:clip.starts};
        save('Students/audio/'+clip.name,bytes);
      }
    }
  }
}
assert.equal(sheet,188);
assert.equal(Object.keys(tracks).length,2196);
for(const teacher of [true,false]){
  for(const locale of ['EN','ES']){
    const name='HELP-Math-Texas-Expansion-'+(teacher?'Teacher':'Student')+'-'+locale+'.pdf';
    save((teacher?'':'Students/')+name,readFileSync(join(root,'output/pdf',name)));
  }
  const bundle=await build({
    entryPoints:[join(import.meta.dirname,'classroom.jsx')],
    alias:{'@':join(root,'apps/web')},bundle:true,minify:true,write:false,
    outdir:base,jsx:'automatic',format:'iife',target:'es2022',legalComments:'inline',
    define:{TEACHER:String(teacher),'process.env.NODE_ENV':'"production"'}
  });
  const part=ext=>bundle.outputFiles.find(f=>f.path.endsWith(ext)).text;
  const copy=structuredClone(topics);
  if(!teacher)for(const topic of copy) {
    delete topic.zh;
    for(const step of topic.steps){
      for(const key of ['model','references','pages','process','prerequisites'])delete step[key];
      delete step.retest.rubric;
    }
  }
  const payload=JSON.stringify({revision,topics:copy,tracks}).replaceAll('<','\\u003c');
  const script=part('.js').replace(/<\/script/gi,'<\\/script');
  const html='<!doctype html><html lang="en"><head><meta charset="utf-8">'+
    '<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow">'+
    '<title>HELP Math · Texas '+(teacher?'teacher guide':'practice')+'</title><style>'+part('.css')+'</style></head>'+
    '<body><div id="app"></div><script type="application/json" id="catalog">'+payload+'</script><script>'+script+'</script></body></html>\n';
  save(teacher?'index.html':'Students/Practice.html',html);
}
save('START-HERE.txt',[
  'HELP Math 2.0  /  Texas TEKS  /  Grades 3–8',
  '40 new units  ·  183 activities  ·  English and Spanish','',
  'Extract the entire archive. Open index.html in a current browser. Choose a grade, unit and activity. Switch language with English or Español.',
  'Share only the Students folder with learners. Keep the audio folder beside Practice.html. No sign-in or connection is needed.',
  'Practice is for learning. It is not a secure test. It does not send or sync scores. Keep the page open to retain practice work.',
  'The student workbooks are fillable. Use a PDF reader and save a separate copy. Print or use paper for sketches and explanations.',
  'Teacher guides include worked examples and keys. The same activity has the same page number in all four books. Local synthetic narration, pending teacher and listening review.','',
  'Extrae todo el archivo. Abre index.html en un navegador actualizado. Elige el grado, la unidad y la actividad.',
  'Comparte con el alumnado solo la carpeta Students. Conserva la carpeta audio junto a Practice.html. No se necesitan cuenta ni conexión.',
  'Es una práctica para aprender. No envía ni sincroniza resultados. Cerrar o recargar la página borra la práctica.',
  'Completa los campos en un lector de PDF y guarda una copia aparte. Usa papel para dibujar y explicar.',
  'Las guías docentes incluyen modelos resueltos y claves. Las actividades ocupan la misma página en los cuatro libros. Voces sintéticas pendientes de revisión.','',
  '请先完整解压。教师打开 index.html，可点击“中文目录”查看单元名称。学生只需 Students 文件夹，打开其中的 Practice.html。',
  '共 40 个新增单元、183 步，不含前期已接入的 18 个单元。英西练习与教师讲义对应同一页码。',
  '离线练习不上传成绩，刷新或关闭页面会清空本次练习。学生用纸可填写和另存，作图和说明可在纸上完成。教学复核和人工听审仍待进行。',''
].join('\n'));
const archive='HELP-Math-Texas-G3-G8-Expansion.zip';
const entries=Object.keys(files).sort();
assert.equal(entries.length,2203);
// Explicit membership excludes obsolete media and old packages after a rebuild.
execFileSync('zip',['-q','-X','-FS',archive,'-@'],{cwd:base,input:entries.join('\n')+'\n'});
execFileSync('unzip',['-tq',archive],{cwd:base});
const actual=execFileSync('unzip',['-Z1',archive],{cwd:base,encoding:'utf8'}).trim().split('\n');
assert.deepEqual(actual.sort(),entries);
const bytes=readFileSync(join(base,archive));
const summary={revision,units:topics.length,steps:sheet-5,clips:Object.keys(tracks).length,
  archive,archiveBytes:bytes.length,archiveSha256:sha(bytes),entries:entries.length};
writeFileSync(join(base,'inventory.json'),JSON.stringify({...summary,files},null,2)+'\n');
console.log(JSON.stringify(summary,null,2));
