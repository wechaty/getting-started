#!/usr/bin/env node
/**
 * Smoke test for Wechaty with `wechaty-puppet-mock`.
 *
 * Verifies that `Wechaty` starts a mocked bot, emits a `scan` event,
 * and stops cleanly within the test timeout.
 */

import assert from 'node:assert/strict'
import { test } from 'node:test'

import { Wechaty } from 'wechaty'
import {
  mock,
  PuppetMock,
} from 'wechaty-puppet-mock'

test('wechaty-puppet-mock', { timeout: 120_000 }, async (t) => {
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
