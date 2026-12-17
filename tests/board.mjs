import test from 'node:test'
import assert from 'node:assert/strict'
import { starter, pads, recording } from '../sounds.js'
import { readBackup } from '../storage.js'

test('ten distinct colours and playable starter sounds', () => {
  assert.equal(pads.length, 10)
  assert.equal(new Set(pads.map((p) => p[1])).size, 10)
  pads.forEach((_, i) => {
    const { samples } = starter(i)
    assert(samples.some((v) => Math.abs(v) > 0.1))
    assert(samples.every((v) => Math.abs(v) <= 1))
  })
})
test('auto-trim selects a loud transient with padding and preserves all samples', () => {
  const samples = new Float32Array(1000)
  const audio = {
    numberOfChannels: 1,
    length: 1000,
    sampleRate: 1000,
    getChannelData: () => samples,
  }
  assert.equal(recording(audio).end, samples.length)
  samples[0] = 0.01
  samples[500] = 1
  samples[999] = -0.01
  const take = recording(audio)
  assert.equal(take.start, 380)
  assert.equal(take.end, 621)
  assert.deepEqual(take.samples, samples)
})
test('backup validates every pad before restore', async () => {
  const data = pads.map(([label]) => ({
    label,
    rate: 44100,
    audio: 'AAAAAA==',
  }))
  const file = () => new Blob([JSON.stringify({ version: 1, data })])
  assert.equal((await readBackup(file())).length, 10)
  data[0].icon = 3
  assert.equal((await readBackup(file()))[0].icon, 3)
  data[0].icon = 20
  await assert.rejects(readBackup(file()))
  delete data[0].icon
  data[9].audio = 'AAAAwA=='
  await assert.rejects(readBackup(file()))
  data.pop()
  await assert.rejects(readBackup(file()))
})
