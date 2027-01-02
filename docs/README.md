# Wechaty Official Examples Directory

The `src/` directory provides starter bots for learning Wechaty 2 with Node.js 26 and TypeScript 7. If you are new to Wechaty, start with [ding-dong-bot.ts](../src/ding-dong-bot.ts).

## Runnable examples

| Command | Example | Lesson |
| --- | --- | --- |
| `npm start` | [Native](../src/ding-dong-bot.ts) | Receive a typed event and reply in the same chat. |
| `npm run start:rxjs` | [RxJS](../src/rxjs/ding-dong-bot.ts) | Share events between one writer and a passive counter. |
| `npm run start:cqrs` | [CQRS](../src/cqrs/ding-dong-bot.ts) | Read a message by ID and issue a reply command. |

In the RxJS example, `fromEvent` wraps the SDK listener and `share` lets
both observers use it. The reply handler catches each failed send so later
messages still reach it. The counter observes every message event.
Stopping the bot releases both subscriptions.

The CQRS starter reads the room or private chat from the message payload.
Use a single subscription to dispatch a send command. Other observers can
listen on the bus without dispatching another send.

## Tutorials

| Filename | Description |
| --- | --- |
| [tutorials/google-cloud-shell-tutorial.md](tutorials/google-cloud-shell-tutorial.md) | Interactive Google Cloud Shell walkthrough |
