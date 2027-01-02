# Wechaty Getting Started

[![Powered by Wechaty](https://img.shields.io/badge/Powered%20By-Wechaty-brightgreen.svg)](https://wechaty.js.org)
[![Node.js CI](https://github.com/wechaty/getting-started/workflows/Node.js%20CI/badge.svg)](https://github.com/wechaty/getting-started/actions?query=workflow%3A%22Node.js+CI%22)
[![Node.js](https://img.shields.io/badge/node-%3E%3D26-green.svg)](https://nodejs.org/)
[![Discord](https://img.shields.io/discord/916984413944967180?logo=discord&label=Discord)](https://discord.gg/7q8NBZbQzt)

[![Wechaty](https://wechaty.js.org/img/wechaty-logo.svg)](https://wechaty.js.org)

Send `ding` from another account and the bot replies `dong` in the same
private chat or room. Try the [native starter](./src/ding-dong-bot.ts) first,
then try [RxJS](./src/rxjs/ding-dong-bot.ts) and [CQRS](./src/cqrs/ding-dong-bot.ts).

## Run the bot

Use Node.js 26+, npm 10+ and a test account. Puppet Neo can deliver older
messages during initial sync, so choose chats where replies are welcome.

```sh
git clone https://github.com/wechaty/getting-started.git
cd getting-started
npm install
npm start
```

Scan the terminal QR code with WeChat and confirm login on your phone.
Keep the QR code private. Send `ding` from a second account.
Stop the bot with `Ctrl+C`. Neo keeps login in memory, so each start
requires a fresh scan.

## How it works

Node.js runs the TypeScript source directly. The native starter registers
its listeners before `bot.start()`. Its message handler ignores other
message types and the bot's own messages.

```ts
async function onMessage (msg: Message): Promise<void> {
  if (msg.type() !== types.Message.Text || msg.self()) return
  if (msg.text() === 'ding') {
    await msg.say('dong')
  }
}
```

`msg.say()` keeps a room reply in the room. To change the response, edit
[onMessage](./src/ding-dong-bot.ts) and restart the bot.

## Try RxJS

Stop the native bot, then run the second example.

```sh
npm run start:rxjs
```

Scan the new QR code and send `ding` again. You should see one `dong`
in the chat and an event count in the terminal. The [RxJS starter](./src/rxjs/ding-dong-bot.ts)
shares one listener between the reply handler and a counter. Only the
reply handler sends messages.

## Try CQRS

Stop the other bots and run the third example.

```sh
npm run start:cqrs
```

The [CQRS starter](./src/cqrs/ding-dong-bot.ts) separates three steps.
A message event carries an ID. A query reads the message. A command sends
one reply to the original chat. Send `ding` from a second account privately
and in a room to see where each reply goes.

Subscribe only once to each command. Another subscription dispatches it
again in this compatibility release. The review versions of CQRS and Redux
are pinned to GitHub commits, so installation requires Git and GitHub access.

## Google Cloud Shell

For a browser-based environment, follow the
[Google Cloud Shell tutorial](./docs/tutorials/google-cloud-shell-tutorial.md)
or [open the project in Cloud Shell](https://ssh.cloud.google.com/cloudshell/editor?cloudshell_git_repo=https%3A%2F%2Fgithub.com%2Fwechaty%2Fgetting-started&cloudshell_open_in_editor=src/ding-dong-bot.ts&cloudshell_workspace=.&cloudshell_tutorial=docs/tutorials/google-cloud-shell-tutorial.md).
Check that Node.js 26+ and npm 10+ are available before running the bot.

## Troubleshooting

- Confirm `node -v` and `npm -v` meet the requirements.
- If installation fails, check whether Node.js and the project's dependencies
  support your operating system and architecture.
- If you restarted the bot, scan its new QR code. Use another WeChat account
  to send the test message.
- For help, visit [Discord](https://discord.gg/7q8NBZbQzt) or
  [open an issue](https://github.com/wechaty/getting-started/issues).

## Community

Wechaty is an open-source community building shared messaging tools and
providers. Learn with other developers, share your bot, improve examples, or
contribute code and documentation.

[Join Discord](https://discord.gg/7q8NBZbQzt) · [Meet contributors](https://wechaty.js.org/contributors/) · [How to contribute](https://github.com/wechaty/wechaty/blob/main/CONTRIBUTING.md)

For repository development, run `npm test` and see [DEVELOPMENT.md](./DEVELOPMENT.md).
Deno smoke tests are experimental.

## Learn more

[![Watch the getting-started video](./docs/images/video-tutorial-img.webp)](https://youtu.be/GdmikkU4ZfM?si=cpsuh7RyQjtgLE5F)

- [Documentation](https://wechaty.js.org/docs/) · [API reference](https://wechaty.js.org/docs/api)
- [More examples](./docs/README.md).
- Starter projects in [Python](https://github.com/wechaty/python-wechaty-getting-started), [Go](https://github.com/wechaty/go-wechaty-getting-started), [Java](https://github.com/wechaty/java-wechaty-getting-started), [.NET](https://github.com/wechaty/dotnet-wechaty-getting-started), [PHP](https://github.com/wechaty/php-wechaty-getting-started), and [Scala](https://github.com/wechaty/scala-wechaty-getting-started).
- Historical: [Wechaty 0.x starter](https://github.com/wechaty/getting-started/tree/v0.x) · [2017 tutorial](https://wechaty.js.org/2017/01/01/getting-started-wechaty/) (older API).

## License

Code is licensed under [Apache-2.0](./LICENSE). See [NOTICE](./NOTICE) for
additional notices.
