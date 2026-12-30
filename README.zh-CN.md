<div align="center">

# Loomer（`@loomer/core`）

**面向任意 AI Agent 的本地优先双时态证据记忆、声明式结构化认知（LDCE）、主动抗打扰决策与安全行动引擎**

[English](README.md) · **简体中文** · [架构总览](docs/Architecture.md) · [MCP 与跨语言 HTTP 接入](docs/McpIntegration.md) · [隐私与信任边界](docs/PrivacyModel.md) · [更新日志](CHANGELOG.md)

[![License: Apache-2.0](https://img.shields.io/badge/License-Apache--2.0-blue.svg)](LICENSE)
![运行时依赖: 仅 zod](https://img.shields.io/badge/%E8%BF%90%E8%A1%8C%E6%97%B6%E4%BE%9D%E8%B5%96-%E4%BB%85%20zod-2ea44f.svg)
![Node.js >= 22.13](https://img.shields.io/badge/Node.js-%3E%3D22.13%20%7C%2024%20%7C%20Bun-339933.svg)
![TypeScript ESM](https://img.shields.io/badge/TypeScript-100%25%20ESM-3178C6.svg)
![零原生 C++ 编译依赖](https://img.shields.io/badge/%E5%8E%9F%E7%94%9F%20C%2B%2B%20%E4%BE%9D%E8%B5%96-0-555555.svg)

</div>

---

**Loomer** 是从开源本地优先桌面 AI Agent 工作台 **[Veloom](https://github.com/BayMaax-0527/Veloom)** 中彻底解耦并独立开源的核心记忆与主动认知引擎。它既把 **Personal Agent（个人助理）** 作为旗舰标杆场景，又通过无侵入三钩子中间件、多租户 `Principal / Namespace` 隔离与 `stdio + 本机 HTTP` 双协议桥，原生支持零冲突接入 **研发编码、SRE 运维值班、B2B 客户记忆以及任意 TypeScript / Python / Go / Rust Agent 框架**。

核心运行时 **零原生 C++ 编译依赖**、第三方依赖**仅有 `zod`**，所有证据与事实均保存在单文件本地 SQLite 中。

## 为什么选择 Loomer？

大多数 Agent 记忆库停留在“切分文本做向量检索”阶段，而真实长期运行的 Agent 往往死在五个更棘手的工程问题上——Loomer 将它们做成了可验证、可组合的标准模块：

1. **双时态证据记忆（`@loomer/core/memory`）**：每条事实同时记录业务生效时间（`valid_from / valid_until`）与认知入库时间（`recorded_at`），强制逐字原文引文校验、跨渠道实体别名消歧、1-Hop 证据图展开，并通过 **权威主体（Principal）纠偏锁** 阻止低权威来源覆盖人工纠正过的事实。
2. **声明式结构化认知 LDCE（`@loomer/core/ldce`）**：用强类型 Zod 4 `LoomSignature` 替代冗长脆弱的系统 Prompt，一套定义同步编译为 OpenAI Strict、Gemini `responseJsonSchema` + `propertyOrdering`、Standard Tool Schema 与 Compact Type-DSL，内置反橡胶图章守卫、预算受控 1-Shot 自愈与 6 轮正交容错解码器。
3. **主动分诊与抗打扰引擎（`@loomer/core/proactive`）**：在打扰人类或触发工作流之前，自动执行反证直查（已回复/同事已接手防重）、归责自洽核验、20–30 分钟群聊/告警风暴收敛窗（`settling`）、Net-VoI 预算与 3 次忽略自动降噪，并与聊天卡片 UI 彻底解耦；同时提供 KV-Cache 恒定前缀 + CaMeL 污点追踪编译器与 AirGap 联网求证防火墙。
4. **受控行动账本与双模型委托门禁（`@loomer/core/delivery`）**：为外发邮件、写文件、调用外部 Webhook/API 提供 CAS 版本封印、一次性 `permit()` 授权凭证、防重发幂等锁、崩溃 `unknown` 悬挂保护、预约撤回窗口与不可自愈（`retryable: false`）双模型独立审核门禁。
5. **零额外依赖的 `stdio` + 本机 HTTP 网关（`@loomer/core/mcp`）**：一条命令即可通过 `stdio` 接入 OpenCode / Codex CLI / Gemini CLI / Cursor，或通过强制回环地址（`127.0.0.1`）+ 恒定时间 Bearer Token 鉴权的 HTTP/REST 桥接入 Python（LangGraph / CrewAI / AutoGen）、Go、Rust 等跨语言框架。默认锁定 `externalModel: true`，物理阻断 `local_only` 隐私数据外泄。

---

## 整体架构

```mermaid
flowchart BT
  STORAGE["@loomer/core/storage<br/>跨运行时 SyncSqliteDriver（Node / BetterSqlite3 / Bun）<br/>自适应短词 FTS5 · 3 表纯净核心 · 六边形端口"]
  PRIVACY["@loomer/core/privacy<br/>全球 PII 与密钥脱敏（含中国大陆包）· 中英文停用词"]
  LDCE["@loomer/core/ldce<br/>Zod 4 三态 Schema 编译器 · LoomSignature<br/>双语编译策略 · 5 套领域预设 · 6 轮正交解码器"]

  MEM["@loomer/core/memory<br/>3 表双时态证据记忆 · 跨源别名图 · 1-Hop 图检索<br/>权威主体纠偏锁 · 睡眠期折叠 · BYO-Loop SDK"]
  PRO["@loomer/core/proactive<br/>主动分诊与 20-30m 收敛窗 · 可选卡片投影插件<br/>KV-Cache + CaMeL 编译器 · AirGap 联网防火墙"]
  DEL["@loomer/core/delivery<br/>ActionJournal CAS + 一次性 permit() · 双模型委托审核<br/>外发敏感披露守卫 · 通用 TransportAdapterPort"]

  MCP["@loomer/core/mcp<br/>零额外依赖 stdio & 本机 127.0.0.1 HTTP/REST 网关"]
  EVAL["@loomer/core/eval<br/>7 项定量红线记分卡 · GEPA-Lite 策略校准<br/>LoCoMo & LongMemEval 公开评测桥接"]

  STORAGE --> MEM
  PRIVACY --> MEM
  LDCE --> MEM
  MEM --> PRO
  STORAGE --> DEL
  LDCE --> DEL
  MEM --> MCP
  DEL --> MCP
  MEM --> EVAL
  LDCE --> EVAL
```

## 核心子路径一览

| 子路径 | 能力定位 |
| :--- | :--- |
| `@loomer/core` | 顶层聚合入口（同时提供平铺导出与 `ldce` / `storage` / `privacy` / `memory` / `proactive` / `delivery` / `mcp` / `evalKit` 命名空间） |
| `@loomer/core/ldce` | Zod 4 三态 Schema 编译器、`LoomSignature`、中英文双语策略包、5 套领域预设（`DomainPreset`）、6 轮正交解码器、纯 Fetch HTTP/SSE 与 CLI 驱动 |
| `@loomer/core/storage` | 跨运行时 `SyncSqliteDriver`（`node:sqlite` / `better-sqlite3` / `bun:sqlite`）、自适应短词 FTS5、`StorageExtensionPort`、`FileDisposalPort`、3 表纯净核心 Schema |
| `@loomer/core/privacy` | 零 Node 内置依赖的全球 PII & API 密钥脱敏规则集（内置中国大陆规则包）与中英文停用词过滤 |
| `@loomer/core/memory` | 独立 3 表双时态证据记忆中间件（`createLoomerMemory`：`compileContext` / `tools` / `ingest` / `extractFacts` / `search` / `correctFact` / `consolidate`） |
| `@loomer/core/proactive` | 无 UI 依赖的 `TriageAndAttentionEngine`、可选 `WorkCardProjectionPlugin`、KV-Cache + CaMeL `ContextCompiler`、`AirGapResearchRunner`、`DeliverableFacetRegistry` 与 `createProactiveAgent()` |
| `@loomer/core/delivery` | `ActionJournal` 安全行动账本、`ActionMandates`、双模型 `MandateSignatures`、外发披露守卫与通用 `TransportAdapterPort` |
| `@loomer/core/mcp` | 零额外依赖的 `stdio` + 本机 `127.0.0.1` Bearer 鉴权 Streamable HTTP / REST 服务与 CLI（`createLoomerMcpServer`、`startMcpHttpServer`、`runMcpCli`） |
| `@loomer/core/eval` | 7 项定量红线记分卡（`ReplayMetrics`）、双语 GEPA-Lite 帕累托校准器（`SignatureOptimizer`）以及 `LoCoMoBridge` / `LongMemEvalBridge` |

---

## 本地运行与验证

运行环境要求：**Node.js `>= 22.13.0`**（推荐 Node 24 原生 `node:sqlite`；Node 20 可接入 `better-sqlite3`，Bun 可接入 `bun:sqlite`）。

```bash
git clone https://github.com/BayMaax-0527/loomer.git
cd loomer
npm install
npm run typecheck
npm test
npm run build
```

直接体验内置可运行示例：

```bash
npm run example:memory      # 自带循环（BYO-Loop）3 表记忆中间件（多仓库 namespace 隔离）
npm run example:proactive   # 10 行主动式 Agent（收敛窗 + KV-Cache + CaMeL 污点追踪）
npm run example:delivery    # 安全行动账本（CAS 封印 + 一次性 permit() + 自定义 Webhook）
```

---

## 快速上手

### 1. 不劫持主循环的记忆中间件（`@loomer/core/memory`）

适合直接嵌入 Vercel AI SDK、LangGraph.js、Mastra 或任意自研 Agent 循环：

```ts
import { createLoomerMemory } from "@loomer/core/memory";

const memory = createLoomerMemory({
  dbPath: "./repo-memory.sqlite",
  namespace: "repo:payments",
  principal: { id: "tech-lead", displayName: "架构决策 ADR" },
  domainPreset: "engineering_repo",
  locale: "zh-CN",
  externalModel: true, // 默认物理拦截 local_only 隐私记录
});

memory.ingest([
  {
    sourceId: "git:payments",
    externalObject: "adr-019",
    originClass: "owner",
    channelKind: "human",
    title: "ADR-019 幂等键规范",
    text: "所有支付扣款接口必须强制校验 24 小时客户端幂等键。",
  },
]);

const ctx = memory.compileContext("支付扣款幂等策略");
const tools = memory.tools();
console.log(ctx.taintedByExternal, tools.map((t) => t.name));
memory.close();
```

### 2. 10 行启动主动式 Agent（`@loomer/core/proactive`）

```ts
import { createProactiveAgent } from "@loomer/core/proactive";

const agent = createProactiveAgent({
  dbPath: "./personal-agent.sqlite",
  namespace: "work",
  principal: { id: "owner", displayName: "Alex" },
  domainPreset: "personal_assistant",
  locale: "zh-CN",
  cardProjection: true, // 后台 SRE / 工单服务型 Agent 可设为 false
});

agent.ingest([
  {
    sourceId: "mail:inbox",
    externalObject: "msg-101",
    originClass: "direct",
    channelKind: "human",
    actorName: "Dana",
    title: "Q3 预算签批",
    text: "请在本周五 17:00 前确认 Q3 预算表。",
  },
]);

const fg = agent.compileForeground({
  query: "Q3 预算截止时间",
  currentUserMessage: "本周有哪些需要我确认的事项？",
});
console.log(fg.prompt.staticPrefixHash, fg.prompt.taintedByExternal);
agent.close();
```

### 3. 通过 `stdio` MCP 或本机 HTTP 接入任意框架（`@loomer/core/mcp`）

作为本地 `stdio` MCP 服务接入 OpenCode / Codex CLI / Gemini CLI / Cursor：

```bash
npm run mcp -- --db ./memory.sqlite --namespace repo:payments --preset engineering_repo
```

作为本机回环 HTTP/REST 守护服务接入 Python（LangGraph / CrewAI / AutoGen）或 Go / Rust Agent（完整 Python 示例见 [examples/PythonHttpClient.py](examples/PythonHttpClient.py)）：

```bash
LOOMER_HTTP_TOKEN="replace-with-local-secret" \
  npm run mcp -- --db ./memory.sqlite --namespace service:checkout --preset ops_triage --http 127.0.0.1:4318
```

> **默认隐私防线**：`loomer-mcp` 默认强制 `externalModel: true`，不会向外部云模型泄露任何 `local_only` 记录（仅在纯本地模型且显式传入 `--allow-local-only` 时放行）；HTTP 模式强制仅允许监听本机回环地址（`127.0.0.1` / `::1` / `localhost`），启动时直接拒绝 `0.0.0.0` 或局域网地址。

---

## 与 Veloom 的关系

Loomer 与 **[Veloom](https://github.com/BayMaax-0527/Veloom)** 主仓库内的 `packages/loomer/` 保持单一真源同步演进，所有底层改进都会先在 Veloom 的真实桌面工作台与全量回归测试中验证，再一键同步至本独立开源仓库。

## 深入文档与社区

- [English README](README.md)
- [架构总览（Architecture）](docs/Architecture.md)
- [MCP 与跨语言 HTTP 集成指南](docs/McpIntegration.md)
- [隐私模型与安全信任边界](docs/PrivacyModel.md)
- [参与贡献](CONTRIBUTING.md) · [安全策略](SECURITY.md) · [行为准则](CODE_OF_CONDUCT.md) · [更新日志](CHANGELOG.md)

## 开源协议

Copyright © 2026 [BayMaax-0527](https://github.com/BayMaax-0527) and Loomer Contributors.

本项目采用 **[Apache License 2.0](LICENSE)** 开源协议（详见 [NOTICE](NOTICE)）。
