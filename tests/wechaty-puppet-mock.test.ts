#!/usr/bin/env node
/**
 * Smoke tests for Wechaty with `wechaty-puppet-mock`.
 *
 * Verifies that `Wechaty` starts a mocked bot, emits a `scan` event,
 * handles a `ding` -> `dong` message roundtrip, and that the starter bot handles events.
 */

import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { readdir } from 'node:fs/promises'
import { test } from 'node:test'
import { promisify } from 'node:util'

import { Wechaty } from 'wechaty'
import {
  mock,
  PuppetMock,
} from 'wechaty-puppet-mock'

test('wechaty-puppet-mock scan', { timeout: 120_000 }, async (t) => {
  const mocker = new mock.Mocker()
  mocker.use(mock.SimpleEnvironment())
  const puppetMock = new PuppetMock({ mocker })

  const bot = new Wechaty({ puppet: puppetMock })

  t.after(async () => {
    await bot.stop()
  })

  const future = bot.next('scan')
  await bot.start()
  const { qrcode } = await future

  assert.ok(qrcode)
  assert.ok(bot.puppet, `Puppet ${bot.puppet} v${bot.puppet.version()} smoke testing passed.`)
})

test('wechaty-puppet-mock ding-dong', { timeout: 120_000 }, async (t) => {
  const mocker = new mock.Mocker()
  const puppetMock = new PuppetMock({ mocker })

  const bot = new Wechaty({
    puppet: puppetMock,
  })

  t.after(async () => {
    await bot.stop().catch(() => undefined)
  })

  const botContact = mocker.createContact({ name: 'Bot' })
  const userContact = mocker.createContact({ name: 'User' })

  const replyFuture = new Promise<string>((resolve) => {
    userContact.on('message', (msg) => {
      if (msg.text() === 'dong') {
        resolve(msg.text() ?? '')
      }
    })
  })

  bot.addEventListener('message', async ({ detail: msg }) => {
    if (msg.text() === 'ding') {
      await msg.say('dong')
    }
  })

  const loginFuture = bot.next('login')
  await bot.start()
  mocker.login(botContact)
  await loginFuture

  userContact.say('ding').to(botContact)
  const reply = await replyFuture

  assert.equal(reply, 'dong')
})

for (const [example, entry, scenario] of [
  ['native', 'src/ding-dong-bot.ts', 'messages'],
  ['native', 'src/ding-dong-bot.ts', 'routing'],
  ['RxJS', 'src/rxjs/ding-dong-bot.ts', 'messages'],
  ['RxJS', 'src/rxjs/ding-dong-bot.ts', 'routing'],
  ['RxJS', 'src/rxjs/ding-dong-bot.ts', 'fail-start'],
] as const) {
  test(`${example} starter handles ${scenario}`, async () => {
    await promisify(execFile)(process.env['NODE_BINARY'] || process.execPath, [
      '--experimental-test-module-mocks',
      scenario === 'routing' ? 'tests/fixtures/starter-routing.ts' : 'tests/fixtures/starter-bot-harness.ts',
      entry,
      scenario,
    ], { timeout: 30_000 })
  })
}

test('all source files are named ding-dong-bot.ts', async () => {
  const entries = await readdir('src', { recursive: true, withFileTypes: true })
  for (const entry of entries) {
    if (!entry.isDirectory()) assert.equal(entry.name, 'ding-dong-bot.ts')
  }
})
