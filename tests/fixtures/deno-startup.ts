/**
 * Preload only for the Deno CLI smoke test. Keep the starter as the main
 * module and replace Neo login with a deterministic scan in this process.
 */
import assert from 'node:assert/strict'
import qrcodeTerminal from 'qrcode-terminal'
import { ScanStatus } from 'wechaty'
import { PuppetNeo } from 'wechaty-puppet-neo'

const scans: string[] = []
qrcodeTerminal.generate = input => { scans.push(input) }
PuppetNeo.prototype.onStart = async function () {
  this.emit('scan', { qrcode: 'test-login', status: ScanStatus.Waiting })
}

process.on('exit', () => {
  assert.deepEqual(scans, ['test-login'])
})
