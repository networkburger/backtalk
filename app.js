import { pads, icons, starter, recording } from './sounds.js'
import { openBoard, transact, download, readBackup } from './storage.js'

const $ = (id) => document.getElementById(id)
const board = pads.map((_, i) => starter(i))
let db,
  context,
  master,
  selected,
  draft
const HOLD = 550,
  LIMIT = 30
document.documentElement.style.setProperty('--hold', HOLD + 'ms')
const buffers = new WeakMap(),
  voices = new Map()
const buttons = []

function notice(message) {
  $('notice').querySelector('p').textContent = message
  $('notice').showModal()
}
$('notice').querySelector('button').onclick = () => $('notice').close()

function wake() {
  if (!context || context.state === 'closed') {
    context = new AudioContext({ latencyHint: 'interactive' })
    master = context.createGain()
    master.connect(context.destination)
    volume()
  }
  if (context.state !== 'running') context.resume().catch(() => {})
}
function volume() {
  const level = $('level').valueAsNumber
  if (master)
    master.gain.setTargetAtTime(level / 100, context.currentTime, 0.008)
  $('level').style.setProperty('--level', level + '%')
  document.body.classList.toggle('muted', !level)
  $('mute').setAttribute('aria-label', level ? 'Mute' : 'Unmute')
}
let previous = 80
$('level').oninput = volume
$('mute').onclick = () => {
  const value = $('level').valueAsNumber
  if (value) previous = value
  $('level').value = value ? 0 : previous
  volume()
}

