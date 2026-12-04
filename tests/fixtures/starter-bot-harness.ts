/**
 * Runs a starter entry point against a controlled Wechaty event source.
 */
import assert from 'node:assert/strict'
import { mock } from 'node:test'
import { pathToFileURL } from 'node:url'

import * as wechaty from 'wechaty'
import { PuppetNeo } from 'wechaty-puppet-neo'

const errors: unknown[][] = []
const replies: string[] = []
const failure = new Error('reply failed')

class TestWechaty extends EventTarget {
  constructor (options: { puppet: unknown }) {
    super()
    assert.ok(options.puppet instanceof PuppetNeo)
  }

  static async create (options?: { puppet: unknown }): Promise<TestWechaty> {
    assert.ok(options?.puppet, 'Wechaty requires an explicit puppet')
    return new TestWechaty(options)
  }

  async start (): Promise<void> {
    for (const text of ['ding', 'other', 'ding']) {
      this.dispatchEvent(new CustomEvent('message', {
        detail: {
          text: () => text,
          toString: () => text,
          say: async (reply: string) => {
            replies.push(reply)
            if (replies.length === 1) throw failure
          },
        },
      }))
    }
  }
}

mock.module('wechaty', {
  namedExports: {
    ...wechaty,
    Wechaty: TestWechaty,
    log: {
      info: () => {},
      error: (...args: unknown[]) => errors.push(args),
    },
  },
})

const filename = process.argv[2]
assert.ok(filename)
await import(pathToFileURL(filename).href)
await new Promise(resolve => setImmediate(resolve))

if (filename.includes('ding-dong-bot.ts')) {
  assert.deepEqual(replies, ['dong', 'dong'])
  assert.equal(errors.length, 1)
  assert.ok(errors[0]?.includes(failure))
}
