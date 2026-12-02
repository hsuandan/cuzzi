# DESIGN.md — Cuzzi 视觉设计与交互规范

Cuzzi（`cuzzi`）的长期视觉方向与交互约束。本文回答「长什么样、为什么」；样式的技术实现边界（Tailwind 使用范围、token 位置、`@apply` 与 arbitrary values 限制）由 `AGENTS.md` / `CLAUDE.md` 的 Tailwind 规范约束，两者互不重复。

**状态标记约定：**【已实现】= 当前代码已支持；【目标】= 未来演进方向，尚未落地。不得将【目标】写成既成事实。

**本文是方向依据，不是布局模板。** 它约束设计语言的一致性，不要求所有页面使用同一构图。

当前项目状态（2026-10）：Astro 7 + Tailwind CSS v4；设计 token 集中于 `src/styles/global.css` 的 `@theme`；页面包括 `index.astro`、`resources.astro`、`about.astro`（2026-10-18 由画布设计稿 737699876372334 定稿）、`project.astro`、`enroute.astro` 与 `coffee.astro`（云岭庄园，独立中文品牌页，视觉语言见 §11 局部例外）；共享 `src/layouts/BaseLayout.astro`；无独立组件目录（`src/components/` 不存在，about/coffee 的复用仅限各页内联 `<style>`）；主站为单一浅色主题，常规页面为英文（`lang="en"`），`enroute.astro` 以 `lang="zh-CN"` 使用主站体系，`coffee.astro` 仍为独立中文视觉例外。

**跨页导航（已统一）：** 主站 masthead 统一为 `Home` / `Project`（原生 `<details>` 下拉）/ `Resources` / `About`；`Coffee Estate` 与 `En Route` 均收在 `Project` 下拉里（含 `All projects → /project`、`Coffee Estate → /coffee` 与 `En Route → /enroute`），当前页 `aria-current="page"` + `text-signal-blue` 高亮；`/project` 落地页列出两项项目。footer 仍仅链往 dansalways.top，不链站内项目页（见 §11.y）。

## 1. 核心设计定位【已实现】

**Bauhaus-inspired Modernism × Restrained Neo-Brutalism × Editorial Design**

- **包豪斯 / 现代主义**（主轴）：几何构成、基础形状（圆、三角、矩形、四分之一圆）、三原色信号系统、结构线、比例与秩序、功能性优先。首页 playground 与 elsewhere 图形组是当前范本。
- **新粗野主义**（局部强调）：硬边框、偏移硬阴影、大色块、直接的 hover 反馈。仅在需要强调的组件上使用，当前全站仅 `.resources-callout` 使用偏移阴影（见 §5）。
- **编辑式设计**（信息组织）：非对称平衡、微型标签（eyebrow）、编号（01 / 02 / 0N）、右对齐的边界说明、大标题与紧凑小字的节奏对比。

三条边界：不为风格牺牲可读性与内容层级；不做典型 SaaS 仪表盘、通用作品集模板；不做处处粗黑边框的粗野主义模板。

### 1.1 产品愿景【目标】

cuzzi 是一处逐渐成形的个人站点，当前仍「still finding its shape」。长期目标是成为可托付多种内容形态的成熟网站——除现有文本 / 链接 / 实验页外，未来可能承载**照片、视频、文档**等。这意味着设计系统需为多媒体内容（图库、视频载体、文档 / 下载呈现）预留演进空间，而非仅服务于纯排版页面。各项目页（如 `coffee.astro`）是站点的一部分，可暂时以不同视觉语言存在，待站点进入成熟化阶段再统一评估体系与组件复用。

## 2. 色彩规范

### 2.1 正式色值【已实现】

唯一定义处：`src/styles/global.css` 的 `@theme`。以下为全部正式语义色，禁止在 markup 中另造色值。

| Token | 值 | 语义 |
| --- | --- | --- |
| `--color-paper` | `#f5f0e5` | 暖米白，页面背景（`html`/`body`/`:root`） |
| `--color-panel` | `#eee8db` | 面板底色：playground 等图形容器的暖灰米色背景 |
| `--color-ink` | `#121212` | 近黑：正文、结构线、边框、图形与幽灵元素 |
| `--color-signal-blue` | `#1755d1` | 首要强调：交互反馈、focus 描边、选中/反白容器 |
| `--color-signal-yellow` | `#f5c949` | 强调色块：入口与条目的大面积背景、图形焦点 |
| `--color-signal-red` | `#ed3b2d` | 警示点缀：brand 圆点、巨型标题、hover 强调、边界符号 |