function stop(key) {
  const voice = voices.get(key)
  if (!voice) return
  const now = context.currentTime
  voice.gain.gain.setTargetAtTime(0, now, 0.002)
  voice.source.stop(now + 0.012)
  voices.delete(key)
  if (key === 'preview') previewState(false)
  else buttons[key].classList.remove('playing')
}
function stopAll() {
  for (const key of voices.keys()) stop(key)
}
function play(key, sound, start = 0, end = sound.samples.length) {
  wake()
  stop(key)
  if (!buffers.has(sound)) {
    const buffer = context.createBuffer(1, sound.samples.length, sound.rate)
    buffer.copyToChannel(sound.samples, 0)
    buffers.set(sound, buffer)
  }
  const source = context.createBufferSource(),
    gain = context.createGain()
  source.buffer = buffers.get(sound)
  source.connect(gain).connect(master)
  const now = context.currentTime,
    duration = (end - start) / sound.rate
  const fade = Math.min(0.004, duration / 3)
  gain.gain
    .setValueAtTime(0, now)
    .linearRampToValueAtTime(1, now + fade)
    .setValueAtTime(1, now + duration - fade)
    .linearRampToValueAtTime(0, now + duration)
  voices.set(key, { source, gain, now })
  source.onended = () => {
    if (voices.get(key)?.source === source) stop(key)
  }
  source.start(now, start / sound.rate, duration)
  if (key !== 'preview') {
    const button = buttons[key]
    void button.offsetWidth
    button.classList.add('playing', 'hit')
    clearTimeout(button.release)
    button.release = setTimeout(() => button.classList.remove('hit'), 100)
  }
}
$('all').onclick = stopAll
$('settings').onclick = () => {
  stopAll()
  $('options').showModal()
}
$('options').querySelector('.close').onclick = () => $('options').close()
const iconOf = (sound, i) => icons[sound.icon ?? i][1]
function refresh() {
  board.forEach((sound, i) => {
    buttons[i].querySelector('span').textContent = sound.label
    buttons[i].querySelector('path').setAttribute('d', iconOf(sound, i))
  })
}
// Icon chooser in the editor: pages of 5x2 icons that scroll sideways.
const PAGE = 10
const page = (n) => $('icons').children[n]
function choose(open) {
  $('chooser').hidden = !open
  $('icon').setAttribute('aria-expanded', open)
  if (open)
    $('icons').scrollLeft = page(Math.floor(draft.icon / PAGE)).offsetLeft
}
function showIcon() {
  $('icon').querySelector('path').setAttribute('d', icons[draft.icon][1])
  $('icons')
    .querySelectorAll('button')
    .forEach((b, i) => b.setAttribute('aria-pressed', i === draft.icon))
}
$('icon').onclick = () => choose($('chooser').hidden)
$('icons').onscroll = () => {
  const current = Math.round($('icons').scrollLeft / $('icons').clientWidth)
  ;[...$('dots').children].forEach((dot, n) =>
    dot.classList.toggle('on', n === current),
  )
}
for (let n = 0; n < icons.length / PAGE; n++) {
  const grid = document.createElement('div')
  $('icons').append(grid)
  const dot = document.createElement('button')
  dot.tabIndex = -1
  dot.onclick = () =>
    $('icons').scrollTo({ left: page(n).offsetLeft, behavior: 'smooth' })
  $('dots').append(dot)
}
$('dots').firstChild.classList.add('on')
icons.forEach(([label, path], i) => {
  const option = document.createElement('button')
  option.setAttribute('aria-label', label)
  option.innerHTML =
    '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="' +
    path +
    '"/></svg>'
  option.onclick = () => {
    draft.icon = i
    showIcon()
    choose(false)
    $('icon').focus()
  }
  page(Math.floor(i / PAGE)).append(option)
})
pads.forEach(([, color, path], i) => {
  const button = document.createElement('button')
  button.className = 'pad'
  button.innerHTML =
    '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="' +
    path +
    '"/></svg><span></span><b><em></em><em></em><em></em></b>'
  button.style.setProperty('--color', color)
  // A tap plays on release; holding past HOLD ms opens the sound's editor
  // instead. Sliding off or a cancelled touch does neither.
  const letGo = () => {
    clearTimeout(button.press)
    button.armed = false
    button.classList.remove('holding')
  }
  button.onpointerdown = (e) => {
    button.held = false
    if (e.button !== 0) return
    wake()
    letGo()
    button.armed = true
    button.origin = [e.clientX, e.clientY]
    button.classList.add('holding')
    button.press = setTimeout(() => {
      letGo()
      button.held = true
      selected = i
      editor(board[i])
    }, HOLD)
  }
  button.onpointermove = (e) => {
    const [x, y] = button.origin || []
    if (Math.hypot(e.clientX - x, e.clientY - y) > 12) letGo()
  }
  button.onpointerup = () => {
    const tap = button.armed
    letGo()
    if (tap) play(i, board[i])
  }
  button.onpointercancel = button.onpointerleave = letGo
  button.onclick = (e) => {
    if (button.held && e.detail) return (button.held = false)
    if (e.detail === 0) play(i, board[i])
  }
  button.oncontextmenu = (e) => e.preventDefault()
  $('pads').append(button)
  buttons.push(button)
})
refresh()

