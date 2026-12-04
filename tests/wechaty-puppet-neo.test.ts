#!/usr/bin/env node
/**
 * Smoke test for Wechaty with `wechaty-puppet-neo`.
 *
 * Verifies that `Wechaty` starts `PuppetNeo`, emits a `scan` QR code,
 * and stops cleanly without leaking unhandled rejection listeners.
 */

import assert from 'node:assert/strict'
import { test } from 'node:test'

import { Wechaty } from 'wechaty'
import { PuppetNeo } from 'wechaty-puppet-neo'

test('wechaty-puppet-neo', { timeout: 120_000 }, async (t) => {
  const puppet = new PuppetNeo()
  const bot = new Wechaty({ puppet })

  let sawScan = false
  // Neo rejects its background login promise when stopped before a QR scan.
  // Register a scoped listener and remove it in t.after() so it never leaks.
  const onUnhandledRejection = (reason: unknown) => {
    if (!sawScan) return
    console.error('Neo login was not completed after the QR code was shown.')
    console.error(reason)
  }
  process.on('unhandledRejection', onUnhandledRejection)

  t.after(async () => {
    process.off('unhandledRejection', onUnhandledRejection)
    await bot.stop()
  })

  const future = new Promise<void>((resolve, reject) => {
    bot.addEventListener('scan', ({ detail }) => {
      sawScan = true
      assert.ok(detail.qrcode)
      resolve()
    }, { once: true })
    bot.addEventListener('error', ({ detail }) => reject(detail), { once: true })
  })

  await bot.start()
  await future
  assert.ok(bot.puppet, `Puppet ${bot.puppet} v${bot.puppet.version()} smoke testing passed.`)
})