代码中存在的辅助值（非 token，属局部视觉细节，沿用 AGENTS.md 的「特殊视觉细节留在 CSS」约定）：

- `body` 顶部白色 radial-gradient 高光（`rgb(255 255 255 / 60%)`，18% 0% 圆心）。
- ink 的 alpha 变体：方格纸底纹 `rgb(18 18 18 / 8%)`、幽灵编号 `rgb(18 18 18 / 11%)`。
- `white`：蓝色容器上的反白文字（`resource-item--blue`）。
- SVG 图形颜色经 CSS 类使用 token（如 `.elsewhere__dot { fill: var(--color-signal-yellow) }`），不在 markup 属性里硬编码色值。

### 2.2 语义配比【已实现】

- paper + ink 是绝对主导，覆盖全部正文与结构；三个信号色是「出现即有语义」的强调，不平均铺开。
- **蓝 = 交互首选**：`:focus-visible` 描边、链接 hover（页头、elsewhere）、选中条目容器。需要新的交互强调时先选蓝。
- **黄 = 大色块容器**：`resources-callout`、默认 `resource-item` 的背景。黄底上文字用 ink，不用白。
- **红 = 少量警示与点缀**：brand 圆点、resources 页巨型 h1、footer/条目链接 hover、`✳` 边界符号。红不做大面积背景。
- 大面积强调色必须有明确目的（入口引导、状态区分、视觉焦点），否则降级为 paper/ink。

### 2.3 对比度分级（WCAG 实测）【已实现】

新增配色组合前对照下表（正规对比度以计算为准，不凭感觉）：

| 组合 | 对比度 | 允许用途 |
| --- | --- | --- |
| ink / paper（16.5:1）、ink / yellow（11.9:1） | AAA | 任意文字 |
| blue / paper（5.7:1）、white / blue（6.5:1） | AA 正文 | 任意文字 |
| **red / paper（3.5:1）** | AA 大字 | 仅限巨型标题、图形、装饰符号；**不用于正文尺寸文字**（footer/条目链接的红色 hover 属既有例外，字号小且为瞬时状态） |
| yellow / blue（4.1:1）、red / white（4.0:1） | AA 大字 | 大字号或 ≥700 字重 |

### 2.4 主题

当前仅浅色主题，无暗色模式。【目标】若引入暗色主题，必须在 `@theme` 层建立整套语义映射（不得散落覆盖单色），并重新校验 §2.3 各组合对比度；无完整方案前不动 `:root` 基础色。

### 2.5 扩展规则【已实现】

不随意增加新颜色。需要新色时先问：能否用现有语义色 + alpha 或 ink/paper 组合表达？确需新增时，先加为 `@theme` token 并同步本文档，再使用。

## 3. 字体与排版

### 3.1 字体栈【已实现】

`Arial, Helvetica, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif`（`global.css :root`；中文回退字体为未来中文内容兜底，当前英文内容实际命中 Arial），配合 `font-synthesis: none` 与 `text-rendering: optimizeLegibility`。**默认不引入外部字体**（Google Fonts、Adobe Fonts、自托管字体文件均不做）；设计不依赖任何特定字体的独有特征。

已知事实：Arial 无 900 黑体字重，且 `font-synthesis: none` 阻止伪粗体，因此代码中的 `font-weight: 800/900` 实际渲染为 Arial Bold（700）——层级差异实际由字号与字距承担。设置字重时按此预期调整，不要期望「更黑」。

### 3.2 流体排版层级【已实现】

字号全部使用 `clamp()` 流体缩放，不设固定断点字号。当前层级（大 → 小）：

