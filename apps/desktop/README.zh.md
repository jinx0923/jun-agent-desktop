# junstack Desktop 外壳

[English](README.md)

本包构建 Electron 应用，包含一套个人运行时 Profile。官方 DeepSeek Harness 拥有 Host、完整 Web 客户端及核心执行；共享 junstack 功能包提供经核对的 Profile 所选产品能力，不代表预装全部专家定义、Skill 或 MCP 服务。基础安装包已内置企业连接组件；企业身份与协作仅在企业登录后激活，个人模式不启用。通知及独立业务应用仍是可选外置插件。

## 个人与企业连接

外壳先显示使用方式选择。个人模式启动个人本机 Home/Profile。企业管理员在打包配置中固定公司后台 HTTPS 地址，员工通过 Main 登录并核验真实组织与成员；HTTP 仅允许回环开发地址。登录后在独立成员空间启动本机官方 DSH，不再打开远端企业 Web。企业执行仍在员工桌面端，服务器提供账号、授权、协作数据与模型转发。

客户交付只需分发基础安装包：装完即可在入口直接选择「企业登录」，不必再单独安装企业连接归档。企业连接组件缺失或版本不兼容时阻止企业进入。企业空间按后台、组织和成员隔离配置、凭据、技能根与窗口存储；两种模式仍使用同一官方客户端、设置和右侧面板。内置企业连接不授予成员资格或业务权限，权限由后台核验。独立企业连接归档仅用于应急补装或单独升级，不是常规交付步骤。

离线内网部署时，选「导入企业连接文件」，只使用管理员通过可信渠道发来的 `.praxis` 文件。确认地址并验证成功后，再输入原账号密码。文件里的证书仅用于此企业后台，不需要安装到系统，也不会用于浏览器或单独配置的模型 API。更换服务器证书后，需要重新导入管理员发来的新文件。

后台登录 bearer 只在 Main 内存，业务页面和 DSH CLI 不持有它。受控本机接口按固定账号逐操作复验，只提供账号、退出和可见正文同步。企业账号页复用插件页面，显示组织名称、同步状态、重试/删除和退出。

退出先封闭企业请求，停止本机 DSH 与工具进程，再清理认证文件及企业窗口存储。远端撤销失败时仍停止本机并显示未确认状态；个人与成员业务数据保留。其他插件的安装期间退出会取消拥有的安装进程；启动失败不遗留认证接口。目录分离不等于操作系统安全沙箱。

企业模型由成员在官方自定义模型 API 页面手工填写内部地址、Key、协议和模型。管理服务负责 Spring AI 转发与组织授权；外壳不注入模型 provider 或替换设置页。企业插件只同步已提交正文，工具、思考、未分享文件和凭据不上传；后台管理员只读查看本组织正文并留审计。这不是完整或不可绕过的终端审计。

企业管理员先复制 `config/enterprise.example.json` 并填写后台地址，再打包：

```json
{"enterprise":{"backendUrl":"https://workdsh.company.com"}}
```

```sh
WORKDSH_DEPLOYMENT_CONFIG=/absolute/path/company.json pnpm run package:dir
```

打包将校验后的配置写入应用 Resources 的 `workdsh-config.json`，员工入口只显示该地址，不允许改写。配置只接受 `enterprise.backendUrl`，拒绝密码或 Key。未设置此环境变量的个人构建生成空配置，不沿用上一次公司的地址。开发可运行 `pnpm dev` 并手填地址，或用 `WORKDSH_ENTERPRISE_PORTAL` 预填；这不是企业交付配置。

## 开发与验证

使用 Node.js `>=24.9.0`，以及 pnpm `11.28.5`。在仓库根目录执行：

```sh
pnpm install --frozen-lockfile
pnpm dev
```

`dev` 先跑 `pnpm runtime`，把安装根同步成当前源码：只重编、重打、换装改过的包，最后与源码核对。
Windows 上仓库根目录的 `start-desktop.bat` 一次双击跑完这一串；`start-web.sh desktop` 是 macOS/Linux 的等价入口，已写好但未在 Mac 上跑过。

