# 真题参考答案配图

`index.json` 是题目与图片对应关系的唯一编辑来源，可供后续刷题小程序导入。图片路径相对于网站根目录。复制到其他项目时需一并复制图片文件。

每道题使用年份、科目、学科及题目编号共同识别，不依赖 Excel 行号或列表排序。`key` 是稳定业务标识；`questionPrefix` 用于当前页面匹配。images 数组保留图片顺序、尺寸、说明和插入位置。`before-marker` 表示插入到答案指定文字之前，`answer-end` 表示答案末尾。

以后新增配图时：保存原图到此目录，更新 index.json 对应题目的 images，然后运行 `python3 scripts/build-answer-images.py` 生成浏览器使用的 assets/answer-images.js。不要仅在页面中硬编码，也不要覆盖已有配图。文件协议页面通过生成的 JS 读取数据，避免直接 fetch JSON 的限制。

题干图片使用 `target: "question"`。`placement: "question-end"` 会在题干末尾显示；`placement: "before-marker"` 会按 `marker` 插入题干指定文字之前。题干图片仅在展开题目后显示。未指定 target 的既有图片均属于参考答案；迁移时须保留这一区分。

练习题没有年份及考试编号时，使用题库稳定的 `questionId` 匹配（如 practice- 前缀的内容标识），并记录 source、discipline 和 questionPrefix 便于核对；不要使用行号。刷题页面优先按 questionId 匹配，真题继续使用原有复合标识。
