# 安培力与洛伦兹力 · 新授课 v1.1

46 页，20 页讲解＋交互，26 页全讲解。默认面向首次学习的学生；正文 40px、主要教学信息不小于 38px。保留 1920×1080、分步、目录、批注、编辑、保存和离线单 HTML。

- [当前构建](../../dist/sc2.1-magnetic-forces.html)
- [v1.1 归档](sc2.1-magnetic-forces_v1.1.html)
- [v1.0 历史成品](sc2.1-magnetic-forces_v1.0.html)，哈希由章节顺序测试保护。
- [教材顺序、交互审计与整改报告](../../docs/sc21-remediation.md)
- [新课件验收清单](../../docs/courseware-acceptance.md)

## 使用与维护

方向键、空格和翻页笔逐步揭示后翻页。实验滑块两侧按钮按一个参数步长调整。方向观察页先接通电流，再改变方向、揭晓结果；电子束发现实验默认无磁场。定量探究使用共享面板的数据表、函数图像、连续变化、参数、恢复默认、揭晓与高亮／隐藏。专属动画保留播放、暂停、复位和离页暂停。

源码位于 src；模型是非相对论解析模型，q 表示电荷量大小。教学绘图与模型在章节层维护，共享运行代码未修改。新授观察模式保存在内容模板的 data-mode 中，复制页及导出后保持一致。

## 验证入口

```bash
npm run check -- sc2.1-magnetic-forces
COURSEWARE_PROTOCOL=http CHROMIUM_PATH=/usr/bin/chromium node modules/sc2.1-magnetic-forces/tests/browser.cjs
COURSEWARE_PROTOCOL=http CHROMIUM_PATH=/usr/bin/chromium npm run test:framework -- sc2.1-magnetic-forces
```

check 自动执行 manifest 中的物理与顺序检查，npm test 的迁移测试阶段也执行本章浏览器回归。HTTP 参数只用于云环境禁止 file:// 时的显式文档拦截，不代表本地双击已验证。真实教室白板、翻页笔硬件仍需实机验收。全量回归存在已在 main 基线复现的波动课件历史版式差异；详情见整改报告。
