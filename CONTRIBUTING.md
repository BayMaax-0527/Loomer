# Contributing to Loomer / 参与贡献

Thank you for your interest in **Loomer (`@loomer/core`)**!

感谢你关注 **Loomer（`@loomer/core`）**！

---

## Development Setup / 本地开发

- **Node.js `>= 22.13.0`** (Node 24 recommended)
- **Zero native C++ build dependencies** — only `zod` is used at runtime.

```bash
git clone https://github.com/BayMaax-0527/loomer.git
cd loomer
npm install
npm run typecheck
npm test
npm run build
```

---

## Core Engineering Conventions / 核心工程约定

1. **Zero Extra Runtime Dependencies**: Keep `dependencies` in `package.json` strictly to `zod`. Do not add SDK wrappers, ORMs, HTTP frameworks, or native C++ addons.
2. **Single File Size `<= 950` Lines**: Split modules cleanly by domain cohesion well before 900 lines.
3. **Strict `PascalCase.ts` Filenames (No Hyphens `-`)**: Internal files under `src/` and `tests/` use `PascalCase.ts` (e.g., `MemoryDb.ts`, `ActionJournal.ts`), while public consumers import standard lowercase subpaths via `package.json` `"exports"`.
4. **No Direct Permanent File Deletion**: Route any filesystem cleanup through `FileDisposalPort` rather than calling `fs.rm*` / `fs.unlink*` directly inside library code.
5. **Privacy & Fail-Closed Defaults**:
   - External cloud / MCP paths must default to `externalModel: true` so `local_only` records are physically excluded.
   - Local HTTP servers must refuse non-loopback binds (`0.0.0.0`) and require constant-time Bearer token authentication.
   - Security / audit signatures (e.g., mandate verification, outbound research privacy audits) must keep `retryable: false`.

---

## Pull Requests / 提交 PR

- Keep changes focused and include unit tests under `tests/`.
- Run `npm run typecheck && npm test && npm run build` locally before opening a PR.
- For security vulnerabilities, please follow [SECURITY.md](SECURITY.md) instead of opening a public issue.

## License

By contributing to Loomer, you agree that your contributions will be licensed under the **[Apache License 2.0](LICENSE)**.
