# 可视化伴侣指南

基于浏览器的可视化头脑风暴伴侣，用于展示线框图、图表和选项。

## 何时使用

按问题决定，而非按会话。判断标准：**用户通过看到而非阅读，能更好地理解这个问题吗？**

**使用浏览器**当内容本身是可视化时：

- **UI 线框图** — 页面框架、布局、导航结构、组件设计
- **架构图** — 系统组件、数据流、关系图
- **并排视觉对比** — 比较两个布局、两套配色方案、两个设计方向
- **设计打磨** — 当问题涉及外观和感觉、间距、视觉层次时
- **空间关系** — 状态机、流程图、实体关系（以图表形式呈现）

**使用终端**当内容是文本或表格时：

- **需求和范围问题** — "X 是什么意思？"、"哪些功能在范围内？"
- **概念性 A/B/C 选择** — 在文字描述的方案之间做出选择
- **权衡清单** — 优缺点、对比表格
- **技术决策** — API 设计、数据建模、架构方案选择
- **澄清性问题** — 任何答案是用文字描述而非视觉偏好的内容

一个*关于* UI 主题的问题不自动等同于可视化问题。"你想要什么样的向导？" 是概念性的 —— 使用终端。"这些向导布局中哪一个感觉更合适？" 是可视化问题 —— 使用浏览器。

## 工作原理

服务器监听一个目录中的 HTML 文件，并将最新的文件提供给浏览器。你将 HTML 内容写入 `screen_dir`，用户在浏览器中看到它，并可以点击选择选项。选择结果记录到 `state_dir/events` 中，你可以在下一轮对话中读取。

**内容片段 vs 完整文档：** 如果你的 HTML 文件以 `<!DOCTYPE` 或 `<html` 开头，服务器会按原样提供（仅注入辅助脚本）。否则，服务器会自动将你的内容包裹在框架模板中 —— 添加页头、CSS 主题、选择指示器和所有交互基础设施。**默认情况下编写内容片段。** 只有在需要完全控制页面时才编写完整文档。

## 启动会话

```bash
# 启动带有持久化的服务器（线框图保存到项目）
scripts/start-server.sh --project-dir /path/to/project

# 返回：{"type":"server-started","port":52341,"url":"http://localhost:52341",
#           "screen_dir":"/path/to/project/.superpowers/brainstorm/12345-1706000000/content",
#           "state_dir":"/path/to/project/.superpowers/brainstorm/12345-1706000000/state"}
```

保存返回结果中的 `screen_dir` 和 `state_dir`。告诉用户打开 URL。

**查找连接信息：** 服务器将其启动 JSON 写入 `$STATE_DIR/server-info`。如果你在后台启动服务器且没有捕获标准输出，读取该文件以获取 URL 和端口。使用 `--project-dir` 时，检查 `<project>/.superpowers/brainstorm/` 目录以获取会话目录。

**注意：** 将项目根目录作为 `--project-dir` 传递，以便线框图持久保存在 `.superpowers/brainstorm/` 中并在服务器重启后仍然存在。如果不传递，文件将写入 `/tmp` 并被清理。如果尚未添加，提醒用户将 `.superpowers/` 加入 `.gitignore`。

**按平台启动服务器：**

**Claude Code（macOS / Linux）：**
```bash
# 默认模式即可 —— 脚本会自动在后台运行服务器
scripts/start-server.sh --project-dir /path/to/project
```

**Claude Code（Windows）：**
```bash
# Windows 自动检测并使用前台模式，这会阻塞工具调用。
# 在 Bash 工具调用上设置 run_in_background: true，以便服务器在
# 对话轮次间保持运行。
scripts/start-server.sh --project-dir /path/to/project
```
通过 Bash 工具调用时，设置 `run_in_background: true`。然后在下一轮对话中读取 `$STATE_DIR/server-info` 以获取 URL 和端口。

**Codex：**
```bash
# Codex 会回收后台进程。脚本自动检测 CODEX_CI 并
# 切换到前台模式。正常运行即可 —— 无需额外标志。
scripts/start-server.sh --project-dir /path/to/project
```

