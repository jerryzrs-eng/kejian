# kejian：模块化开发，单 HTML 交付

教师直接使用 `dist/` 下的 HTML，无需安装 Node、服务器或依赖。每份文件包含全部运行代码与样式，可复制到其他电脑离线使用。历史发布版与 `references/` 教材原件保留。

| 章节 | 构建产物 | 页数 |
| --- | --- | ---: |
| 分子动理论 | [打开课件](dist/sc3.1-molecular-kinetic-theory.html) | 26 |
| 电磁振荡与电磁波 | [打开课件](dist/sc2.4-electromagnetic-oscillations.html) | 29 |
| 交变电流 | [打开课件](dist/sc2.3-alternating-current.html) | 36 |
| 安培力与洛伦兹力 | [打开课件](dist/sc2.1-magnetic-forces.html) | 46 |
| 电磁感应 | [打开课件](dist/sc2.2.html) | 38 |
| 闭合电路动态分析 | [打开课件](dist/circuit.html) | 8 |
| 动量守恒 | [打开课件](dist/sc1.1-momentum-conservation.html) | 47 |
| 机械振动与机械波（主线） | [打开课件](dist/sc1.2-3-vibration-waves.html) | 47 |
| 机械振动与机械波（基础支线） | [打开支线课件](dist/sc1.2-3-vibration-waves-foundation.html) | 61 |
| 光（主线） | [打开课件](dist/sc1.4-light.html) | 31 |
| 光（基础支线） | [打开支线课件](dist/sc1.4-light-foundation.html) | 35 |
| 电磁感应与电磁波初步 | [打开课件](dist/c3.13-electromagnetism.html) | 37 |

**光的基础支线**在第 2–11 页讲《光的折射》。翻页笔可走完整个实验，也可直接拖动光源和大头针。[教学页序与操作](modules/sc1.4-light-foundation/README.md)

**机械振动与机械波的基础支线**有独立的页面、草稿、批注和阅读位置。第 32 页比较松手后与横杆带动时的振动，第 33 页演示七个摆的自由振动和共振。第 34–42 页用绳波、人浪、弹簧、音叉和水波讲解波的形成。第 43–52 页讲解波的描述，包含教材第 69 页例题的双向传播演示。原课件中的 4 段视频需要另放在 HTML 同目录，详见[支线使用说明和视频文件名](modules/sc1.2-3-vibration-waves-foundation/README.md)。

基础操作与编辑功能以光学 v1.0 为准。章节布局、教学配色、数值模型、图表和例题各自维护。

课件在浏览器本地按模块和页面 ID 保存阅读位置。再次打开时恢复到该页，并提供 10 秒内返回本课件第一页的操作。阅读位置留在当前浏览器的存储中，导出的 HTML 不包含阅读记录。

## 开发命令

构建只使用 Node 内置模块（Node 18+），不需要安装依赖：

```bash
npm run build                         # 全部章节
npm run build -- sc1.4-light           # 单章节
npm run check -- sc1.4-light           # 构建 + 资源、语法、可复现性及原件校验
```

开发时修改 `modules/<章节>/src/` 和 `shared/`，然后重新构建。不要修改 `dist/` 或历史 HTML。

```text
shared/core/        舞台、导航、分步、调度与章节接口
shared/ui/          操作界面、基础样式、可选实验面板
shared/tools/       批注、聚光灯、公式、对象编辑、草稿与保存
shared/graphics/    可选 SVG / 数值 / 单变量曲线工具
modules/<章节>/src/  content.html、styles.css、chapter.js、module.json
scripts/            构建、校验、初始化及测试入口
```

## 新建任意物理章节

```bash
npm run new -- sc3.5-modern-physics --title "近代物理"
npm run check -- sc3.5-modern-physics
```

默认是独立的自由布局示例，没有左右分栏、物理颜色语义、数据表、曲线或参数抽屉。按需选择组件：

```bash
npm run new -- sc3.6-experiment --title "实验探究" --with lab-panel,plot
```

初始化器拒绝覆盖已有目录。`module.json` 显式列出必要脚本与样式；组件可进一步由 Agent 按实际需要开发。独立模型和交互写在本章 `chapter.js`。`npm run check -- <章节>` 一键生成并基础校验单 HTML，数值正确性应再添加本章回归。

接口、公共组件清单和保存约定见 [架构说明](docs/architecture.md)。测试证据与实机验证边界见 [验证报告](docs/validation.md)。

新章节随构建自动获得鼠标悬停、按下和键盘焦点样式。运行 `npm run build` 和 `npm run test:focus` 可用 Chromium 实测全部模块。GitHub Actions 在拉取请求和 main 更新时执行相同检查。

## 回归测试

测试使用 Playwright，建议 Node 20+：