let session
const time = (seconds) => '0:' + String(Math.floor(seconds)).padStart(2, '0')
const canvas = () => document.querySelector('canvas').getContext('2d')
function bar(ctx, i, peak) {
  ctx.clearRect(i * 8, 0, 8, 240)
  ctx.fillRect(i * 8, 120 - peak * 110, 5, peak * 220)
}
function release(take) {
  cancelAnimationFrame(take.frame)
  clearTimeout(take.limit)
  if (take.recorder?.state === 'recording') take.recorder.stop()
  take.stream?.getTracks().forEach((track) => track.stop())
  take.source?.disconnect()
}
function capturing(active, status = '') {
  $('editor').classList.toggle('recording', active)
  $('status').textContent = status
}
function cancel() {
  if (!session) return
  const take = session
  session = null
  release(take)
  capturing(false)
  editor(take.previous)
}
$('cancel').onclick = cancel
$('editor').oncancel = (e) => {
  if (!session) return
  e.preventDefault()
  cancel()
}
function finish() {
  if (!session?.recorder || session.finishing) return
  session.finishing = true
  $('finish').disabled = true
  $('from').textContent = 'Finishing…'
  $('status').textContent = 'Finishing'
  release(session)
}
$('finish').onclick = finish
async function record(previous) {
  stopAll()
  wake()
  const take = (session = { previous })
  const ctx = canvas()
  ctx.clearRect(0, 0, 1000, 240)
  $('selection').style.left = '0'
  $('selection').style.right = '100%'
  $('from').textContent = 'Starting…'
  $('to').textContent = time(LIMIT)
  $('finish').disabled = true
  capturing(true, 'Starting recording')
  $('finish').focus()
  try {
    take.stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false,
      },
    })
    if (take !== session) {
      release(take)
      return
    }
    const source = (take.source = context.createMediaStreamSource(take.stream))
    const analyser = context.createAnalyser()
    source.connect(analyser)
    const wave = new Float32Array(analyser.fftSize)
    const chunks = []
    const recorder = (take.recorder = new MediaRecorder(take.stream))
    recorder.ondataavailable = (e) => {
      if (e.data.size) chunks.push(e.data)
    }
    recorder.onstop = async () => {
      if (session !== take) return
      release(take)
      try {
        const data = await new Blob(chunks, {
          type: recorder.mimeType,
        }).arrayBuffer()
        const audio = await context.decodeAudioData(data)
        if (session !== take) return
        const sound = recording(audio)
        sound.label = $('name').value.trim() || previous.label
        sound.icon = draft.icon
        session = null
        capturing(false)
        editor(sound)
      } catch {
        if (session === take) {
          cancel()
          notice(
            'Could not read that sound. Try recording for a little longer.',
          )
        }
      }
    }
    recorder.start()
    const began = performance.now(),
      peaks = []
    ctx.fillStyle = '#222225'
    // The waveform builds left to right across the full 30 second limit.
    const tick = () => {
      const elapsed = (performance.now() - began) / 1000
      const progress = Math.min(elapsed / LIMIT, 1)
      analyser.getFloatTimeDomainData(wave)
      let peak = 0
      for (const value of wave) peak = Math.max(peak, Math.abs(value))
      const i = Math.min(124, Math.floor(progress * 125))
      peaks[i] = Math.max(peaks[i] || 0.025, Math.min(1, peak * 2))
      bar(ctx, i, peaks[i])
      $('selection').style.right = 100 - progress * 100 + '%'
      $('cursor').style.left = progress * 100 + '%'
      $('from').textContent = time(elapsed)
      take.frame = requestAnimationFrame(tick)
    }
    $('cursor').hidden = false
    $('finish').disabled = false
    capturing(true, 'Recording')
    tick()
    take.limit = setTimeout(finish, LIMIT * 1000)
  } catch {
    if (session === take) {
      cancel()
      notice(
        'Microphone unavailable. Allow microphone access in your browser settings and try again over HTTPS.',
      )
    }
  }
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    stopAll()
    if (session?.recorder?.state === 'recording') finish()
  }
})

const start = $('start'),
  end = $('end')
