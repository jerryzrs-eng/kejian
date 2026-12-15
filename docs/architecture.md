# 架构与新增章节接口

## 边界

`shared/` 提供技术能力，章节提供教学内容和物理意义。核心不认识电路、动量、`LABS`、变量行或表图互斥规则。单一共享操作配置来源于最新光学课件；它不定义教学布局。

构建读取每章 `modules/<章节目录>/src/module.json` 的显式依赖，用 Node 内置模块内联 CSS、操作界面和完整脚本，输出 `dist/<章节目录>.html`。构建不会读取历史课件；manifest 的 original / originalSha256 只用于校验原件。产物不含外部资源、运行时 import、CDN 或构建占位符。

电磁感应（`sc2.2`）使用相同的模块构建流程。章节实验在 `modules/sc2.2/src/labs-*.js` 中定义，共用绘图、实验面板及放映编辑组件。

`shared/core/runtime.js` 是私有运行闭包的装配入口。`/* @include shared/... */` 只在构建阶段展开，分文件按职责维护，在浏览器内不请求任何文件。内部片段有意共享编辑和放映上下文；它们不是供章节调用的独立脚本。章节通过下列 API 连接，不能访问私有全局状态。

## 公共能力清单

| 文件或分组 | 职责与选择方式 |
| --- | --- |
| core/runtime、deck、lifecycle | 装配、舞台缩放、导航/分步、键盘及活动调度；基础运行配置 |
| core/reading-position、ui/reading-resume.css | 按模块 ID 和页面 `data-sid` 保存及恢复本地阅读位置，提供 10 秒返回首页提示 |
| ui/shell、presentation | 底栏、目录/缩略图、主题、全屏/黑屏/白板；统一基础操作 |
| tools/ink、ink-storage、spotlight | Pointer 批注、橡皮、撤销、清空、文档/页隔离保存、聚光灯 |
| tools/formula、formula-dialog | 无在线依赖的公式解析和编辑插入，以光学实现为准 |
| tools/objects、editor、embedded、table、editor-history、ribbon-overflow | 对象、文字/图片/形状、动画、撤销、复制页、草稿、HTML 保存 |
| ui/base、presentation、editor、formula.css | 操作样式与编辑生成公式；不提供左右栏或章节配色 |
| ui/formula-modern.css | 可选旧正文公式的现代排版；仅光和波选用，其他旧正文保留原版式 |
| graphics/primitives.js | 可选数字格式、SVG 文字/箭头和刻度辅助；标签及 class 由调用者给出 |
| graphics/plot.js、plot.css | 可选单变量采样曲线；接收函数、范围、轴标签，支持负值，无物理模型 |
| ui/lab-panel.js、lab-panel.css | 可选现有实验控件组合；显式传入模型定义、绘图器、选择策略 |

操作工具保留一套实现。实验面板和图形工具按 manifest 选择；纯正文模块不加载这些代码/样式。面板只在定义 rows、graph、defs 时分别生成表格、曲线和参数抽屉；无这些声明的面板只有本章选择的控件。面板的传统 960 单位坐标是可选组件的约定，不是核心要求。任何章节都可以完全不用面板，自行编写全页模拟、任意 DOM、Canvas 或 SVG。

电路的求解器、专属多变量表格、图表和电流动画留电路源码；电磁的 RK4 场线、磁针、原正值图表及电流动画留电磁源码；动量/波/光各自保留原物理函数和教学语义色。旧 `focusFromCircuit` 的有效功能在可选面板中更名为 `focusFromGraphic`；是否恢复隐藏行、是否切回表格由每章 `onGraphicSelect` 显式决定。`setTab` 是面板的可选行为，不是核心导航规则。

## 源码约定

- `content.html` 提供文档元数据、`#stage > #slides > section.slide` 和三个构建占位符。
- 每页有稳定 `data-sid`、标题 `data-title`。页面 class、style 和自定义 data/aria 属性在复制、草稿及导出中保留。
- 每页可有一个独立内容根，由 config.contentSelector 指定，例如 `[data-course-content]`。该根内部的 DOM、布局和交互完全由章节决定，启动前捕获干净模板，用于复制和导出。
- `.layer` 是可编辑对象层；也可只用于少量文字标注。`.obj` 通过 `data-kind` 与稳定 `data-id` 标识对象。无需全部教学内容都转换成对象。
- `data-anim` 引用对象/内容的 `data-id`，出现项保存 `{id,fx,with}`，消失项保存 `{id,kind:"exit",with}`。`with` 表示与前一项同一步。消失项的实际步数必须大于同一对象的出现步数。旧记录的有效 `out` 步号在加载时转换为该步骤内的消失项。
- config.legacyTextSelector 仅用于旧正文测量迁移；新模块使用 null，无需 `.left` 或 `.right`。已有章节各自保留旧布局 CSS。
- 配色和字号列表可在 config.textColors、fills、sizes 配置；默认只有中性正文/卡片，不指定物理变量的颜色。
- 页面以 data-sid 区分；复制会生成新 sid，保留章节其他属性。布局建议用 class/data，挂载查询限定在传入 slide 内，避免全局 ID 查询影响复制页。

