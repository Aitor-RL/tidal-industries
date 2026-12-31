import { useEffect, useRef } from 'react'
import { intervalMs, type Game } from './domain/game'

interface Mixer {
  context: AudioContext
  ambience: GainNode
  effects: GainNode
  foam: AudioBuffer
}

let mixer: Mixer | undefined
let settings = { muted: true, ambience: 0, effects: 0 }

function makeMixer(context: AudioContext): Mixer {
  const ambience = context.createGain()
  const effects = context.createGain()
  ambience.gain.value = effects.gain.value = 0
  ambience.connect(context.destination)
  effects.connect(context.destination)

  // El mismo banco de ruido alimenta el mar y los transitorios de las máquinas.
  const foam = context.createBuffer(1, context.sampleRate * 6, context.sampleRate)
  const samples = foam.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1

  function swell(frequency: number, period: number, volume: number, rate: number) {
    const sea = context.createBufferSource()
    sea.buffer = foam
    sea.loop = true
    sea.playbackRate.value = rate
    const band = context.createBiquadFilter()
    band.type = 'bandpass'
    band.frequency.value = frequency
    band.Q.value = 0.7
    const gain = context.createGain()
    gain.gain.value = volume
    sea.connect(band).connect(gain).connect(ambience)

    // Dos envolventes lentas de distinta duración evitan una ola idéntica en cada viaje.
    const tide = context.createOscillator()
    tide.frequency.value = 1 / period
    const depth = context.createGain()
    depth.gain.value = volume * 0.65
    tide.connect(depth).connect(gain.gain)
    tide.start()
    sea.start(0, Math.random() * 5)
  }
  swell(320, 8.7, 0.21, 0.82)
  swell(1450, 5.3, 0.046, 1.12)
  return { context, ambience, effects, foam }
}

function applyLevels() {
  if (!mixer) return
  const { context, ambience, effects } = mixer
  const active = !settings.muted && !document.hidden
  const level = (n: number) => active ? Math.min(1, Math.max(0, n)) : 0
  ambience.gain.setTargetAtTime(level(settings.ambience), context.currentTime, 0.1)
  effects.gain.setTargetAtTime(level(settings.effects), context.currentTime, 0.025)
  if (!active && context.state === 'running') void context.suspend().catch(() => {})
  if (active && context.state === 'suspended') void context.resume().catch(() => {})
}

// La creación del contexto necesita un gesto del jugador. El sonido es opcional.
export function unlockAudio(): void {
  try {
    mixer ??= makeMixer(new AudioContext())
    applyLevels()
  } catch {
    // El navegador puede impedir la creación de un contexto de audio.
  }
}

function burst(frequency: number, end: number, duration: number, volume: number, q: number) {
  if (!mixer || mixer.context.state !== 'running' || document.hidden || settings.muted) return
  const { context, foam, effects } = mixer
  const start = context.currentTime
  const splash = context.createBufferSource()
  splash.buffer = foam
  const band = context.createBiquadFilter()
  band.type = 'bandpass'
  band.Q.value = q
  band.frequency.setValueAtTime(frequency, start)
  band.frequency.exponentialRampToValueAtTime(end, start + duration)
  const envelope = context.createGain()
  envelope.gain.setValueAtTime(0, start)
  envelope.gain.linearRampToValueAtTime(volume, start + 0.012)
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  splash.connect(band).connect(envelope).connect(effects)
  splash.start(start, Math.random() * (foam.duration - duration), duration)
}

function playChange(before: Game, next: Game) {
  const dt = next.ms - before.ms
  if (dt < 0 || dt > intervalMs || next.produced < before.produced) return
  const restored = (next.reefs.A === 'done' && before.reefs.A !== 'done') ||
    (next.reefs.B === 'done' && before.reefs.B !== 'done')
  if (restored || (!before.victory && next.victory)) {
    burst(650, 2000, 1.4, 0.28, 1.9)
    burst(920, 920, 1, 0.9, 40)
  } else if (next.plates < before.plates || next.cash < before.cash) {
    burst(390, 160, 0.32, 0.8, 2)
    burst(1250, 1250, 0.26, 0.58, 12)
  } else if (before.strong !== next.strong) {
    burst(770, 765, 0.9, 0.85, 38)
    burst(1750, 600, 0.7, 0.1, 0.9)
  } else if (before.produced < next.produced) {
    burst(215, 72, 0.24, 0.7, 1.7)
    burst(2200, 940, 0.14, 0.11, 1.4)
  } else if (next.stock > before.stock || (next.processingUntil && !before.processingUntil)) {
    burst(500, 2200, 0.42, 0.38, 0.9)
  }
}

export function useSound(game: Game, muted: boolean, ambience: number, effects: number): void {
  const previous = useRef<Game | null>(null)
  useEffect(() => {
    settings = { muted, ambience, effects }
    applyLevels()
  }, [muted, ambience, effects])

  useEffect(() => {
    const onVisibility = () => {
      previous.current = null
      applyLevels()
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      settings.muted = true
      applyLevels()
    }
  }, [])

  useEffect(() => {
    if (previous.current && !document.hidden) playChange(previous.current, game)
    previous.current = document.hidden ? null : game
  }, [game])
}
