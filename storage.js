import { icons } from './sounds.js'

export function openBoard() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('backtalk', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('sounds')
    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve(request.result)
  })
}

export function transact(db, changes) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction('sounds', changes ? 'readwrite' : 'readonly')
    const store = tx.objectStore('sounds')
    const values = []
    if (changes) changes.forEach((sound, i) => store.put(sound, i))
    else
      for (let i = 0; i < 10; i++)
        store.get(i).onsuccess = (e) => (values[i] = e.target.result)
    tx.oncomplete = () => resolve(values)
    tx.onabort = () => reject(tx.error)
  })
}

function encode(samples) {
  const bytes = new Uint8Array(
    samples.buffer,
    samples.byteOffset,
    samples.byteLength,
  )
  let binary = ''
  for (let i = 0; i < bytes.length; i += 16384)
    binary += String.fromCharCode(...bytes.subarray(i, i + 16384))
  return btoa(binary)
}

export function download(board) {
  const data = board.map(({ label, rate, samples, icon }) => ({
    label,
    icon,
    rate,
    audio: encode(samples),
  }))
  const link = document.createElement('a')
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify({ version: 1, data })], {
      type: 'application/json',
    }),
  )
  link.download = 'Backtalk-' + new Date().toISOString().slice(0, 10) + '.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 60000)
}

export async function readBackup(file) {
  if (file.size > 180000000) throw Error()
  const { version, data } = JSON.parse(await file.text())
  if (version !== 1 || !Array.isArray(data) || data.length !== 10) throw Error()
  return data.map(({ label, rate, audio, icon }) => {
    if (
      typeof label !== 'string' ||
      !label.trim() ||
      label.length > 80 ||
      !Number.isInteger(rate) ||
      rate < 8000 ||
      rate > 192000 ||
      typeof audio !== 'string' ||
      (icon !== undefined && !(Number.isInteger(icon) && icon >= 0 && icon < icons.length))
    )
      throw Error()
    const raw = atob(audio)
    if (!raw.length || raw.length > rate * 32 * 4) throw Error()
    const bytes = new Uint8Array(raw.length)
    for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i)
    const samples = new Float32Array(bytes.buffer)
    if (!samples.every((v) => Number.isFinite(v) && Math.abs(v) <= 1))
      throw Error()
    return { label, rate, samples, icon }
  })
}
