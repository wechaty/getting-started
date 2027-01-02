#!/usr/bin/env node
/**
 *   Wechaty Open Source Software - https://github.com/wechaty
 *
 *   @copyright 2016 Huan Li <https://github.com/huan>, and
 *                   Wechaty Contributors <https://github.com/wechaty>.
 *
 *   Licensed under the Apache License, Version 2.0 (the "License");
 *   you may not use this file except in compliance with the License.
 *   You may obtain a copy of the License at
 *
 *       http://www.apache.org/licenses/LICENSE-2.0
 *
 *   Unless required by applicable law or agreed to in writing, software
 *   distributed under the License is distributed on an "AS IS" BASIS,
 *   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 *   See the License for the specific language governing permissions and
 *   limitations under the License.
 *
 */
/**
 * Observe a message event, query its payload and issue one reply command.
 * The application owns the bot's lifetime. CQRS owns the command and query bus.
 */
import 'dotenv/config'

import qrcodeTerminal from 'qrcode-terminal'
import { firstValueFrom, fromEvent, takeUntil } from 'rxjs'
import { ScanStatus, Wechaty, log, types, type WechatyOptions } from 'wechaty'
import * as CQRS from 'wechaty-cqrs'
import { PuppetNeo } from 'wechaty-puppet-neo'

/** Keep login credentials in the terminal. */
function onScan (qrcode: string, status: ScanStatus): void {
  if (qrcode && (status === ScanStatus.Waiting || status === ScanStatus.Timeout)) {
    qrcodeTerminal.generate(qrcode, { small: true })
  }
}

/** Read the original conversation before deciding whether to write. */
async function onMessage (bot: Wechaty, bus: CQRS.Bus, messageId: string, signal: AbortSignal): Promise<void> {
  if (!bot.isLoggedIn) return
  const puppetId = bot.puppet.id
  const self = bot.puppet.currentUserId
  const execute = CQRS.execute$(bus)

  const query = CQRS.queries.GetMessagePayloadQuery(puppetId, messageId)
  const result = await firstValueFrom(execute(query))
  if (result.meta.gerror) throw new Error('Message query failed')

  const { message } = result.payload
  if (!message || message.type !== types.Message.Text || message.text !== 'ding') return
  if (!message.talkerId || message.talkerId === self) return

  // A room reply stays in the room. Only reply privately to a verified direct message.
  const destination = message.roomId ?? (message.listenerId === self ? message.talkerId : undefined)
  if (!destination || signal.aborted || !bot.isLoggedIn || bot.puppet.currentUserId !== self) return

  // Subscribe once. Subscribing again would send another reply.
  const command = CQRS.commands.SendMessageCommand(puppetId, destination, CQRS.sayables.text('dong'))
  const reply = await firstValueFrom(execute(command))
  if (reply.meta.gerror) throw new Error('Reply failed')
}

/** Attach the bus and its consumers before startup. Each run gets fresh subscriptions. */
export function createBot (options: WechatyOptions): Wechaty {
  const bot = new Wechaty(options)
  const bus = CQRS.from(bot)

  bot.addEventListener('scan', ({ detail }) => onScan(detail.qrcode, detail.status))
  bot.addEventListener('login', () => log.info('CqrsBot', 'Logged in'))
  bot.addEventListener('logout', () => log.info('CqrsBot', 'Logged out'))
  bot.addEventListener('error', () => log.error('CqrsBot', 'Bot error'))

  bot.useScoped((bot, { signal }) => {
    const messages = CQRS.events$.MESSAGE_RECEIVED_EVENT$(bus)
    messages.pipe(takeUntil(fromEvent(signal, 'abort'))).subscribe(({ payload }) => {
      onMessage(bot, bus, payload.messageId, signal).catch(() => {
        if (!signal.aborted) log.error('CqrsBot', 'Could not process message')
      })
    })
  })

  return bot
}

if (import.meta.main) {
  const bot = createBot({
    name: 'cqrs-ding-dong-bot',
    puppet: new PuppetNeo(),
  })
  await bot.start()
}
