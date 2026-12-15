"""Read the workbook without modifying it; regenerate the offline website data."""
import json,re,sys,hashlib
from pathlib import Path
import openpyxl
sources=[Path(p) for p in sys.argv[1:]] if len(sys.argv)>1 else [Path('../历年真题数据.xlsx'), Path('../政经真题.xlsx')]
workbooks=[openpyxl.load_workbook(source,read_only=True,data_only=True) for source in sources]
chapters=[]; points=[]; lookup={}; ch_lookup={}
for source_index,w in enumerate(workbooks):
 for sh in w.worksheets[1:]:
  if source_index==0 and not sh.title.startswith(('微观经济学','宏观经济学')): continue
  discipline='政治经济学' if sh.title.startswith('政经') else sh.title[:5]
  for c,k,*_ in list(sh.values)[1:]:
   if not c or not k: continue
   c=str(c).strip(); k=str(k).strip(); ck=(discipline,c)
   if ck not in ch_lookup:
    ch_lookup[ck]=f'c{len(chapters)}'; chapters.append(dict(id=ch_lookup[ck],name=c,discipline=discipline))
   key=(discipline,k)
   assert key not in lookup, f'Duplicate knowledge point: {key}'
   point=dict(id=f'p{len(points)}',name=k,chapter=ch_lookup[ck],discipline=discipline)
   points.append(point); lookup[key]=point
aliases={'完全竞争市场均衡':'完全竞争市场与福利','不完全竞争':'不完全竞争市场','外部性和公共物品':'外部性与公共物品'}
questions=[]; notes=[]
for source_index,w in enumerate(workbooks):
 for row,r in enumerate(list(w.worksheets[0].values)[1:],2):
  if not r[0]: continue
  q,answer,course,year,discipline,chapter,raw=r[:7]
  if source_index==0 and discipline not in ('微观经济学','宏观经济学'): continue
  names=list(dict.fromkeys(x.strip() for x in re.split('[、，,；;\n]',str(raw or '')) if x.strip()))
  if '，' in str(raw): notes.append(f'真题数据第{row}行：中文逗号按知识点分隔符拆分。')
  for k in names:
   if (discipline,k) not in lookup:
    assert source_index>0, f'Unknown knowledge point: {(discipline,k)}'
    point=dict(id=f'p{len(points)}',name=k,chapter=ch_lookup[(discipline,chapter)],discipline=discipline)
    points.append(point); lookup[(discipline,k)]=point
    notes.append(f'{sources[source_index].name}第{row}行：知识点“{k}”未列于章节表，按题目所属章节“{chapter}”补入。')
  mapped=[lookup[(discipline,k)] for k in names]
  main=ch_lookup[(discipline,aliases.get(chapter,chapter))]
  # Repair the known delimiter typo without changing the original workbook.
  if q.startswith('【1602 X1】'):
   q=q.replace('$C_{B}=$$Q_{B}^{2}+5Q_{B}+5$', '$C_{B}=Q_{B}^{2}+5Q_{B}+5$').replace('$P(Q)=400-Q,$', '$P(Q)=400-Q$，')
  # The source stores this scanned table as Markdown. The website uses the clearer
  # source image in the same position, so keep only the lead-in and subquestions.
  if q.startswith('【2002 X3】'):
   table_heading='### 表格部分'
   text_heading='### 文字部分'
   table_start=q.find(table_heading)
   text_start=q.find(text_heading)
   if table_start>=0 and text_start>table_start:
    q=q[:table_start].rstrip()+'\n'+q[text_start+len(text_heading):].lstrip()
   q=q.replace(table_heading,'').replace(text_heading,'')
   table_start=q.find('\n|')
   question_start=q.find('\n（1）')
   if table_start>=0 and question_start>table_start:
    q=q[:table_start].rstrip()+'\n'+q[question_start:].lstrip()
  questions.append(dict(id=f'q{row}' if source_index==0 else f'q{source_index}_{row}',row=row,question=q,answer=answer or '',course=str(int(course)),year=int(year),discipline=discipline,sourceChapter=chapter,mainChapter=main,points=[x['id'] for x in mapped],chapters=list(dict.fromkeys([main]+[x['chapter'] for x in mapped]))))

data=dict(source='、'.join(p.name for p in sources),sources=[dict(name=p.name,sha256=hashlib.sha256(p.read_bytes()).hexdigest()) for p in sources],chapters=chapters,points=points,questions=questions,notes=notes,years=sorted({q['year'] for q in questions}))
Path('assets/exam-data.js').write_text('window.EXAM_DATA = '+json.dumps(data,ensure_ascii=False).replace('</','<\\/')+';\n')
print(json.dumps(dict(questions=len(questions),chapters=len(chapters),points=len(points),pointOccurrences=sum(len(q['points']) for q in questions),crossChapterQuestions=sum(len(q['chapters'])>1 for q in questions),notes=notes),ensure_ascii=False))
