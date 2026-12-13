// Each drawing shares a 100-unit square and the pad's ink colour.
export const pads = [
  [
    'Pop',
    '#ff887a',
    'M50 6V15M50 85V94M6 50H15M85 50H94M19 19L25 25M75 75L81 81M19 81L25 75M75 25L81 19M78 50A28 28 0 1 1 22 50A28 28 0 1 1 78 50M40 45V48M60 45V48M41 57Q50 66 59 57',
  ],
  [
    'Boing',
    '#ffda59',
    'M19 89C14 73 82 74 78 55C74 36 14 51 20 64C26 77 86 48 79 32C72 14 13 32 22 44C31 56 82 28 74 10',
  ],
  [
    'Bubbles',
    '#72c5fa',
    'M59 62A24 24 0 1 1 11 62A24 24 0 1 1 59 62M22 59Q23 52 30 50M85 28A16 16 0 1 1 53 28A16 16 0 1 1 85 28M65 22L63 24M90 69A8 8 0 1 1 74 69A8 8 0 1 1 90 69',
  ],
  [
    'Twinkle',
    '#bd9bfa',
    'M41 13Q46 47 74 53Q46 58 41 91Q36 59 8 53Q36 47 41 13ZM76 7Q78 20 90 23Q78 25 76 39Q73 25 62 23Q73 20 76 7ZM78 71V85M71 78H85',
  ],
  [
    'Zap',
    '#81dfac',
    'M59 8L18 56Q16 60 21 60H44L38 90Q38 95 42 91L83 43Q85 39 80 39H56L63 10Q63 4 59 8Z',
  ],
  [
    'Bloom',
    '#ffa5cd',
    'M35 26C32 1 68 1 65 26C86 12 103 44 78 50C103 58 85 88 65 74C68 99 32 99 35 74C14 88 -3 57 22 50C-3 43 14 12 35 26ZM62 50A12 12 0 1 1 38 50A12 12 0 1 1 62 50',
  ],
  [
    'Beat',
    '#ffa65e',
    'M32 71V26L81 14V61M32 39L81 27M32 71A12 10 -18 1 1 9 77A12 10 -18 1 1 32 71M81 61A12 10 -18 1 1 58 67A12 10 -18 1 1 81 61',
  ],
  [
    'Boo',
    '#88dfd8',
    'M17 80V44C17 0 83 0 83 44V80Q83 94 72 84L63 77L55 85Q50 90 45 85L37 77L28 84Q17 94 17 80ZM36 41V47M64 41V47M44 58Q50 64 56 58',
  ],
  [
    'Dream',
    '#99b1ff',
    'M48 12A39 39 0 1 0 88 62A35 35 0 0 1 48 12ZM73 12Q75 26 88 29Q75 31 73 45Q70 31 58 29Q70 26 73 12Z',
  ],
  [
    'Love',
    '#ff869f',
    'M50 86C38 76 9 57 9 35C9 12 37 7 50 28C63 7 91 12 91 35C91 57 62 76 50 86ZM23 36Q23 29 30 28',
  ],
]

// Every icon a pad can use: the pads' own drawings first, then extras.
export const icons = [
  ...pads.map(([label, , path]) => [label, path]),
  ['Star', 'M50 12L61 39L90 41L67 60L75 88L50 72L25 88L33 60L10 41L39 39Z'],
  ['Cat', 'M22 44L20 12L40 27Q50 24 60 27L80 12L78 44Q84 84 50 86Q16 84 22 44ZM38 50V54M62 50V54M45 64L50 68L55 64M30 64L8 60M30 71L10 74M70 64L92 60M70 71L90 74'],
  ['Bell', 'M50 10V18M28 66V46A22 22 0 0 1 72 46V66L80 76H20ZM42 84A8 8 0 0 0 58 84'],
  ['Rain', 'M30 64H72A15 15 0 0 0 71 34A22 22 0 0 0 30 30A17 17 0 0 0 30 64ZM34 76L29 88M52 76L47 88M70 76L65 88'],
  ['Flame', 'M50 8C60 28 80 38 78 62C76 82 62 92 50 92C38 92 24 82 22 62C21 48 30 40 33 30C41 38 42 46 45 50C52 40 55 24 50 8ZM50 92C42 92 39 84 42 76C45 70 50 66 50 60C56 66 60 74 58 82C57 88 54 92 50 92'],
  ['Crown', 'M14 30L30 56L50 20L70 56L86 30L80 74H20ZM20 86H80'],
  ['Chat', 'M16 22Q16 14 24 14H76Q84 14 84 22V58Q84 66 76 66H46L28 84V66H24Q16 66 16 58ZM36 40V40M50 40V40M64 40V40'],
  ['Rocket', 'M50 6C66 20 72 46 63 72H37C28 46 34 20 50 6ZM58 38A8 8 0 1 1 42 38A8 8 0 1 1 58 38M35 52L22 66L24 82L39 72M65 52L78 66L76 82L61 72M44 80L50 94L56 80'],
  ['Paw', 'M50 52C64 52 77 70 72 80C67 90 58 84 50 84C42 84 33 90 28 80C23 70 36 52 50 52ZM30 46A8 8 0 1 1 14 46A8 8 0 1 1 30 46M47.5 26A8.5 8.5 0 1 1 30.5 26A8.5 8.5 0 1 1 47.5 26M69.5 26A8.5 8.5 0 1 1 52.5 26A8.5 8.5 0 1 1 69.5 26M86 46A8 8 0 1 1 70 46A8 8 0 1 1 86 46'],
  ['Fish', 'M8 50Q38 16 70 50Q38 84 8 50ZM70 50L92 30V70ZM28 45V46M44 36Q50 50 44 64'],
]

