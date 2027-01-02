#!/usr/bin/env node
/**
 * Smoke tests for Wechaty with `wechaty-puppet-mock`.
 *
 * Verifies that `Wechaty` starts a mocked bot, emits a `scan` event,
 * handles a `ding` -> `dong` message roundtrip, and that the starter bot handles events.
 */

import assert from 'node:assert/strict'
import { getEventListeners } from 'node:events'
import { readdir } from 'node:fs/promises'
import { test } from 'node:test'

import { Wechaty, log, types } from 'wechaty'
import { mock, PuppetMock } from 'wechaty-puppet-mock'

import { createBot as cqrs } from '../src/cqrs/ding-dong-bot.ts'
import { createBot as native } from '../src/ding-dong-bot.ts'
import { createBot as rxjs } from '../src/rxjs/ding-dong-bot.ts'

test('Puppet Mock scan', { timeout: 15_000 }, async t => {
  const mocker = new mock.Mocker()
  mocker.use(mock.SimpleEnvironment())
  const bot = new Wechaty({ puppet: new PuppetMock({ mocker }) })
  t.after(async () => { await bot.stop() })

  const scan = bot.next('scan')
  await bot.start()
  assert.ok((await scan).qrcode)
})

for (const [name, createBot] of Object.entries({ native, rxjs, cqrs })) {
  test(`${name} replies once in the original chat after a restart`, { timeout: 15_000 }, async t => {
    const puppet = new PuppetMock()
    const bot = createBot({ puppet })
    t.after(async () => { await bot.stop() })

    const me = puppet.mocker.createContact({ name: 'Bot' })
    const peer = puppet.mocker.createContact({ name: 'Peer' })
    const room = puppet.mocker.createRoom({ memberIdList: [me.id, peer.id] })
    const writes = t.mock.method(puppet, 'messageSendText')

    // Restart the same bot to catch listeners registered twice.
    await bot.start()
    await bot.stop()
    await bot.start()
    const login = bot.next('login')
    puppet.mocker.login(me)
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

    // Counting writes also catches a duplicate private reply to the room member.
    assert.deepEqual(writes.mock.calls.map(call => call.arguments.slice(0, 2)), [
      [room.id, 'dong'],
      [peer.id, 'dong'],
    ])
  })
}

for (const [name, createBot] of Object.entries({ native, rxjs })) {
  test(`${name} listens at startup and recovers after a failed reply`, { timeout: 15_000 }, async t => {
    const bot = createBot({ puppet: new PuppetMock() })
    t.after(async () => { await bot.stop() })
    const errors = t.mock.method(log, 'error', (..._args: unknown[]) => {})
    const info = t.mock.method(log, 'info', (..._args: unknown[]) => {})
    const unreadable = new Error('missing payload')
    const failure = new Error('reply failed')
    const replies: string[] = []

    /** Deliver controlled SDK events, including one rejected send. */
    function receive (chat: string, text = 'ding', self = false, type: types.Message = types.Message.Text) {
      bot.dispatchEvent(new CustomEvent('message', {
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

    bot.addEventListener('start', () => receive('startup'), { once: true })
    await bot.start()
    assert.deepEqual(replies, ['startup/dong'])
    assert.equal(getEventListeners(bot, 'message').length, 1)
    bot.emitError(new Error('QR login unavailable'))
    assert.ok(errors.mock.calls.some(call => call.arguments.includes('QR login unavailable')))
    receive('self', 'ding', true)
    receive('other', 'Ding')
    receive('image', 'ding', false, types.Message.Image)
    bot.dispatchEvent(new CustomEvent('message', {
      detail: { type: () => { throw unreadable } },
    }))
    receive('offline')
    await new Promise(resolve => setImmediate(resolve))
    for (const error of [unreadable, failure]) {
      assert.equal(errors.mock.calls.filter(call => call.arguments.includes(error)).length, 1)
    }
    receive('peer')
    assert.deepEqual(replies, ['startup/dong', 'offline/dong', 'peer/dong'])

    if (createBot === rxjs) {
      const counts = info.mock.calls.filter(call => call.arguments[0] === 'RxBot').map(call => call.arguments[2])
      assert.deepEqual(counts, [1, 2, 3, 4, 5, 6, 7])
      await bot.stop()
      assert.equal(getEventListeners(bot, 'message').length, 0)
    }
  })
}

test('RxJS releases its listener when startup fails', { timeout: 15_000 }, async t => {
  const puppet = new PuppetMock()
  const bot = rxjs({ puppet })
  t.after(async () => { await bot.stop() })
  t.mock.method(puppet, 'onStart', async () => { throw new Error('startup failed') })
  await assert.rejects(bot.start(), /startup failed/)
  assert.equal(getEventListeners(bot, 'message').length, 0)
})

test('all source files are named ding-dong-bot.ts', async () => {
  const entries = await readdir('src', { recursive: true, withFileTypes: true })
  for (const entry of entries) {
    if (!entry.isDirectory()) assert.equal(entry.name, 'ding-dong-bot.ts')
  }
})

test('CQRS ignores self and unrelated messages and recovers after a failed send', { timeout: 15_000 }, async t => {
  const puppet = new PuppetMock()
  const bot = cqrs({ puppet })
  t.after(async () => { await bot.stop() })
  const me = puppet.mocker.createContact({ name: 'Bot' })
  const peer = puppet.mocker.createContact({ name: 'Peer' })
  const writes = t.mock.method(puppet, 'messageSendText')
  writes.mock.mockImplementationOnce(async () => { throw new Error('offline') })
  const failed = new Promise<void>(resolve => {
    t.mock.method(log, 'error', (...args: unknown[]) => {
      if (args[0] === 'CqrsBot' && args[1] === 'Could not process message') resolve()
    })
  })
  await bot.start()
  const login = bot.next('login')
  puppet.mocker.login(me)
  await login

  for (const [sender, text, target] of [[me, 'ding', peer], [peer, 'Ding', me]] as const) {
    const seen = bot.next('message')
    sender.say(text).to(target)
    await seen
  }
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(writes.mock.calls.length, 0)
  peer.say('ding').to(me)
  await failed
  const delivered = new Promise<void>(resolve => {
    peer.on('message', msg => {
      if (msg.text() === 'dong') resolve()
    })
  })
  peer.say('ding').to(me)
  await delivered
  assert.equal(writes.mock.calls.length, 2)
})