| 角色 | 字号 | 字重 | 字距 | 行高 | 示例 |
| --- | --- | --- | --- | --- | --- |
| 巨型页面标题 | `clamp(4rem, 10.4vw, 10.5rem)`（resources 页 `clamp(4.5rem, 13vw, 13rem)`） | 900 | −0.09 ~ −0.11em | 0.72–0.78 | `HELLO.`、`Resources.` |
| 区块标题 h2 | `clamp(2rem, 4.3vw, 4.5rem)` | 800 | −0.065em | 0.93 | 首页 note-band |
| 强调入口标题 | `clamp(2.6rem, 7vw, 7rem)` | 900 | −0.09em | 0.8 | `Resources ↗` callout |
| 条目标题 h3 | `clamp(1.6rem, 3vw, 3rem)` | 900 | −0.06em | 0.9 | resource-item |
| 外链强调 | `clamp(1.3rem, 2.2vw, 2rem)` | 900 | −0.06em | — | elsewhere 链接 |
| 编号（大） | `clamp(2.4rem, 5vw, 5rem)`；幽灵层 `clamp(9rem, 18vw, 18rem)` | 900 | −0.1 ~ −0.12em | 0.7–0.8 | 01、02 |
| 正文/短说明 | `0.9–1.25rem` | 600 | 0 | 1.3–1.45 | 各段落 |
| 微标签 eyebrow | `0.67–0.76rem` | 700 | 0.08–0.11em | 1.2–1.25 | uppercase |

层级规律：标题级「大字号 + 负字距 + 行高 < 1」；微标签级「小字号 + 大写 + 宽字距」；正文级「常规字号 + 行高 1.3+」。**行高 < 1 只允许用于标题与单行短句，正文不得低于 1.3。** 链接下划线统一 `0.1em` 厚、`0.16em` 偏移。

醒目大标题使用粗体与紧凑排版，但以实际系统字体渲染效果为准微调字距，不依赖特定字体才能成立。

### 3.3 中文与大小写【已实现】

`/enroute` 以 `lang="zh-CN"` 落地主站体系中的中文内容：中文不套用 `uppercase`，负字距不紧于 −0.02em；正文不小于 0.9rem、行高不低于 1.45；不引入外部中文字体，回退由系统字体栈自然承担（PingFang SC / Microsoft YaHei 等）。英文微标签可按主站规则使用大写。`coffee.astro` 仍按 §11 采用独立中文视觉语言。

## 4. 网格与版面构成【已实现】

- **页面容器**：`.site-shell` = `min(100%, 1480px)` 居中，侧边距 `clamp(1.1rem, 3vw, 3.75rem)`。
- **复合网格轨道**：`minmax()` + `fr` 是标准做法——hero `minmax(0,1.05fr) minmax(20rem,0.95fr)`（图形区跨两行）；note-band `auto minmax(0,1.2fr) minmax(13rem,0.55fr)`；resource-item `auto minmax(0,1fr) auto`。
- **结构线建立秩序**：3px ink 实线为主（页头下缘、note-band 与 elsewhere 区块上缘、index 标题行上缘），1px ink 为弱化副线（index 标题行下缘、hero 引言左缘）。版面秩序依靠结构线、网格与留白，**不依赖圆角卡片容器**——全站无 `border-radius` 容器（圆角仅存在于几何图形本身）。
- **图注与编号秩序**：几何插画以 `figure` 呈现——3px 边框面板 + 面板下方图注行（`Fig. 01` 蓝色微标签 + 说明，ink 文字）。页面编号按出现顺序：插画为 01（幽灵数字 + 图注），note-band 为 02（红色实体编号）；条目编号 `0{index+1}` 随数据增长。
- **非对称与节奏**：正文块有意偏移（hero__aside 左缩进 `clamp(0.8rem,7vw,8rem)`；resources-intro 说明左缩进 `clamp(1rem,13vw,13rem)`；elsewhere 与 resource-boundary 右对齐）。模块尺寸、跨列与留白不必对称。
- **局部破格**：允许元素越出容器（playground 蓝三角 `right:-2%; bottom:-8%`），但必须有明确视觉目的且不引起横向溢出。
- **断点**：430 / 520 / 650 / 760px（max-width 覆盖式媒体查询，网格重排规则保留在 CSS 中——与 AGENTS.md「非标准断点可留在 CSS」一致）。重排策略：760px hero 单列、callout 单列；650px 条目变两列；520px 页脚单列；430px 巨型标题再降档。新页面的移动端是**重新安排网格与信息顺序**，不是等比缩小桌面构图。`coffee.astro` 采用独立断点 980 / 720 / 620px，属 §11 例外，不并入主站断点体系。

## 5. 新粗野主义元素的使用边界

