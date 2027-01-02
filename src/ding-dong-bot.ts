#!/usr/bin/env node
/** Reply to a peer's text "ding" in the original chat using native Wechaty events. */
import 'dotenv/config'

import { ScanStatus, Wechaty, helpers, log, types, type Message } from 'wechaty'
import { PuppetNeo } from 'wechaty-puppet-neo'
import qrcodeTerminal from 'qrcode-terminal'

/** Message.say() replies in the room or directly to the peer. */
async function onMessage (msg: Message): Promise<void> {
  if (msg.type() !== types.Message.Text || msg.self()) return
  if (msg.text() === 'ding') {
    await msg.say('dong')
  }
}

/** Listen before startup so messages received during initial sync are visible. */
export async function startBot (bot: Wechaty): Promise<void> {
  bot.addEventListener('scan', ({ detail: { qrcode, status } }) => {
    log.info('StarterBot', 'Scan status: %s', helpers.typeName(ScanStatus, status))
    if (qrcode && (status === ScanStatus.Waiting || status === ScanStatus.Timeout)) {
      qrcodeTerminal.generate(qrcode, { small: true })
    }
  })
  bot.addEventListener('error', ({ detail }) => log.error('StarterBot', '%s', detail.message))
  bot.addEventListener('login', () => log.info('StarterBot', 'Logged in'))
  bot.addEventListener('logout', () => log.info('StarterBot', 'Logged out'))
  bot.addEventListener('message', ({ detail }) => {
    onMessage(detail).catch(error => log.error('StarterBot', 'Reply failed: %s', error))
  })

  await bot.start()
}

if (import.meta.main) {
  await startBot(new Wechaty({ name: 'ding-dong-bot', puppet: new PuppetNeo() }))
}
