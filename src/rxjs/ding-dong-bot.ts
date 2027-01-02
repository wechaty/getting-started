#!/usr/bin/env node
/**
 * Standalone RxJS starter. Two observers watch messages and only one sends replies.
 */
import 'dotenv/config'

import { EMPTY, Subscription, catchError, filter, fromEvent, map, mergeMap, of, scan, share } from 'rxjs'
import { ScanStatus, Wechaty, log, types, type Message } from 'wechaty'
import { PuppetNeo } from 'wechaty-puppet-neo'
import qrcodeTerminal from 'qrcode-terminal'

const bot = new Wechaty({ name: 'rxjs-ding-dong-bot', puppet: new PuppetNeo() })

bot.addEventListener('scan', ({ detail: { qrcode, status } }) => {
  if (qrcode && (status === ScanStatus.Waiting || status === ScanStatus.Timeout)) {
    qrcodeTerminal.generate(qrcode, { small: true })
  }
})
bot.addEventListener('login', () => log.info('RxBot', 'Logged in'))
bot.addEventListener('logout', () => log.info('RxBot', 'Logged out'))

// Share one SDK listener. Subscribing to messages$ alone never sends anything.
const messages$ = fromEvent<CustomEvent<Message>>(bot, 'message').pipe(
  map(event => event.detail),
  share(),
)
const subscriptions = new Subscription()

// Keep errors inside each message's pipeline so a failed reply cannot end the stream.
subscriptions.add(messages$.pipe(
  mergeMap(message => of(message).pipe(
    filter(msg => msg.type() === types.Message.Text && !msg.self() && msg.text() === 'ding'),
    mergeMap(msg => msg.say('dong')),
    catchError(error => {
      log.error('RxBot', 'Reply failed: %s', error)
      return EMPTY
    }),
  )),
).subscribe())

// A separate observer counts events without logging message contents.
subscriptions.add(messages$.pipe(
  scan(count => count + 1, 0),
).subscribe(count => log.info('RxBot', 'Messages observed: %d', count)))

bot.addEventListener('stop', () => subscriptions.unsubscribe(), { once: true })

// Subscribe before startup, including messages that arrive before start() resolves.
bot.start()
  .then(() => log.info('RxBot', 'Started'))
  .catch(error => {
    subscriptions.unsubscribe()
    log.error('RxBot', 'Startup failed: %s', error)
  })
