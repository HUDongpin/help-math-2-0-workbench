# HELP MATH 2.0 — Imported Project Memory

## G3–G5 课程显示编号与原始内部编号 — 2027-01-01

Peter 已确认，HELP Math 2.0 小学课程按原教学顺序连续编号。G3 显示第 1–8 课，G4 保持第 1–12 课，G5 显示第 1–9 课。原目录的跳号无需补课或添加占位项。小学仍为 29 课、1,751 个教学页面位置。

| 年级 | 原始内部 ID | 保留的课程路径 | 英文显示 | 西班牙文显示 | 页数 |
| --- | --- | --- | --- | --- | ---: |
| G3 | `g03-l08` | `/courses/3/8` | Lesson 7 · Measurement | Lección 7 · Medición | 61 |
| G3 | `g03-l09` | `/courses/3/9` | Lesson 8 · Geometry | Lección 8 · Geometría | 93 |
| G5 | `g05-l01` | `/courses/5/1` | Lesson 1 · Place Value | Lección 1 · Valor posicional | 82 |
| G5 | `g05-l13` | `/courses/5/13` | Lesson 9 · Geometry | Lección 9 · Geometría | 73 |

原 G3 L08 和 L09 的 XML 都将课名写为 Measurement。L09 的片头、教学内容和双语旁白均指向 Geometry，故只修正对外课名。英西语录音转写与重点回听未发现课号冲突，保留原录音。

G5 第 1 课原 XML 记作 Working with Decimals and Percents。片头和第 6 页英西语核心问题均指向位值，教学内容为用位值读写整数和小数、按指定数位舍入。Peter 已确认统一显示 Place Value / Valor posicional。保留原课号和音频。G5 第 2 课仍为 Percents / Porcentajes，不改其他年级或模块的同名课程。

### 后续开发规则

