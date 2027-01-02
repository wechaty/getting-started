# Development

This repository is a Wechaty 2 getting-started project. For running your first
bot, see the [README](./README.md).

## Setup

Use Node.js 26 or newer and npm 10 or newer. The
[dev container](./.devcontainer/devcontainer.json) provides Node.js 26 and
runs `npm install` after creation; see the README for setup and host-mount
information. For a local setup, run:

```sh
npm install
```

Do not commit `package-lock.json`: this starter uses `npm install` without a
committed lockfile so dependency-range conflicts surface in CI.

## Run and verify

```sh
npm start          # Native starter
npm run start:rxjs # Standalone RxJS starter
npm test           # Lint, type-check, and run Node.js smoke tests
npm run build      # Compile to dist/
```

For focused checks, use `npm run lint` or `npm run test:smoke`. The optional
`npm run test:unit:deno` runs the smoke tests with Deno; Deno support and its CI
job are experimental. It does not replace the TypeScript check in `npm test`.
CI runs `npm install`, `npm run build` and `npm test` on Node.js 26 across Linux, macOS, and
Windows.

## Coding and tests

- Use ESM and Wechaty 2 APIs. Configure a puppet in code or the environment,
  and use `addEventListener` with `event.detail`; handle asynchronous listener
  errors.
- Node.js runs `.ts` files with type stripping. Use `.ts` extensions for
  relative imports, type-only imports for types, and erasable TypeScript syntax
  (no enums, value namespaces, or constructor parameter properties).
- Prefer web-standard APIs where practical. Keep code and documentation
  consistent, and add focused tests for behavior changes.
- Write smoke tests in `tests/*.test.ts` using `node:test` and
  `node:assert/strict`. Register `t.after()` cleanup before starting bots.

The [starter harness](./tests/fixtures/starter-bot-harness.ts) runs each entry
point with controlled SDK events. It checks startup, routing, self messages,
non-text messages and recovery after a failed send. The RxJS checks also
cover subscription cleanup on stop and failed startup. The [routing tests](./tests/fixtures/starter-routing.ts)
use Puppet Mock to verify one room reply and one private reply.

The [CQRS example](./src/cqrs/ding-dong-bot.ts) uses an older API and is
excluded from TypeScript checks until it is upgraded.

## Contributing

Discuss substantial changes in an issue before opening a focused pull request.
Run the relevant checks and update documentation with your change. See the
[Wechaty contribution guide](https://github.com/wechaty/wechaty/blob/main/CONTRIBUTING.md)
or join the [Discord community](https://discord.gg/7q8NBZbQzt).
