/**
 * Run a starter with real Wechaty messages over Puppet Mock. Count writes as
 * well as deliveries so an extra private reply to a room member fails the test.
 */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { pathToFileURL } from 'node:url'

import * as wechaty from 'wechaty'
import { mock, PuppetMock } from 'wechaty-puppet-mock'

test('route one reply to each original conversation', { timeout: 15_000 }, async t => {
  const filename = process.argv[2]
  assert.ok(filename)
  const mocker = new mock.Mocker()
  const puppet = new PuppetMock({ mocker })
  const bot = new wechaty.Wechaty({ puppet })
  t.after(async () => { await bot.stop() })

  const me = mocker.createContact({ name: 'Bot' })
  const peer = mocker.createContact({ name: 'Peer' })
  const room = mocker.createRoom({ memberIdList: [me.id, peer.id] })
  const writes = t.mock.method(puppet, 'messageSendText')

  // Supply the prepared SDK instance while the entry point installs its own handlers.
  t.mock.module('wechaty', {
    namedExports: {
      ...wechaty,
      Wechaty: class {
        constructor () { return bot }
      },
    },
  })

  const started = bot.next('start')
  await import(pathToFileURL(filename).href)
  await started
  const login = bot.next('login')
  mocker.login(me)
  await login

  for (const [target, recipient] of [[room, room], [me, peer]] as const) {
    const received = new Promise<void>(resolve => {
      recipient.on('message', msg => {
        if (msg.text() === 'dong') resolve()
      })
    })
    peer.say('ding').to(target)
    await received
  }

  await new Promise(resolve => setImmediate(resolve))
  assert.deepEqual(writes.mock.calls.map(call => call.arguments.slice(0, 2)), [
    [room.id, 'dong'],
    [peer.id, 'dong'],
  ])
})
