#!/usr/bin/env node
/**
 * Native Wechaty starter. Reply to a peer's text "ding" in the original chat.
 */
import 'dotenv/config'

import { ScanStatus, Wechaty, helpers, log, types, type Message } from 'wechaty'
import { PuppetNeo } from 'wechaty-puppet-neo'
import qrcodeTerminal from 'qrcode-terminal'

const bot = new Wechaty({ name: 'ding-dong-bot', puppet: new PuppetNeo() })

/** Keep the login code in the terminal and out of diagnostic URLs. */
function onScan (qrcode: string, status: ScanStatus): void {
  log.info('StarterBot', 'Scan status: %s', helpers.typeName(ScanStatus, status))
  if (qrcode && (status === ScanStatus.Waiting || status === ScanStatus.Timeout)) {
    qrcodeTerminal.generate(qrcode, { small: true })
  }
}

/** Message.say() chooses the room for group messages and the peer for private ones. */
async function onMessage (msg: Message): Promise<void> {
  if (msg.type() === types.Message.Text && !msg.self() && msg.text() === 'ding') {
    await msg.say('dong')
  }
}

// Register before start() so we can receive messages during initial sync.
bot.addEventListener('scan', ({ detail }) => onScan(detail.qrcode, detail.status))
bot.addEventListener('login', () => log.info('StarterBot', 'Logged in'))
bot.addEventListener('logout', () => log.info('StarterBot', 'Logged out'))
bot.addEventListener('message', ({ detail }) => {
  onMessage(detail).catch(error => log.error('StarterBot', 'Reply failed: %s', error))
})

bot.start()
  .then(() => log.info('StarterBot', 'Started'))
  .catch(error => log.error('StarterBot', 'Startup failed: %s', error))
