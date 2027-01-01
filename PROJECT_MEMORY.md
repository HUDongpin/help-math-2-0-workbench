# HELP Math 2.0 project memory

## G3–G5 课程显示编号与原始内部编号 — 2027-01-01

Peter 已确认，HELP Math 2.0 小学课程按原教学顺序连续编号。G3 显示第 1–8 课，G4 保持第 1–12 课，G5 显示第 1–9 课。原目录的跳号无需补课或添加占位项。小学仍为 29 课、1,751 个教学页面位置。

| 年级 | 原始内部 ID | 保留的课程路径 | 英文显示 | 西班牙文显示 | 页数 |
| --- | --- | --- | --- | --- | ---: |
| G3 | `g03-l08` | `/courses/3/8` | Lesson 7 · Measurement | Lección 7 · Medición | 61 |
| G3 | `g03-l09` | `/courses/3/9` | Lesson 8 · Geometry | Lección 8 · Geometría | 93 |
| G5 | `g05-l13` | `/courses/5/13` | Lesson 9 · Geometry | Lección 9 · Geometría | 73 |

原 G3 L08 和 L09 的 XML 都将课名写为 Measurement。L09 的片头、教学内容和双语旁白均指向 Geometry，故只修正对外课名。英西语录音转写与重点回听未发现课号冲突，保留原录音。

### 后续开发规则

- **显示统一。** 学生端和教师端的课程目录、My Lesson、预览、导航、读屏标签、作业、成绩与进度报告及 Nova 面向用户的文字，都用原始年级和课号调用 [`lessonDisplay(grade, lesson)`](https://github.com/HUDongpin/help-math-2-0-workbench/blob/e3b26e6da08776b039b053aeac8d90dec4f7e0ec/apps/web/lib/lesson-display.ts)。只映射一次。不要根据筛选后的列表位置推算课号。其余课程沿用既有编号和本地化名称。
- **内部身份固定。** 路由、书签、课程与页面 ID、数据库关联、学习进度和成绩存储键、事件、权限、发布及验收记录始终使用原始编号。保留 FLA、SWF、XML、音频、动画资源路径及历史证据。西语链接继续加 `/es` 前缀。不得用显示号反查原课，例如 `/courses/3/8` 始终打开第 7 课 Measurement，第 8 课 Geometry 仍走 `/courses/3/9`。
- **回归检查。** 变更相关显示或路由时，运行[课程编号测试](https://github.com/HUDongpin/help-math-2-0-workbench/blob/e3b26e6da08776b039b053aeac8d90dec4f7e0ec/apps/web/tests/lesson-display.test.ts)，对照上表核对英西语师生目录、播放器和读屏标签。用原链接打开三课，翻页并刷新，确认各自从原进度键恢复。其他工作树若缺少映射，先核对 [PR #104](https://github.com/HUDongpin/help-math-2-0-workbench/pull/104) 的实现，避免沿用旧目录显示或重复改号。

## My Lesson 2.0 layout regression — 2026-12-26

A Spanish mobile capture of G4 L3 showed a blue source banner and orange
Flash controls inside the modern page. The old resolver treated an absent
environment flag as a request for the composite. The custom player accepted
that result despite its modern-only registration. Generic players could also
open a duplicate map from the stale preference. Uncommitted fixes in other
worktrees and launchers forcing the flag hid the defect from some checks.

Use the shared resolver in `apps/web/lib/whole-lesson-host-presentation.ts`.
The registered descriptor sets the allowed layouts. A modern-only registration
wins over every flag or caller. Only historical descriptors that declare both
layouts may opt into the composite. The G4 L3 player crops the 800 × 600 source
to its 800 × 415 teaching band (109 above, 76 below). Source geometry and
internal renderer names such as `legacy-shell` do not authorize legacy UI.

When branching or resuming, check the actual checkout and local build.
Run the host-presentation tests under `apps/web/tests` for that catalog.
Check the ordinary and classroom entry paths where available, including
`/courses/4/3?mode=focus` and `/es/courses/4/3?mode=focus`, with no layout
flag. Confirm one modern toolbar, visible section navigation, real lesson
drawing, working navigation and modern exit. Reject source chrome, old hit
targets, duplicate controls and automatic maps even on HTTP 200. Verify
false/invalid flags and stale props too. Never skip the modern assertions
because the observed layout is legacy. For a frozen run, keep its source and
evidence intact and apply the fix to the next compatible development revision.

## Grade 5 Lesson 1 · Place Value / Valor posicional — 2027-01-01

Use **Place Value** in English and **Valor posicional** in Spanish for Grade 5
Lesson 1 across student and teacher views, My Lesson, previews, accessible
labels, reports and Nova. Resolve the title through [`lessonDisplay(5, 1)`](apps/web/lib/lesson-display.ts).
Keep Grade 5 Lesson 2 as **Percents / Porcentajes**. Other grades and modules
may share the historical title, so apply this rule only to Grade 5 Lesson 1.

The source XML says “Working with Decimals and Percents”. The opening says
“Place Value: Your World”. The English and Spanish narration on page 6 asks
how place value helps learners read, write and round whole numbers and decimals.
Preserve the original XML and audio, all 82 placements, `g05-l01`, the release ID,
`/courses/5/1` and `/es/courses/5/1`, and the existing progress key.
Check both languages and [the original lesson binding](apps/web/tests/g5-l1-page-only-course-descriptor.test.ts)
when changing course labels.