`dev` 构建外壳、准备固定版本 Profile 和主运行时，再启动 Electron。图形启动保持显式。无界面验证使用：

```sh
pnpm test
pnpm typecheck
pnpm check:desktop-dsh-alignment
```

`pnpm check` 是完整 headless 门禁。`pnpm run package:dir` 生成未压缩应用并检查重复 DSH 依赖树。单元测试使用 mock Electron 生命周期，不代表真实窗口、打包运行时或服务器验收。

`pnpm release:pack` 构建并打包同一提交的 Web 源码与经过核对的 Desktop 组合，保留干净源码发行门禁。Web 发行目录同时生成 `desktop-release-manifest.json` 与对应哈希命名制品，供已发布 Desktop 打包使用。

先构建共享功能及其必要支撑包。`pack-workdsh-profile.mjs` 在全新目录生成不可变制品与版本/哈希清单；运行时准备只安装 `WORKDSH_RELEASE_DIRECTORY` 指定的那份。运行时准备安装固定官方版本，生成可移植锁文件，并携带 pnpm JavaScript CLI 支持显式插件操作。`scripts/workdsh-package-boundary.mjs` 中的包清单定义经核对的默认 bundle 与必要支撑包，企业插件不包含在基础安装包中。同一 Profile 保留固定的 SkillHub 0.2.16 和 dshmarket 1.66.8 目录集成，不代表目录内容全部安装或经 junstack 审核。不打包正在使用的用户配置或凭据。

`upstream.json` 按用户明确要求，将 Desktop 与 Web 实际使用的 Host、Client 和 SDK npm 包统一固定为官方 **DSH 0.2.2-rc.5**。产品构建使用已发布包，不导入或编译官方源码。既有应用与 Profile 的实际版本需单独核验；版本一致性、Desktop 检查与打包运行时验收全部通过后才能宣布升级完成，Web 预览证据不能代替。默认选择经过验证的官方稳定版。

官方 Desktop 归档单独提供 Node、pnpm、Python、Office 资源和预编译命令工具，每个目标记录实际归档版本、URL、大小和 SHA-512。上游尚未发布 Intel `rc.2` 归档，因此 Intel 工具明确使用官方 `0.2.1-rc.1` 归档并保留原始运行时元数据。这不会降级 DSH npm 包，也不启用自动回退；Intel 发行仍须通过实际安装包 x64 Resources 的验证。

## 在 Mac 本机打包

在 Mac 的终端拉取 Desktop 源码，安装 Node.js `24.9.0` 或更高的 `24.x` 版本，然后在仓库根目录执行：

```sh
git clone --branch main https://github.com/jinx0923/jun-agent-desktop.git
cd jun-agent-desktop
npm install --global pnpm@11.28.5
bash build-mac.sh arm64
```

M1 等 Apple Silicon 机器用 `arm64`。需要 Intel 包时，在 Apple Silicon 上先执行 `softwareupdate --install-rosetta` 并按系统提示完成安装，再执行 `bash build-mac.sh x64`。`bash build-mac.sh both` 会依次打包两个架构。无参数时按当前 Mac 的架构打包。

脚本会安装锁定的工作区依赖，运行现有打包检查并验证生成的 DMG。各架构的预览包位于 `apps/desktop/dist/mac-smoke/<架构>/`，用于真机试装。已有本地仓库时，进入仓库执行 `git pull --ff-only` 更新 `main`，即可重新打包。

## GitHub 联合发布

两个仓库平时可以独立推送到 GitHub 的 `main`。需要在同一个 Release 提供桌面端和企业后台时，按以下顺序发布。

