"""Build the file:// compatible browser mapping from the reusable JSON manifest."""
import json
from pathlib import Path
root = Path(__file__).resolve().parents[1]
data = json.loads((root / 'assets/answer-images/index.json').read_text())
(root / 'assets/answer-images.js').write_text('window.EXAM_ANSWER_IMAGES = ' + json.dumps(data, ensure_ascii=False) + ';\n')
