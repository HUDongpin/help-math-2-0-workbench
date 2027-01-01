# HELP Math 2.0 · Texas TEKS 双语试点

本目录为 [Texas 教学顺序](../README.md) 的 56 条本机学习路径，覆盖 58 个单元。它们共用 HELP Math 的课程资源索引，使用现有 Teacher Studio 工作区、My Lesson 课页和播放控件。学生通过 Knowledge Galaxy 星图查看先修要求、当前步骤和已完成步骤。

## 2027 年 1 月 1 日 · 英西双语课名

[课名表](lesson-titles.json)按教学步骤的完整标准组合索引，每项依次为英文和西班牙文。一个步骤可以对应两个标准，例如 `7.6F+7.12B`。每个课名应说清本课要学的数学内容。修改后请重启本机服务，运行下方课程检查和 `node --import tsx --test apps/web/tests/texas-pilot.test.ts`。

本机课程读取器验证 `runtime.json` 后加载课名。只改课名时不用重建课程、重录音频或更换进度版本。My Lesson、教师目录与星图详情共用课名，完整教学目标另行显示。星图节点空间有限，保留活动短名，悬停或选择可查看课名。

按下方本机运行说明启动服务后，可在项目根目录运行课名浏览器检查。默认使用空白浏览器，核对全部目录与每条路径的首课。使用专门生成的模拟进度文件可逐步复查已解锁课名。不要传入学生个人记录。

```sh
for lang in en es; do
  for view in lesson teacher galaxy; do
    node curriculum/texas/pilot/browser-titles.mjs --origin http://127.0.0.1:4376 \
      --lang "$lang" --view "$view" --out reports/texas-title-check
  done
done
```

仅 `--view lesson` 支持 `--sheet <模拟进度文件>`。脚本通过正常的进度恢复逻辑读取模拟记录，并在隔离的浏览器上下文中检查课名和导航。这个检查不评定学习成绩或音频质量。

## 2026 年 12 月 28 日 · 五个早期试点的独立复测

4-07、7-08、7-09、7-10、8-10 的 19 步各增加一道英西双语独立复测，合计 61 个数值栏位。学生先在纸上或口头说明推理，再提交一次。程序核对数值，教师判断图示和解释。复测题、答案、解析和评分依据保存在[几何与数据](geometry-data-retests.json)和[金融数学](finance-retests.json)。[离线教师复核页](../../../outputs/texas-teks-p0-20261228/index.html)含答案、224 段现用录音和 23 段修订前录音。详见[中文报告](../../../reports/texas-teks-p0-20261228/README.md)和[英文报告](../../../reports/texas-teks-p0-20261228/DELIVERY.md)。

旧路径 geometry、data、finance 恢复已完成的引导题、星和后续解锁。旧进度不会自动生成新复测的答案、提交或教师决定。学生可在星图选择已经获得星的步骤补做。新学习者仍需按顺序提交复测。构建时使用[原录音索引差异](guided-voice-history.json)还原初版音频清单并核对历史版本摘要。此前的离线扩展课堂包仍覆盖 40 个单元。

## 2026 年 12 月 27 日 · 137 项质量优化

[打开本版索引](../../../outputs/texas-teks-polish-20261227/START-HERE.html)，或下载[教师复验整包](../../../outputs/texas-teks-polish-20261227/HELP-Math-Texas-137-Quality-EN-ES.zip)。课程版本 `e01d2bd0fbc8` 涉及 43 个单元、100 个教学步骤。35 项教学改动与 102 项语音修订可在[逐条对照页](../../../outputs/texas-teks-polish-20261227/index.html)复核。同一活动的英西语可切换。旧录音仅供对照。[前期 6 个单元的补充页](../../../outputs/texas-teks-polish-20261227/early/index.html)收录其中 21 项。

课堂包只覆盖新增 40 个单元。向学生分发时请使用[学生专用包](../../../outputs/texas-teks-polish-20261227/HELP-Math-Texas-G3-G8-Students-EN-ES.zip)。在模拟的上一版完整学习记录中，本版承接 243 步与 970 道引导题的作答。11 条路径上有 13 步考核内容变化，另有 14 步须按顺序重新完成。详见[逐路径清单](../../../reports/texas-teks-polish-20261227/PROGRESS.md)和[本版验证范围](../../../reports/texas-teks-polish-20261227/README.md)。

## 上一阶段 · 19 项优先修订

[19 项修订对照页](../../../outputs/texas-teks-revisions-20261227/index.html)及[上一阶段复验报告](../../../reports/texas-teks-revisions-20261227/README.md)保留当时的课程内容。可比对[19 项修订后的课堂包](../../../outputs/texas-teks-expansion-20261227-19/HELP-Math-Texas-G3-G8-Expansion.zip)和[12 月 26 日课堂包](../../../outputs/texas-teks-expansion-20261226/HELP-Math-Texas-G3-G8-Expansion.zip)。

6.3C 只改了教师提示，保留经过校验的旧答卷。6.13A 的示范和独立复测现要求直接读图，旧答卷仍在原版本。此前已经完成 6-09 的学生在新版需重做 6.13A 和后续的 6.12D。4.2H 保留历史首答，旧答卷无法证明学生在新版控件下独立得出格长。

## 本次扩展

| 年级 | 新接入单元 | 增加步数 | 接入后步数 | 课堂包起始页 |
|---|---|---:|---:|---:|
| G3 | 3-09 | 6 | 46 | 5 |
| G4 | 4-05，4-08 至 4-10 | 16 | 46 | 11 |
| G5 | 5-01 至 5-09 | 39 | 39 | 27 |
| G6 | 6-01 至 6-10 | 52 | 52 | 66 |
| G7 | 7-01 至 7-07 | 32 | 42 | 118 |
| G8 | 8-01 至 8-09 | 38 | 45 | 150 |
| 合计 | 40 个单元 | 183 | 270 | |

