#!/usr/bin/env node
/** Share incoming Wechaty messages between a reply handler and a passive counter. */
import 'dotenv/config'

import { fromEvent, map, scan, share } from 'rxjs'
import { ScanStatus, Wechaty, log, types, type Message } from 'wechaty'
import { PuppetNeo } from 'wechaty-puppet-neo'
import qrcodeTerminal from 'qrcode-terminal'

/** A scoped handler is installed for each start and cleaned up on stop or failure. */
function observeMessages (bot: Wechaty) {
  const messages$ = fromEvent<CustomEvent<Message>>(bot, 'message').pipe(
    map(event => event.detail),
    share(),
  )

  // Handle errors per message so a bad payload or a failed send cannot end the stream.
  const replies = messages$.subscribe(async msg => {
    try {
      if (msg.type() !== types.Message.Text || msg.self()) return
      if (msg.text() === 'ding') await msg.say('dong')
    } catch (error) {
      log.error('RxBot', 'Reply failed: %s', error)
    }
  })

  const counter = messages$.pipe(
    scan(count => count + 1, 0),
  ).subscribe(count => log.info('RxBot', 'Messages observed: %d', count))

  return () => {
    replies.unsubscribe()
    counter.unsubscribe()
  }
}

/** Install the observers before starting Puppet Neo. */
export async function startBot (bot: Wechaty): Promise<void> {
  bot.addEventListener('scan', ({ detail: { qrcode, status } }) => {
    if (qrcode && (status === ScanStatus.Waiting || status === ScanStatus.Timeout)) {
      qrcodeTerminal.generate(qrcode, { small: true })
    }
  })
  bot.addEventListener('error', ({ detail }) => log.error('RxBot', '%s', detail.message))
  bot.addEventListener('login', () => log.info('RxBot', 'Logged in'))
  bot.addEventListener('logout', () => log.info('RxBot', 'Logged out'))

  const unsubscribe = bot.useScoped(observeMessages)
  try {
    await bot.start()
  } catch (error) {
    unsubscribe()
    throw error
  }
}

if (import.meta.main) {
  await startBot(new Wechaty({ name: 'rxjs-ding-dong-bot', puppet: new PuppetNeo() }))
}
