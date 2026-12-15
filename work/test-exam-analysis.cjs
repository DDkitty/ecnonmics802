const fs=require('fs'),vm=require('vm'),assert=require('assert');
const context={window:{}};vm.runInNewContext(fs.readFileSync('assets/exam-data.js','utf8'),context);const d=JSON.parse(JSON.stringify(context.window.EXAM_DATA));const {analyze}=require('../assets/exam-analysis-core.js');
assert.equal(d.questions.length,153);assert.equal(d.points.length,147);assert.equal(d.chapters.length,21);
const full=analyze(d,{start:2015,end:2026});assert.equal(full.rows.length,153);assert.equal(full.occurrences,336);assert.equal(d.questions.filter(q=>q.chapters.length>1).length,30);
const row14=d.questions.find(q=>q.discipline==='微观经济学' && q.points.some(id=>d.points.find(p=>p.id===id).name==='规模报酬') && q.points.some(id=>d.points.find(p=>p.id===id).name==='利润最大化'));assert(row14.points.some(id=>d.points.find(p=>p.id===id).name==='规模报酬'));assert(row14.points.some(id=>d.points.find(p=>p.id===id).name==='利润最大化'));
let cases=0;
for(const course of ['', '801','802'])for(const discipline of ['', '微观经济学','宏观经济学','政治经济学'])for(const start of d.years)for(const end of d.years.filter(y=>y>=start)){
 const f={course,discipline,start,end},r=analyze(d,f),expected=d.questions.filter(q=>(!course||q.course===course)&&(!discipline||q.discipline===discipline)&&q.year>=start&&q.year<=end);
 assert.deepEqual(r.rows.map(q=>q.id),expected.map(q=>q.id));
 for(const p of r.points){assert.equal(p.total,expected.filter(q=>q.points.includes(p.id)).length);assert.equal(p.total,p.values.reduce((n,v)=>n+(v||0),0));}
 for(const c of r.chapters)assert.equal(c.total,expected.filter(q=>q.chapters.includes(c.id)).length);
 for(const e of r.pairs)assert.equal(e.value,expected.filter(q=>e.ids.every(id=>q.points.includes(id))).length);
 cases++;
}
for(const c of d.chapters){const r=analyze(d,{start:2015,end:2026,chapter:c.id});assert(r.points.every(p=>p.chapter===c.id));assert(r.rows.every(q=>q.chapters.includes(c.id)));for(const p of r.points)assert.equal(p.total,d.questions.filter(q=>q.points.includes(p.id)).length);}
assert.equal(analyze(d,{start:2000,end:2001}).rows.length,0);
// Repeated tags in a source question must not inflate a knowledge-point count or an edge.
const fixture={years:[2020,2021],chapters:[{id:'a',discipline:'micro'}],points:[{id:'p',chapter:'a',discipline:'micro'},{id:'q',chapter:'a',discipline:'micro'}],questions:[{id:'x',course:'801',discipline:'micro',year:2020,points:['p','p','q'],chapters:['a']}]};
const r=analyze(fixture,{start:2020,end:2021});assert.equal(r.points[0].total,1);assert.equal(r.pairs[0].value,1);assert.equal(r.points[0].values[1],null);
console.log(`PASS: ${cases} filter combinations; 21 chapter drilldowns; missing years; repeated tags; 153 questions / 336 occurrences.`);
