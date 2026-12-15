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
const ctx={document:doc,console,Blob,URL,setTimeout,window:{}};vm.createContext(ctx);for(const f of ['exam-data.js','exam-analysis-core.js'])vm.runInContext(fs.readFileSync('assets/'+f,'utf8'),ctx);ctx.ExamAnalysis=ctx.window.ExamAnalysis;vm.runInContext(fs.readFileSync('assets/exam-analysis.js','utf8'),ctx);
assert(els.summary.innerHTML.includes('91'));assert(els.chart.innerHTML.includes('章节'));
els.chart.children[0].click();assert(els.chartTitle.textContent.includes('知识点热力图'));assert(!els.back.hidden);
els.back.click();assert(els.back.hidden);
els.course.value='801';els.course.onchange();assert(els.summary.innerHTML.includes('37'));
els.start.value='2026';els.start.oninput();els.end.value='2026';els.end.oninput();assert(els.chart.innerHTML.includes('暂无收录题目'));
els.reset.click();assert(els.summary.innerHTML.includes('91'));
for(const t of tabs){t.click();assert(els.chart.innerHTML.includes(t.dataset.tab==='heat'?'<table':'<svg'));}
els.search.value='不存在的题目字符串';els.search.oninput();assert(els.questionList.innerHTML.includes('暂无符合条件'));
els.reset.click();assert(els.questionList.innerHTML.includes('Excel 第'));
console.log('PASS: DOM-stub event smoke checks: initial render, chapter drill/back, course and year filters, empty state, reset, four chart renderers, question search. Not a browser visual test.');
