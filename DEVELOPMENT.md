# Development

Use Node.js 26+ and npm 10+. The [dev container](./.devcontainer/devcontainer.json)
installs dependencies automatically. For a local checkout, run `npm install`.
Leave `package-lock.json` untracked so CI tests the declared dependency ranges.

## Run and verify

```sh
npm start           # Native starter
npm run start:rxjs  # Standalone RxJS starter
npm run start:cqrs  # Command and query starter
npm test            # Lint, type-check and run smoke tests
```

Node runs TypeScript directly. `npm run lint` checks code, types and Markdown
without generating files. CI runs `npm test` on Linux, macOS and Windows.
The optional `npm run test:unit:deno` job tracks experimental Deno support.

The full suite checks Neo's QR login and needs network access. To run
the [starter tests](./tests/wechaty-puppet-mock.test.ts) offline, use
`node --test tests/wechaty-puppet-mock.test.ts`. They import the same
`createBot` functions as all three examples and use Puppet Mock for delivery.

## Coding and tests

- Use ESM and Wechaty 2 APIs. Configure a puppet in code or the environment,
  and use `addEventListener` with `event.detail`. Handle asynchronous listener
  errors.
- Node.js runs `.ts` files with type stripping. Use `.ts` extensions for
  relative imports, type-only imports for types, and erasable TypeScript syntax
  (no enums, value namespaces, or constructor parameter properties).
- Prefer web-standard APIs where practical. Keep code and documentation
  consistent, and add focused tests for behavior changes.
- Write smoke tests in `tests/*.test.ts` using `node:test` and
  `node:assert/strict`. Register `t.after()` cleanup before starting bots.

The [CQRS example](./src/cqrs/ding-dong-bot.ts) uses pinned GitHub
candidates until the compatible packages are released. Their package
preparation runs during install. The starters run directly from TypeScript.

## Contributing

Discuss substantial changes in an issue before opening a focused pull request.
Run the relevant checks and update documentation with your change. See the
[Wechaty contribution guide](https://github.com/wechaty/wechaty/blob/main/CONTRIBUTING.md)
or join the [Discord community](https://discord.gg/7q8NBZbQzt).
