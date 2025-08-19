import { ref, computed } from 'vue'
import { SoundType } from '@/types/game'

// 音效配置
const SOUND_CONFIG = {
  [SoundType.MOVE]: {
    frequency: 440,
    duration: 80,
    type: 'sine' as OscillatorType
  },
  [SoundType.ROTATE]: {
    frequency: 300,
    duration: 100,
    type: 'sine' as OscillatorType
  },
  [SoundType.DROP]: {
    frequency: 150,
    duration: 200,
    type: 'sawtooth' as OscillatorType
  },
  [SoundType.CLEAR_LINE]: {
    frequency: 400,
    duration: 300,
    type: 'sine' as OscillatorType
  },
  [SoundType.LEVEL_UP]: {
    frequency: 500,
    duration: 500,
    type: 'sine' as OscillatorType
  },
  [SoundType.GAME_OVER]: {
    frequency: 100,
    duration: 1000,
    type: 'sawtooth' as OscillatorType
  },
  [SoundType.HOLD]: {
    frequency: 250,
    duration: 150,
    type: 'triangle' as OscillatorType
  }
}

// 全局音效状态（单例模式）
const soundEnabled = ref(true)
const musicEnabled = ref(true)
const volume = ref(0.3)
const audioContext = ref<AudioContext | null>(null)