**Gemini CLI：**
```bash
# 使用 --foreground 并在 shell 工具调用上设置 is_background: true
# 以便进程在对话轮次间保持运行
scripts/start-server.sh --project-dir /path/to/project --foreground
```

**其他环境：** 服务器必须在对话轮次间持续在后台运行。如果你的环境会回收分离的进程，请使用 `--foreground` 并通过你平台的后台执行机制启动命令。

如果无法从浏览器访问 URL（在远程/容器化设置中很常见），绑定一个非回环主机：

```bash
scripts/start-server.sh \
  --project-dir /path/to/project \
  --host 0.0.0.0 \
  --url-host localhost
```

使用 `--url-host` 控制返回的 URL JSON 中打印的主机名。

## 循环流程

1. **检查服务器是否存活**，然后将 **HTML 写入** `screen_dir` 中的新文件：
   - 每次写入前，检查 `$STATE_DIR/server-info` 是否存在。如果不存在（或 `$STATE_DIR/server-stopped` 存在），说明服务器已关闭 —— 在继续之前使用 `start-server.sh` 重新启动。服务器在静默 30 分钟后自动退出。
   - 使用语义化文件名：`platform.html`、`visual-style.html`、`layout.html`
   - **切勿重复使用文件名** —— 每个屏幕使用一个新文件
   - 使用 Write 工具 —— **绝不要使用 cat/heredoc**（会在终端中产生杂乱输出）
   - 服务器自动提供最新的文件

2. **告诉用户预期内容并结束你的轮次：**
   - 提醒他们 URL（每一步都要提醒，不仅仅是第一次）
   - 给出屏幕内容的简短文字摘要（例如："显示首页的 3 种布局选项"）
   - 要求他们在终端中回复："看一下并告诉我你的想法。如果想选择某个选项，可以点击选择。"

3. **在你的下一轮对话中** —— 用户在终端中回复后：
   - 如果 `$STATE_DIR/events` 存在则读取它 —— 其中包含用户在浏览器中的交互（点击、选择）作为 JSON 行数据
   - 将其与用户的终端文本合并以获取完整信息
   - 终端消息是主要反馈；`state_dir/events` 提供结构化的交互数据

4. **迭代或推进** —— 如果反馈改变了当前屏幕，写入一个新文件（例如 `layout-v2.html`）。只有当前步骤被确认后才进入下一个问题。

5. **回到终端时卸载** —— 当下一步不需要浏览器时（例如澄清性问题、权衡讨论），推送一个等待屏幕以清除过时的内容：

   ```html
   <!-- filename: waiting.html (or waiting-2.html, etc.) -->
   <div style="display:flex;align-items:center;justify-content:center;min-height:60vh">
     <p class="subtitle">在终端中继续...</p>
   </div>
   ```

   这可以防止用户在对话已经转移到其他话题时仍盯着一个已解决的选择。当下一个可视化问题出现时，像往常一样推送新的内容文件。

6. 重复直到完成。

## 编写内容片段

只需编写页面的内容部分。服务器会自动将其包裹在框架模板中（页头、主题 CSS、选择指示器和所有交互基础设施）。

**最小示例：**

```html
<h2>哪个布局效果更好？</h2>
<p class="subtitle">考虑可读性和视觉层次</p>

<div class="options">
  <div class="option" data-choice="a" onclick="toggleSelect(this)">
    <div class="letter">A</div>
    <div class="content">
      <h3>单列</h3>
      <p>清晰、聚焦的阅读体验</p>
    </div>
  </div>
  <div class="option" data-choice="b" onclick="toggleSelect(this)">
    <div class="letter">B</div>
    <div class="content">
      <h3>双列</h3>
      <p>侧边栏导航配合主内容区域</p>
    </div>
  </div>
</div>
```

就这样。不需要 `<html>`、不需要 CSS、不需要 `<script>` 标签。服务器提供所有这些。

## 可用的 CSS 类

框架模板为你的内容提供以下 CSS 类：

### 选项（A/B/C 选择）

```html
<div class="options">
  <div class="option" data-choice="a" onclick="toggleSelect(this)">
    <div class="letter">A</div>
    <div class="content">
      <h3>标题</h3>
      <p>描述</p>
    </div>
  </div>
</div>
```

