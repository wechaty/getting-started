<!-- markdownlint-disable MD033 -->

# Getting Started with Wechaty

<walkthrough-tutorial-duration
  duration="10">
</walkthrough-tutorial-duration>

Build a bot that replies to `ding` in a private chat or room, then teach it
a second command. You'll need a WeChat test account and another account
to send messages. Use chats where automated replies are welcome because
Puppet Neo can deliver earlier messages during initial sync.

## Set up Cloud Shell

Cloud Shell has already cloned the repository. In the repository directory,
select Node.js 26 and install the dependencies.

```sh
nvm install 26
npm install
```

Node runs the TypeScript files directly.

## Start the bot

<walkthrough-editor-open-file filePath="src/ding-dong-bot.ts">Open the native starter</walkthrough-editor-open-file>
and run it in the terminal.

```sh
npm start
```

Scan the terminal QR code with WeChat and confirm login on your phone.
Keep the QR code private. From the second account, send `ding`. The bot
should reply `dong` in the same chat. Stop it with `Ctrl+C`.

## Teach the bot a second reply

Find the <walkthrough-editor-select-regex filePath="src/ding-dong-bot.ts" regex="async function onMessage">onMessage function</walkthrough-editor-select-regex>.
Keep the first line that ignores non-text messages and the bot's own messages.
Add an `else if` branch for `dingding` and save the file.

```ts
async function onMessage (msg: Message): Promise<void> {
  if (msg.type() !== types.Message.Text || msg.self()) return
  if (msg.text() === 'ding') {
    await msg.say('dong')
  } else if (msg.text() === 'dingding') {
    await msg.say('dongdong')
  }
}
```

## Try both commands

Run `npm start` again and scan the new QR code. Send `ding` and `dingding`
from the second account. Expect one `dong` and one `dongdong`.

## Next steps

<walkthrough-conclusion-trophy></walkthrough-conclusion-trophy>

Stop the native bot. Run `npm run start:rxjs` to try the
[standalone RxJS example](../../src/rxjs/ding-dong-bot.ts). It listens for
`ding` and also counts message events. See the [examples directory](../README.md)
for a comparison.

<walkthrough-footnote>Wechaty</walkthrough-footnote>
