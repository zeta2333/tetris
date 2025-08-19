import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import type { GameState, Animation } from '@/types/game'
import { GameStatus, Direction, RotationDirection, AnimationType, SoundType } from '@/types/game'
import { GameEngine } from '@/game/GameEngine'
import { useSound } from '@/composables/useSound'
import { useParticles } from '@/composables/useParticles'
import { PerformanceMonitor } from '@/utils/performance'

export const useGameStore = defineStore('game', () => {
  // 游戏引擎实例
  const gameEngine = new GameEngine()

  // 音效、粒子系统和性能监控
  const soundSystem = useSound()
  const particleSystem = useParticles()
  const performanceMonitor = new PerformanceMonitor()

  // 响应式状态
  const gameState = ref<GameState>(gameEngine.getState())
  const isGameRunning = ref(false)
  const gameTimer = ref<number | null>(null)
  const lastUpdateTime = ref(0)

  // 动画和特效
  const animations = ref<Animation[]>([])

  // 音效控制（从音效系统获取，保持响应性）
  const soundEnabled = soundSystem.soundEnabled
  const musicEnabled = soundSystem.musicEnabled
  const volume = soundSystem.volume

  // 计算属性
  const currentSpeed = computed(() => {
    // 使用响应式的gameState来计算当前速度
    const linesCleared = gameState.value.stats.lines
    const speedIncrease = Math.floor(linesCleared / 10) * 80 // speedIncrement = 80
    return Math.max(50, 1000 - speedIncrease) // initialSpeed = 1000
  })
  const speedLevel = computed(() => {
    // 使用响应式的gameState来计算速度等级
    return Math.floor(gameState.value.stats.lines / 10) + 1
  })
  const isPlaying = computed(() => gameState.value.status === GameStatus.PLAYING)
  const isPaused = computed(() => gameState.value.status === GameStatus.PAUSED)
  const isGameOver = computed(() => gameState.value.status === GameStatus.GAME_OVER)
  const particles = computed(() => particleSystem.particles.value)

  // 格式化时间显示
  const formattedTime = computed(() => {
    const time = gameState.value.stats.time
    const minutes = Math.floor(time / 60)
    const seconds = time % 60
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
  })

  // 游戏循环
  function gameLoop() {
    if (!isGameRunning.value || gameState.value.status !== GameStatus.PLAYING) {
      return
    }

    const currentTime = Date.now()
    
    // 更新游戏时间
    if (lastUpdateTime.value > 0) {
      const deltaTime = currentTime - lastUpdateTime.value
      gameState.value.stats.time += Math.floor(deltaTime / 1000)
    }
    lastUpdateTime.value = currentTime

    // 自动下落
    if (gameState.value.currentTetromino) {
      gameEngine.moveTetromino(Direction.DOWN)
      gameState.value = gameEngine.getState()
    }

    // 更新动画
    updateAnimations()
    updateParticles()

    // 更新性能监控
    performanceMonitor.updateFPS()

    // 清理过多的粒子以防止性能问题
    if (particleSystem.particles.value.length > 100) {
      particleSystem.particles.value = particleSystem.particles.value.slice(-50)
    }

    // 性能检查：如果性能不佳，减少特效
    if (!performanceMonitor.isPerformanceGood()) {
      // 清理更多粒子
      if (particleSystem.particles.value.length > 50) {
        particleSystem.particles.value = particleSystem.particles.value.slice(-25)
      }
      // 清理更多动画
      if (animations.value.length > 10) {
        animations.value = animations.value.slice(-5)
      }
    }

    // 设置下一次循环，确保使用最新的速度
    const nextSpeed = currentSpeed.value
    gameTimer.value = setTimeout(gameLoop, nextSpeed)
  }

  // 开始游戏
  function startGame() {
    gameEngine.startGame()
    gameState.value = gameEngine.getState()
    isGameRunning.value = true
    lastUpdateTime.value = Date.now()
    gameLoop()
    soundSystem.playSound(SoundType.MOVE)
    soundSystem.initAudioContext() // 初始化音频上下文
  }

  // 暂停游戏
  function pauseGame() {
    if (isPlaying.value) {
      gameEngine.pauseGame()
      gameState.value = gameEngine.getState()
      isGameRunning.value = false
      if (gameTimer.value) {
        clearTimeout(gameTimer.value)
        gameTimer.value = null
      }
    }
  }

  // 继续游戏
  function resumeGame() {
    if (isPaused.value) {
      gameEngine.resumeGame()
      gameState.value = gameEngine.getState()
      isGameRunning.value = true
      lastUpdateTime.value = Date.now()
      gameLoop()
    }
  }

  // 重新开始游戏
  function resetGame() {
    isGameRunning.value = false
    if (gameTimer.value) {
      clearTimeout(gameTimer.value)
      gameTimer.value = null
    }
    
    gameEngine.resetGame()
    gameState.value = gameEngine.getState()
    animations.value = []
    particleSystem.clearParticles()
    lastUpdateTime.value = 0
  }

  // 移动方块
  function moveTetromino(direction: Direction) {
    if (isPlaying.value) {
      const moved = gameEngine.moveTetromino(direction)
      gameState.value = gameEngine.getState()
      
      if (moved) {
        soundSystem.playSound(SoundType.MOVE)
        addAnimation({
          type: AnimationType.MOVE,
          duration: 100,
          startTime: Date.now(),
          data: { direction }
        })
      }
    }
  }

  // 旋转方块
  function rotateTetromino(direction: RotationDirection = RotationDirection.CLOCKWISE) {
    if (isPlaying.value) {
      const rotated = gameEngine.rotateTetromino(direction)
      gameState.value = gameEngine.getState()

      if (rotated) {
        soundSystem.playSound(SoundType.ROTATE)
        addAnimation({
          type: AnimationType.ROTATE,
          duration: 200,
          startTime: Date.now(),
          data: { direction }
        })
      }
    }
  }

  // 水平翻转方块
  function flipTetromino() {
    if (isPlaying.value) {
      const flipped = gameEngine.flipTetromino()
      gameState.value = gameEngine.getState()

      if (flipped) {
        soundSystem.playSound(SoundType.ROTATE) // 使用旋转音效
        addAnimation({
          type: AnimationType.ROTATE,
          duration: 200,
          startTime: Date.now(),
          data: { direction: 'flip' }
        })
      }
    }
  }

  // 快速下落
  function dropTetromino() {
    if (isPlaying.value) {
      gameEngine.dropTetromino()
      gameState.value = gameEngine.getState()
      soundSystem.playSound(SoundType.DROP)

      addAnimation({
        type: AnimationType.DROP,
        duration: 300,
        startTime: Date.now()
      })
    }
  }



  // 动画管理
  function addAnimation(animation: Animation) {
    animations.value.push(animation)
  }

  function updateAnimations() {
    const currentTime = Date.now()
    animations.value = animations.value.filter(animation => {
      return currentTime - animation.startTime < animation.duration
    })

    // 限制动画数量，防止累积过多
    if (animations.value.length > 20) {
      animations.value = animations.value.slice(-10)
    }
  }

  // 粒子效果管理
  function addParticles(x: number, y: number, count: number = 10, color: string = '#ffffff') {
    particleSystem.addParticles(x, y, count, { color })
  }

  function updateParticles() {
    // 手动更新粒子系统，避免双重动画循环
    particleSystem.updateParticles()
  }

  // 音效播放
  function playSound(type: SoundType) {
    soundSystem.playSound(type)
  }

  // 设置音效
  function setSoundEnabled(enabled: boolean) {
    soundSystem.setSoundEnabled(enabled)
  }

  // 切换音效
  function toggleSound() {
    soundSystem.setSoundEnabled(!soundEnabled.value)
  }

  function setMusicEnabled(enabled: boolean) {
    soundSystem.setMusicEnabled(enabled)
  }

  function setVolume(newVolume: number) {
    soundSystem.setVolume(newVolume)
  }

  // 监听游戏状态变化
  watch(() => gameState.value.status, (newStatus, oldStatus) => {
    if (newStatus === GameStatus.GAME_OVER && oldStatus === GameStatus.PLAYING) {
      isGameRunning.value = false
      if (gameTimer.value) {
        clearTimeout(gameTimer.value)
        gameTimer.value = null
      }
      soundSystem.playSound(SoundType.GAME_OVER)
    }
  })

  // 监听速度等级变化
  let previousSpeedLevel = 1
  watch(() => speedLevel.value, (newSpeedLevel) => {
    if (newSpeedLevel > previousSpeedLevel && isPlaying.value) {
      soundSystem.playSound(SoundType.LEVEL_UP)
      addAnimation({
        type: AnimationType.LEVEL_UP,
        duration: 1000,
        startTime: Date.now(),
        data: { level: newSpeedLevel }
      })
    }
    previousSpeedLevel = newSpeedLevel
  })

  // 监听行数变化，触发特效
  watch(() => gameState.value.stats.lines, (newLines, oldLines) => {
    if (newLines > oldLines) {
      const linesCleared = newLines - oldLines

      if (linesCleared >= 4) {
        // 四连消特效
        soundSystem.playSpecialEffect('tetris')
        particleSystem.addRainbowEffect(200, 300)
      } else if (linesCleared >= 2) {
        // 多行消除特效
        soundSystem.playSpecialEffect('combo')
        particleSystem.addExplosion(200, 300, '#ffd700')
      } else {
        // 单行消除
        soundSystem.playSound(SoundType.CLEAR_LINE)
        particleSystem.addLineClearEffect(0, 10, 25)
      }
    }
  })

  // 监听等级变化
  watch(() => gameState.value.stats.level, (newLevel, oldLevel) => {
    if (newLevel > oldLevel) {
      soundSystem.playSound(SoundType.LEVEL_UP)
      particleSystem.addStarEffect(200, 300, 8)
    }
  })

  return {
    // 状态
    gameState,
    isGameRunning,
    animations,
    particles,
    soundEnabled,
    musicEnabled,
    volume,
    
    // 计算属性
    currentSpeed,
    speedLevel,
    isPlaying,
    isPaused,
    isGameOver,
    formattedTime,
    
    // 方法
    startGame,
    pauseGame,
    resumeGame,
    resetGame,
    moveTetromino,
    rotateTetromino,
    flipTetromino,
    dropTetromino,
    addAnimation,
    addParticles,
    playSound,
    setSoundEnabled,
    toggleSound,
    setMusicEnabled,
    setVolume
  }
})