每种语言的完整课程有 270 个示范、1,078 道热身或检查题和 270 个单次提交的独立复测。题目包括 125 道改编热身、392 道新编热身和 561 道课堂检查。五个早期试点单元保留原来的 74 道引导题，另加 19 道独立复测。7.6F 和 7.12B 共用一个抽样推断步骤。共涉及 271 条内容要求、224 个知识点。另有 42 条数学过程要求融入单元。

[教师端](http://127.0.0.1:4376/?role=teacher&screen=texas&pilot=unit309)可查年级、单元和 TEKS 编号。[学生星图](http://127.0.0.1:4376/?screen=galaxy&pilot=unit309)按年级筛选，单元内按步骤解锁。新路径标识为 `unit` 加去连字符的单元号，例如 8-09 是 `unit809`。保留旧路径的标识和成绩记录。完成相邻活动后可以选择下一单元，原金融路径仍合并三个单元。单元导航不代替教师布置，也不自动给先修项记分。

每个新增步骤有三段讲解、两个双语词条、一项可操作的建模任务、一道解释题、两道新编热身、两道课堂检查和一项独立复测。正负数、分数与小数可用于新任务。输入数值时不用千位分隔符，点号或逗号表示小数点。课堂检查沿用已有的双语情境。原题库中推荐的 238 个题位引用只在教师端供选用。新热身采用自己独立的编号。教师可以看到首答、订正、取用提示的顺序和独立复测的首次提交，并决定继续、追问或重教。共享的 7.6F 与 7.12B 在补学返回时保留学生实际请求的编号。

[教学内容与格式](expansion/AUTHORING.md)和[编译检查](expansion/compile.mjs)与现有生成器共用同一条课程顺序。[操作表](../../../apps/web/components/texas/investigation-lab.tsx)在已录入的数据上展示模型。坐标图、分数条、数轴、体积模型、预算和随机试验分别按课程活动使用。随机试验显示每次真实生成的结果，固定示例与实际试验分开核对。口头解释、纸上作图和独立试验记录由教师判读。

40 个扩展单元有 2,196 段 MP3，英语 Samantha（en-US）和西班牙语 Paulina（es-MX）各 1,098 段。加上前期 18 个单元的 1,040 段，共 3,236 段，每种语言 1,618 段。[听取早期版本的语音样本](../../../outputs/texas-teks-audio-samples/试听英西双语课堂.html)，或从[40 个扩展单元的录音目录](../../../reports/texas-teks-polish-20261227/听审目录.html)选听任意一组。语音为合成讲解，教学复核、人工听审及发布仍需分别记录。

[下载完整扩展课堂包](../../../outputs/texas-teks-expansion/HELP-Math-Texas-G3-G8-Expansion.zip)，解压后教师使用 [index.html](../../../outputs/texas-teks-expansion/index.html)，学生使用 [Students/Practice.html](../../../outputs/texas-teks-expansion/Students/Practice.html)。离线版不回传成绩，刷新或关闭页面后练习记录清空。四本[配套用书](expansion/print/README.md)按同一活动页码排版，学生册每种语言 606 个可填写空栏。[本版离线记录](../../../reports/texas-teks-polish-20261227/evidence/classroom.json)列出各浏览器实测范围。[首次扩展记录](../../../reports/texas-teks-expansion-20261226/README.md)保留原始数据。

## 原有 18 个单元

| 学习路径 | Texas 单元 | TEKS | 互动示范 | 热身（改编＋新编） | 新编检查 | 独立复测 |
|---|---|---|---:|---:|---:|---:|
| G3 十万以内的数与位值 | 3-01 | 3.2B、3.2A、3.2D、3.2C | 4 | 8 | 8 | 4 |
| G3 加减法、估算与钱币 | 3-02 | 3.4B、3.5A、3.4A、3.4C | 4 | 6＋2 | 8 | 4 |
| G3 从等量分组到乘法 | 3-03 | 3.4D、3.4E、3.5C、3.4I、3.5E、3.4G | 6 | 8＋4 | 12 | 6 |
| G3 平均分、乘除关系与应用 | 3-04 | 3.4H、3.4J、3.4F、3.5D、3.5B、3.4K | 6 | 12 | 12 | 6 |
| G3 从等分到分数和数轴 | 3-05 | 3.3C、3.3E、3.3D、3.3A、3.7A、3.3B、3.6E、3.3F、3.3G、3.3H | 10 | 12＋8 | 20 | 10 |
| G3 图形、周长与面积 | 3-06 | 3.6A、3.6B、3.7B、3.6C、3.6D | 5 | 9＋1 | 10 | 5 |
| G3 时间、容量与重量 | 3-07 | 3.7C、3.7D、3.7E | 3 | 3＋3 | 6 | 3 |
| G3 分类数据与统计图 | 3-08 | 3.8A、3.8B | 2 | 2＋2 | 4 | 2 |
| G4 大数、位值与估算 | 4-01 | 4.2A、4.2B、4.2C、4.2D、4.4G | 5 | 10 | 10 | 5 |
| G4 小数、分数与数轴 | 4-02 | 4.2E、4.2G、4.3G、4.2H、4.2F、4.4A | 6 | 12 | 12 | 6 |
| G4 乘除策略与余数 | 4-03 | 4.4B、4.4C、4.4D、4.4E、4.4F、4.4H | 6 | 11＋1 | 12 | 6 |
| G4 多步问题与数列规律 | 4-04 | 4.5A、4.5B | 2 | 4 | 4 | 2 |
| G4 直线、角与图形分类 | 4-06 | 4.6A、4.7A、4.7B、4.7C、4.7D、4.7E、4.6C、4.6D、4.6B | 9 | 13＋5 | 18 | 9 |
| G4 周长与面积 | 4-07 | 4.5C、4.5D | 2 | 4 | 6 | 2 |
| G7 数据分析与抽样 | 7-08 | 7.6G、7.12A、7.6F 与 7.12B、7.12C | 4 | 4 | 14 | 4 |
| G7–G8 金融数学 | 7-09、7-10、8-10 | 7.13A–F、8.12A–G | 13 | 7 | 39 | 13 |

上表所列的前期单元包括 88 条内容要求、75 个知识点、87 个教学步骤。每种语言在这些前期单元有 87 个互动示范、346 道可改答选择题和 87 道单次提交的独立复测。选择题中有 125 道按题库改编的热身、26 道新编热身和 195 道课堂检查。两种语言共使用 1,040 段课内合成录音。每个示范有三段同步讲解和两个双语词条。

## 试用三、四年级的 A、B1、B2、B3、C1、C2、C3、C4 和 4-07 单元

| 单元 | 英语 | 西班牙语 |
|---|---|---|
| 四年级 4-04 | [教师备课](http://127.0.0.1:4376/?role=teacher&screen=texas&pilot=patterns4) 或 [学生星图](http://127.0.0.1:4376/?screen=galaxy&pilot=patterns4) | [教师备课](http://127.0.0.1:4376/es?role=teacher&screen=texas&pilot=patterns4) 或 [学生星图](http://127.0.0.1:4376/es?screen=galaxy&pilot=patterns4) |
| 四年级 4-02 | [教师备课](http://127.0.0.1:4376/?role=teacher&screen=texas&pilot=decimals4) 或 [学生星图](http://127.0.0.1:4376/?screen=galaxy&pilot=decimals4) | [教师备课](http://127.0.0.1:4376/es?role=teacher&screen=texas&pilot=decimals4) 或 [学生星图](http://127.0.0.1:4376/es?screen=galaxy&pilot=decimals4) |
| 三年级 3-07 | [教师备课](http://127.0.0.1:4376/?role=teacher&screen=texas&pilot=time3) 或 [学生星图](http://127.0.0.1:4376/?screen=galaxy&pilot=time3) | [教师备课](http://127.0.0.1:4376/es?role=teacher&screen=texas&pilot=time3) 或 [学生星图](http://127.0.0.1:4376/es?screen=galaxy&pilot=time3) |
| 三年级 3-08 | [教师备课](http://127.0.0.1:4376/?role=teacher&screen=texas&pilot=charts3) 或 [学生星图](http://127.0.0.1:4376/?screen=galaxy&pilot=charts3) | [教师备课](http://127.0.0.1:4376/es?role=teacher&screen=texas&pilot=charts3) 或 [学生星图](http://127.0.0.1:4376/es?screen=galaxy&pilot=charts3) |
| 三年级 3-05 | [教师备课](http://127.0.0.1:4376/?role=teacher&screen=texas&pilot=fractions3) 或 [学生星图](http://127.0.0.1:4376/?screen=galaxy&pilot=fractions3) | [教师备课](http://127.0.0.1:4376/es?role=teacher&screen=texas&pilot=fractions3) 或 [学生星图](http://127.0.0.1:4376/es?screen=galaxy&pilot=fractions3) |
| 四年级 4-03 | [教师备课](http://127.0.0.1:4376/?role=teacher&screen=texas&pilot=products4) 或 [学生星图](http://127.0.0.1:4376/?screen=galaxy&pilot=products4) | [教师备课](http://127.0.0.1:4376/es?role=teacher&screen=texas&pilot=products4) 或 [学生星图](http://127.0.0.1:4376/es?screen=galaxy&pilot=products4) |
| 四年级 4-06 | [教师备课](http://127.0.0.1:4376/?role=teacher&screen=texas&pilot=angles4) 或 [学生星图](http://127.0.0.1:4376/?screen=galaxy&pilot=angles4) | [教师备课](http://127.0.0.1:4376/es?role=teacher&screen=texas&pilot=angles4) 或 [学生星图](http://127.0.0.1:4376/es?screen=galaxy&pilot=angles4) |
| 四年级 4-07 | [教师备课](http://127.0.0.1:4376/?role=teacher&screen=texas&pilot=geometry) 或 [学生星图](http://127.0.0.1:4376/?screen=galaxy&pilot=geometry) | [教师备课](http://127.0.0.1:4376/es?role=teacher&screen=texas&pilot=geometry) 或 [学生星图](http://127.0.0.1:4376/es?screen=galaxy&pilot=geometry) |
| 三年级 3-04 | [教师备课](http://127.0.0.1:4376/?role=teacher&screen=texas&pilot=divide3) 或 [学生星图](http://127.0.0.1:4376/?screen=galaxy&pilot=divide3) | [教师备课](http://127.0.0.1:4376/es?role=teacher&screen=texas&pilot=divide3) 或 [学生星图](http://127.0.0.1:4376/es?screen=galaxy&pilot=divide3) |
| 三年级 3-06 | [教师备课](http://127.0.0.1:4376/?role=teacher&screen=texas&pilot=measure3) 或 [学生星图](http://127.0.0.1:4376/?screen=galaxy&pilot=measure3) | [教师备课](http://127.0.0.1:4376/es?role=teacher&screen=texas&pilot=measure3) 或 [学生星图](http://127.0.0.1:4376/es?screen=galaxy&pilot=measure3) |
| 三年级 3-02 | [教师备课](http://127.0.0.1:4376/?role=teacher&screen=texas&pilot=sums3) 或 [学生星图](http://127.0.0.1:4376/?screen=galaxy&pilot=sums3) | [教师备课](http://127.0.0.1:4376/es?role=teacher&screen=texas&pilot=sums3) 或 [学生星图](http://127.0.0.1:4376/es?screen=galaxy&pilot=sums3) |
| 三年级 3-03 | [教师备课](http://127.0.0.1:4376/?role=teacher&screen=texas&pilot=groups3) 或 [学生星图](http://127.0.0.1:4376/?screen=galaxy&pilot=groups3) | [教师备课](http://127.0.0.1:4376/es?role=teacher&screen=texas&pilot=groups3) 或 [学生星图](http://127.0.0.1:4376/es?screen=galaxy&pilot=groups3) |
| 三年级 3-01 | [教师备课](http://127.0.0.1:4376/?role=teacher&screen=texas&pilot=place3) 或 [学生星图](http://127.0.0.1:4376/?screen=galaxy&pilot=place3) | [教师备课](http://127.0.0.1:4376/es?role=teacher&screen=texas&pilot=place3) 或 [学生星图](http://127.0.0.1:4376/es?screen=galaxy&pilot=place3) |
| 四年级 4-01 | [教师备课](http://127.0.0.1:4376/?role=teacher&screen=texas&pilot=place4) 或 [学生星图](http://127.0.0.1:4376/?screen=galaxy&pilot=place4) | [教师备课](http://127.0.0.1:4376/es?role=teacher&screen=texas&pilot=place4) 或 [学生星图](http://127.0.0.1:4376/es?screen=galaxy&pilot=place4) |

教师可按年级、单元、TEKS 或双语标题搜索。53 个扩展单元的每一步先操作模型，再做两道热身、两道课堂检查和一项新任务。例题讲解结束并完成操作后才开放下一页。题干朗读由学生控制。独立复测不提供题内提示，提交前应先在纸上或口头说明思路。独立复测只提交数字，不收集姓名、语音或自由文本。三年级的数位表还要求填写展开式，数字格只收一位数字。四年级能用 1/10 或 0.1 表示十分之一。

**4-04 多步问题与数列规律。** 4.5A 用 120 张卡片模拟九组各发八张。可拖动或按键确定组数，标出剩余部分 r，用 9 × 8 + r = 120 或等价方程求解。4.5B 从每组三格和固定两格构造规则，填写第 1、2、3、4、10 项。教师看到首次模型、学生搭出的等式、各行确认顺序和解释。复习保留原作。珠子分袋和按项数珠子的独立任务另存 4 栏和 5 栏，纸上作图与说明交给教师评价。

**入口与衔接。** 4-02 和 4-03 的完成页与星图均可打开 4-04。4.5A 先修 4.4A、4.4H，可回顾 3.5B。4.5B 先修 3.5E，可回看 4.5A。原先的 4-02 到 4-03、4-03 到 4-07 入口仍可使用。3.5E 和 4.5B 共用数量表知识点和一处原教学页，各自保留作答进度。

**C4 课堂材料。** [教师离线页](../../../outputs/texas-teks-batch-c4/index.html)含双语课堂记录、补学案例和打印功能。[学生练习页](../../../outputs/texas-teks-batch-c4/Practice.html)可单独使用，两项练习另配四段题干朗读。切换语言保留本页操作，刷新后清空。学生可下载[英语](../../../output/pdf/HELP-Math-G4-4-04-Student-Work-Pages-EN.pdf)和[西班牙语](../../../output/pdf/HELP-Math-G4-4-04-Hojas-de-trabajo-ES.pdf)空白练习纸。教师保留[英语指南](../../../output/pdf/HELP-Math-G4-4-04-Teacher-Guide-EN.pdf)和[西班牙语指南](../../../output/pdf/HELP-Math-G4-4-04-Guia-Docente-ES.pdf)。参阅[完整课堂包](../../../outputs/texas-teks-batch-c4/HELP-Math-Texas-G4-C4-Classroom.zip)及[开发验证记录](../../../reports/texas-teks-batch-c4-20261221/README.md)。

**4-02 小数、分数与数轴。** 先用硬币和百格图表示 0.36 美元，再用 7 行和 70 个小格解释 7/10 = 70/100。学生在数轴上从零点量出距离，放大 1.20 到 1.30 的区间，数出七步到达 1.27。之后，三张同样大的百格图帮助学生比较不同小数位数的数。最后把 32 写成 32.00，按位换算、相减，再用加法验算。可从 4-01 的完成页或星图进入 4-02，完成后可进入 4-03 或 4-04。教师也能从 4-02 回看三年级分数模型。

**操作与复测。** 百格图支持拖涂、擦除、点选整行，以及用方向键定位、空格键切换所选格。4.2E 中，换零钱保持总额不变，超额时还需移除多出的金额。数轴支持拖动和方向键微调。4.3G 复测保留数轴与输入栏的联动。4.2H 的 P 从 2.50 向右数步，Q 从 2.60 向左数步。圆点只用于数步，学生另填格长和两个小数。提交后，数轴按学生实际提交的小数定位。小数栏接受小数点或小数逗号，最多两位小数。教师还可以对照涂色图案、数轴位置、换位次序和首次解释。课内模型和独立任务分别保存。

**C3 教学材料。** [离线双语课堂](../../../outputs/texas-teks-batch-c3/index.html)内含三项动手练习，提供[英语教师指南](../../../output/pdf/HELP-Math-G4-4-02-Teacher-Guide-EN.pdf)、[西语教师指南](../../../output/pdf/HELP-Math-G4-4-02-Guia-Docente-ES.pdf)、[英语学生用纸](../../../output/pdf/HELP-Math-G4-4-02-Student-Work-Pages-EN.pdf)及[西语学生用纸](../../../output/pdf/HELP-Math-G4-4-02-Hojas-de-trabajo-ES.pdf)。各版每步一页，相互对应。也可[下载课堂包](../../../outputs/texas-teks-batch-c3/HELP-Math-Texas-G4-C3-Classroom.zip)或查看[本批次技术记录](../../../reports/texas-teks-batch-c3-20261220/README.md)。

**3-07 时间、容量与重量。** 从 9:45 开始，学生拖动分针，先加 25 分钟，再加 15 分钟，用时间线倒推 15 或 40 分钟。也可用增减按钮或方向键逐分调节，用 Page Up、Page Down 每次移动 5 分钟。接着用同一把壶比较容量和重量，再选量具和单位、加水、称袋子。复测换用公交车、饮水容器与不同刻度的量杯和秤。教师可以在两个单元之间来回备课，学生可由 3-07 完成页或星图进入 3-08。

**3-08 分类数据与统计图。** 任选一张选票，再选它对应的动物。每张只能归入一类。整理完 8 张票，填写频数表，用拖动、方向键或按钮画出条形，并核对点图和象形图。图书题要求先解释图例，再合计和比较。水果复测的前三项可直接输入，也可移动条形。贝壳复测改为每格 3 枚。教师对照首次选择、改正后的理由、独立作答和学生口述或纸上图形，决定继续、追问或重教。

**C2 教学材料。** [离线双语课堂](../../../outputs/texas-teks-batch-c2/index.html)可操作拨钟、量具和条形图，也能查看实测画面与补学案例。[英语教师指南](../../../output/pdf/HELP-Math-G3-3-07-3-08-Teacher-Guide-EN.pdf)和[西语教师指南](../../../output/pdf/HELP-Math-G3-3-07-3-08-Guia-Docente-ES.pdf)与[英语学生练习册](../../../output/pdf/HELP-Math-G3-3-07-3-08-Student-Work-Pages-EN.pdf)和[西语学生练习册](../../../output/pdf/HELP-Math-G3-3-07-3-08-Hojas-de-trabajo-ES.pdf)页码一一对应。[课堂包](../../../outputs/texas-teks-batch-c2/HELP-Math-Texas-G3-C2-Classroom.zip)含离线页面和四份 PDF。[查看 C2 技术验证记录](../../../reports/texas-teks-batch-c2-20261220/README.md)。

**3-05 分数与数轴。** 第一步把丝带分成 6 个等长部分。第二步把 3 个三明治公平分给 4 个人，学生可以采用不同的分配次序。之后的模型把单位分数与纸带长度、数轴距离和面积联系起来。数轴支持点按、拖动、左右方向键和增减按钮。标记必须从 0 量起，间隔个数与刻度线条数分开。最后分别比较同分子和同分母的分数。教师能看到十份首次完成的示范模型，3.3F 和 3.3G 还可对照首次判断和最终理由。复测要求另做一份任务。3.7A 和 3.3G 共有五个可独立标记的数轴，落点与数字栏同步，提交后保留首次结果。学生可从七个入口回看已接入的其他单元，先修目标仍以课程编排为准。

**打印与备课。** [英语教师指南](../../../output/pdf/HELP-Math-G3-3-05-Fractions-Teacher-Guide-EN.pdf)和[西语教师指南](../../../output/pdf/HELP-Math-G3-3-05-Fracciones-Guia-Docente-ES.pdf)每步一页。学生可使用[英语复测用纸](../../../output/pdf/HELP-Math-G3-3-05-Fractions-Student-Work-Pages-EN.pdf)或[西语复测用纸](../../../output/pdf/HELP-Math-G3-3-05-Fracciones-Hojas-de-trabajo-ES.pdf)演算和画图，每份五页。打开[离线双语复核页](../../../outputs/texas-teks-batch-c1/index.html)即可试听和自由操作等长的分数条及数轴，查看补学案例或下载对应语言的学生用纸。自由练习不更改学习记录。详见 [C1 教学与验证报告](../../../reports/texas-teks-batch-c1-20261220/README.md)。

4-03 可回到三、四年级的位值、点阵、铺格和乘除关系，教师可对照 4.4H 余数题的首次选择与最后解释。4-06 可回看 3.6A 和 3.6B。学生通过拖动、触摸或键盘微调操作量角器，教师看得到 4.6A、4.7A、4.7C、4.7D、4.7E、4.6B 的实际构图。重练不覆盖首次完成的图形。

**量角与作图。** 4.7C 先定位 P，再把量角器中心移到 O，最后将零刻度对准起始射线。4.7D 对齐后拖动第二条射线。可以用手指在金色手柄上拖动，也可以按画板下方的按钮，或选中手柄后用方向键微调。画板外可以上下滚动。课堂操作和独立复测使用不同的图和数值。

**纸笔复测。** [英语学生用纸](../../../output/pdf/HELP-Math-4-03-and-4-06-Student-Work-Pages-EN.pdf)和[西班牙语学生用纸](../../../output/pdf/HELP-Math-4-03-y-4-06-Hojas-de-trabajo-ES.pdf)均为 8 页，不含答案。第 1–3 页用于 4-03，第 4–8 页用于 4-06。请按 Letter 实际大小打印，用直尺核对第 8 页上的 1 厘米标记。学生在纸上作图、演算和解释，在课页中填写数字。教师可配合[英语备课单](../../../output/pdf/HELP-Math-Texas-TEKS-Units-4-03-and-4-06-Teacher-Guide-EN.pdf)或[西班牙语备课单](../../../output/pdf/HELP-Math-Texas-TEKS-Unidades-4-03-y-4-06-Guia-Docente-ES.pdf)查看每步的参考解法和评价要点。

4-03 和 4-06 均可进入原 4-07。4.5C 可以回顾 3.7B、3.6C、4.4C 和 4.6D，4.5D 可以重看公式示范。两步完成后另有 7 米 × 3 米花园任务，独立记录围栏长度和种植面积。此项不改变 4-07 的 2 步、10 道题，也不计入 B3 的 15 步。教师端从 4.5D 查看结果。详见 [B3 验证报告](../../../reports/texas-teks-batch-b3-20261220/README.md)和[上一阶段的离线复核页](../../../outputs/texas-teks-revisions-20261227/early/b3/index.html)。

在 3-04，可从平均分和应用题回看 3.4D 点阵，从乘除互逆和条形图回看 3.4E 等长跳跃。在 3-06，可从周长与组合面积回看 3.4A 加减法，从矩形面积回看 3.4D 或 3.4E。3.6B 保留学生首次完成的四个顶点及连线顺序，教师可查看原图。3.6D 复测允许水平或竖直分割，两部分面积可交换填写。详见 [B2 报告](../../../reports/texas-teks-batch-b2-20261220/README.md)及[上一阶段的双语课堂复核页](../../../outputs/texas-teks-revisions-20261227/early/b2/index.html)。

在 3-02 估算罐数时，3.4B 可回 3.2C 练习取近似数。学习两步变化时，3.5A 可回 3.2A 看数位分解。3-03 的 3.4D、3.4E、3.4G 分别提供 3.4A、3.5A、3.2A 的可选复习，帮助学生把连加、数轴和数位分解用于乘法。跨单元复习使用目标单元的模型，完成后回到原处，保留错答、提示或复测草稿。复习不会替代原单元的正式活动。教师与星图区分先修要求和可选复习。详见 [B1 记录](../../../reports/texas-teks-batch-b1-20261220/README.md)和[离线复核页](../../../outputs/texas-teks-batch-b1/index.html)。

在 4.2A 遇到困难时，可从星图或课页进入 3.2B 练习换组，再返回原题。两步都用到 G5 L1 P033，返回时保留作答顺序和求助时机。复习只记录回顾过的目标，三年级不会因此得星。独立复测提交一次即留存，即使数字不符也不会改写或强迫学生靠重试得出答案。完成星表示完成活动。教师在复测记录下选择继续、请学生解释或重教，学生可在星图看到反馈。4.4G 的示例 4,200 ÷ 7 = 600 允许其他合理估计，由教师判读。

## 在同一浏览器试用

1. 从 [Teacher Studio 英文入口](http://127.0.0.1:4376/?role=teacher&screen=texas) 或 [西班牙文入口](http://127.0.0.1:4376/es?role=teacher&screen=texas) 进入，选择主题。展开步骤可看教学页、先修关系、示范与问题。选 **Assign to My lesson** 或 **Asignar a Mi lección**。每次只布置一条路径，换课和撤回保留此前记录。
2. 选择 **Open student Galaxy** 或 **Abrir la galaxia del estudiante**。学生首页也显示已布置的路径，顶部 **My lesson** 或 **Mi lección** 可直接续学。没有布置时，学生仍可在星图自选试点。
3. 在星图选当前星星，播放活动，使用数位表、数轴、图形、图表或计算器。示范讲解结束并完成操作后，下一页才开放。可随时使用 **Key terms** 或 **Términos clave** 对照英西语释义。题目可以朗读，提示由学生主动打开。答错可改选，答对后显示解释。
4. 完成本步全部问题可获得一颗星。锁定的星星可以查看目标。已完成题目重播后可独立复习，复习不改写教师原记录。未答对时重播保留已选项。换语言、刷新或退出后仍使用同一学习记录。未完成的示范从头播放。
5. 回到教师角色的 Texas TEKS，查看完成数、答对题数、首次答对、改对、提示、各次选择及学生点图。两道点图活动有添加、撤销和清空。图形留给教师查看，不自动评价图形或文字推理。手动绘图和讲解需要教师另行判断。

本机试点限同一浏览器配置和同一来源。可用新的独立浏览器配置体验空白进度。每版使用独立记录。新版本首次打开时，按每步内容摘要恢复上次兼容的连续进度。题目或评分变化后，历史答卷留在原版，变化的步骤从头开始。初版三条路径只有在还原出的旧版内容和音频索引摘要完全相符时才迁移。持久存储不可用时会尝试在当前标签页保存。浏览器若完全禁用存储，刷新或关闭页面可能丢失临时记录。此模式没有班级数据库、学生登录、云同步、LRS 上报或正式成绩册。金额、税率、家庭支出及利率是课堂算例。选择题成绩与独立复测、教师判断分列。

## 内容和实现

- [build.mjs](build.mjs) 直接读取 [课程编排器](../sequence.mjs) 中由[路径清单](paths.json)选定的单元，核对步骤顺序、知识点、教学页关联和题号。459 条教学页引用来自 323 个不同页位。教师端区分相关任务和先修材料。18 个金融步骤没有对应旧教学页，使用独立教学示范。
- [多步问题与规律](patterns.json)、[辅助热身](bank-patterns.json)和[独立任务与评价](patterns-retests.json)配合[分组条形图](../../../apps/web/components/texas/pattern-strip.tsx)、[输入输出表](../../../apps/web/components/texas/pattern-table.tsx)及[新绘热身图](../../../apps/web/components/texas/pattern-figures.tsx)。共享教学页和题库提供先修支持。方程、分组与跳项计算由本单元补充。单独的字母在[旁白生成器](narrate.mjs)中按语言展开。
- [小数活动](decimals.json)、[原题改编](bank-decimals.json)和[独立复测](decimals-retests.json)对应[百格图](../../../apps/web/components/texas/decimal-grids.tsx)、[小数数轴](../../../apps/web/components/texas/decimal-lines.tsx)及[小数竖式](../../../apps/web/components/texas/decimal-columns.tsx)。原题图示由[共享的题目组件](../../../apps/web/components/texas/decimal-figures.tsx)绘制。示范操作按实际格数、百分位整数和换位顺序核验。
- [计量与统计活动](time-data.json)、[题库热身](bank-time-data.json)和[独立复测](time-data-retests.json)对应[时间与量具](../../../apps/web/components/texas/time-measures.tsx)及[分类图表](../../../apps/web/components/texas/category-graphs.tsx)。[复测图示](../../../apps/web/components/texas/time-data-retest.tsx)按已填写数值绘制时钟和条形，未填写时保持空白。教师回看使用相同的只读图示。
- [分数活动](fractions.json)、[题库热身](bank-fractions.json)和[复测与评价依据](fractions-retests.json)配套使用。[等分与比较](../../../apps/web/components/texas/fraction-parts.tsx)和[分数数轴](../../../apps/web/components/texas/fraction-lines.tsx)各负责五步。教师和学生共用[只读模型](../../../apps/web/components/texas/fractions-lab.tsx)与[复测落点组件](../../../apps/web/components/texas/fraction-retest.tsx)。首次提交的模型按[分块记录](../../../apps/web/lib/texas-fraction-parts.ts)和[数轴记录](../../../apps/web/lib/texas-fraction-lines.ts)分别校验。
- [多位数运算](products.json)、[运算热身](bank-products.json)、[运算复测](products-retests.json)与[操作模型](../../../apps/web/components/texas/products-lab.tsx)配套。4.4H 选用 G5 L6 P039 Q18，保留 3.4K 在 G3 L3 P062 Q23 的原记录。
- [直线与角](angles.json)、[几何热身](bank-angles.json)、[几何复测](angles-retests.json)对应[几何活动](../../../apps/web/components/texas/angles-lab.tsx)、[量角器](../../../apps/web/components/texas/angles-protractor.tsx)和[构图验证](../../../apps/web/lib/texas-pilot-constructions.ts)。
- [平均分与乘除](division.json)、[除法热身](bank-division.json)和[独立复测](division-retests.json)对应[六个乘除模型](../../../apps/web/components/texas/division-lab.tsx)。共享题位 NMS002 L1 P047 Q22 保留原始来源。
- [图形与测量](measurement.json)、[几何热身](bank-measurement.json)和[独立复测](measurement-retests.json)对应[五个图形模型](../../../apps/web/components/texas/measurement-lab.tsx)。[四边形检查](../../../apps/web/lib/texas-pilot-quadrilateral.ts)由画板和进度恢复共用。
- [加减法和乘法示范与新题](arithmetic.json)、[原题位改编](bank-arithmetic.json)、[复测与评价依据](arithmetic-retests.json)分别对应[加减法和钱币模型](../../../apps/web/components/texas/addition-lab.tsx)及[乘法模型](../../../apps/web/components/texas/multiplication-lab.tsx)。钱币任务以整数美分计算，复测区分整美元和余下的 0–99 美分。新编热身使用单独编号，不占用共享题库题号。
- [位值示范、词汇及课堂检查](place-value.json)、[按原题位改编的热身](bank-place-value.json)和[独立复测与教师判读依据](place-value-retests.json)对应[互动模型](../../../apps/web/components/texas/place-value-lab.tsx)与[复测表单](../../../apps/web/components/texas/independent-task.tsx)。108 段首批英西语音包含 18 段互动讲解和 90 段题干朗读。生成朗读稿时展开大数，并区分小于号和等号。
- [bank-elementary.json](bank-elementary.json) 和 [bank-middle.json](bank-middle.json) 按原题位编写双语热身。它们保留页位、来源摘要和固定 Q 号。页面使用本次改编的互动教学内容。未调用整套旧测验或改动随机选题。题库练习与 [新编检查](checks.json) 分开标识。
- [geometry-data.json](geometry-data.json)、[finance.json](finance.json) 和 [terms.json](terms.json) 提供活动讲稿及词条。运行时核对路径清单、生成的 [runtime.json](runtime.json) 与列明的本地音频。讲解和题干均使用合成语音，每步第一道检查还读出共同情境。选项、词条、提示及解析另以文字呈现。选项正确性与 [独立答案表](expected-answers.json) 核对。该表仅供测试。
- [教师工作区](../../../apps/web/components/texas/texas-studio.tsx)、[知识星图](../../../apps/web/components/texas/knowledge-galaxy.tsx) 和 [My Lesson 课页](../../../apps/web/components/texas/texas-lesson.tsx) 使用 HTML 和 SVG，共用 [进度与恢复逻辑](../../../apps/web/lib/texas-pilot.ts)。[本机开关](../../../apps/web/lib/texas-pilot-access.ts) 默认关闭，要求回环主机且与线上、登录、试用和 LRS 环境分开。[音频接口](../../../apps/web/app/api/texas-pilot/audio/%5Bfile%5D/route.ts) 核对文件名、字节数及摘要，支持分段播放。
- 试点使用原课页的教学关系和任务依据。未修改课程 XML、原动画、源音频、年级归属、正式注册表、旧课件的验证计数或发布状态。测试结果只适用于实际走过的试点版本。合成语音是否适合课堂仍需人工试听。

## 本地构建

在已安装项目依赖的独立工作目录中运行。使用项目支持的 Node 版本。本次使用 Node 24。避免在另一个服务正在使用的构建目录里重建。

```sh
node curriculum/texas/build.mjs --check
node --test curriculum/texas/sequence.test.mjs curriculum/texas/pilot/narrate.test.mjs curriculum/texas/pilot/expansion/expansion.test.mjs
node curriculum/texas/pilot/build.mjs --check
node --import tsx --test apps/web/tests/texas-pilot.test.ts
export HELP_MATH_TEXAS_PILOT=1 MODERN_WIDE_SHELL_ENABLED=true
export CLERK_LOCAL_AUTH_ENABLED=false CLERK_PRODUCTION_SSO_ENABLED=false
export LRS_ENABLED=false NOVA_TUTOR_ENABLED=false NEXT_TELEMETRY_DISABLED=1
export HELP_MATH_1751_PUBLIC_PRODUCTION=current-js-1751-public-production-v1
export HELP_MATH_1751_PUBLIC_PRODUCTION_LOCAL=current-js-1751-public-production-v1
export CURRENT_JS_SHOWCASE_G5_L4_AUDIO_ENABLED=true NEXT_PUBLIC_SITE_URL=https://www.helpmath.ai
npm run build
npm run start --workspace @helpmath/web -- --hostname 127.0.0.1 --port 4376
```

修改教学数据后运行 `node curriculum/texas/pilot/build.mjs`。讲稿或题干发生变化时用 `node curriculum/texas/pilot/build.mjs --narrate`。该命令需要 macOS 本机语音 Samantha、Paulina 和 ffmpeg。生成器复用文本和参数一致且摘要相符的片段。不要直接改运行文件或 MP3。

## 浏览器复验

在项目根目录运行。需要项目 Playwright 对应的 Chromium。每个完整流程从空白浏览器配置开始。脚本按可见控件操作，不写入进度、不快进、不修改播放速度。每个输出目录只能使用一次。

```sh
origin=http://127.0.0.1:4376
out=$(mktemp -d)
texas_investigation_units() {
  node -p "require('./curriculum/texas/pilot/paths.json').filter(p=>p.lab==='investigation').map(p=>p.id).join(' ')"
}
for lang in en es
do
  node curriculum/texas/pilot/expansion/check-review.mjs chromium "$lang" "$origin" "$out/review-$lang" || exit 1
  node curriculum/texas/pilot/browser-navigation.mjs --origin "$origin" --lang "$lang" --out "$out/nav-$lang" || exit 1
  node curriculum/texas/pilot/browser-continuity.mjs --origin "$origin" --lang "$lang" --out "$out/switch-$lang" || exit 1
  node curriculum/texas/pilot/browser-bridge.mjs --origin "$origin" --lang "$lang" --out "$out/bridge-$lang" || exit 1
  node curriculum/texas/pilot/browser-arithmetic-bridge.mjs --origin "$origin" --lang "$lang" --out "$out/bridge-b1-$lang" || exit 1
  node curriculum/texas/pilot/browser-b2-bridge.mjs --origin "$origin" --lang "$lang" --out "$out/bridge-b2-$lang" || exit 1
  node curriculum/texas/pilot/browser-pattern-reviews.mjs --origin "$origin" --lang "$lang" --out "$out/patterns-$lang" || exit 1
  node curriculum/texas/pilot/browser-404.mjs --origin "$origin" --lang "$lang" --out "$out/link404-$lang" || exit 1
  node curriculum/texas/pilot/browser-decimal-reviews.mjs --origin "$origin" --lang "$lang" --out "$out/decimals-$lang" || exit 1
  node curriculum/texas/pilot/browser-c3-bridge.mjs --origin "$origin" --lang "$lang" --out "$out/bridge-c3-$lang" || exit 1
  node curriculum/texas/pilot/browser-time-data-reviews.mjs --origin "$origin" --lang "$lang" --out "$out/time-data-reviews-$lang" || exit 1
  node curriculum/texas/pilot/browser-c2-bridge.mjs --origin "$origin" --lang "$lang" --out "$out/bridge-c2-$lang" || exit 1
  node curriculum/texas/pilot/browser-fraction-reviews.mjs --origin "$origin" --lang "$lang" --out "$out/fraction-reviews-$lang" || exit 1
  node curriculum/texas/pilot/browser-c1-bridge.mjs --origin "$origin" --lang "$lang" --out "$out/bridge-c1-$lang" || exit 1
  node curriculum/texas/pilot/browser-b3-bridge.mjs --origin "$origin" --lang "$lang" --out "$out/bridge-b3-$lang" || exit 1
  node curriculum/texas/pilot/browser-407.mjs --origin "$origin" --lang "$lang" --out "$out/link407-$lang" || exit 1
  for scope in $(texas_investigation_units) batch-c4 batch-c3 batch-c2 batch-c1 batch-b3 batch-b2 batch-b1 batch-a regression
  do
    node curriculum/texas/pilot/browser-walk.mjs --scope "$scope" --height 3100 --origin "$origin" --lang "$lang" --out "$out/$scope-$lang" || exit 1
  done
done
for scope in $(texas_investigation_units) batch-c4 batch-c3 batch-c2 batch-c1 batch-b3 batch-b2 batch-b1 batch-a regression
do
  node curriculum/texas/pilot/check-walks.mjs "$out/$scope-en" "$out/$scope-es" "$scope" || exit 1
done
node curriculum/texas/pilot/check-serving.mjs --origin "$origin"
```

[4-04 补学测试](browser-pattern-reviews.mjs)从两道尚未解决的检查题出发，走完五条补学路径，保留首次错选、未交草稿和独立错答，重开教师要求追问或重教的步骤。[单元衔接测试](browser-404.mjs)用两个独立进度分别走完 4-02、4-03，进入 4-04 后核对原有星数与新进度。

[小数单元补学测试](browser-decimal-reviews.mjs)逐项核对 12 条先修链接。学生从原题带着错选和提示进入补学，返回后仍需解答原题。[跨年级和单元衔接测试](browser-c3-bridge.mjs)另行检查 4.2E 回到 3.4C，再在独立进度中从 4-01 的完成页进入 4-02。英西走查会分别输入 1.27 与 1,27，核实实际字符串后再比较相同数学操作。

[计量和统计复习测试](browser-time-data-reviews.mjs)从待解决的题目进入 6 次跨单元和 2 次单元内补学，通过 3-07 的完成星图进入 3-08。[两条补学案例](browser-c2-bridge.mjs)检查错答与提示保留、切换语言、草稿恢复、教师追问和重教。用时题故意漏加停留时间，分类题故意对调两类数量并保留正确总数。

[分数复习测试](browser-fraction-reviews.mjs)从 10 个未解的课堂问题出发，实际完成全部 19 个回看链接。每次回到原题后都刷新并检查错误选择与提示，核对原来已经完成的作品未被重练覆盖，五个相关单元未因复习而增加成绩。3.7A 和 3.3G 的独立复测均有意提交错误数值，核对原答和教师追问。[首步补学案例](browser-c1-bridge.mjs)另行检查语言切换、暂存草稿、教师重教与首次原作保留。

在第二个本地端口用相同构建、关闭试点开关启动后，可向 `check-serving.mjs` 加 `--off http://127.0.0.1:4377`。它会检查关闭时英文、西语共 296 个入口均回到普通工作区，540 个示范音频均返回 404。

[浏览器观察脚本](browser-observe.mjs) 读取同一音频元素的解码信号、播放速率、当前文档、回放时刻和自然结束事件。它单独记录 Next 主动中止的本机组件预取和已经返回成功的组件流，并要求目标页面实际渲染。其他请求错误、页面异常和控制台错误会导致测试失败。局部探测或缺失语言的运行不计入整套通过。


## 复核课堂包

更新单元内容后，先按[印刷说明](expansion/print/README.md)更新四册 PDF，再执行离线打包。打包程序读取同一版课程内容和原录音，按文件清单生成 ZIP。离线检查支持 Chromium、Firefox 和 WebKit，浏览器版本应与启动它的 Playwright 对应。紧凑版教师与学生目录适用于手机。

```sh
node curriculum/texas/pilot/expansion/classroom/build.mjs
out=$(mktemp -d)
unzip -q outputs/texas-teks-expansion/HELP-Math-Texas-G3-G8-Expansion.zip -d "$out/unpacked"
for lang in en es
do
  node curriculum/texas/pilot/expansion/classroom/check.mjs chromium "$lang" "$out/$lang" "$out/unpacked" || exit 1
done
```
