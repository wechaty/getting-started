# Wechaty Official Examples Directory

The `src/` directory provides starter bots for learning Wechaty 2 with Node.js 26 and TypeScript 7. If you are new to Wechaty, start with [ding-dong-bot.ts](../src/ding-dong-bot.ts).

## Runnable examples

| Command | Example | Lesson |
| --- | --- | --- |
| `npm start` | [Native](../src/ding-dong-bot.ts) | Receive a typed event and reply in the same chat. |
| `npm run start:rxjs` | [RxJS](../src/rxjs/ding-dong-bot.ts) | Share events between one writer and a passive counter. |

In the RxJS example, `fromEvent` wraps the SDK listener and `share` lets
both observers use it. The reply handler catches each failed send so later
messages still reach it. The counter observes every message event.
Stopping the bot releases both subscriptions.

## CQRS (Pending Upgrade)

| Filename | Description |
| --- | --- |
| [cqrs/ding-dong-bot.ts](../src/cqrs/ding-dong-bot.ts) | CQRS ding-dong bot example (excluded from root `tsconfig.json` pending Wechaty 2 upgrade) |

## Tutorials

| Filename | Description |
| --- | --- |
| [tutorials/google-cloud-shell-tutorial.md](tutorials/google-cloud-shell-tutorial.md) | Interactive Google Cloud Shell walkthrough |
