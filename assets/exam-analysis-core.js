/* Pure aggregation shared by the UI and regression checks. */
(function(root){
function analyze(data,f){
 const years=data.years.filter(y=>y>=f.start&&y<=f.end);
 const base=data.questions.filter(q=>(!f.course||q.course===f.course)&&(!f.discipline||q.discipline===f.discipline)&&q.year>=f.start&&q.year<=f.end);
 const rows=base.filter(q=>!f.chapter||q.chapters.includes(f.chapter));
 const chapters=data.chapters.filter(c=>(!f.discipline||c.discipline===f.discipline)&&(!f.chapter||c.id===f.chapter));
 const points=data.points.filter(p=>(!f.discipline||p.discipline===f.discipline)&&(!f.chapter||p.chapter===f.chapter));
 const count=(ids,field)=>ids.map(item=>({...item,total:rows.filter(q=>q[field].includes(item.id)).length,values:years.map(y=>base.some(q=>q.year===y)?rows.filter(q=>q.year===y&&q[field].includes(item.id)).length:null)}));
 const pc=count(points,'points'),cc=count(chapters,'chapters');
 const allowed=new Set(points.map(p=>p.id)); const pairs=new Map();
 rows.forEach(q=>{const ids=[...new Set(q.points.filter(p=>allowed.has(p)))].sort();for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){const key=ids[i]+'|'+ids[j];pairs.set(key,(pairs.get(key)||0)+1);}});
 return {years,rows,base,points:pc,chapters:cc,pairs:[...pairs].map(([key,value])=>({ids:key.split('|'),value})),rank:[...pc].filter(p=>p.total).sort((a,b)=>b.total-a.total||a.id.localeCompare(b.id)),occurrences:pc.reduce((n,p)=>n+p.total,0)};
}
root.ExamAnalysis={analyze}; if(typeof module!=='undefined')module.exports=root.ExamAnalysis;
})(typeof window!=='undefined'?window:globalThis);
