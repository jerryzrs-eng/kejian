# kejian：模块化开发，单 HTML 交付

教师直接使用 `dist/` 下的 HTML，无需安装 Node、服务器或依赖。每份文件包含全部运行代码与样式，可复制到其他电脑离线使用。原章节 HTML 和 `references/` 教材原件保留，不作为构建输入。

| 章节 | 构建产物 | 页数 |
| --- | --- | ---: |
| 闭合电路动态分析 | `dist/circuit.html` | 8 |
| 动量守恒 | `dist/sc3.1-momentum-conservation.html` | 32 |
| 机械振动与机械波 | `dist/sc3.2-3-vibration-waves.html` | 47 |
| 光 | `dist/sc3.4-light.html` | 31 |
| 电磁感应与电磁波初步 | `dist/c3.13-electromagnetism.html` | 32 |

基础操作与编辑功能以光学 v1.0 为准。章节布局、教学配色、数值模型、图表和例题各自维护。

## 开发命令

构建只使用 Node 内置模块（Node 18+），不需要安装依赖：

```bash
npm run build                         # 全部章节
npm run build -- sc3.4-light           # 单章节
npm run check -- sc3.4-light           # 构建 + 资源、语法、可复现性及原件校验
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

## 回归测试

测试使用 Playwright，建议 Node 20+：

```bash
npm ci
npx playwright install chromium
npm test                              # 原件 + 迁移模型 + 构建 + 公共操作 + 逐页对比
npm run test:legacy                   # 8 个原件回归
npm run test:parity                   # 逐页/逐步对照原件
npm run test:framework -- sc3.4-light  # 单章公共操作，默认严格 file://
```

已有系统 Chromium 可通过 `CHROMIUM_PATH` 指定。若管理员禁止 `file://`，可以显式使用 `COURSEWARE_PROTOCOL=http npm test`：公共测试通过本地文档拦截、保持浏览器离线，且会标明没有完成直接文件打开验证。不得把此模式当作实机双击验证。构建测试另提供 `node tests/build-regression.cjs --file` 严格入口。