```bash
npm ci
npx playwright install chromium
npm test                              # 原件 + 迁移模型 + 构建 + 公共操作 + 逐页对比
npm run test:legacy                   # 8 个原件回归
npm run test:parity                   # 逐页/逐步对照原件
npm run test:framework -- sc1.4-light  # 单章公共操作，默认严格 file://
```

已有系统 Chromium 可通过 `CHROMIUM_PATH` 指定。若管理员禁止 `file://`，可以显式使用 `COURSEWARE_PROTOCOL=http npm test`：公共测试通过本地文档拦截、保持浏览器离线，且会标明没有完成直接文件打开验证。不得把此模式当作实机双击验证。构建测试另提供 `node tests/build-regression.cjs --file` 严格入口。

## 编辑工具栏与版本交付

所有章节（含 `npm run new` 创建的新章节）共用自适应编辑工具栏。文字颜色只常驻黑、红两个色钮，其余颜色（含紫色和白色）通过色钮旁的 ▾ 展开按钮选择。按实际可用宽度把次要操作收纳到每行右侧“更多 ⋯”，保存、退出编辑保持直接可见。菜单复用原按钮，保留选区及禁用状态；支持触控、Tab/Enter、上下方向键和 Esc 关闭。字体加载、窗口变化后重新测量，不需要逐章维护宽度阈值。

```bash
npm run check
npm test
npm run release                  # 全量构建，并归档各章的新补丁版本
npm run release -- sc1.4-light    # 只归档指定章节
```

`dist/<模块ID>.html` 始终提供当前构建；版本成品保存在 `modules/<模块ID>/<章节名>_vX.Y.Z.html`。发布脚本根据已有最高版本递增补丁号（包含 `_Codex` 历史版），以禁止覆盖方式写入，并记录 `courseware-release` 元数据。文档 ID 保持稳定，原教学内容与草稿/批注隔离规则保持兼容。每次运行 release 都会生成一个新版本，历史成品保留。

工具栏回归：`npm run test:ribbon`，覆盖所有章节的窗口/字体/容器宽度、菜单动作、禁用态、键盘操作及离线保存重开。

字号菜单保留原档位并在左侧增加 32、34、36px。选中带序号段落时，字号显示取正文而非较小的序号；文字编辑时读取光标/选区实际字号。左齐、居中、右齐、清除格式采用 SVG 图标，悬停或键盘焦点时显示说明。`npm run test:formatting` 覆盖所有章节逐页正文、字号应用、图标动作及保存后继续编辑。

## 编辑课件

- 单击交互区对象后，按 Delete、Backspace 或点“删除”。也可以右键选择“删除交互对象”。独立的图示和带动画标识的部分可单独删除，动态实验和它的配套控件作为一个整体删除。误删后可撤销。交互对象本身仍不能新增、移动或改写。
- 选中交互对象，点“＋ 添加动画”、动画窗格的“+动画”或右键“添加动画”。第一次添加出现动画，再点一次添加消失动画。在窗格中可改出现效果和触发方式。点动画行的 × 保留对象，删除出现动画时会提示一并删除配对的消失动画。
- 在动画窗格拖动动画标题或左侧手柄排序，也可用上下箭头。消失必须晚于同一对象的出现。
- 选中文本框后，点对齐按钮旁的上下箭头行距图标，选择 1 至 3 倍行距，或点“默认”恢复原排版。调整适用于整个文本框。
- 点“表格”选择快捷规格，或输入行数和列数（各 1 至 100）。双击单元格输入文字。选中表格后，拖动边缘或四角调整宽高，也可以点“表格尺寸”，输入宽度和高度（像素）后点“应用”。单元格随整表等分。

## 插入本地视频

在编辑工具栏选择“视频”，选择本地 H.264 或 H.265 编码的 MP4，可先在窗口内预览。填写相对于**最终保存的 HTML** 的路径，例如 `./videos/demo.mp4`，然后点“确定”。浏览器只临时读取所选文件；请自行将 MP4 放入对应位置。发送或移动课件时，请同时带上视频并保持目录关系。

编辑时拖动视频可移动位置，拖四角等比例缩放，双击可修改路径。复制、删除、撤销、重做和动画沿用对象工具。放映时用视频自带的播放条播放、暂停、定位、调节音量或静音。翻页、进入编辑或白板时视频暂停。H.265 播放取决于浏览器及系统解码能力；遇到提示时可换用支持 HEVC 的环境，或使用 H.264 版本。

放映时向下滚动鼠标滚轮前进一步，向上滚动后退一步。编辑时点击工具栏的“当前页 / 总页数”可打开目录，选择页面后继续编辑。

编辑时选中对象，第一次点“添加动画”或“+动画”会添加出现项，再点一次添加消失项。可将其他对象的动作排在两项之间。消失必须位于更晚的步进；删除出现项时，可确认一并删除配对的消失项。对象始终可在编辑模式中选取。