1. 在 `jinx0923/jun-agent-enterprise` 的 `main` 上完成一次 **Admin CI**。后台有新改动时先合入后台代码，也可以在 Actions 手动重跑 `main`。确认运行成功且有 `junstack-admin-candidate`，记录运行页面 `/actions/runs/` 后的数字和该次运行的完整提交 SHA。该产物保留 7 天。
2. 首次联合发布，在 `jinx0923/jun-agent-desktop` 的仓库 **Settings → Secrets and variables → Actions** 添加 `ENTERPRISE_ARTIFACTS_TOKEN`。该凭据需要对 Enterprise 仓库的 **Actions** 有读取权限。
3. 给准备发布的 Desktop 标签添加对应的发布说明和后台选择文件。以 `desktop-v3.6.0` 为例，在 `.github/release-notes/desktop-v3.6.0.md` 写发布说明，并创建 `.github/release-notes/desktop-v3.6.0.enterprise.json`。以下两项替换为步骤 1 记录的值，`runId` 保持 JSON 字符串。

   ```json
   { "runId": "123456789", "sourceCommit": "0123456789abcdef0123456789abcdef01234567" }
   ```

4. 将这些文件和发布版本变更合入 GitHub 的 `main`。从 `main` 可达的发布提交创建 `desktop-v<版本>` 标签并推送到 GitHub。标签版本应与 `apps/desktop/package.json` 一致。
5. Desktop CI 成功后，到 Desktop 仓库的 **Releases** 下载各平台安装包、企业连接插件和 `junstack-admin-candidate.zip`。发布附件还包含后台来源记录和校验文件。管理员在服务器上部署后台，员工在各自电脑安装 Desktop。

未提供 `.enterprise.json` 时仍可发布 Desktop。提供了该文件时，后台运行记录、产物和校验文件都必须通过检查。联合发布收集的是后台候选 ZIP，纯内网用的 Docker 离线包由 Enterprise 的 **Offline field bundle** 单独构建。

## CNB 构建与下载

在 CNB 根组织的「组织设置 → 构建节点」注册 Windows x64 和 macOS Runner。Runner 服务账号的 `PATH` 需要包含 Git、Node.js `>=24.9.0` 和 pnpm `11.28.5`。构建机需要能下载 Electron、官方 DSH 归档以及工作区依赖。用下表的标签把任务分配给对应机器。

| Runner 标签 | 构建目标 |
| --- | --- |
| `desktop-windows-x64` | Windows x64 安装包 |
| `desktop-macos-arm64`、`desktop-preview` | Apple Silicon 预览 DMG |
| `desktop-macos-x64`、`desktop-preview` | Intel 预览 DMG。可以使用 Intel Mac，或有 Rosetta 的 Apple Silicon Mac |

推送到 `junstack/main` 会生成预览安装包。进入 CNB 仓库该次提交的详情，从提交附件下载对应的 `.exe` 或 `.dmg`。文件名包含提交号，附件保留 14 天。预览包用于测试。Windows 包未做 Authenticode 签名，macOS 预览包未做 Apple 公证。

安装界面、快捷方式和 macOS 应用显示「钧智」，交付文件使用 `junstack-` 前缀。Electron 的应用标识为 `io.junstack.desktop`。

正式发布从 CNB 默认分支可达的提交推送 `desktop-v<版本>` 标签。版本须与 `apps/desktop/package.json` 一致，对应的 `.github/release-notes/<标签>.md` 须有正文。正式 macOS Runner 使用对应的架构标签和 `desktop-macos-signing`，并把这类节点限制给受信任的发布任务。使用现有 `dist:mac` 脚本支持的 Developer ID Application 签名和 Apple 公证凭据，配置在专用 Runner 或从 CNB 密钥仓库仅注入发布任务。三个安装包通过各自的打包校验并上传后，CNB Release 才会发布，并提供 `SHA256SUMS`。Windows 正式包沿用仓库的未签名打包流程。

对外产品名为 **JunStack**，界面显示 **钧智**。相对上游 WorkDSH 的品牌与体验修改，包括打包名、连接页、Profile 补丁和升级核对清单，集中记录在 [`scripts/praxis/README.md`](../../scripts/praxis/README.md)。合入上游新版本后，按清单恢复被覆盖的修改。

外壳源码与打包脚本位于本目录，共享 junstack 功能源码位于仓库 `packages/`。官方 DSH 通过已发布包接入，不检出其源码。企业管理与模型转发由独立的企业管理后台仓库负责。