export function useSound() {

  // 初始化音频上下文
  const initAudioContext = () => {
    if (!audioContext.value) {
      audioContext.value = new (window.AudioContext || (window as any).webkitAudioContext)()
    }
    return audioContext.value
  }

  // 播放音效
  const playSound = (type: SoundType) => {
    if (!soundEnabled.value) return

    try {
      const ctx = initAudioContext()
      if (!ctx) return

      const config = SOUND_CONFIG[type]

      if (type === SoundType.MOVE || type === SoundType.DROP) {
        // 特殊处理移动和DROP音效，使用更柔和的音调
        playMoveSound(ctx, type === SoundType.DROP)
      } else {
        const oscillator = ctx.createOscillator()
        const gainNode = ctx.createGain()

        oscillator.connect(gainNode)
        gainNode.connect(ctx.destination)

        oscillator.type = config.type
        oscillator.frequency.setValueAtTime(config.frequency, ctx.currentTime)

        // 音量包络
        gainNode.gain.setValueAtTime(0, ctx.currentTime)
        gainNode.gain.linearRampToValueAtTime(volume.value, ctx.currentTime + 0.01)
        gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + config.duration / 1000)

        oscillator.start(ctx.currentTime)
        oscillator.stop(ctx.currentTime + config.duration / 1000)

        // 特殊音效处理
        if (type === SoundType.CLEAR_LINE) {
          // 添加和声
          setTimeout(() => {
            playHarmony(config.frequency * 1.25, config.duration * 0.8)
          }, 50)
        } else if (type === SoundType.LEVEL_UP) {
          // 播放上升音阶
          playAscendingScale()
        }
      }
    } catch (error) {
      console.warn('Failed to play sound:', error)
    }
  }

  // 播放移动音效
  const playMoveSound = (ctx: AudioContext, isDrop: boolean = false) => {
    const oscillator = ctx.createOscillator()
    const gainNode = ctx.createGain()
    const filterNode = ctx.createBiquadFilter()

    oscillator.connect(filterNode)
    filterNode.connect(gainNode)
    gainNode.connect(ctx.destination)

    // 使用更柔和的音调
    oscillator.type = 'sine'

    if (isDrop) {
      // DROP音效：稍微低一点的音调，持续时间稍长
      oscillator.frequency.setValueAtTime(493.88, ctx.currentTime) // B4音符
      oscillator.frequency.exponentialRampToValueAtTime(440.00, ctx.currentTime + 0.08) // A4音符
    } else {
      // 移动音效
      oscillator.frequency.setValueAtTime(523.25, ctx.currentTime) // C5音符
      oscillator.frequency.exponentialRampToValueAtTime(493.88, ctx.currentTime + 0.05) // B4音符
    }

    // 添加低通滤波器使音效更柔和
    filterNode.type = 'lowpass'
    filterNode.frequency.setValueAtTime(2000, ctx.currentTime)
    filterNode.Q.setValueAtTime(1, ctx.currentTime)

    // 柔和的音量包络
    const duration = isDrop ? 0.12 : 0.08
    gainNode.gain.setValueAtTime(0, ctx.currentTime)
    gainNode.gain.linearRampToValueAtTime(volume.value * 0.3, ctx.currentTime + 0.01)
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration)

    oscillator.start(ctx.currentTime)
    oscillator.stop(ctx.currentTime + duration)
  }

  // 播放和声
  const playHarmony = (frequency: number, duration: number) => {
    if (!soundEnabled.value) return

    try {
      const ctx = initAudioContext()
      if (!ctx) return

      const oscillator = ctx.createOscillator()
      const gainNode = ctx.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(ctx.destination)

      oscillator.type = 'sine'
      oscillator.frequency.setValueAtTime(frequency, ctx.currentTime)

      gainNode.gain.setValueAtTime(0, ctx.currentTime)
      gainNode.gain.linearRampToValueAtTime(volume.value * 0.5, ctx.currentTime + 0.01)
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration / 1000)

      oscillator.start(ctx.currentTime)
      oscillator.stop(ctx.currentTime + duration / 1000)
    } catch (error) {
      console.warn('Failed to play harmony:', error)
    }
  }

  // 播放上升音阶
  const playAscendingScale = () => {
    if (!soundEnabled.value) return

    const notes = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88, 523.25] // C大调音阶
    
    notes.forEach((frequency, index) => {
      setTimeout(() => {
        playHarmony(frequency, 200)
      }, index * 100)
    })
  }

  // 播放背景音乐（简单的循环旋律）
  const playBackgroundMusic = () => {
    if (!musicEnabled.value) return

    const melody = [
      { frequency: 261.63, duration: 400 }, // C
      { frequency: 293.66, duration: 400 }, // D
      { frequency: 329.63, duration: 400 }, // E
      { frequency: 261.63, duration: 400 }, // C
      { frequency: 329.63, duration: 400 }, // E
      { frequency: 293.66, duration: 400 }, // D
      { frequency: 261.63, duration: 800 }, // C
    ]

    let currentNote = 0
    
    const playNextNote = () => {
      if (!musicEnabled.value) return

      const note = melody[currentNote]
      playMelodyNote(note.frequency, note.duration)
      
      currentNote = (currentNote + 1) % melody.length
      setTimeout(playNextNote, note.duration + 100)
    }

    playNextNote()
  }

  // 播放旋律音符
  const playMelodyNote = (frequency: number, duration: number) => {
    try {
      const ctx = initAudioContext()
      if (!ctx) return

      const oscillator = ctx.createOscillator()
      const gainNode = ctx.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(ctx.destination)

      oscillator.type = 'sine'
      oscillator.frequency.setValueAtTime(frequency, ctx.currentTime)

      gainNode.gain.setValueAtTime(0, ctx.currentTime)
      gainNode.gain.linearRampToValueAtTime(volume.value * 0.1, ctx.currentTime + 0.01)
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration / 1000)

      oscillator.start(ctx.currentTime)
      oscillator.stop(ctx.currentTime + duration / 1000)
    } catch (error) {
      console.warn('Failed to play melody note:', error)
    }
  }

  // 震动效果（如果支持）
  const vibrate = (pattern: number | number[]) => {
    if ('vibrate' in navigator) {
      navigator.vibrate(pattern)
    }
  }

  // 设置音效开关
  const setSoundEnabled = (enabled: boolean) => {
    soundEnabled.value = enabled
  }

  // 设置音乐开关
  const setMusicEnabled = (enabled: boolean) => {
    musicEnabled.value = enabled
    if (!enabled && audioContext.value) {
      // 停止所有音频
      audioContext.value.suspend()
    } else if (enabled && audioContext.value) {
      audioContext.value.resume()
    }
  }

  // 设置音量
  const setVolume = (newVolume: number) => {
    volume.value = Math.max(0, Math.min(1, newVolume))
  }

  // 播放特殊效果音
  const playSpecialEffect = (type: 'tetris' | 'combo' | 'perfect') => {
    switch (type) {
      case 'tetris':
        // 播放四连消特效音
        playSound(SoundType.CLEAR_LINE)
        setTimeout(() => playHarmony(500, 300), 100)
        setTimeout(() => playHarmony(600, 300), 200)
        vibrate([100, 50, 100, 50, 200])
        break
      case 'combo':
        // 播放连击音效
        playAscendingScale()
        vibrate([50, 50, 50, 50, 50])
        break
      case 'perfect':
        // 播放完美清除音效
        playSound(SoundType.LEVEL_UP)
        setTimeout(() => playAscendingScale(), 200)
        vibrate([200, 100, 200])
        break
    }
  }

  return {
    soundEnabled,
    musicEnabled,
    volume,
    playSound,
    playBackgroundMusic,
    playSpecialEffect,
    vibrate,
    setSoundEnabled,
    setMusicEnabled,
    setVolume,
    initAudioContext
  }
}