**当前全站库存（已实现）——以下即既有用法全集，新增不得超出此模式：**

- 偏移硬阴影：仅 `.resources-callout` 一处（3px 边框 + `0.7rem 0.7rem 0 var(--color-ink)`；hover 时 `translate(-0.32rem, -0.32rem)` + 阴影变 `1rem 1rem 0 var(--color-signal-red)`，箭头微位移）。阴影服务于「这是全站唯一显眼入口」这一目的。
- 硬边框：3px ink（playground、resource-item、各结构线）。边框表达结构与交互边界。
- 高对比大色块：yellow callout、blue 选中条目、黄色圆。
- 醒目大标题、幽灵编号（01 / 02 / 0N）、uppercase 微标签、`↗ → ✳` 直接符号。

**约束：** 偏移阴影不作为卡片默认样式；一个组件不同时堆叠边框 + 阴影 + 标签 + 色块而不问目的；不制造拥挤或刻意的「混乱感」。新组件默认走 paper/ink 的编辑式处理，粗野主义元素是**升级手段**而非默认属性。

## 6. 组件设计规范

### 已实现

- **页头 masthead**：左侧 brand（红点 + `cuzzi / 0.1`），右侧 `nav`（`Home` / `Project` / `Resources` / `About`）；下缘 3px 结构线；uppercase 0.76rem；链接 hover 变蓝，当前页 `aria-current="page"` + `text-signal-blue` 高亮。`Project` 为原生 `<details>` 下拉（`.nav-dropdown`，`summary` + `.nav-dropdown__menu`），内含 `All projects → /project`、`Coffee Estate → /coffee` 与 `En Route → /enroute`，键盘可达、无 JS。各页结构一致（见第 9 行现状段）。
- **页脚 site-footer**：上缘 3px 结构线；左侧版本语、右侧外链；hover 变红；≤520px 转单列。
- **文本链接**：继承文字色 + 下划线（0.1em / 0.16em）；elsewhere 大链接带 3px 下划线并随 hover 同步变色；条目动作链接带 1px 下划线；hover 变蓝（页头、elsewhere）或变红（页脚、条目内）；蓝色容器内 hover 变黄。链接语义完整（外链带 `rel="external"`）。
- **强调型入口**：`resources-callout`（黄底 + 3px 边框 + 巨型标题 + 硬阴影 + hover 位移与箭头微动），是页面视觉焦点，每页至多一个。
- **内容条目**：`resource-item`（3px 边框的行式条目：编号 + meta 微标签 + 标题 + 右侧动作链接；蓝色反白变体表示选中/特殊态）。`about.astro` 复用同一模式为 `page-item`（带 `page-item--blue bg-signal-blue` 变体表示特殊页，如 Coffee Estate），编号随数据 `0{index+1}` 增长。
- **分隔与符号**：eyebrow 微标签、条目编号、`↗`（外链动作）、`→`（页脚指向）、`✳`（边界/警示说明）。
- **about 页专属结构**：巨型标题带红色句号装饰（`about-hero__period`，纯装饰 `aria-hidden`）、编号小节（红色 `0N` + uppercase eyebrow + 留白节奏）、`Now` 行（弱分隔线分隔的 label/text 行）、`Colophon` 区（技术栈与色彩声明）；辅助类 `visually-hidden`（`.visually-hidden`，键盘/screen-reader 可达，视觉隐藏）。
- **媒体容器**：playground（3px 边框面板 + 方格底纹 + 几何形状 + 描边线；图注位于面板下方的图注行，ink 文字，不再使用反白覆盖）；`about-figure` 复用同一面板语言。
- **交互状态**：hover（色彩/位移，见 §7）；`:focus-visible` 全局 3px blue outline、offset 4px；所有装饰元素 `aria-hidden`，区块有 `aria-labelledby`。

### 未实现【目标】— 仅限主站（index / resources / about）

