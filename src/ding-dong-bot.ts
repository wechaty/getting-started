#!/usr/bin/env node
/**
 * Wechaty - Conversational RPA SDK for Chatbot Makers.
 *  - https://github.com/wechaty/wechaty
 *
 * Starter ding-dong bot using `PuppetNeo`. Prints a terminal QR code on `scan`
 * and replies `dong` to incoming `ding` messages.
 */
import 'dotenv/config'

import {
  ScanStatus,
  Wechaty,
  helpers,
  log,
  types,
  type Message,
  type WechatyOptions,
} from 'wechaty'
import { PuppetNeo } from 'wechaty-puppet-neo'
import qrcodeTerminal from 'qrcode-terminal'

/**
 * Renders the login QR code in the terminal when waiting for a scan.
 */
function onScan (qrcode: string, status: ScanStatus): void {
  log.info('StarterBot', 'Scan status: %s', helpers.typeName(ScanStatus, status))
  if (qrcode && (status === ScanStatus.Waiting || status === ScanStatus.Timeout)) {
    qrcodeTerminal.generate(qrcode, { small: true })
  }
}

/**
 * Logs when the bot account signs in.
 */
function onLogin (): void {
  log.info('StarterBot', 'Logged in')
}

/**
 * Logs when the bot account signs out.
 */
function onLogout (): void {
  log.info('StarterBot', 'Logged out')
}

/**
 * Replies `dong` when an incoming text message equals `ding`.
 * Message.say() replies in the original chat, whether private or in a room.
 */
async function onMessage (msg: Message): Promise<void> {
  if (msg.type() !== types.Message.Text || msg.self()) return
  if (msg.text() === 'ding') {
    await msg.say('dong')
  }
}

/**
 * Register listeners once, before startup, so they also see messages during initial sync.
 */
export function createBot (options: WechatyOptions): Wechaty {
  const bot = new Wechaty(options)

  bot.addEventListener('scan', ({ detail }) => onScan(detail.qrcode, detail.status))
  bot.addEventListener('login', onLogin)
  bot.addEventListener('logout', onLogout)
  bot.addEventListener('message', ({ detail }) => {
    onMessage(detail).catch(error => log.error('StarterBot', 'Reply failed: %s', error))
  })
  bot.addEventListener('error', ({ detail }) => log.error('StarterBot', '%s', detail.message))

  return bot
}

if (import.meta.main) {
  /**
   * Puppet Neo keeps the login in memory and prints a new QR code on every start.
   * Scan that code with WeChat.
   */
  const bot = createBot({
    name: 'ding-dong-bot',
    puppet: new PuppetNeo(),
  })

  await bot.start()
}
