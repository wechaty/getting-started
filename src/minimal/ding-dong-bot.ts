#!/usr/bin/env node
/**
 *   Minimal Wechaty chatbot that replies dong to ding messages.
 *   https://github.com/wechaty/wechaty
 *
 *   @copyright 2016-now Huan Li <huan@chatie.io>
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
import { log, Wechaty } from 'wechaty'
import { PuppetNeo } from 'wechaty-puppet-neo'

const bot = new Wechaty({ puppet: new PuppetNeo() })
bot.addEventListener('scan', ({ detail }) => console.log(`Scan QR Code to login: ${detail.status}\nhttps://wechaty.js.org/qrcode/${encodeURIComponent(detail.qrcode)}`))
bot.addEventListener('login', ({ detail }) => console.log(`User ${detail} logged in`))
bot.addEventListener('message', ({ detail }) => {
  if (detail.text() === 'ding') {
    detail.say('dong').catch(error => log.error('StarterBot', 'onMessage: %s', error))
  }
})
await bot.start()