function trim(change) {
  stop('preview')
  const gap = Math.min(0.05, draft.samples.length / draft.rate)
  if (change === start)
    start.value = Math.min(start.valueAsNumber, end.valueAsNumber - gap)
  else end.value = Math.max(end.valueAsNumber, start.valueAsNumber + gap)
  const percent = 100 / Number(end.max)
  $('selection').style.left = start.value * percent + '%'
  $('selection').style.right = 100 - end.value * percent + '%'
  $('from').textContent = start.valueAsNumber.toFixed(2) + 's'
  $('to').textContent = end.valueAsNumber.toFixed(2) + 's'
}
start.oninput = () => trim(start)
end.oninput = () => trim(end)
function editor(sound) {
  draft = { ...sound, icon: sound.icon ?? selected }
  $('editor').style.setProperty('--color', pads[selected][1])
  $('name').value = sound.label
  showIcon()
  choose(false)
  const { samples, rate } = sound
  start.max = end.max = samples.length / rate
  start.value = (sound.start ?? 0) / rate
  end.value = (sound.end ?? samples.length) / rate
  trim()
  const ctx = canvas()
  ctx.clearRect(0, 0, 1000, 240)
  ctx.fillStyle = '#222225'
  const stride = samples.length / 125
  for (let i = 0; i < 125; i++) {
    let peak = 0.025
    for (let j = Math.floor(i * stride); j < Math.floor((i + 1) * stride); j++)
      peak = Math.max(peak, Math.abs(samples[j]))
    bar(ctx, i, peak)
  }
  $('cursor').hidden = true
  $('finish').disabled = false
  if (!$('editor').open) $('editor').showModal()
  $('preview').focus()
}
let animation
function previewState(active) {
  $('preview').innerHTML =
    '<svg viewBox="0 0 24 24"><use href="#' +
    (active ? 'stop' : 'play') +
    '"/></svg>' +
    (active ? 'Stop' : 'Preview')
  $('cursor').hidden = !active
  cancelAnimationFrame(animation)
  if (active) {
    const tick = () => {
      const position =
        start.valueAsNumber + context.currentTime - voices.get('preview').now
      $('cursor').style.left =
        (100 * Math.min(position, end.valueAsNumber)) / end.max + '%'
      animation = requestAnimationFrame(tick)
    }
    tick()
  }
}
$('preview').onclick = () => {
  if (voices.has('preview')) return stop('preview')
  play('preview', draft, start.value * draft.rate, end.value * draft.rate)
  previewState(true)
}
$('discard').onclick = () => $('editor').close()
$('editor').onclose = () => {
  stop('preview')
  if (!session) return
  release(session)
  session = null
  capturing(false)
}
$('again').onclick = () => {
  record({
    ...draft,
    label: $('name').value,
    start: start.value * draft.rate,
    end: end.value * draft.rate,
  })
}
$('save').onclick = async () => {
  const label = $('name').value.trim() || board[selected].label
  const rate = draft.rate
  const samples = draft.samples.slice(
    Math.round(start.value * rate),
    Math.round(end.value * rate),
  )
  const sound = { label, samples, rate, icon: draft.icon }
  const index = selected
  const changes = []
  changes[index] = sound
  $('save').disabled = true
  try {
    await transact(db, changes)
    board[index] = sound
    refresh()
    $('editor').close()
  } catch {
    notice('Could not save. Check available device storage and try again.')
  } finally {
    $('save').disabled = false
  }
}
$('backup').onclick = () => download(board)
$('restore').onclick = () => $('file').click()
$('file').onchange = async (e) => {
  const file = e.target.files[0]
  if (!file) return
  e.target.value = ''
  try {
    const sounds = await readBackup(file)
    if (!confirm('Replace all ten sounds and names with this backup?')) return
    await transact(db, sounds)
    board.splice(0, 10, ...sounds)
    refresh()
    $('options').close()
  } catch {
    notice('Import failed. Check the backup file and available storage.')
  }
}

async function load() {
  try {
    db = await openBoard()
    const saved = await transact(db)
    saved.forEach((sound, i) => {
      if (sound) board[i] = sound
    })
    refresh()
  } catch {
    notice(
      'Storage unavailable. Your sounds cannot be saved in this browser session.',
    )
  }
}
load()
if ('serviceWorker' in navigator) {
  navigator.serviceWorker
    .register('./sw.js')
    .then(() => navigator.serviceWorker.ready)
    .then(() => ($('offline').textContent = 'Ready to play offline'))
    .catch(
      () =>
        ($('offline').textContent =
          'Offline setup failed. Reload while online.'),
    )
}