- **表单与输入控件**：主站三个页面当前无表单。引入时先定义输入控件的边框语言（建议沿用 3px ink 边框 + blue focus 态）及 error（红 + 图标/文字，不只靠颜色）、disabled 态，再写代码。`coffee.astro` 例外页已自带一套表单/输入/按钮（`.ck-form` / `.ck-form__input` / `.ck-btn` / `.ck-btn-outline`，含前端校验），但不接入主站 token，不反向套用于主站。
- **图库模块**：主站暂无图库。产品愿景中未来会承载照片 / 视频 / 文档等多媒体内容（§1.1），届时需定义图库 / 媒体容器与文档呈现规范——待项目进入成熟化阶段再设计，现阶段不预设方案。
- **按钮体系**：主站以链接代替按钮；需要真正的 `<button>` 时沿用条目动作链接的样式约定（uppercase + 粗体 + hover 变色）。`coffee.astro` 例外页以 `.ck-btn` / `.ck-btn-outline` 实现按钮，不并入主站。

通用组件保持一致；允许个别页面因内容意义采用不同构图（resources 页的巨型红色 h1 即是）。

## 7. 动效与交互【已实现】

- **统一时长与缓动**：`180ms ease-out`，作用于 `transform` / `box-shadow` / `color`。新过渡默认沿用此参数，最长不超过 300ms。
- **hover 语言**：小位移（0.3–0.55rem）+ 状态色切换 + 阴影增量；形状类元素允许微位移与微旋转（`rotate(7deg)` 内）。动效表达「可交互/被触发」，不做纯装饰运动。
- **平滑滚动**：`html { scroll-behavior: smooth }`。
- **reduced-motion**：全局降级规则已就位（`prefers-reduced-motion: reduce` 下动画/过渡压至 0.01ms、滚动行为改 auto）——新增动效自动被覆盖，无需单独适配，但不得用 `!important` 反向绕过。
- **键盘可达**：所有交互元素必须保持 `:focus-visible` 描边可见；新增交互不得移除全局 outline 规则。
- **边界**：不引入持续运动、弹跳、视差或入场动画库；不添加 `animation` 依赖；不为动效引入任何框架。

## 8. 图形与装饰语言【已实现】

- **几何件**：圆形（brand 红点 0.6rem、红色大圆、黄色圆）、三角（蓝三角 `clip-path: polygon(50% 0,100% 100%,0 100%)`）、四分之一圆（ink quarter `border-radius: 0 0 100% 0`）、直线与折线箭头（SVG `stroke-width: 8–9`、round cap）。
- **底纹**：`playground::after` 的 2.5rem 方格纸纹理（ink 8% 双向线性渐变），呼应「作图纸面」的定位。
- **幽灵编号**：超大 900 字重数字，ink 11%，置于内容层之下作背景层；当前用法：playground 幽灵 `01`（与图注编号对应）、note-band 实体 `02`（红色）。
- **符号**：`↗`（外链）、`→`（指向）、`✳`（警示/边界）。
- **几何标点**：resources 页 h1 句点以蓝色方块呈现（纯装饰 `aria-hidden`，≤430px 隐藏以避免换行错位）。
- **约束**：装饰必须与页面结构或内容产生联系（如 playground 的编号 02 对应 note-band 的 01）；不为填空白添加图形；不引入渐变、玻璃拟态、发光、通用图标库或风格不符的插画。

## 9. 响应式与可访问性

**已实现：** 视口重排见 §4（各断点重新安排网格列与信息顺序，非等比缩放）；`body { min-width: 320px }`；主站全局 `:focus-visible` 描边（3px blue、offset 4px）；skip link（`.skip-link` → `#main`，键盘聚焦时从顶部滑入，黄底 3px 边框）；`prefers-reduced-motion` 降级；装饰元素 `aria-hidden`、区块 `aria-labelledby`；黄色/蓝色容器与反白文字组合对比度达标（§2.3）。

**已知缺口【目标】：** 主站无表单与触控目标规范。§3.3 已由 `/enroute` 的中文内容验证；`coffee.astro` 仍为 §11 例外，使用独立衬线体系。`coffee.astro` 焦点描边为 2px 焦糖色（与主站 3px 蓝不一致，属 §11 例外），其表单/按钮的 error 当前仅以文字提示、未引入图标符号。

**规则：** 触控目标不小于 44×44px【目标，引入更多交互后落实】；错误/选中/重要状态不得只靠颜色传达（需符号或文字并行）；禁止固定高度导致内容裁切；`body { overflow-x: hidden }` 是兜底而非许可——任何元素不得实际产生横向溢出。

## 10. 设计反模式

明确避免（结合本仓库现状）：