## 章节 API

章节注册一个工厂，不向共享核心注入模型状态：

```js
Courseware.chapters['sc3.5-modern-physics'] = function (api) {
  return {
    mount(slide) {
      const scene = api.$('[data-course-content]', slide);
      // 在这里安装本页自有物理模型、监听器、Canvas/SVG 或控件。
      // 可不返回活动；有活动时仅当前课页的 tick 会被调度。
      return [{
        tick(dt) { /* dt 单位秒，受编辑/白板模式控制 */ },
        onStep({ page, index, step, editing }) { /* 本章决定教学行为 */ },
        reveal(on) { /* 可选：旧 @tags 动画标记的揭晓效果 */ },
        stop() { /* 离页暂停；不销毁可继续使用的资源 */ },
        dispose() { /* 永久删页/草稿剔除时清理全局监听和 Observer */ }
      }];
    }
  };
};
```

- `api.$(selector, root?)`、`api.$$(selector, root?)`：查询元素/数组。
- `api.indexOf(sid)`：稳定页标识转索引。
- `api.go(index, step = 0)`：导航，数字步骤自动限制范围，也可传 `'end'`。
- `api.addTool({id?,label,text,onClick,courseOnly?})`：添加章节自有工具，返回按钮。默认白板时禁用；核心不读取此工具的物理状态。
- 选择 primitives / plot 后，相应辅助函数出现在 api 中。

输入框、可编辑文本及 `[data-course-keyboard="local"]` 容器接收自身按键，课堂快捷键不会抢占。全局保存和全屏键保留。每页活动自有资源由 dispose 释放，避免为后续章节隐含全局生命周期。

可选实验面板：

```js
const panels = Courseware.createLabPanel({
  definitions: { /* 本章实验配置及 calc/svg/tick 函数 */ },
  helpers: api,
  onGraphicSelect(lab, rowKey, tools) {
    // 可省略；默认只高亮。本章可自行选择显示数据行/切换视图。
    tools.setFocus(lab, rowKey);
  }
});
// mount 中显式创建；panels.activity(lab) 适配到上述通用活动协议。
```

## 保存与生命周期

顺序固定为：捕获完整内联原始文档 → 章节工厂 → 捕获干净内容模板 → 挂载 → 原正文测量迁移（若配置）→ 恢复笔迹/显示。复制页和草稿恢复同样重新调用 mount，不能把运行时生成 DOM 当作源模板。

交互区以内容根的直接子元素和带 `data-id` 的子对象为动画和删除单位。挂载前记录模板索引，挂载时动态生成的具名对象沿用稳定 ID。首次为无 ID 的对象添加动画时，克隆干净模板，按索引给模板和当前对象写入同一 ID，无需重新挂载。动画与正文对象共用页面动画列表。删除时克隆干净模板并清理关联动画，释放旧活动后重新挂载。快照共享未修改的模板，草稿仅为改过交互区的页面和复制页写入模板。章节挂载函数应允许对象缺失，避免将需要协同工作的模拟控件声明为独立对象。

编辑器插入的表格沿用文本对象，按单元格进入文字编辑。宽高保存在对象样式中，单元格等分可用空间，复制、草稿和导出沿用对象层快照。

正文草稿沿用修订号控制、手动恢复/丢弃；文档 ID 隔离章节，电路新产物使用 `circuit-v2-shared` 避免碰撞 v1.3。笔迹按文档和稳定页 sid 保存，白板单独保存；导出把版本化 JSON 放在 head，确保运行脚本能在首次解析时恢复。更新修订的副本优先于更旧的本地笔迹。

保存重建页面对象、动画及干净内容模板，保留全部公共代码，可在新浏览器上下文再打开、编辑和保存。文件选择器可用时写入选定文件，否则下载副本；取消或失败保留当前修改。本地存储不可用时仍可导出。实验滑杆和播放进度按原课件行为在新打开时从章节初始值开始；不猜测或改动原模型。

`tools/ribbon-overflow.js` 在共享编辑器装配后初始化：原按钮以占位节点记录归属，收纳菜单在 ribbon 内移动按钮，保证统一状态同步仍能访问它们。保存使用启动时捕获的原始内联文档，不序列化运行时菜单或收纳布局。`scripts/release.cjs` 从当前模块源码构建，再以不可覆盖写入归档补丁版；历史 HTML 仍不参与构建。

共享视频对象使用 `data-kind="video"`、`data-path` 和可选的 MP4 编码标记 `data-codec`。播放器在对象的 Shadow DOM 内创建；对象快照、草稿、复制页及 HTML 导出沿用同一序列化路径，仅保存宿主属性。文件选择窗口单独持有临时预览 URL。构建器为独立版 sc2.2 接入同一编辑器，保留章节模型与原件。视频使用系统解码器，离线分发需将 MP4 与 HTML 的相对目录一并保留。
