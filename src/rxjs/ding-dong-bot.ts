#!/usr/bin/env node
/** Share incoming Wechaty messages between a reply handler and a passive counter. */
import 'dotenv/config'

import { fromEvent, map, scan, share, takeUntil } from 'rxjs'
import {
  ScanStatus,
  Wechaty,
  log,
  types,
  type Message,
  type WechatyOptions,
  type WechatyScopedPlugin,
} from 'wechaty'
import { PuppetNeo } from 'wechaty-puppet-neo'
import qrcodeTerminal from 'qrcode-terminal'

/** A scoped handler is installed for each start and cleaned up on stop or failure. */
const observeMessages: WechatyScopedPlugin = (bot, scope) => {
  const messages$ = fromEvent<CustomEvent<Message>>(bot, 'message').pipe(
    map(event => event.detail),
    // When this run ends, complete both subscriptions and remove the listener.
    takeUntil(fromEvent(scope.signal, 'abort')),
    share(),
  )

  // Handle errors per message so a bad payload or a failed send cannot end the stream.
  messages$.subscribe(async msg => {
    try {
      if (msg.type() !== types.Message.Text || msg.self()) return
      if (msg.text() === 'ding') await msg.say('dong')
    } catch (error) {
      log.error('RxBot', 'Reply failed: %s', error)
    }
  })

  messages$.pipe(
    scan(count => count + 1, 0),
  ).subscribe(count => log.info('RxBot', 'Messages observed: %d', count))
}

/** Register the observers once. Wechaty creates a new stream on each start. */
export function createBot (options: WechatyOptions): Wechaty {
  const bot = new Wechaty(options)

  bot.addEventListener('scan', ({ detail: { qrcode, status } }) => {
    if (qrcode && (status === ScanStatus.Waiting || status === ScanStatus.Timeout)) {
      qrcodeTerminal.generate(qrcode, { small: true })
    }
  })
  bot.addEventListener('error', ({ detail }) => log.error('RxBot', '%s', detail.message))
  bot.addEventListener('login', () => log.info('RxBot', 'Logged in'))
  bot.addEventListener('logout', () => log.info('RxBot', 'Logged out'))

  bot.useScoped(observeMessages)
  return bot
}

if (import.meta.main) {
  const bot = createBot({
    name: 'rxjs-ding-dong-bot',
    puppet: new PuppetNeo(),
  })

  await bot.start()
}
