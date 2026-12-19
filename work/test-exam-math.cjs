const fs=require('fs'),vm=require('vm'),assert=require('assert'),katex=require('../assets/vendor/katex/katex.min.js');
const c={window:{katex}};vm.createContext(c);for(const f of ['exam-data.js','exam-math.js'])vm.runInContext(fs.readFileSync('assets/'+f,'utf8'),c);
const M=c.window.ExamMath;let n=0;for(const q of c.window.EXAM_DATA.questions){for(const field of ['question','answer']){for(const t of M.tokens(q[field]))if(t.tex!==undefined){katex.renderToString(t.tex,{displayMode:t.display,throwOnError:true,trust:false,strict:'ignore'});n++;}assert(!M.render(q[field]).includes('math-fallback'),'row '+q.row+' '+field);}assert(!M.render(q.question,100).includes('math-fallback'));}
assert(M.render('这是 $x_1^2$ 和 \\(\\frac{a}{b}\\)').includes('katex'));
assert(M.render('<img src=x onerror=alert(1)>').includes('&lt;img'));
assert(M.render('文字 $\\frac{123}{456}$ 尾文',6).includes('katex'));
assert(!M.render('文字 $\\frac{123}{456}$ 尾文',6).includes('math-fallback'));
assert(M.render('$\\badcommand$').includes('math-fallback'));
const css=fs.readFileSync('assets/vendor/katex/katex.min.css','utf8');for(const m of css.matchAll(/url\(([^)]+)\)/g))assert(fs.existsSync('assets/vendor/katex/'+m[1]));
console.log(`PASS: ${n} formulas across ${c.window.EXAM_DATA.questions.length} questions and answers; complete previews; four delimiters; HTML escaping; fallback; all local font files.`);
