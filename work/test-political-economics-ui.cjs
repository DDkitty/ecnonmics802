const fs=require('fs'),vm=require('vm'),assert=require('assert');
class Element{
 constructor(id=''){this.id=id;this.value='';this.dataset={};this.innerHTML='';this.hidden=false;this.attributes={};}
 setAttribute(k,v){this.attributes[k]=v;}
 scrollIntoView(){} focus(){} click(){this.onclick?.();} insertAdjacentHTML(_,s){this.innerHTML+=s;}
 querySelectorAll(selector){let out=[];for(const m of this.innerHTML.matchAll(/<(button|text|g|circle)\b([^>]*)>/g)){const attrs=Object.fromEntries([...m[2].matchAll(/([\w-]+)="([^"]*)"/g)].map(x=>[x[1],x[2]]));if(selector==='button'&&m[1]!=='button')continue;if(selector==='[data-point]'&&!attrs['data-point'])continue;const el=new Element();for(const [k,v]of Object.entries(attrs))if(k.startsWith('data-'))el.dataset[k.slice(5)]=v;out.push(el);}this.children=out;return out;}
}
const html=fs.readFileSync('knowledge-point-analysis.html','utf8'),els={};for(const m of html.matchAll(/id="([^"]+)"/g))els[m[1]]=new Element(m[1]);
const tabs=['heat','cloud','network','trend'].map(k=>{const e=els['tab-'+k];e.dataset.tab=k;return e;});els.edgeMin.value='1';
const doc={getElementById:id=>{assert(els[id],id);return els[id]},querySelectorAll:()=>tabs,createElement:tag=>tag==='canvas'?{getContext:()=>({font:'',measureText:s=>({width:s.length*24})})}:new Element()};
const ctx={document:doc,console,Blob,URL,setTimeout,window:{}};vm.createContext(ctx);for(const f of ['exam-data.js','exam-analysis-core.js'])vm.runInContext(fs.readFileSync('assets/'+f,'utf8'),ctx);ctx.ExamAnalysis=ctx.window.ExamAnalysis;vm.runInContext(fs.readFileSync('assets/exam-math.js','utf8'),ctx);ctx.ExamMath=ctx.window.ExamMath;vm.runInContext(fs.readFileSync('assets/exam-analysis.js','utf8'),ctx);

els.discipline.value='政治经济学';els.discipline.onchange();
assert(els.summary.innerHTML.includes('62'));
assert(els.chapter.innerHTML.includes('商品与货币'));
assert(!els.chapter.innerHTML.includes('消费者行为'));
assert(els.questionList.innerHTML.includes('政治经济学'));
for(const t of tabs.filter(t=>t.dataset.tab!=='network')){t.click();assert(els.chart.innerHTML.includes(t.dataset.tab==='heat'?'<table':'<svg'));}
assert(html.includes('<option>政治经济学</option>'));
console.log('PASS: political economics filter, chapters, questions, and heatmap, word cloud, and trend views');
