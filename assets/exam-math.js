/* Render only delimited TeX. Plain workbook text is always HTML-escaped. */
(function(root){
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function tokens(text){
 const pattern=/(?<!\\)\$\$([\s\S]*?)(?<!\\)\$\$|\\\[([\s\S]*?)\\\]|\\\(([\s\S]*?)\\\)|(?<![\\$])\$(?!\$)((?:\\\$|[^$])*?)(?<!\\)\$/g;
 const out=[];let end=0;
 for(const m of String(text).matchAll(pattern)){if(m.index>end)out.push({text:text.slice(end,m.index)});out.push({text:m[0],tex:m[1]??m[2]??m[3]??m[4],display:m[1]!==undefined||m[2]!==undefined});end=m.index+m[0].length;}
 if(end<text.length)out.push({text:text.slice(end)});return out;
}
function render(text,limit=Infinity){
 let length=0,html='',truncated=false;
 for(const token of tokens(String(text))){
  if(length>=limit){truncated=true;break;}
  if(token.tex!==undefined){
   try{html+=root.katex.renderToString(token.tex,{displayMode:token.display&&limit===Infinity,throwOnError:true,trust:false,strict:'ignore',maxExpand:1000,maxSize:20,output:'htmlAndMathml'});}
   catch(error){html+='<span class="math-fallback" title="此公式格式不完整，显示原文">'+escape(token.text)+'</span>';}
   length+=token.text.length;
  }else{const take=token.text.slice(0,Math.max(0,limit-length));html+=escape(take);length+=take.length;if(take.length<token.text.length){truncated=true;break;}}
 }
 return html+(truncated?'…':'');
}
root.ExamMath={tokens,render};
})(typeof window!=='undefined'?window:globalThis);
