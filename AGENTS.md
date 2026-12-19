# 项目约定

用户会持续为真题参考答案添加配图，这些对应关系还需用于未来的刷题小程序。
- 真题配图的权威映射文件为 `assets/answer-images/index.json`；图片保存在 `assets/answer-images/`。
- 用年份、科目、学科和题目编号识别题目，不依赖 Excel 行号或分页顺序。
- 每次添加、替换或删除配图时同步更新映射，保留其他已有图片及其顺序、说明和插入位置。
- 更新后运行 `python3 scripts/build-answer-images.py` 同步生成浏览器映射，勿仅在渲染函数中硬编码关联。
- 详见 `assets/answer-images/README.md`。向其他项目迁移时一并迁移映射与实际图片。
