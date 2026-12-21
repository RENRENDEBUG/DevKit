<div align="center">

  [![Live Demo](https://img.shields.io/badge/%E5%9C%A8%E7%BA%BF%E4%BD%93%E9%AA%8C-%E7%AB%8B%E5%8D%B3%E6%89%93%E5%BC%80-2f81f7?style=for-the-badge)](https://renrendebug.github.io/DevKit/)

  **👉 直接打开：[https://renrendebug.github.io/DevKit/](https://renrendebug.github.io/DevKit/)**<br />
  无需安装、无需注册，打开链接即可使用全部 30 个工具。

  <img src="public/favicon.svg" width="76" height="76" alt="DevKit logo" />
  <h1>DevKit</h1>
  <p><strong>开源开发者工具箱 · The Open Source Developer Toolbox</strong></p>
  <p>30 个专注、隐私优先的开发者工具，全部在你的浏览器中运行。</p>

  [![MIT License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
  [![React 19](https://img.shields.io/badge/React-19-149eca.svg)](https://react.dev)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6.svg)](https://www.typescriptlang.org)
  [![Vite 7](https://img.shields.io/badge/Vite-7-646cff.svg)](https://vite.dev)

  **[English](README.md) · 简体中文**
</div>

---

**30 个工具，一个网址，打开即用。**

DevKit 是一个免费、开源的开发者工具箱，覆盖日常开发中的常见任务：JSON 格式化与校验、编码解码、时间戳、网络查询、图片处理、哈希、颜色转换、Markdown 等。每个工具都有独立网址、清晰的“输入 → 输出”流程、复制与清空按钮、校验错误提示和空状态。界面默认采用深海军蓝主题，可切换亮色主题，并支持英文与简体中文。

**隐私优先。** 30 个工具中有 28 个完全在浏览器本地运行。只有两个例外，并且都在界面上明确说明：**API 测试器**会把你的请求直接发送到你填写的 URL；**DNS 查询**会把域名和记录类型发送给你选择的 DNS-over-HTTPS 服务商。DevKit 没有后端，也没有代理服务器。

**快速导航：** [在线使用](https://renrendebug.github.io/DevKit/) · [功能亮点](#主要特性) · [30 个工具](#30-个工具) · [本地运行](#快速开始) · [部署](#部署) · [参与贡献](#参与贡献)

## 界面截图

![DevKit 深色首页](docs/screenshots/home-dark-desktop-fold.png)

| 全局搜索（Ctrl+K / Cmd+K） | 使用 Monaco 的 JSON 格式化 |
| --- | --- |
| ![全局搜索](docs/screenshots/search-dialog.png) | ![JSON Formatter](docs/screenshots/tool-json-formatter.png) |

| Base64 编码 / 解码 | 亮色主题首页 |
| --- | --- |
| ![Base64 工具](docs/screenshots/tool-base64.png) | ![亮色首页](docs/screenshots/home-light-desktop.png) |

| 设置页 | 关于页 |
| --- | --- |
| ![设置页](docs/screenshots/settings.png) | ![关于页](docs/screenshots/about.png) |

<p align="center">
  <img src="docs/screenshots/home-dark-mobile.png" width="300" alt="DevKit 移动端首页" />
</p>

## 主要特性

- **30 个真正可用的工具**：每个工具都有独立 URL 页面、输入区、输出区、复制按钮、清空按钮、错误提示和空状态。
- **默认本地优先**：格式化、校验、转换、哈希、图片处理、JWT 解码等均在浏览器中完成，内容不会上传给 DevKit。
- **专业开发者界面**：默认深海军蓝深色主题 + 蓝色渐变点缀，配套亮色主题；带笔记本插画的 Hero 区、按颜色区分的五列工具卡片、最近使用 / 收藏 / 开源三个面板，以及同步新视觉的页脚。从 360px 手机到宽屏桌面均可用。
- **高效导航**：首页默认展示 10 个精选工具，可通过 View All 展开全部 30 个；分类侧边栏、全局 `Ctrl+K` / `Cmd+K` 搜索、搜索键盘导航、带相对时间的收藏与最近使用（保存在本机），并新增独立的设置页与关于页。
- **首发中英双语**：默认英文，可切换简体中文；所有界面文案集中于带类型约束的国际化资源。
- **按需加载**：每个工具独立懒加载。Monaco 只在 JSON 格式化页面加载；Prettier 只在你格式化 JavaScript / CSS 时下载。
- **可开源发布**：MIT 许可证、严格的 TypeScript、120+ 单元测试、Playwright 端到端测试、CI、Issue 模板与部署配置。

## 30 个工具

### JSON 与数据
1. **JSON 格式化** — 格式化、缩进、校验 JSON，清晰定位错误。使用 Monaco 编辑器。
2. **JSON 校验器** — 校验语法并给出精确行号、列号。
3. **JSON 压缩** — 移除空白字符，显示节省的字符数与百分比。
4. **JSON 对比** — 比较两份 JSON，高亮新增、删除与修改。
5. **YAML 转换器** — YAML ↔ JSON 双向转换。

### 编码
6. **Base64 编码 / 解码** — UTF-8 文本的标准 Base64 与 Base64URL。
7. **URL 编码 / 解码** — 组件级（`encodeURIComponent`）或完整 URI。
8. **HTML 实体转换器** — 安全转义与反转义 HTML 实体。
9. **Unicode 转换器** — 文本与 `\uXXXX` / `\u{…}` 转义互转。
10. **JWT 解码器** — 查看 Header、Payload 与签名。**解码不等于签名验证。**

### 开发
11. **UUID 生成器** — 批量生成 1–100 个加密安全的 UUID v4。
12. **正则表达式测试器** — 支持标志、匹配、捕获组与位置；在带超时的 Web Worker 中执行。
13. **SQL 格式化** — 支持方言、关键字大小写与缩进选项。
14. **JavaScript 格式化** — 使用按需加载的 Prettier。
15. **CSS 格式化** — 使用按需加载的 Prettier。

### 时间与数字
16. **时间戳转换器** — Unix 秒 / 毫秒、日期与 ISO 字符串双向转换。
17. **Unix 时间** — 实时时钟、可选自定义日期，并可复制各项字段。
18. **进制转换器** — 支持 2–36 进制，基于 BigInt，支持任意大整数。
19. **字节单位转换器** — 十进制（KB、MB…）与二进制（KiB、MiB…）单位换算。
20. **Cron 解析器** — 解析五字段 Cron 并预览未来 5 次执行时间。

### 网络与 API
21. **HTTP 状态码查询** — 按编号、名称或说明搜索常见状态码。
22. **API 测试器** — 发送 HTTP 请求并检查状态、响应头、耗时与响应体。**浏览器 CORS 限制仍然有效，无法绕过。**
23. **HTTP 头部解析器** — 将原始请求头 / 响应头解析为表格与 JSON，错误定位到行。
24. **DNS 查询** — 通过 Cloudflare、Google 或 AliDNS 的 DNS-over-HTTPS 查询 A、AAAA、CNAME、MX、NS、TXT、SOA、CAA。**查询会发送给所选服务商。**
25. **IP 计算器** — 根据 IPv4 CIDR 计算网络地址、广播地址、掩码、通配符、主机范围与数量。

### 图片与其他
26. **图片压缩** — 本地压缩 / 缩放 JPEG、PNG、WebP，可调质量、最大宽度、输出格式并下载。
27. **图片转 Base64** — 将 JPEG、PNG、WebP、GIF、AVIF 转为 Base64 Data URL。
28. **哈希生成器** — 本地计算 MD5、SHA-1、SHA-256、SHA-384、SHA-512。
29. **Markdown 预览** — 安全渲染 GitHub 扩展语法；禁用原始 HTML 与远程图片。
30. **颜色转换器** — HEX、RGB、HSL、HSV 互转，支持取色器。

**本地优先数量：28 / 30。** API 测试器和 DNS 查询仅在你主动操作时按明确说明发送网络请求。

## 技术栈

- **React 19.1 + TypeScript 5.9（strict）+ Vite 7**
- **Tailwind CSS 3.4**，CSS 变量主题
- **shadcn/ui 风格基础组件**（Button、Card、Badge、Input、Textarea、Select、Label、Alert），使用 `class-variance-authority`、`clsx`、`tailwind-merge`
- **React Router 7**，由注册表驱动路由
- **Lucide React** 图标
- **Monaco Editor**：仅 JSON 格式化页面按需加载，Worker 本地打包，不使用 CDN
- **Prettier 3 standalone**：仅在格式化 JS / CSS 时动态导入
- **工具库**：`yaml`、`he`、`sql-formatter`、`cron-parser`、`ipaddr.js`、`jsonc-parser`、`spark-md5`、`react-markdown`、`remark-gfm`
- **测试**：Vitest 3 + Testing Library + jsdom，Playwright 1.55（本地默认使用 Microsoft Edge，CI 使用自带 Chromium；桌面与 Pixel 7 视口）

依赖版本已锁定在 `package.json`，并提交 `pnpm-lock.yaml`。架构与取舍见 [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)、[docs/DECISIONS.md](docs/DECISIONS.md)。

## 快速开始

### 环境要求

- Node.js **22.13+**（推荐 Node 24；最低版本由固定的 pnpm 11.8.0 决定）
- pnpm **11.x**（仓库通过 `packageManager` 固定为 `pnpm@11.8.0`，并在 `pnpm-workspace.yaml` 中配置 `allowBuilds`）
- **Microsoft Edge**（Chromium 内核）用于默认的本地端到端测试与截图验证。仅运行应用不需要额外浏览器；如果机器没有 Edge，可安装 Playwright 自带 Chromium 并使用 `PW_CHANNEL=chromium`。

```bash
pnpm install
pnpm dev
```

在 Microsoft Edge 中打开 <http://127.0.0.1:5173/>。

```bash
pnpm build      # 类型检查 + 生产构建，输出到 dist/
pnpm preview    # 在 http://127.0.0.1:4173/ 预览构建产物
pnpm typecheck  # tsc --noEmit
pnpm test       # Vitest 单元 / 组件测试
pnpm test:e2e   # Playwright 端到端测试（本地默认使用 Microsoft Edge）
```

本地端到端测试默认启动已安装的 **Microsoft Edge**（Playwright channel `msedge`）。只要机器有 Edge，就不需要额外下载 Playwright 浏览器。GitHub Actions 运行器没有 Edge，因此 CI 会显式使用 Playwright 自带的 Chromium。

```bash
pnpm build
pnpm test:e2e   # 本地：自动使用 Microsoft Edge
```

可用 `PW_CHANNEL` 覆盖浏览器选择：

| `PW_CHANNEL` | 使用的浏览器 |
| --- | --- |
| 未设置 | 本地为 Microsoft Edge；CI 为自带 Chromium |
| `msedge` 或 `edge` | 已安装的 Microsoft Edge |
| `chrome` | 已安装的 Google Chrome |
| `chromium` | Playwright 自带 Chromium（首次需运行 `pnpm exec playwright install chromium`） |

```powershell
# Windows PowerShell 示例
$env:PW_CHANNEL='chrome'; pnpm test:e2e
$env:PW_CHANNEL='chromium'; pnpm test:e2e
```

```bash
# macOS / Linux 示例
PW_CHANNEL=chrome pnpm test:e2e
PW_CHANNEL=chromium pnpm test:e2e
```

Playwright 配置会自动执行 `pnpm preview`，所以请先构建，或复用已存在的预览服务器。如果 `PW_CHANNEL` 值不受支持，配置会给出明确错误并停止。

### 当前验证快照

最近一次验证时间：**2026-12-22**（Windows、Node 24.20.0、pnpm 11.8.0、Microsoft Edge 159.0.4402.72，Playwright channel `msedge`）。

| 检查 | 结果 |
| --- | --- |
| `pnpm typecheck` | 通过 |
| `pnpm test` | **10 个测试文件，122 项测试通过** |
| `pnpm build` | 通过 |
| `pnpm test:e2e` | **31 项通过，2 项按条件跳过** |
| 真实浏览器截图检查 | 深色 / 亮色桌面、平板（768 / 1024）、移动端、搜索、设置 / 关于与工具页，无浏览器报错、无横向溢出 |
| 线上 GitHub Pages | **已上线**：[renrendebug.github.io/DevKit](https://renrendebug.github.io/DevKit/)；用 Edge 验证了首页（10 个卡片展开到 30 个）、Base64 深层链接、设置页与应用内 404，无页面报错 |

端到端测试覆盖新版首页（默认 10 个精选工具并展开到 30 个、面板、页脚）、搜索、主题、中英文切换、收藏 / 最近使用、设置与关于页、移动端导航、30 个工具路由，以及 Monaco、正则 Worker、Prettier、图片处理、哈希、Markdown 安全、模拟 API / DNS、XSS 防护等真实交互。详细测试矩阵见 [docs/TESTING.md](docs/TESTING.md)。

此外，本环境还进行了真实网络冒烟验证，并在 Microsoft Edge 中复测通过：API 测试器成功请求 `https://api.github.com/zen`（HTTP 200）；DNS 查询通过 AliDNS 正常返回 `example.com` 的两条 A 记录。本测试网络无法连通 Cloudflare 与 Google 的 DoH 端点，因此项目额外提供 **AliDNS** 作为第三个服务商；自动化测试使用拦截 / 模拟端点，实际可用性会因网络环境而异。

## 隐私与安全

- **没有后端、账号、分析或遥测。** 主题、语言、收藏、最近使用只保存在本机 `localStorage`。
- **内容类工具本地处理**：JSON、YAML、Base64、URL、HTML 实体、Unicode、JWT、UUID、正则、SQL、JS / CSS、时间、进制、字节、Cron、IP、哈希、颜色、Markdown、图片均在浏览器内完成。
- **网络工具边界明确**：
  - **API 测试器**的请求由浏览器直接发往目标地址；CORS 是浏览器安全边界，DevKit 不能绕过。错误提示中会再次说明。
  - **DNS 查询**会把域名和记录类型发送到你所选的 Cloudflare、Google 或 AliDNS DoH 服务。请勿查询敏感内部域名。
- **JWT 解码器不验证签名**，只是 Base64URL 解码并展示。令牌必须在可信的服务器端验证。
- **不使用 `eval`、`new Function`、`dangerouslySetInnerHTML`**，React 默认转义所有值。
- **Markdown 安全**：不启用原始 HTML（不使用 `rehype-raw`），链接带 `rel="noopener noreferrer nofollow"`，远程图片替换为占位符，避免渲染时静默访问第三方资源。
- **输入限制**：文本类工具默认上限 200,000 字符（正则字符串 20,000、Markdown 100,000、URL 8,000）；图片压缩上限 10 MB、转 Base64 上限 5 MB，并限制单边 8,000 像素；API 响应超过 2 MB 会截断；正则在线程外执行且 1 秒超时。
- **不携带任何密钥。** 无需 API Key、Token 或凭据；环境变量见 `.env.example`。

安全漏洞请按 [SECURITY.md](SECURITY.md) 私下报告。

## 国际化与无障碍

- 默认英文，可在顶部切换简体中文，选择会持久化。
- 工具名称、描述及所有界面文案位于 `src/i18n/locales/en.ts` 与 `zh-CN.ts`；中文资源在编译期按英文结构校验，单元测试校验键一致性。
- 技术标记（HTTP 方法、哈希算法名、单位符号、格式名）保持通用写法。
- 包含语义化地标、跳转到主要内容链接、表单标签、可见焦点环、收藏按钮 `aria-pressed`、搜索弹窗焦点管理、Esc 关闭、`prefers-reduced-motion` 与响应式布局。

## 项目结构

```text
DevKit/
├─ .github/                # CI 与 Issue 模板
├─ docs/                   # 架构、决策、测试记录与截图
├─ public/                 # favicon、robots.txt
├─ scripts/                # 截图脚本
├─ src/
│  ├─ app/                 # App、Providers、首页、设置、关于、404、工具路由
│  ├─ components/          # layout / common（含 HeroIllustration）/ tools / editor / ui
│  ├─ hooks/               # 主题、搜索、复制、收藏与最近使用
│  ├─ i18n/                # index.tsx、locales/en.ts、locales/zh-CN.ts
│  ├─ lib/                 # 搜索算法、存储、剪贴板、限制、错误、链接、相对时间
│  ├─ styles/
│  ├─ tools/               # 6 个分类、30 个工具、注册表、accents 配色与纯逻辑
│  └─ main.tsx
├─ tests/                  # 单元 / 组件 / 端到端测试
├─ CONTRIBUTING.md
├─ CODE_OF_CONDUCT.md
├─ SECURITY.md
├─ CHANGELOG.md
├─ LICENSE
├─ package.json
├─ pnpm-lock.yaml
├─ pnpm-workspace.yaml
├─ playwright.config.ts
├─ vite.config.ts
└─ vitest.config.ts
```

## 核心架构

- **统一 Tool Registry**：`src/tools/registry.ts` 定义每个工具的 `id`、英文名称与说明、分类、路径、关键词、图标、隐私模式、状态与懒加载组件。首页、分类页、侧边栏、搜索和路由都读取这一份注册表。
- **首页仪表盘**：默认展示 10 个精选工具，View All / Explore All Tools 展开全部 30 个；下方最近使用、收藏、开源三个面板读取本机偏好。`src/tools/accents.ts` 为每张工具卡片和图标提供配色；`src/components/common/HeroIllustration.tsx` 是原创 SVG 插画。
- **本机偏好**：`src/hooks/useToolPreferences.tsx` 在 `devkit-preferences` 中保存收藏、最近使用及 `recentUsedAt` 时间戳并迁移旧数据；设置页可切换主题 / 语言，清空收藏、清空历史或重置全部偏好。
- **工具独立文件**：每个工具拥有自己的页面组件与逻辑模块，不集中在一个巨大组件中；纯逻辑可脱离 React 单独测试。
- **懒加载**：所有工具通过 `React.lazy` 按需加载；Monaco、Prettier、sql-formatter、Markdown 渲染等保持在各自分包中。
- **设置与关于**：`/settings` 管理主题、语言和本机数据；`/about` 展示项目定位、隐私说明、工具与技术栈概览及外部链接。
- **统一工具外壳**：`ToolRoute` → `ToolShell` 提供面包屑、标题、描述、隐私说明、加载占位、错误边界与最近使用记录。
- **统一错误模型**：纯逻辑抛出带国际化 key 的 `ToolError`，界面负责翻译，不在逻辑层硬编码用户文案。
- **注册表驱动路由与搜索**：搜索按名称、本地化名称与描述、关键词、ID 加权排序；支持中英文与多关键词 AND 匹配。

详见 [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)。

## 部署

生产构建是 `dist/` 中的静态站点。项目使用 `BrowserRouter`，因此托管平台需要把前端路由回退到 `index.html`。项目已上线：<https://renrendebug.github.io/DevKit/>。

- **GitHub Pages（当前线上站点）**：<https://renrendebug.github.io/DevKit/>。`.github/workflows/pages.yml` 会自动使用仓库的 Pages 基础路径（`/DevKit/`）构建，把 `index.html` 复制为 `404.html` 以支持静态托管下的深层链接，并在每次推送到 `main` 时自动部署。仓库的 Pages 发布源已设置为 **GitHub Actions**。如果你是 Fork 本项目，需要先在 Settings → Pages → Build and deployment → Source 中选择 GitHub Actions 一次，工作流才能部署。
- **Vercel**：仓库已包含 `vercel.json`，导入仓库后会自动执行 `pnpm build`、发布 `dist/`。所有未知路径统一回退到 `index.html`，因此直接访问工具、分类、设置和关于页的 URL 都能正常加载，未知地址也会显示应用自己的 404 页面。
- **Netlify**：仓库已包含 `netlify.toml`，配置了 `/* → /index.html`（200）、Node 22 与 pnpm 构建。
- **其他静态托管**：执行 `pnpm build` 上传 `dist/`，并将所有未知路径配置为 SPA 回退到 `/index.html`。
- **子路径部署 / GitHub Pages 风格地址**：构建时设置 `VITE_BASE=/your-subpath/`（Pages 工作流会自动推导）；路由 basename 会跟随 Vite base。若平台不支持重写，请同时让 404 页面返回 `index.html`。
- **构建不依赖环境变量**。可选变量：

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `VITE_GITHUB_URL` | `https://github.com/RENRENDEBUG/DevKit` | 顶部、首页、侧边栏、页脚的 GitHub 链接目标。发布 Fork 时可覆盖此值。 |
| `VITE_BASE` | `/` | 公开访问的基础路径（反向代理子路径、GitHub Pages 项目站点）。 |

本地可将 `.env.example` 复制为 `.env.local` 覆盖。默认 GitHub 地址指向本项目的公开仓库 [RENRENDEBUG/DevKit](https://github.com/RENRENDEBUG/DevKit)。

## 有意不做的范围

- 不为 API 测试器或 DNS 查询提供后端代理——那会改变隐私模型与 CORS 行为。
- 不在浏览器端验证 JWT 签名。
- 不在 Markdown 预览中渲染任意 HTML 或默认加载远程图片。
- 不做账号、云同步、遥测或 AI 功能。

## 后续方向

- 更多工具与分类（日期间隔、JSON Schema、.env 解析、图片格式转换等）
- 收藏与偏好的导入 / 导出
- 可选的 PWA 离线外壳
- 除中英文外的更多语言
- CI 中加入 axe / Lighthouse 无障碍审计

## 参与贡献

欢迎贡献代码、测试、文档与翻译。请先阅读 [CONTRIBUTING.md](CONTRIBUTING.md)，并遵守 [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)。提交 PR 前请运行完整本地检查。适合作为首个贡献的方向包括：新增工具、完善文案、补充测试、改进移动端与无障碍细节。

## 许可证

基于 [MIT License](LICENSE) 开源。

## 致谢

使用 React、Vite、TypeScript、Tailwind CSS、React Router、Lucide、Monaco Editor、Prettier 以及 `package.json` 中列出的开源库构建。UI 基础组件遵循 shadcn/ui 的约定与设计语汇。感谢所有上游项目的维护者。
