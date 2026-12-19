(()=>{
 const list=document.getElementById('latest-news-list'),empty=document.getElementById('latest-news-empty');
 if(!list||!empty)return;
 const news=(window.LATEST_NEWS||[]).filter(item=>item&&typeof item.title==='string'&&item.title.trim()).slice().reverse().sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
 // Later entries win ties on the same upload date; keep the full archive intact.
 const limit=Number(list.dataset.limit)||news.length;
 const visibleNews=news.slice(0,limit);
 for(const item of visibleNews){
  const row=document.createElement('li'),heading=document.createElement('h3');
  let url;try{url=item.url?new URL(item.url,location.href):null;}catch{}
  if(url&&['http:','https:'].includes(url.protocol)){
   const link=document.createElement('a');link.href=url.href;link.textContent=item.title;link.target='_blank';link.rel='noopener noreferrer';heading.append(link);
  }else heading.textContent=item.title;
  row.append(heading);
  if(/^\d{4}-\d{2}-\d{2}$/.test(item.date||'')){const date=document.createElement('time');date.dateTime=item.date;date.textContent=item.date;row.append(date);}
  if(item.summary){const summary=document.createElement('p');summary.textContent=item.summary;row.append(summary);}
  list.append(row);
 }
 list.hidden=!news.length;empty.hidden=!!news.length;
})();
