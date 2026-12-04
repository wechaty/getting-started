# Wechaty Getting Started

[![Powered by Wechaty](https://img.shields.io/badge/Powered%20By-Wechaty-brightgreen.svg)](https://wechaty.js.org)
[![Node.js CI](https://github.com/wechaty/getting-started/workflows/Node.js%20CI/badge.svg)](https://github.com/wechaty/getting-started/actions?query=workflow%3A%22Node.js+CI%22)
[![Node.js](https://img.shields.io/badge/node-%3E%3D26-green.svg)](https://nodejs.org/)
[![Discord](https://img.shields.io/discord/916984413944967180?logo=discord&label=Discord)](https://discord.gg/7q8NBZbQzt)

[![Wechaty](https://wechaty.js.org/img/wechaty-logo.svg)](https://wechaty.js.org)

**A small bot, a real conversation.** Start with a WeChat bot that answers
`ding` with `dong`, then make it your own. This TypeScript starter follows
Wechaty 2.

Here's a simplified overview of the [starter bot](./src/ding-dong-bot.ts):

```ts
import { log, ScanStatus, Wechaty } from 'wechaty'
import { PuppetNeo } from 'wechaty-puppet-neo'
import qrcodeTerminal from 'qrcode-terminal'

const bot = new Wechaty({ name: 'ding-dong-bot', puppet: new PuppetNeo() })

bot.addEventListener('scan', ({ detail: { qrcode, status } }) => {
  if (status === ScanStatus.Waiting || status === ScanStatus.Timeout) {
    qrcodeTerminal.generate(qrcode, { small: true })
  }
})
bot.addEventListener('login', ({ detail: user }) => log.info('StarterBot', '%s login', user))
bot.addEventListener('logout', ({ detail }) => log.info('StarterBot', '%s logout', detail.contact))
bot.addEventListener('message', ({ detail: msg }) => {
  if (msg.text() === 'ding') {
    msg.say('dong').catch(error => log.error('StarterBot', 'onMessage: %s', error))
  }
})

bot.start()
  .then(() => log.info('StarterBot', 'Starter Bot Started.'))
  .catch(error => log.error('StarterBot', error))
```

The full starter also logs scan status and provides a QR-code image link.

[Run the bot](#run-the-bot) · [Understand the code](#understand-the-code) · [Join the community](#community)

## Run the bot

You need Node.js 26+, npm 10+, a WeChat account for the bot, and a second
account to send messages. Clone the repository and start the recommended bot:

```sh
git clone https://github.com/wechaty/getting-started.git
cd getting-started
npm install
npm start
```

Scan the QR code in the terminal with WeChat and confirm login on your phone.
Send `ding` from another account, in a direct chat or a group containing the
bot; it replies `dong`. Puppet Neo keeps login in memory, so a restart requires
another scan. Stop the bot with `Ctrl+C`.

Node.js runs the `.ts` starter directly; you do not need a build step.
Puppet Neo 0.1.3 uses WebAssembly rather than an x64-only native addon.
Other dependencies and container tools may have their own platform requirements.

## Understand the code

1. **Create a bot.** `new Wechaty({ puppet: new PuppetNeo() })` connects
   Wechaty to the WeChat provider used by this starter.
2. **Listen for events.** `addEventListener` receives messages in
   `event.detail`.
3. **Reply.** An exact `ding` match calls `say('dong')`; failures are logged.

Wechaty's puppet interface supports different messaging providers. Their
availability and capabilities vary; this example specifically uses Neo for
WeChat. Explore the [provider documentation](https://wechaty.js.org/docs/puppet-providers/);
some examples there use older APIs, so use this repository's examples for
Wechaty 2 syntax.

## Make it yours

Edit [the starter bot](./src/ding-dong-bot.ts) to change what it recognizes
or says. For a guided change, follow the
[Google Cloud Shell tutorial](./docs/tutorials/google-cloud-shell-tutorial.md).

## Development environments

### Dev container (recommended for development)

For a consistent workspace, use the included
[dev container](./.devcontainer/devcontainer.json). Install
[VS Code](https://code.visualstudio.com/), the
[Dev Containers extension](https://marketplace.visualstudio.com/items?itemName=ms-vscode-remote.remote-containers),
and a compatible container runtime such as Docker.

Clone this repository, open its folder in VS Code, and select **Dev
Containers: Reopen in Container** from the Command Palette. On Windows, use
WSL to clone and open the repository before reopening it in the container.
The container configures Node.js 26 and runs `npm install` after creation;
run `npm start` in its terminal when it is ready.

The configuration also mounts host Git and development-tool configuration
into the container. Review it and use these mounts only when you trust the
repository and its tooling.

### Google Cloud Shell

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
- [More examples](./docs/README.md), including the CQRS example pending its Wechaty 2 upgrade.
- Starter projects in [Python](https://github.com/wechaty/python-wechaty-getting-started), [Go](https://github.com/wechaty/go-wechaty-getting-started), [Java](https://github.com/wechaty/java-wechaty-getting-started), [.NET](https://github.com/wechaty/dotnet-wechaty-getting-started), [PHP](https://github.com/wechaty/php-wechaty-getting-started), and [Scala](https://github.com/wechaty/scala-wechaty-getting-started).
- Historical: [Wechaty 0.x starter](https://github.com/wechaty/getting-started/tree/v0.x) · [2017 tutorial](https://wechaty.js.org/2017/01/01/getting-started-wechaty/) (older API).

## License

Code is licensed under [Apache-2.0](./LICENSE). See [NOTICE](./NOTICE) for
additional notices.
