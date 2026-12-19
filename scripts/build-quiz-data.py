"""Import supplemental workbook questions; retain shared analysis-page true exams."""
import hashlib,json,re,sys
from pathlib import Path
import openpyxl
root=Path(__file__).resolve().parents[1]
source=Path(sys.argv[1]) if len(sys.argv)>1 else root.parent/'练习题数据.xlsx'
w=openpyxl.load_workbook(source,read_only=True,data_only=True)
normalize=lambda s:re.sub(r'\s+','',str(s))
exam=json.loads((root/'assets/exam-data.js').read_text().split(' = ',1)[1].rstrip(';\n'))
seen={(q['discipline'],normalize(q['question'])) for q in exam['questions']}
questions=[];duplicates=[];total=0
for sheet in w:
 for row,values in enumerate(sheet.values,1):
  if not values[0] or str(values[0]).strip()=='题目':continue
  total+=1
  text,answer,origin,discipline,chapter=values[:5]
  assert all([text,answer,origin,discipline,chapter]),f'Missing field: {sheet.title}:{row}'
  key=(str(discipline).strip(),normalize(text))
  if key in seen:duplicates.append(f'{sheet.title}:{row}');continue
  seen.add(key)
  identity='\0'.join(str(v).strip() for v in [text,origin,discipline,chapter])
  questions.append(dict(id='practice-'+hashlib.sha256(identity.encode()).hexdigest()[:24],question=str(text).strip(),answer=str(answer).strip(),source=str(origin).strip(),discipline=str(discipline).strip(),chapter=str(chapter).strip()))
data=dict(source=source.name,questions=questions)
(root/'Quiz/assets/practice-data.js').write_text('window.PRACTICE_DATA = '+json.dumps(data,ensure_ascii=False).replace('</','<\\/')+';\n')
print(json.dumps(dict(rows=total,added=len(questions),duplicates=duplicates,total=len(exam['questions'])+len(questions)),ensure_ascii=False))
