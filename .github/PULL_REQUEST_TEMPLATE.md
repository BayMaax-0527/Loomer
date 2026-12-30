## Summary / 变更说明

<!-- Briefly describe what this PR changes and why. -->

## Verification / 本地验证

- [ ] `npm run typecheck`
- [ ] `npm test`
- [ ] `npm run build`

## Engineering Checklist / 工程自检

- [ ] Runtime `dependencies` remains strictly `zod` only.
- [ ] Every modified/added code file is `<= 950` lines and uses `PascalCase.ts` (no `-`).
- [ ] No direct `fs.rm*` / `fs.unlink*` calls (use `FileDisposalPort`).
- [ ] External/MCP paths preserve `externalModel: true` (`local_only` isolation) and loopback-only HTTP guards.