- **显示统一。** 学生端和教师端的课程目录、My Lesson、预览、导航、读屏标签、作业、成绩与进度报告及 Nova 面向用户的文字，都用原始年级和课号调用 [`lessonDisplay(grade, lesson)`](apps/web/lib/lesson-display.ts)。只映射一次。不要根据筛选后的列表位置推算课号。其余课程沿用既有编号和本地化名称。
- **内部身份固定。** 路由、书签、课程与页面 ID、数据库关联、学习进度和成绩存储键、事件、权限、发布及验收记录始终使用原始编号。保留 FLA、SWF、XML、音频、动画资源路径及历史证据。西语链接继续加 `/es` 前缀。不得用显示号反查原课，例如 `/courses/3/8` 始终打开第 7 课 Measurement，第 8 课 Geometry 仍走 `/courses/3/9`。
- **回归检查。** 变更相关显示或路由时，运行[课程编号测试](apps/web/tests/lesson-display.test.ts)，对照上表核对英西语师生目录、播放器和读屏标签。用原链接打开表中四课，翻页并刷新，确认各自从原进度键恢复。其他工作树若缺少映射，先核对 [PR #104](https://github.com/HUDongpin/help-math-2-0-workbench/pull/104) 的实现，避免沿用旧目录显示或重复改号。

## G6–G8 lesson modules — 2027-01-01

The Owner confirmed the four module names and their order. The 44 English lesson
titles and numbers follow the [G6–G8 shared course catalog](catalog/g678-shared-catalog.v1.json).

The [2026-12-19 curriculum review](reports/g678-grade-review-20261219/README.md)
identified 22 single-grade lessons. The Owner's 2026-12-12 decision assigned
Interpret Data to G7 for primary use and G8 for supplementary use. On 2027-01-01,
the Owner confirmed the primary grades for the remaining 21 lessons.

Each lesson counts once under its primary grade for curriculum planning. The
[application curriculum](catalog/g678-curriculum-grade-mapping.v1.json) assigns
18 lessons to G6, 14 to G7 and 12 to G8. The [initial review](reports/g678-grade-review-20261219/grade-mapping.reviewed.json)
and [CCSS task mapping](catalog/g678-grade-mapping.v2.json) preserve the source evidence.

| Module | G6 | G7 | G8 | Total |
| --- | ---: | ---: | ---: | ---: |
| Numbers Make Sense | 8 | 2 | 2 | 12 |
| Algebra - From ABC to XYZ | 4 | 3 | 5 | 12 |
| Geometry - Go Figure | 4 | 3 | 5 | 12 |
| Data Analysis - How Likely! | 2 | 6 | 0 | 8 |
| **Total** | **18** | **14** | **12** | **44** |

### 英西双语补强与 CCSS 选段复核 — 2027-01-01

Peter 确认实施五课补强及跨年级复核。本地「全部课程」的 **Extra practice / Práctica adicional** 可直接打开五个活动，入口为 `/en?screen=lessons&practice=ccss` 和 `/es?screen=lessons&practice=ccss`。每课包含互动模型、4 道带反馈与重试的题目（含迁移题）和 1 道自主解释。活动内切换语言保留作答和模型状态。只显示本次首答成绩，解释由学生对照示例并与教师讨论，关闭或重做时清空。原有 44 课和 2,282 个位置各计一次。

| 课号 | 主年级及目标 | 新增教学任务 |
| --- | --- | --- |
| NMS002 L03 | G6 · 6.NS.B.4 | 比较 8 和 12 的倍数，解释 24 为何最小，并用等值分数条通分。 |
| NMS002 L04 | G6 · 6.NS.A.1 | 把 3/4 升果汁按每杯 1/8 升分装，解释商的单位、乘法验商和剪彩带迁移题。 |
| GEO001 L02 | G6 · 6.EE.B.7 | 画对角线说明内角和，填写并解一步方程，代回检查，再换一组角度。 |
| GEO001 L03 | G8 · 8.G.A.5 | 移动顶点、作平行线，以两组内错角与平角论证内角和恒为 180°。P028 原始对象 84 的措辞相互矛盾，英文原声正确，补强活动使用正确的英西语表述。 |
| GEO001 L08 | G8 · 8.G.A.1a、1b | 反射及旋转三角形，测量对应边和角，解释变换中的不变量。 |

#### 五课英西双语配音 — 2027-01-01

Peter 要求为以上五个补强活动配音，并与教学画面、实际操作同步。现用本机合成声线为美式英语 Samantha 和墨西哥西班牙语 Paulina，各 175 段，共 350 段 MP3。按当前活动、语种、题号和操作状态选音。进入活动后播放目标与说明，随后的题干、选项按音频实际结束事件顺序播放，并高亮对应区域。操作模型、选择答案、提交、进入下一题、切换语言或重做时，旧语音让位于当前内容。支持暂停、继续、重听、静音和出错重试。自主解释只朗读题目及主动展开的参考示例，学生输入仅在本次练习中使用。

新录音属于本地补强活动，与原课源录音分别管理。修改[双语教学文案](apps/web/components/ccss/content.ts)或[操作口播](apps/web/components/ccss/model-lines.ts)后，用 `node --import tsx scripts/narrate-ccss-supplements.mjs --write` 生成新音频，去掉 `--write` 核对[现用音频清单](catalog/ccss/supplement-audio/tracks.json)。本轮核实双语、桌面与手机模拟共 20 组，350 段均已触发并核对高亮。正式人工听审仍待完成。详见[配音及同步验证](reports/g678-ccss-20270101/narration.md)。

#### 跨年级选段

[教学选段与活动绑定](apps/web/lib/g678-teaching.ts)在 v2 基线上应用本轮复核结果。16 课跨级选段加 DAT001 L04，共 17 课。按题号去重后，416 个原题位中主级选用 158 个、其他年级 81 个、其余 177 个本轮未选。NMS002 L07 补入写比，ALG001 L04 拆开等值比与单位率，L11 收窄严格不等式，L12 补入坐标顶点。DAT001 L04 保留 G7 主用、G8 补充。设计视图 `?screen=lessons&view=designer` 可查 77 个编号，包括其他年级和先修目标。详见[17 课逐课复核](reports/g678-ccss-20270101/cross-grade-review.md)与[本地验证记录](reports/g678-ccss-20270101/README.md)。

课程编排、补强活动和 CCSS 正式审签分别记录。原 17 课评分分差均低于 2 分，新增练习独立于原评分和原终测题号。正式入口仍依赖[具名审核及授权检查](reports/g678-grade-mapping-readiness.v2.json)，当前获批 0/44。原课发布、录音验收和学生掌握情况需各自证据。

### Numbers Make Sense (`NMS002`, 12 lessons)

| Lesson | English title | Primary grade | Teaching notes |
| --- | --- | --- | --- |
| `L01` | Positive & Negative Numbers | G7 | G7 integer operations. G6 opposites and absolute value. |
| `L02` | Fractions, Decimals, Percents and Concepts | G6 |  |
| `L03` | Add and Subtract Fractions | G6 | G6 prerequisite review. Use least common multiples to find common denominators. The fraction addition and subtraction tasks draw on G5. |
| `L04` | Multiply Fractions | G6 | G6 prerequisite review for fraction division. Revisit G5 fraction multiplication and check quotients by multiplying. |
| `L05` | Divide Fractions | G6 |  |
| `L06` | Working with Decimals and Percents | G6 | G6 decimals and estimation. G7 discounts, tax and simple interest. |
| `L07` | Ratios & Proportions | G6 | G6 unit rates and percents. G7 scale drawings. |
| `L08` | Using Exponents & Scientific Notation | G8 | G8 scientific notation and negative exponents. G6 positive integer exponents. |
| `L09` | Properties of Operations | G6 |  |
| `L10` | Estimation and Rounding | G7 |  |
| `L11` | Working with Rational Numbers | G6 |  |
| `L12` | Working with Irrational Numbers | G8 |  |

### Algebra - From ABC to XYZ (`ALG001`, 12 lessons)

| Lesson | English title | Primary grade | Teaching notes |
| --- | --- | --- | --- |
| `L01` | Interpreting Graphs | G6 | G6 coordinates and summary statistics. G8 scatter plots. |
| `L02` | Variables | G6 |  |
| `L03` | Patterns and Equations | G6 | G6 substitution and tables. G8 equations with unknowns on both sides. |
| `L04` | Relationships | G6 | G6 rates and unit conversions. G8 identifying functions. |
| `L05` | Combining Like Terms | G7 | G7 combining linear terms. G6 identifying terms and properties. |
| `L06` | Understanding Functions | G8 | G8 functions and trends. G6 substitution and tables. |
| `L07` | Linear and Nonlinear Functions | G8 |  |
| `L08` | Graphing Linear Functions | G8 |  |
| `L09` | Proportional and Non-Proportional Relationships | G7 | G7 proportional relationships and scale. G6 ratios and proportions. |
| `L10` | Algebraic Expressions Involving Powers | G8 | G8 zero and negative exponents and exponent rules. G6 positive integer powers. |
| `L11` | Inequalities | G7 | G7 two-step inequalities. G6 one-step inequalities on a number line. |
| `L12` | Graphing in the Coordinate Plane | G8 | G8 linear and nonlinear graphs. G6 quadrants and missing vertices. Reserve the final six inequality tasks for high school preparation. |

### Geometry - Go Figure (`GEO001`, 12 lessons)

| Lesson | English title | Primary grade | Teaching notes |
| --- | --- | --- | --- |
| `L01` | Lines and Angles | G7 |  |
| `L02` | Polygons | G6 | G6 prerequisite review. Revisit G5 polygon classification and use a one-step equation to find a missing angle. |
| `L03` | Triangles | G8 | G8 triangle angle sum. The bilingual activity asks students to justify 180° using a parallel through a vertex and two pairs of alternate interior angles. |
| `L04` | Solid Figures | G6 |  |
| `L05` | Perimeter and Area | G6 |  |
| `L06` | Circles | G7 |  |
| `L07` | Volume and Surface Area | G8 | G8 volumes of cylinders, cones and spheres. G7 prism volume and surface area. |
| `L08` | Symmetry | G8 | G8 prerequisite review for transformations. Revisit G4 symmetry and connect reflections and rotations to preservation of lengths and angles. |
| `L09` | Similar and Congruent Figures | G7 |  |
| `L10` | Coordinate Geometry | G6 |  |
| `L11` | Transformations | G8 |  |
| `L12` | Pythagorean Theorem | G8 |  |

### Data Analysis - How Likely! (`DAT001`, 8 lessons)

| Lesson | English title | Primary grade | Teaching notes |
| --- | --- | --- | --- |
| `L01` | Data Collection and Organization | G7 | G7 sampling. G6 frequencies and histograms. |
| `L02` | Representing Data | G6 | G6 single-variable data. G8 bivariate data and scatter plots. |
| `L03` | Central Tendency | G6 |  |
| `L04` | Interpret Data | G7 | Owner decision on 2026-12-12. G8 supplementary use. Count once under G7. |
| `L05` | Probability | G7 |  |
| `L06` | Estimate the Probability of Future Events and Design Probability Experiments | G7 |  |
| `L07` | Evaluate Predictions and Conclusions Based on Data Analysis | G7 |  |
| `L08` | Experimental Results Vs. Mathematical Probability | G7 |  |

## G3–G8 Typography 统一项目决策 — 2026-12-29

**2027-01-01, Peter's direction (English).** Target: at least 40 pages counted per day across G3–G8, with far less repeated work. New plan: [20270101_G3-G8 Typography Plan.md](<20270101_G3-G8 Typography Plan.md>). Procedure: [skills/lesson-typography/SKILL.md](skills/lesson-typography/SKILL.md) and the section of the same date in `AGENTS.md`. One full train per night (at least 40 new pages, one counting step a day), pages built and checked once, work by family. Entry point for every session is now [NOW.md](work/typography-g38-20261229/NOW.md), not the long logs. All lanes were paused at 18:35 that day. Peter approved all five decisions of plan section 8 at about 19:35 (night window with a standing 12 GB build limit, v865 folded into the first train, one local commit per train with no push, pause at boundaries). At about 23:15 Taipei Peter named the writers: Codex is the main night writer and Claude is the second writer, with one of them at a time in the counting checkout; see `NOW.md`. Measured starting point: 476/1,751 counted in G3–G5, 714 + 1,783 candidates waiting, 19 pages a day since Dec 20.

**2026-12-31 11:27 台北，Peter 要求写好交接后停止。** [最新英文交接](work/typography-g38-20261229/HANDOFF-20261231-1127.md)和[暂停记录](work/typography-g38-20261229/PAUSED-20261231-1127.json)取代此前的恢复入口。本会话撤回全部 4 个未启动请求，三个并行组已停止。下次仅在 Peter 明确续接后恢复，先核实独立 G35 会话与实际台账。暂停时低年级正式 454 页、独立联合候选 644 页，高年级 1,732 个本地变更位置。详见[73 课逐课记录](work/typography-g38-20261229/LESSONS.md)。

**2026-12-31 08:38 台北，Peter 已明确要求继续。** 统一组和三个并行组从[英文总交接](work/typography-g38-20261229/HANDOFF-20261231-0111.md)恢复。按[调度记录](work/typography-g38-20261229/STATUS.md)核对分工、回执和待验任务，保留独立 G35 会话的写入分工。每小时自动续接保持暂停。

Peter 已批准并要求执行 [HELP Math 2.0｜G3–G8 Typography 统一开发与提速方案](docs/G3-G8-Typography-Plan.md)。
以 73 课、4,033 个活跃页面位置为一个项目，统一排期、调度、设计和验收标准。
按教学行为跨年级复用，按实际课次集成、逐页验证，多个 Agent 并行处理独立工作。
保留原始账本与适配方式，同口径汇总，按页面位置去重。组件、语言和版本不叠加。
从[持续执行记录](work/typography-g38-20261229/STATUS.md)核对实际版本、工作占用及正式回执。
整页实施、完整技术通过及实际人工审阅分列，同一有效版本三者齐备才计总完成。
保留以下历史记录，原有分年级段排期由本决定更新。发布和录音验收仍独立。

This file is the entry point for six Codex sessions exported from the original
internal-drive project on 2026-07-25.

Read the full index at
[`documentation/session-memory-export-2026-07-25/INDEX.md`](documentation/session-memory-export-2026-07-25/INDEX.md).
Each session has a concise `MEMORY.md`, a readable sanitized `TRANSCRIPT.md`,
and a structured sanitized `TRANSCRIPT.json`.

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

## Authority and freshness

- The original FLA/SWF files, current repository files, source hashes, runtime
  evidence, and current validators outrank these session memories.
- Session results are historical snapshots, not automatically current facts.
  Recheck Git state, files, hashes, tests, deployments, credentials, approvals,
  and external services before acting.
- Current JavaScript output, machine/static evidence, Ruffle playback,
  authoritative original-runtime evidence, audio review, human visual review,
  owner acceptance, strict migration completion, and release approval are
  separate dimensions.
- The imported transcripts intentionally exclude internal reasoning,
  system/developer prompts, tool payloads, command output, and secret values.

## Current Project Memory: Page-Only Flash Migration Scope — 2026-08-16

The project Owner explicitly decided that HELP Math 2.0 does not need a
JavaScript recreation of the legacy Flash course shell for each Lesson. This
decision supersedes prior shell-inclusive migration and release counts.

- HELP Math 2.0 already has a modern Lesson Page / My Lesson presentation
  surface. Its left course directory, surrounding responsive layout, lesson and
  page navigation, bottom playback controls, progress, and support tools remain
  modern product UI.
- The center of that modern page hosts the JavaScript animation that replaces
  the corresponding HELP Math 1.0 Flash lesson-page animation.
- Current G3-G5 migration denominator: 1,751 active lesson-page animation
  occurrences across 29 Lessons, not 1,780 members. Grade totals are G3 = 546,
  G4 = 645, and G5 = 560.
- The 29 legacy course-shell SWFs stay preserved as source/history evidence but
  are excluded from implementation, Current-JS coverage, fidelity, audio,
  human/Owner review, strict completion, release membership, and publication.
- A Lesson needs all of its active page animations registered and runnable in
  the modern My Lesson host; it does not need a separately migrated legacy
  Flash shell.
- Do not delete or bypass the modern My Lesson host merely because current code
  names a React component or CSS namespace `shell`. The retained modern host
  and the excluded legacy Flash shell are different things.
- If a page depends on a historical shell API, create only the minimal
  source-evidenced host adapter required for that page.
- Dated working-tree snapshot, recomputed 2026-08-16: 98/1,751 registered
  Current-JS lesson pages, 1,653 remaining; G4 L3 = 39/39 and G5 L4 = 54/54
  page-level Current-JS. Strict completion remains 0.
- Existing code and generated contracts that still require one shell, compute
  `pages + 1`, or report 1,780 are known legacy shell-inclusive contracts. They
  require a separate reviewed refactor before their automated output can be
  treated as the current page-only planning authority.

Current RC wording: **1,751/1,751 active lesson-page animations registered and
integrated into the modern My Lesson experience**. Strict fidelity, audio,
human/Owner acceptance, strict completion, and publication remain separate.

## Six-session continuity summary

1. **G4 L3 lesson MVP:** the historical session produced 39 lesson pages plus
   one shell under the old shell-inclusive contract. The 2026-08-16 Owner
   decision now defines G4 L3 Current-JS page scope as 39/39; the historical
   shell remains evidence only and is not a required migration member. Strict
   page fidelity and final release remain separately unaccepted.
2. **helpmath.ai:** a modern bilingual marketing/research site and protected
   executive preview were built and hardened in a separate `helpmath-web`
   repository. The final strategic decision in that session was to pivot the
   product toward a learning-first site; marketing history should become
   secondary evidence/content.
3. **External SSD:** Codex can work directly on an APFS/GUID external SSD when
   the project root is added as the primary local folder. Stable mounting,
   permissions, free space, and a separate backup remain essential.
4. **Migration factory:** the catalog, migration workbench, evidence gates,
   validator, ledgers, batches, and pilot workflows were built. A green machine
   pipeline never implied strict migration completion.
5. **Moving old folders:** Git linked worktrees must not be dragged as ordinary
   folders; archives may be copied and hash-verified. ExFAT is not suitable for
   running this symlink-heavy Next.js workspace.
6. **Initial handoff and Ruffle:** the copied project was audited, the historical
   migration gaps were documented, and Ruffle 0.4.1 was installed and tested as
   a forensic/reference runtime, not a fidelity authority.

## Path warning recorded during import

The actual destination folder is:

```text
/Volumes/WestWorld/HELP MATH 2.0
```

At export time, the Codex saved project named “HELP MATH 2.0” still reported:

```text
/Volumes/WestWorld/HELP MATH_Flash_To_JS
```

That reported path did not exist. Update/reopen the Codex local project against
the actual folder before starting new work, then verify the task’s `cwd`.

## Carry-forward operating rules

- Preserve `source-assets/` byte-for-byte and verify source hashes before reuse.
- Use `adapter -> random -> source event -> frame -> operation`; generated
  Canvas/JavaScript output alone does not prove original ActionScript behavior.
- Exclude the legacy Flash course shell from the migration and release
  denominator. For G4 L3, 39/39 registered pages can establish page-level
  Current-JS coverage, while strict fidelity and publication remain separate.
  Preserve the historical shell source as evidence without recreating it.
- Do not use Ruffle or FFDec as the sole authoritative runtime baseline.
- Do not reuse stale approval records after renderer, timeline, asset, or
  evidence hashes change.
- Do not expose private-preview passphrases, session secrets, or production
  secret values. Retain only variable names and verification outcomes.
- When a human-operated Adobe Animate popup is open, do not save, publish,
  export, or click outside the explicitly authorized capture boundary.
- For large full-frame evidence work, measure the required footprint first and
  use the external APFS SSD rather than filling the internal disk.

## Current Project Memory: HELP Math 1.0 SQL Archive

This is current project memory created from the completed SQL archive catalog
on 2026-07-25; it is not part of the six historical session exports above.

- Private source folder:
  `/Volumes/WestWorld/HELP MATH Related Files/Extracted_NewHelpProgram_20210203`.
- Repository entry point:
  `catalog/NEWHELPPROGRAM_20210203.md`.
- Machine-readable inventories:
  `catalog/newhelpprogram-20210203-files.csv` and
  `catalog/newhelpprogram-20210203-tables.csv`.
- The catalog covers 1,081 files totaling 34,024,762,148 bytes and 87 tables
  totaling 27,674,245 rows. All 418 extraction-manifest hashes and the source
  `.bak` hash passed current verification on 2026-07-25.
- Highest direct HELP Math 2.0 value: course/lesson/page structure, bilingual
  assessment definitions, learning objectives, standards/skills taxonomy,
  diagnostic mappings, and reviewed legacy business rules.
- The database contains 6,776 normalized SWF path references but not the SWF
  binaries themselves. SQL references never replace original FLA/SWF, runtime,
  audio, visual, human, owner, strict-completion, or release evidence.
- Historical activity and outcome tables are useful only for privacy-reviewed,
  de-identified aggregate research and for designing modern event, mastery,
  progress, and reporting models.
- Raw account, organization, activity, note, BCP, JSONL, `.bak`, and security
  data is restricted. Never migrate legacy password values or copy personal
  records into Git, prompts, fixtures, reports, logs, screenshots, or public
  deployments.
- The backup is a 2021-02-03 historical snapshot with known data-quality risks,
  including 31 untrusted foreign keys, orphan references, duplicate normalized
  login IDs, placeholder dates, and invalid historical dates. Reconfirm grain,
  joins, dates, and definitions before relying on it.
- The archive was relocated under `HELP MATH Related Files` before the
  2026-08-02 continuation. Current executable scripts use the new location;
  dated reports and authorization receipts may preserve the former path as
  immutable historical evidence.

## Current Project Memory: Historical Office Archive

This is current project memory created from the private historical-office
catalog on 2026-07-25. It is not part of the six imported sessions and is not a
public product asset.

- External source folder:
  `/Volumes/WestWorld/HELP MATH Related Files/Historical Office Documents of HELP MATH Program`.
- Private catalog entry point:
  `private-archive/historical-office-catalog-2026-07-25/README.md`.
- The reconstructed pre-dedup snapshot contains 3,713 paths and
  3,615,658,010 logical bytes. It comprises 3,675 currently rehashed files plus
  38 record-only paths reconstructed from a prior verified deduplication
  manifest. There are 54 exact duplicate groups and 110 extra duplicate paths.
- Snapshot checksum-set SHA-256:
  `c7cec93001b1b8b67677b75c9f423adeef13ca6b261ebe1d93e0c46d2af0ddbb`.
- The private inventory records SHA-256, size, detected format, path, topic,
  era, duplicate group, authority, and sensitivity for all 3,713 paths. Its
  classifications are deterministic triage, not final professional review;
  309 low-confidence rows require human review before consequential use.
- The technical-source crosswalk contains 1,455 paths: 142 FLA, 364 SWF, 933
  audio, 11 XML, and 5 AS. It found 826 exact-hash matches in the current
  `source-assets` catalog, including 20 also represented in migration
  workspaces, and 629 paths without a current exact source-assets match.
- The claim ledger does not approve historical marketing claims. USD 5,326,731
  is supported only by an internal cumulative-sales workbook; `28 states`
  lacks a complete roster; `95% renewal` conflicts with a 60-70% historical
  figure; the archived WWC report gives a +31 improvement index rather than
  establishing `70% improvement`; `73 lessons` is a historical scope statement
  while the current source-backed lesson catalog contains 29 entries; and
  200/250/300/350 instructional hours are versioned estimates without a shared
  measurement method.
- Keep `private-archive/` and the external source outside Git and every web
  deployment. Metadata and filenames may contain PII, financial, legal, health,
  confidential, or other internal information. Use SHA-256 for cross-archive
  identity and run `npm run archive:historical:check` before relying on the
  catalog.
- Relocation verification on 2026-08-02 rehashed all 3,675 present files:
  3,674 still match the dated catalog by path, size, and SHA-256. Only the
  archive-root `.DS_Store` drifted, from SHA-256
  `70f713081cf39e4620c7c46729b79dbc6ecf980df7619b14da6b7cec43303b67`
  to `0c4b69dff70c04f3e329131905b6e1416658b2757a284f458e85c300abb5a792`
  at the same 30,724-byte size. The strict archive check intentionally fails
  until this is resolved through a reviewed restore or new dated catalog.

## Current Project Memory: 2026-08-02 Google Drive Technical Intake

- Private quarantine root:
  `/Volumes/WestWorld/HELP MATH Related Files/Google Drive Source Intake/2026-08-02-HELP-ELM-FINAL-Dec21-2015`.
  Read its `README.md` and `manifests/intake-receipt.json`; keep it outside Git
  and public deployments. The final snapshot contains 14,326 files in 448
  directories and is frozen without user write permission. Final SHA-256:
  README `fd3f300739e63e84b9a263d724fdbeda55dd3a1b4eee077b472de5228cc76f5e`;
  receipt `3633334999488f1df0c95fc7bece4669d7d9db86845f1aeab1924fd560802fd4`.
- The Grade 3 ZIP is 1,139,666,160 bytes with SHA-256
  `82b9e290534b9882bc590a1f021e302fe7d7aa82ce0d4f07a56d520e3eb75234`.
  Its extraction has 3,563 files and no same-path canonical byte conflict. The
  quarantine recovers all 248 missing Grade 3 active-page SWFs; 194 have a
  paired FLA and 54 are SWF-only. Current canonical source coverage is 298/546
  pages plus 8/8 shells = 306/554; reviewed-promotion potential is 554/554.
- The Grade 4 ZIP is 1,204,604,856 bytes with SHA-256
  `835149d34d8abe34747295324ab5cd74f3cf6c59f90be75754e32ecaf0e78ee9`.
  Its extraction has 5,209 files: 773 SWF, 623 FLA, 3,787 MP3, 12 AS, 12 XML,
  and 2 JPG. All 2,755 canonical same-path files match exactly and no same-path
  byte conflict was found. The final generated plan dispositions are 2,092
  new-source candidates, 235 historical-custody holds, and 127
  canonical-other-path placement holds.
- The quarantine recovers all 202 Grade 4 active-page SWF paths absent from the
  pre-transaction canonical catalog; 163 have paired FLA and 39 are SWF-only.
  Before the reviewed active-source transaction, canonical source coverage was
  443/645 pages plus 12/12 shells = 455/657. The dated transaction recorded
  below promoted only the exact active dependency closure, not the full Drive
  candidate set.
- The Grade 5 ZIP is 1,097,547,166 bytes with SHA-256
  `3bdd32a5ed6f25ffdefdbf56417a3efe03fa55c414ea8a03dabc473bdd109ecb`.
  Its extraction has 3,933 files: 659 SWF, 543 FLA, 2,711 MP3, 9 AS, 9 XML,
  and 2 JPG. All 2,187 canonical same-path files match exactly and no same-path
  byte conflict was found. The quarantine recovers all 141 unique missing
  Grade 5 SWFs, covering 142 missing page occurrences; 112 have a paired FLA
  and 29 are SWF-only. Current canonical source coverage is 418/560 page
  occurrences plus 9/9 shells = 427/569; reviewed-promotion potential is
  569/569.
- The elementary DIG ZIP is 92,213,676 bytes with SHA-256
  `e367ea90c904894080c4c8e11f9eaaaebf615e14b655991b68820977ecbd6428`.
  It contains 797 SWF and 797 FLA. Unique case-insensitive matches recover
  316/317 currently missing Key Term references; `Polynomial.swf` remains
  missing while `polynomial.fla` exists, so potential coverage is 759/760.
- Folder ZIP exports do not expose stable per-file Drive IDs. Preserve the real
  container folder ID, archive hash, manifest path, file hash, and reviewed
  case/variant decision; never synthesize entry IDs.
- Signed-in visible-tree inspection found no additional missing auxiliary
  path in `HELP_AS_FILES`, `HELP_FORMULAS`, non-DIG Key Terms, or the
  `HELP_COURSES` root. Redundant auxiliary downloads were blocked and no file
  was created, so this conclusion is a path/name inventory plus current local
  hash/catalog audit, not a cloud-byte hash attestation.
- This intake changes source availability only. It does not promote canonical
  sources or prove JavaScript implementation, Flash fidelity, audio, human
  review, owner approval, strict completion, or publication.

## Current Project Memory: Grade 4 Active-Source Promotion — 2026-08-02

- Transaction `20260802T040219914Z-1635d216a5c2` committed the reviewed Grade 4
  active dependency closure: 202 active-page SWFs, 143 new same-path FLAs, and
  883 source-bound MP3s, or 1,228 new files totaling 434,656,573 bytes. Twenty
  additional same-path FLAs, 854 MP3s, and nine lesson XML files were retained
  as exact canonical bindings.
- The immutable plan SHA-256 is
  `61fbb021fbab57c427e1c0459c30cf94a88b449d0080c125d616213687833a87`;
  the immutable applied-receipt SHA-256 is
  `df23e474a6a8ab632b5e7ed6928a485427ed8d1873fb846c2f79d06dfd0c0f72`.
  The remaining 1,022 of 2,092 generic candidate rows were not promoted.
- The rebuilt frozen tree contains 9,147 files and 3,214,585,414 bytes. Its
  source-manifest SHA-256 is
  `f0a33c8a3d15afd7340e9ea5523385428bae7546bd8d4227a3a8977ab8914318`;
  its catalog checksum-set SHA-256 is
  `30dfa12b7cd76e7200fb89115155e7d32af1356247c07e3a4f79227e93f34875`.
- Grade 4 canonical source coverage is now 645/645 active pages plus 12/12
  shells = 657/657. Sixteen source-derived MP3 paths remain absent, so audio
  dependency closure, audio fidelity, and all runtime/acceptance/release gates
  remain open.
- The pre-promotion source and catalog roots remain retained and independently
  verified at the exact 7,919-file base identity. The first staging attempt,
  which failed before any swap because Node's clone API returned `ENOSYS`, is
  also retained as a rolled-back transaction record rather than deleted.

## Current Project Memory: Grade 4 Course Continuation

- CEO review approved the current lesson-player interaction direction, but
  that stakeholder approval does not close Flash fidelity or release gates.
- Grade 4 migration scope is 645 active lesson-page references. The 12 legacy
  course shells are retained source-custody records but are excluded from the
  2026-08-16 Owner-approved migration denominator.
- The dated/current working-tree JavaScript registry covers 41/645 active
  pages and lacks 604. L1 contributes 1 page, L3 contributes 39 pages, and L9
  contributes 1 page; only L3 is page-renderer-complete at 39/39. Existing shell
  renderers do not count toward Current-JS coverage.
- The product must derive whole-lesson descriptors from the source-backed
  catalog, preserve exact page order and repeated placements, and fail closed
  whenever a page renderer is absent; it must never display a placeholder as
  migrated content. Recalculate coverage after catalog or registry changes.
- The generic course route and player should preserve the reviewed G4 L3 and
  G5 L4 behavior while allowing each Grade 4 descriptor to be added without
  route duplication. Existing lesson-specific companions remain lesson-owned.
- `apps/web/lib/g4-course-catalog-coverage.server.ts` is the fail-closed planning
  entry and is intentionally not imported into the public route registry.
- Grade 4 Lesson 10 work has started with the standard preserved-source draft
  workspace `migrations/course-g04-l10-vb-003`; it contains no renderer,
  baseline, audio decision, fidelity result, strict completion, whole-lesson
  route, or release claim.
- The 2026-08-02 work starts the full Grade 4 generation program; it does not
  mean all 645 pages have passed migration, original-runtime, audio, visual,
  human, Owner, strict-completion, or release acceptance.

## G6–G8 cross-course typography reuse — 2026-12-26

The Owner requested that we preserve this method for future HELP Math work.
Group pages by shared instructional role, bilingual copy and reveal behavior
across courses. Check the actual consumers of a shared component before
writing a separate fix for each lesson. Keep G6–G8 and G3–G5 counts distinct.

- The first example is the second red-bullet instruction in the four-step
  plan. The maintained HFR `instruction-copy.ts` binds `firstBox` in EN and
  ES. Reuse the reviewed words through `captionWords` and the source/data
  pins in `instruction-pages.ts`. Verify each placement, parent sprite,
  text character, depth, masks, transform, surrounding space and link targets.
- Share one native HTML presentation with small page bindings. Follow the live
  HFR clock, visibility, transform and opacity. Suppress only the matching
  Canvas text after its replacement fits. Keep the cue as a visual reference
  in narrow or enlarged reading mode and let the text reflow below the figure.
  Verify pause, resize, resume, Replay and both languages per consumer.
- Historical calibration at `f80398511` found 43 references. The initial
  component trial covered one sentence each on NMS002 L01 P038, ALG001 L01
  P047, GEO001 L01 P050 and DAT001 L01 P047. The other 39 were candidates.
  Recheck current evidence before expanding. Shared words alone do not prove
  compatible geometry or behavior. Track My Lesson, audio, whole-page
  typography, human review and release separately.
- Local starting point: `../../Test-Runs/G678-Typography-Pilot-20261226/`
  from this project. Read `README.md`, `related.csv`, `rev2/renderer.diff`
  and later phase reports for the exact tested scope.
- Follow-up evidence in `phase2/README.md` under that directory records
  43/43 isolated LessonRuntime entry and Replay checks for the instruction.
  The local My Lesson test bundle covered the same four pages in both
  languages. Include their actual next modules for preloading and check Replay
  via canvas remount and the new audio context. An epoch value alone may
  reset to zero on remount. DAT001 L06 P037 needs a separate glossary check
  because its three authored controls lacked Canvas bindings in this version.
