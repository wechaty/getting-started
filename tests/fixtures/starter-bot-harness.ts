/**
 * Exercise both real starter entry points with deterministic SDK events.
 * The parent test runs each in its own process so module mocks stay isolated.
 */
import assert from 'node:assert/strict'
import { getEventListeners } from 'node:events'
import { mock } from 'node:test'
import { pathToFileURL } from 'node:url'

import * as wechaty from 'wechaty'
import { PuppetNeo } from 'wechaty-puppet-neo'

const counts: number[] = []
const errors: unknown[][] = []
const replies: string[] = []
const failure = new Error('reply failed')
const filename = process.argv[2]
assert.ok(filename)
const rxjs = filename.includes('/rxjs/')
const failStartup = process.argv[3] === 'fail-start'
let bot: TestWechaty | undefined

class TestWechaty extends EventTarget {
  constructor (options: { puppet: unknown }) {
    super()
    assert.ok(options.puppet instanceof PuppetNeo)
    bot = this
  }

  /** Only the original message knows which chat should receive the reply. */
  receive (chat: string, text = 'ding', self = false, type: wechaty.types.Message = wechaty.types.Message.Text): void {
    this.dispatchEvent(new CustomEvent('message', {
      detail: {
        type: () => type,
        self: () => self,
        text: () => text,
        say: async (reply: string) => {
          replies.push(chat + '/' + reply)
          if (chat === 'offline') throw failure
        },
      },
    }))
  }

  async start (): Promise<void> {
    if (failStartup) throw failure
    this.receive('room')
  }
}

mock.module('wechaty', {
  namedExports: {
    ...wechaty,
    Wechaty: TestWechaty,
    log: {
      info: (_tag: string, _message: string, count?: number) => {
        if (typeof count === 'number') counts.push(count)
      },
      error: (...args: unknown[]) => errors.push(args),
    },
  },
})

await import(pathToFileURL(filename).href)
await new Promise(resolve => setImmediate(resolve))

assert.ok(bot)
if (!failStartup) {
  assert.deepEqual(replies, ['room/dong'], 'listen during startup and reply exactly once')
  assert.equal(getEventListeners(bot, 'message').length, 1)
  bot.receive('self', 'ding', true)
  bot.receive('other', 'Ding')
  bot.receive('image', 'ding', false, wechaty.types.Message.Image)
  bot.receive('offline')
  // Let rejection handling finish before asking the same subscription to reply again.
  await new Promise(resolve => setImmediate(resolve))
  bot.receive('peer')
  await new Promise(resolve => setImmediate(resolve))
  assert.deepEqual(replies, ['room/dong', 'offline/dong', 'peer/dong'])
  if (rxjs) assert.deepEqual(counts, [1, 2, 3, 4, 5, 6], 'passive observer sees every event once')
  bot.dispatchEvent(new Event('stop'))
}

assert.equal(errors.length, 1)
assert.ok(errors[0]?.includes(failure))
if (rxjs) {
  assert.equal(getEventListeners(bot, 'message').length, 0, 'release the shared listener')
}
