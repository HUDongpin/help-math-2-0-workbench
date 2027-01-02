# 德州数学扩展单元课堂材料

这四册只收录这次新增的 40 个单元、183 个学习步骤。原有 18 个单元继续使用原来的材料。英语、西语、学生版和教师版共用页码。第 1 页按年级导航，第 2 至 4 页可点击单元或 TEKS 编号，第 5 至 187 页按编排顺序逐步展开。页脚可返回目录。

- 学生可打印单页，也可在支持 PDF 表单的阅读器中填写数值，另存个人副本。每种语言有 606 个空白作答栏。图示、运算过程、理由和实际试验记录留在纸上。PDF 不提交成绩。
- 教师页包括示范过程、完整的操作表、两道热身、两道课堂检查、独立任务、数值解答和追问建议。题目字母对应同版数字课的选项顺序。不要把教师版与学生用纸一并分发。
- 图示或口头解释须由教师判读。教材制作和程序核验本身不构成教研签收、人工听审或正式发布。

## 2026 年 12 月 27 日 · 课堂用书

| 版本 | English | Español |
|---|---|---|
| 教师册 | [Teacher guide](../../../../../output/pdf/HELP-Math-Texas-Expansion-Teacher-EN.pdf) | [Guía docente](../../../../../output/pdf/HELP-Math-Texas-Expansion-Teacher-ES.pdf) |
| 学生用纸 | [Student workbook](../../../../../output/pdf/HELP-Math-Texas-Expansion-Student-EN.pdf) | [Cuaderno del estudiante](../../../../../output/pdf/HELP-Math-Texas-Expansion-Student-ES.pdf) |

核对 6.3A 时，教师册第 74 页用 2/7 做热身，独立复测另用 3/8。第 142 页的 7.9D 热身题用四个全等三角形组成的展开图，中央三角形是底面。每面 9 平方单位，侧面积 27 平方单位，总面积 36 平方单位。可从[本版复验入口](../../../../../outputs/texas-teks-polish-20261227/START-HERE.html)按编号查找活动。

## 读图和频数表

5.9A 教师册第 57 页将封面颜色与页数分别统计，两组频数各合计 6。6.3C 教师册第 71 页按顺序展示加入零对与移走正筹码。6.13A 第 108 页在教师册中展示课堂示范，在学生册中展示另一组独立复测图。两版的点图、茎叶图、直方图和箱线图与课内[图形数据](../../../../../apps/web/components/texas/distribution-graphs.json)一致。核验时按两版各自的图读取数值。

## 从项目根目录生成

[数据入口](data.mjs)调用现有编排器和[单元编译器](../compile.mjs)，核对新增单元与旧版路径的关系。[排版脚本](classroom.py)使用 ReportLab、DejaVu Sans Condensed 和 Rubik Bold。默认使用本机 Codex 环境中 LibreOffice 附带的字体。其他环境可用 `--fonts` 指定同一组 TrueType 字体。使用独立输出目录可保留历史版。

```sh
scripts=curriculum/texas/pilot/expansion/print
py="$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/bin/python3"
run=$(mktemp -d)
"$py" -sB "$scripts/classroom.py" --output "$run/pdf" --audit "$run/audit"
"$py" -sB "$scripts/verify.py" --input "$run/pdf" --audit "$run/audit" --scratch "$run/renders" --runtime curriculum/texas/pilot/runtime.json
```

[检查脚本](verify.py)使用 pypdf、pdfplumber、Pillow 和 Poppler 的 `pdftoppm`。执行完整验证时，`--runtime` 指向已接入这 183 步的对应版本。仅复核印刷材料可以省略这个参数。检查覆盖文本、题目与答案顺序、页码、书签、文内链接、排版越界、表单字段、页面控件和填写后的显示。检查中填写的测试副本仅保存在临时目录。

`pages.json` 列出 TEKS 和页码，`generation.json` 记录输入、字体、脚本和文件摘要，`verification.json` 记录通过的检查。印刷内容变化时须重新生成并核验相应版本。