**多选：** 在容器上添加 `data-multiselect` 以允许用户选择多个选项。每次点击切换项目。指示器栏显示已选数量。

```html
<div class="options" data-multiselect>
  <!-- 相同的选项标记 —— 用户可以选择/取消选择多个 -->
</div>
```

### 卡片（视觉设计）

```html
<div class="cards">
  <div class="card" data-choice="design1" onclick="toggleSelect(this)">
    <div class="card-image"><!-- 线框图内容 --></div>
    <div class="card-body">
      <h3>名称</h3>
      <p>描述</p>
    </div>
  </div>
</div>
```

### 线框图容器

```html
<div class="mockup">
  <div class="mockup-header">预览：仪表盘布局</div>
  <div class="mockup-body"><!-- 你的线框图 HTML --></div>
</div>
```

### 分割视图（并排）

```html
<div class="split">
  <div class="mockup"><!-- 左侧 --></div>
  <div class="mockup"><!-- 右侧 --></div>
</div>
```

### 优缺点

```html
<div class="pros-cons">
  <div class="pros"><h4>优点</h4><ul><li>好处</li></ul></div>
  <div class="cons"><h4>缺点</h4><ul><li>坏处</li></ul></div>
</div>
```

### 模拟元素（线框图构建块）

```html
<div class="mock-nav">Logo | 首页 | 关于 | 联系</div>
<div style="display: flex;">
  <div class="mock-sidebar">导航</div>
  <div class="mock-content">主要内容区域</div>
</div>
<button class="mock-button">操作按钮</button>
<input class="mock-input" placeholder="输入框">
<div class="placeholder">占位区域</div>
```

### 排版和章节

- `h2` — 页面标题
- `h3` — 章节标题
- `.subtitle` — 标题下方的次要文本
- `.section` — 带底部外边距的内容块
- `.label` — 小型大写标签文本

## 浏览器事件格式

当用户在浏览器中点击选项时，他们的交互被记录到 `$STATE_DIR/events`（每行一个 JSON 对象）。当你推送新屏幕时，该文件会被自动清除。

```jsonl
{"type":"click","choice":"a","text":"选项 A - 简洁布局","timestamp":1706000101}
{"type":"click","choice":"c","text":"选项 C - 复杂网格","timestamp":1706000108}
{"type":"click","choice":"b","text":"选项 B - 混合方案","timestamp":1706000115}
```

完整的事件流显示了用户的探索路径 —— 他们可能在做出决定前点击多个选项。最后一个 `choice` 事件通常是最终选择，但点击的模式可以揭示犹豫或值得追问的偏好。

如果 `$STATE_DIR/events` 不存在，说明用户没有与浏览器交互 —— 只使用他们的终端文本。

## 设计技巧

- **根据问题调整保真度** —— 布局问题用线框图，设计打磨问题用精致方案
- **在每页上说明问题** —— "哪个布局看起来更专业？" 而不仅仅是"选一个"
- **在推进前迭代** —— 如果反馈改变了当前屏幕，编写一个新版本
- **每屏最多 2-4 个选项**
- **在需要时使用真实内容** —— 对于摄影作品集，使用真实图片（Unsplash）。占位内容会掩盖设计问题。
- **保持线框图简洁** —— 专注于布局和结构，而非像素级完美的设计

## 文件命名

- 使用语义化名称：`platform.html`、`visual-style.html`、`layout.html`
- 切勿重复使用文件名 —— 每个屏幕必须是一个新文件
- 迭代时：追加版本后缀，如 `layout-v2.html`、`layout-v3.html`
- 服务器根据修改时间提供最新文件

## 清理

```bash
scripts/stop-server.sh $SESSION_DIR
```

如果会话使用了 `--project-dir`，线框图文件会持久保存在 `.superpowers/brainstorm/` 中供后续参考。只有 `/tmp` 中的会话会在停止时被删除。

## 参考

- 框架模板（CSS 参考）：`scripts/frame-template.html`
- 辅助脚本（客户端）：`scripts/helper.js`
