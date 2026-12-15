/* Combine shared true exams with the supplemental practice workbook. */
window.QUIZ_DATA = {
  source: window.EXAM_DATA.source,
  questions: [...window.EXAM_DATA.questions.map(q => ({
    ...q,
    id: encodeURIComponent(JSON.stringify([q.year, q.course, q.discipline, q.question])),
    source: '真题',
    chapter: q.sourceChapter
  })), ...window.PRACTICE_DATA.questions].map(q => ({
    ...q,
    chapter: q.chapter === '完全竞争市场与福利' ? '完全竞争市场均衡与福利' : q.chapter
  }))
};
