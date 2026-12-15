(() => {
'use strict';
const D=window.EXAM_DATA,$=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const P=Object.fromEntries(D.points.map(p=>[p.id,p])),C=Object.fromEntries(D.chapters.map(c=>[c.id,c]));
const palette=['#176d96','#c36b2f','#508447','#8b579d','#b04e69'];
let state={course:'',discipline:'',chapter:'',start:D.years[0],end:D.years.at(-1),tab:'heat',point:'',pointYear:null,page:1},result;
const heatColor=(v,max)=>v===0?'#f0f5f8':`hsl(201 65% ${92-57*v/Math.max(max,1)}%)`;
function chapterOptions(){ $('chapter').innerHTML='<option value="">全部章节</option>'+D.chapters.filter(c=>!state.discipline||c.discipline===state.discipline).map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join('');$('chapter').value=state.chapter; }
function focusPoint(id,year=null){state.point=id;state.pointYear=year;state.page=1;renderQuestions();$('questions').scrollIntoView({behavior:'auto',block:'start'});}
function drill(id){state.chapter=id;state.point='';state.pointYear=null;state.page=1;$('chapter').value=id;update();}
function update(){
 result=ExamAnalysis.analyze(D,state);
 $('startLabel').value=state.start;$('endLabel').value=state.end;$('start').value=state.start;$('end').value=state.end;
 $('rangeSummary').textContent=`${state.start}—${state.end} 年 · ${state.course||'801 + 802'} · ${state.discipline||'全部学科'}${state.chapter?' · '+C[state.chapter].name:''}（拖动即更新）`;
 $('summary').innerHTML=`<span><strong>${result.rows.length}</strong>道收录题目</span><span><strong>${result.rank.length}</strong>个已考知识点</span><span><strong>${result.occurrences}</strong>次考点考察</span><span><strong>${new Set(result.rows.map(q=>q.year)).size}</strong>个有记录年份</span>`;
 renderChart(); renderSupporting();renderQuestions();
}
let stopNetworkMotion=()=>{};
function renderChart(){
 stopNetworkMotion();
 $('chart').innerHTML='';$('legend').innerHTML='';$('back').hidden=!state.chapter;$('networkControls').hidden=state.tab!=='network';
 $('chartPanel').setAttribute('aria-labelledby','tab-'+state.tab);
 const names={heat:state.chapter?C[state.chapter].name+' · 知识点热力图':'章节考察热力图',cloud:'知识点词云',network:'知识点共现网络',trend:'高频知识点年度趋势'};
 $('chartTitle').textContent=names[state.tab];
 const notes={heat:'颜色越深，涉及题目越多。点击章节下钻；点击知识点或数字查看真题。列为年份，右侧为区间累计。',cloud:'显示当前范围内频次最高的 40 个知识点；字号对应考察题数。点击词语查看真题。',network:'展示高频前 24 个知识点之间的共同考察关系。节点大小表示题数，连线粗细表示共同出现次数；点击节点查看真题。',trend:'显示当前范围内高频前 5 个知识点的逐年题数。缺少收录记录的年份断开显示，点击圆点查看该年真题。'};
 $('chartNote').textContent=notes[state.tab];
 if(!result.rows.length){$('chart').innerHTML='<p class="empty">该筛选范围内暂无收录题目，请调整科目、学科或年份。</p>';return;}
 ({heat:renderHeat,cloud:renderCloud,network:renderNetwork,trend:renderTrend})[state.tab]();
}
function renderHeat(){
 const entries=state.chapter?result.points:result.chapters,max=Math.max(1,...entries.flatMap(p=>p.values.filter(v=>v!==null)));
 $('chart').innerHTML='<div class="scroll-chart"><table class="heat"><thead><tr><th scope="col">'+(state.chapter?'知识点':'章节')+'</th>'+result.years.map(y=>`<th scope="col">${y}</th>`).join('')+'<th scope="col">累计</th></tr></thead><tbody>'+entries.map(p=>`<tr><th scope="row"><button data-id="${p.id}" title="${esc(p.discipline)}">${esc(p.name)}</button></th>`+p.values.map((v,i)=>v===null?'<td class="missing" title="该年无收录记录">—</td>':`<td style="background:${heatColor(v,max)};color:${v/max>.62?'white':'#23495c'}"><button data-id="${p.id}" data-year="${result.years[i]}" aria-label="${esc(p.name)}，${result.years[i]}年，${v}题">${v}</button></td>`).join('')+`<td><strong>${p.total}</strong></td></tr>`).join('')+'</tbody></table></div>';
 $('chart').querySelectorAll('button').forEach(b=>b.onclick=()=>state.chapter?focusPoint(b.dataset.id,b.dataset.year?+b.dataset.year:null):drill(b.dataset.id));
 $('legend').innerHTML='单年题数：0 '+[0,.25,.5,.75,1].map(n=>`<i style="background:${heatColor(n*max,max)}"></i>`).join('')+` ${max} · — 无收录记录`;
}
function svgStart(w,h,label){return `<div class="scroll-chart"><svg class="chart-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">`;}
function activateSVG(){ $('chart').querySelectorAll('[data-point]').forEach(el=>{const act=()=>focusPoint(el.dataset.point,el.dataset.year?+el.dataset.year:null);el.onclick=act;el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();act();}};}); }
function renderCloud(){
 const words=result.rank.slice(0,40),max=words[0]?.total||1,placed=[],canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 // Deterministic spiral packing with measured text rectangles; no external requests.
 let body='';for(const p of words){let size=18+28*Math.sqrt(p.total/max),box,found=false;
 for(let attempt=0;attempt<3&&!found;attempt++,size*=.84){ctx.font=`600 ${size}px sans-serif`;const w=ctx.measureText(p.name).width+16,h=size*1.45;
 for(let t=0;t<3600;t++){const angle=t*.25,r=1.8*Math.sqrt(t)*4,x=500+Math.cos(angle)*r*1.3,y=300+Math.sin(angle)*r*.75;box={x:x-w/2,y:y-h/2,w,h,size};if(box.x<12||box.y<12||box.x+w>988||box.y+h>588)continue;if(placed.every(b=>box.x>=b.x+b.w||box.x+w<=b.x||box.y>=b.y+b.h||box.y+h<=b.y)){found=true;break;}}
 }
 if(!found)continue;placed.push(box);body+=`<text role="button" tabindex="0" data-point="${p.id}" aria-label="${esc(p.name)}，${p.total}题" x="${box.x+box.w/2}" y="${box.y+box.h/2}" text-anchor="middle" dominant-baseline="central" font-size="${box.size}" font-weight="600" fill="${palette[placed.length%palette.length]}"><title>${esc(p.name)}：${p.total}题</title>${esc(p.name)}</text>`;}
 $('chart').innerHTML=svgStart(1000,600,'知识点词云')+body+'</svg></div>';activateSVG();
 $('legend').textContent=`字号按题数缩放；显示 ${placed.length} / ${result.rank.length} 个已考知识点。`;
}
// Keep each label and its incident edges attached while the node floats.
function animateNetwork(svg,top,edges,positions){
 const nodes=[...svg.querySelectorAll('[data-point]')],lines=[...svg.querySelectorAll('line')];
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 let frame=0,last=null,elapsed=0,hovered=false,focused=false,stopped=false;
 function tick(now){
  if(stopped)return;
  if(last!==null)elapsed+=Math.min(now-last,64);
  last=now;
  const offsets={};
  top.forEach((p,i)=>{
   const phase=i*2.39996,amplitude=6+i%5;
   const dy=amplitude*(Math.sin(elapsed/(950+i%4*180)+phase)-Math.sin(phase));
   offsets[p.id]=dy;
   nodes[i].setAttribute('transform',`translate(0 ${dy})`);
  });
  edges.forEach((e,i)=>{
   lines[i].setAttribute('y1',positions[e.ids[0]].y+offsets[e.ids[0]]);
   lines[i].setAttribute('y2',positions[e.ids[1]].y+offsets[e.ids[1]]);
  });
  frame=requestAnimationFrame(tick);
 }
 function sync(){
  cancelAnimationFrame(frame);last=null;
  if(!stopped&&!hovered&&!focused&&!document.hidden&&!reduced.matches)frame=requestAnimationFrame(tick);
 }
 const enter=()=>{hovered=true;sync();},leave=()=>{hovered=false;sync();};
 const focus=()=>{focused=true;sync();},blur=e=>{focused=svg.contains(e.relatedTarget);sync();};
 svg.addEventListener('pointerenter',enter);svg.addEventListener('pointerleave',leave);
 svg.addEventListener('focusin',focus);svg.addEventListener('focusout',blur);
 document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);
 sync();
 return ()=>{
  stopped=true;cancelAnimationFrame(frame);
  svg.removeEventListener('pointerenter',enter);svg.removeEventListener('pointerleave',leave);
  svg.removeEventListener('focusin',focus);svg.removeEventListener('focusout',blur);
  document.removeEventListener('visibilitychange',sync);reduced.removeEventListener('change',sync);
 };
}
function renderNetwork(){
 const top=result.rank.slice(0,24),ids=new Set(top.map(p=>p.id)),edges=result.pairs.filter(e=>e.value>=+$('edgeMin').value&&e.ids.every(id=>ids.has(id))).sort((a,b)=>b.value-a.value),positions={};
 top.forEach((p,i)=>{let a=2*Math.PI*i/top.length-Math.PI/2;positions[p.id]={x:500+280*Math.cos(a),y:350+270*Math.sin(a)};});
 let body='';for(const e of edges){const a=positions[e.ids[0]],b=positions[e.ids[1]];body+=`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#6dabc4" stroke-opacity=".42" stroke-width="${1+Math.sqrt(e.value)}"><title>${esc(P[e.ids[0]].name)} ↔ ${esc(P[e.ids[1]].name)}：${e.value}题</title></line>`;}
 for(const p of top){const pos=positions[p.id],right=pos.x>=500,r=8+16*Math.sqrt(p.total/top[0].total);body+=`<g role="button" tabindex="0" data-point="${p.id}" aria-label="${esc(p.name)}，${p.total}题"><title>${esc(p.name)}：${p.total}题</title><circle cx="${pos.x}" cy="${pos.y}" r="${r}" fill="${({'微观经济学':'#247fa6','宏观经济学':'#b36b37','政治经济学':'#538156'}[p.discipline]||'#538156')}" stroke="white" stroke-width="2"/><text x="${pos.x+(right?r+7:-r-7)}" y="${pos.y+4}" text-anchor="${right?'start':'end'}" font-size="13" fill="#254c60">${esc(p.name)}</text></g>`;}
 $('chart').innerHTML=svgStart(1000,700,'知识点共同考察关系')+body+'</svg></div>';activateSVG();
 stopNetworkMotion=animateNetwork($('chart').querySelector('svg'),top,edges,positions);
 $('legend').innerHTML=`<i style="background:#247fa6"></i>微观经济学 <i style="background:#b36b37"></i>宏观经济学 <i style="background:#538156"></i>政治经济学 · ${top.length} 个节点 / ${edges.length} 条关系${edges.length?'':'（当前阈值下无共现连线）'}`;
 // Text alternative for the strongest relationships.
 $('chart').insertAdjacentHTML('beforeend','<details><summary>查看共现关系明细（'+edges.length+' 条）</summary><table class="table"><thead><tr><th>知识点组合</th><th>共同题数</th></tr></thead><tbody>'+edges.map(e=>`<tr><td>${esc(P[e.ids[0]].name)} / ${esc(P[e.ids[1]].name)}</td><td>${e.value}</td></tr>`).join('')+'</tbody></table></details>');
}
function renderTrend(){
 const top=result.rank.slice(0,5),max=Math.max(1,...top.flatMap(p=>p.values.filter(v=>v!==null))),x=i=>70+i*850/Math.max(1,result.years.length-1),y=v=>340-v*270/max;let body='';
 for(let i=0;i<=max;i++){if(max>10&&i%Math.ceil(max/6)!==0)continue;body+=`<line x1="70" y1="${y(i)}" x2="930" y2="${y(i)}" stroke="#e1eaf0"/><text x="52" y="${y(i)+4}" text-anchor="end" font-size="13" fill="#506b7b">${i}</text>`;}
 result.years.forEach((year,i)=>body+=`<text x="${x(i)}" y="370" text-anchor="middle" font-size="13" fill="#506b7b">${year}</text>`);
 top.forEach((p,j)=>{let path='',started=false;p.values.forEach((v,i)=>{if(v===null){started=false;return;}path+=(started?'L':'M')+x(i)+','+y(v)+' ';started=true;});body+=`<path d="${path}" fill="none" stroke="${palette[j]}" stroke-width="2.5"/>`;p.values.forEach((v,i)=>{if(v===null)return;body+=`<circle role="button" tabindex="0" data-point="${p.id}" data-year="${result.years[i]}" aria-label="${esc(p.name)}，${result.years[i]}年，${v}题" cx="${x(i)}" cy="${y(v)}" r="5" fill="${palette[j]}" stroke="white" stroke-width="1.5"><title>${esc(p.name)} · ${result.years[i]}：${v}题</title></circle>`;});});
 $('chart').innerHTML=svgStart(1000,400,'高频知识点年度考察题数')+body+'</svg></div>';activateSVG();
 $('legend').innerHTML=top.map((p,i)=>`<span><i style="background:${palette[i]}"></i> ${esc(p.name)}</span>`).join('');
}
function renderSupporting(){
 $('ranking').innerHTML=result.rank.length?result.rank.slice(0,10).map(p=>`<div class="rank-row"><button data-point="${p.id}">${esc(p.name)}</button><div class="bar-track"><span style="width:${100*p.total/result.rank[0].total}%"></span></div><span>${p.total} 题</span></div>`).join(''):'<p class="muted">暂无考点记录。</p>';
 $('ranking').querySelectorAll('button').forEach(b=>b.onclick=()=>focusPoint(b.dataset.point));
 $('yearTable').innerHTML='<table class="table"><thead><tr><th>年份</th><th>题数</th><th>知识点数</th></tr></thead><tbody>'+result.years.map(year=>{const rows=result.rows.filter(q=>q.year===year),allowed=new Set(result.points.map(p=>p.id));return `<tr><td>${year}</td><td>${rows.length}</td><td>${new Set(rows.flatMap(q=>q.points.filter(id=>allowed.has(id)))).size}</td></tr>`;}).join('')+'</tbody></table>';
}
function renderAnswer(q){
 const answer=q.answer||'暂无参考答案';
 const entry=(window.EXAM_ANSWER_IMAGES?.questions||[]).find(item=>item.year===q.year&&item.course===q.course&&item.discipline===q.discipline&&q.question.startsWith(item.questionPrefix));
 if(!entry)return ExamMath.render(answer);
 const insertions=entry.images.filter(image=>image.target!=='question').map(image=>{
  const marker=image.placement==='before-marker'?answer.indexOf(image.marker):-1;
  return {offset:marker<0?answer.length:marker,image};
 }).sort((a,b)=>a.offset-b.offset);
 let html='',cursor=0;
 for(const {offset,image} of insertions){
  html+=ExamMath.render(answer.slice(cursor,offset));
  html+=`<figure class="answer-figure"><img src="${esc(image.src)}" width="${image.width}" height="${image.height}" alt="${esc(image.alt)}" loading="lazy"><figcaption>${esc(image.caption)}</figcaption></figure>`;
  cursor=offset;
 }
 return html+ExamMath.render(answer.slice(cursor));
}
function questionImageEntry(q){
 const entry=(window.EXAM_ANSWER_IMAGES?.questions||[]).find(item=>item.year===q.year&&item.course===q.course&&item.discipline===q.discipline&&q.question.startsWith(item.questionPrefix));
 return entry;
}
function renderQuestionText(q,limit=Infinity){
 if(limit!==Infinity)return ExamMath.render(q.question,limit);
 const images=(questionImageEntry(q)?.images||[]).filter(image=>image.target==='question');
 if(!images.length)return ExamMath.render(q.question);
 const insertions=images.map(image=>{
  const marker=image.placement==='before-marker'?q.question.indexOf(image.marker):-1;
  return {offset:marker<0?q.question.length:marker,image};
 }).sort((a,b)=>a.offset-b.offset);
 let html='',cursor=0;
 for(const {offset,image} of insertions){
  html+=ExamMath.render(q.question.slice(cursor,offset));
  html+=`<span class="question-inline-figure" role="group" aria-label="${esc(image.caption)}"><img src="${esc(image.src)}" width="${image.width}" height="${image.height}" alt="${esc(image.alt)}" loading="lazy"><span class="question-figure-caption">${esc(image.caption)}</span></span>`;
  cursor=offset;
 }
 return html+ExamMath.render(q.question.slice(cursor));
}
function renderQuestions(){
 const query=$('search').value.trim().toLowerCase();const rows=result.rows.filter(q=>(!state.point||q.points.includes(state.point))&&(state.pointYear===null||q.year===state.pointYear)&&(!query||[q.question,q.answer,...q.points.map(id=>P[id].name)].join(' ').toLowerCase().includes(query))).sort((a,b)=>b.year-a.year||a.course.localeCompare(b.course)||a.row-b.row);
 const pages=Math.max(1,Math.ceil(rows.length/8));state.page=Math.min(state.page,pages);
 $('questionCount').textContent=`（${rows.length} 题）`;$('clearPoint').hidden=!state.point;
 $('questionScope').textContent=state.point?`当前定位：${P[state.point].name}${state.pointYear?' · '+state.pointYear+'年':''}。搜索仅过滤此处题目列表。`:'当前筛选范围内的真题；展开可查看完整题目与参考答案。搜索仅过滤题目列表。';
 $('questionList').innerHTML=rows.slice((state.page-1)*8,state.page*8).map(q=>`<details class="question" data-question="${q.id}"><summary>${q.year} · ${q.course} · ${esc(q.discipline)} · ${esc(q.sourceChapter)}<strong>${renderQuestionText(q,100)}</strong></summary><details class="answer"><summary>查看参考答案</summary><div class="full">${renderAnswer(q)}</div></details></details>`).join('')||'<p class="empty">暂无符合条件的题目。</p>';
 // Expand the existing question text in place; never show a duplicate body.
 $('questionList').querySelectorAll('details.question').forEach(detail=>{
  const question=rows.find(q=>q.id===detail.dataset.question);
  detail.addEventListener('toggle',()=>{
   detail.querySelector('summary > strong').innerHTML=renderQuestionText(question,detail.open?Infinity:100);
  });
 });
 $('pageLabel').textContent=`${state.page} / ${pages} 页`;$('prev').disabled=state.page===1;$('next').disabled=state.page===pages;
}
function clearFocus(){state.point='';state.pointYear=null;state.page=1;}
for(const id of ['course','discipline','chapter'])$(id).onchange=()=>{state[id]=$(id).value;clearFocus();if(id==='discipline'){state.chapter='';chapterOptions();}update();};
for(const id of ['start','end']){const el=$(id);el.min=D.years[0];el.max=D.years.at(-1);el.value=state[id];el.oninput=()=>{state[id]=+el.value;if(state.start>state.end){if(id==='start')state.end=state.start;else state.start=state.end;}clearFocus();update();};}
$('reset').onclick=()=>{Object.assign(state,{course:'',discipline:'',chapter:'',start:D.years[0],end:D.years.at(-1)});$('course').value='';$('discipline').value='';$('search').value='';$('edgeMin').value='1';clearFocus();chapterOptions();update();};
$('back').onclick=()=>{state.chapter='';$('chapter').value='';clearFocus();update();};
const tabs=[...document.querySelectorAll('[data-tab]')];tabs.forEach((b,i)=>{b.onclick=()=>{state.tab=b.dataset.tab;tabs.forEach(t=>{t.setAttribute('aria-selected',t===b?'true':'false');t.tabIndex=t===b?0:-1;});renderChart();};b.onkeydown=e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();const j=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;tabs[j].focus();tabs[j].click();}};});
$('edgeMin').onchange=renderChart;$('clearPoint').onclick=()=>{clearFocus();renderQuestions();};$('search').oninput=()=>{state.page=1;renderQuestions();};$('prev').onclick=()=>{state.page--;renderQuestions();};$('next').onclick=()=>{state.page++;renderQuestions();};
chapterOptions();update();
})();