const rate = 44100
export function starter(index) {
  const samples = new Float32Array(rate * 2)
  let length = 0
  function tone(
    offset,
    duration,
    frequency,
    target = frequency,
    volume = 0.45,
    wobble = 0,
  ) {
    const base = Math.round(offset * rate)
    let phase = 0
    for (let i = 0; i < duration * rate; i++) {
      const t = i / rate,
        part = t / duration
      const pitch =
        target +
        (frequency - target) * (1 - part) ** 4 +
        wobble * Math.sin(52 * t) * (1 - part)
      phase += (2 * Math.PI * pitch) / rate
      samples[base + i] +=
        volume * Math.sin(phase) * Math.min(1, t * 200) * (1 - part) ** 2
      length = Math.max(length, base + i + 1)
    }
  }
  switch (index) {
    case 0:
      tone(0, 0.17, 280, 1070, 0.65)
      break
    case 1:
      tone(0, 0.86, 220, 460, 0.52, 160)
      break
    case 2:
      ;[380, 610, 490, 810].forEach((f, i) =>
        tone(0.105 * i, 0.19, f, f * 1.65),
      )
      break
    case 3:
      ;[880, 1318, 1760].forEach((f, i) => tone(0.14 * i, 0.78, f, f, 0.28))
      break
    case 4:
      tone(0, 0.4, 1500, 85, 0.42)
      break
    case 5:
      ;[330, 415, 494, 660].forEach((f, i) => tone(0.105 * i, 0.86, f, f, 0.29))
      break
    case 6:
      tone(0, 0.32, 170, 58, 0.85)
      tone(0.28, 0.19, 290, 150, 0.62)
      tone(0.45, 0.3, 160, 60, 0.8)
      break
    case 7:
      tone(0, 1.1, 260, 570, 0.49, 24)
      tone(0.05, 1, 520, 1140, 0.1, 48)
      break
    case 8:
      ;[587, 494, 370].forEach((f, i) => tone(0.23 * i, 1.35, f, f, 0.32, 2))
      break
    case 9:
      tone(0, 0.28, 165, 90, 0.75)
      tone(0.21, 0.34, 195, 100, 0.7)
      break
  }
  return { samples: samples.slice(0, length), rate, label: pads[index][0] }
}

export function recording(audio) {
  const samples = new Float32Array(audio.length)
  for (let c = 0; c < audio.numberOfChannels; c++) {
    const data = audio.getChannelData(c)
    for (let i = 0; i < data.length; i++)
      samples[i] += data[i] / audio.numberOfChannels
  }
  let peak = 0
  for (const value of samples) peak = Math.max(peak, Math.abs(value))
  // Limit quiet-clip amplification to avoid boosting room noise excessively.
  const gain = peak < 0.01 ? 1 : Math.min(3, 0.82 / peak)
  for (let i = 0; i < samples.length; i++) samples[i] *= gain
  const threshold = Math.max(0.015, peak * gain * 0.035)
  const padding = Math.round(audio.sampleRate * 0.12)
  const loud = (value) => Math.abs(value) > threshold
  const first = samples.findIndex(loud),
    last = samples.findLastIndex(loud)
  return {
    samples,
    rate: audio.sampleRate,
    start: Math.max(0, first - padding),
    end: first < 0 ? samples.length : Math.min(samples.length, last + 1 + padding),
  }
}