1. **默认圆角卡片化**：全站无圆角容器，不要引入 `rounded-*` 容器样式。
2. **全站粗黑边框 + 偏移硬阴影**：阴影目前仅一处，照抄到所有卡片会毁掉其强调价值。
3. **渐变 / 玻璃拟态 / 柔和投影 / backdrop-blur**：不引入（body 顶部白色 radial 高光是既有例外，不扩展）。
4. **仅靠放大字号、加粗字重制造设计感**：层级来自字号 × 字距 × 留白 × 结构线的组合。
5. **无目的的编号、标签、装饰图形**：每个 `01`、eyebrow、几何件都要能回答「为什么在这」。
6. **牺牲正文可读性**：负字距与行高 < 1 的规则不适用于正文与多行说明。
7. **引入不必要的字体文件、图标库、动画库或前端框架**。
8. **新页面与现有设计系统脱节**：新页面先读 `global.css` 的 token 与本文档，再动手。
9. **未检查现有实现就更改主题色或基础样式**：色值唯一来源是 `@theme`。

## 11. 设计决策与维护

- 本文是**方向依据**，不是所有页面共用一套布局的模板；构图可以变化，设计语言必须连续。
- 新增页面或组件时先遵循已有规则；新需求与规范冲突时，先判断是**局部例外**（记录在页面代码注释或本文对应小节）还是需要**正式演进**（修改本文后再实现）。
- 以下全局变更必须同步更新本文：调整 `@theme` token（同步 §2）、修改字体栈（同步 §3.1）、新增断点（同步 §4）、改变动效参数（同步 §7）、引入暗色主题、表单体系或图库模块（升级 §6 对应条目）。
- 不为「文档完整」而一次性重构 CSS 系统；重构仅在实现层混乱实际阻碍新功能时进行。
- 实现某条【目标】后，将其改标为【已实现】并注明实现位置；删除已失效规则而不是留着不管。

### 11.x 云岭庄园（`coffee.astro`）— 实验性项目页（务实隔离）

`coffee.astro` 是 cuzzi 诸多项目页中的一页，定位为「做着玩」的实验：于 2026-10-18 与 hsuandan 确认落地（页面头注释已声明），用于探索一套与主站不同的中文长叙事视觉。它**是站点的一部分，不是孤立品牌，也不构成主站方向**——更直白地说，它是主站可以通过导航 / 链接「通向」的其中一个项目页，保持各自独立的视觉、互不要求一致即可。

- **务实的隔离，而非原则性排除**：当前不使用 `global.css` 的 `@theme` token、不继承 Arial 字体栈、不带 `masthead` / `site-footer`、不进入 `BaseLayout`（自含 `<html lang="zh-CN">`），样式全部页内 `<style is:global>` 维护，token 以 `--ck-*`、类以 `.ck-` 前缀命名空间隔离。这样隔离是为了让实验能快速改动、不污染主站，**不是**为了把它永远挡在系统之外。
- **独立设计语言**：暖棕 + 衬线（Georgia / Songti SC 回退）+ 柔和投影；内容为中文品牌叙事（庄园故事、豆单、风土溯源、山信订阅）。与主站「Bauhaus × Neo-Brutalism × Editorial」主轴并存，互不要求一致。
- **与主站的边界**：作为主站 `about.astro` 列出的「Coffee Estate」页面存在，但页脚与首页 `elsewhere` 尚未显式互链（见 §11.y 跨页导航现状）。
- **未来演进**：cuzzi 长期方向是成为可承载照片、视频、文档等内容的成熟网站（见 §1.1 产品愿景）。届时各项目页（含本页）是否共享组件与视觉体系，再统一评估——现阶段不预设结论，保持隔离即可。

### 11.y 跨页导航与入口

各页 masthead 已统一为 `Home` / `Project`（下拉）/ `Resources` / `About`，`Coffee Estate` 收进 `Project` 的原生 `<details>` 下拉（含 `All projects → /project` 与 `Coffee Estate → /coffee`），并新建 `/project` 落地页（项目列表，复用 `page-item` 视觉）——实现了主站对 `coffee.astro` 的「通向」（见 §6、第 9 行现状段）。**仍待演进**：footer 当前仅链往 dansalways.top，未显式链 `coffee.astro`；若要让 footer 也「通向」项目页，再单独处理（同样不擅自改动 `.site-footer` 现有职责，见 AGENTS.md）。
