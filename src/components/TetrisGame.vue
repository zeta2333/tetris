<template>
  <div class="tetris-game" ref="gameContainer">
    <!-- 统一控制面板 -->
    <ControlPanel />

    <!-- 游戏标题 -->
    <div class="game-header">
      <h1 class="game-title">
        <span class="title-text">{{ t('title') }}</span>
        <div class="title-glow"></div>
      </h1>
    </div>

    <!-- 主游戏区域 -->
    <div class="game-container">
      <!-- 左侧游戏板 -->
      <div class="game-board-container">
        <GameBoard />

        <!-- 游戏覆盖层 -->
        <div v-if="!isPlaying" class="game-overlay">
          <div class="overlay-content">
            <div v-if="gameState.status === 'idle'" class="start-screen">
              <h2>Ready to Play?</h2>
              <button @click="startGame" class="start-button">
                {{ t('startGame') }}
              </button>
            </div>

            <div v-else-if="gameState.status === 'paused'" class="pause-screen">
              <h2>{{ t('paused') }}</h2>
              <button @click="resumeGame" class="resume-button">
                {{ t('resume') }}
              </button>
            </div>

            <div v-else-if="gameState.status === 'game_over'" class="game-over-screen">
              <h2>{{ t('gameOver') }}</h2>
              <div class="final-score">
                <p>{{ t('score') }}: {{ formatNumber(gameState.stats.score) }}</p>
                <p>{{ t('level') }}: {{ gameState.stats.level }}</p>
                <p>{{ t('lines') }}: {{ gameState.stats.lines }}</p>
              </div>
              <button @click="resetGame" class="restart-button">
                {{ t('startGame') }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧信息面板 -->
      <div class="info-panel" v-show="isPlaying || gameState.status === 'paused'">
        <!-- 下一个方块预览 -->
        <div class="next-section">
          <h3>{{ t('next') }}</h3>
          <div class="next-previews">
            <TetrominoPreview
              v-for="(type, index) in gameState.nextTetrominos"
              :key="index"
              :type="type"
              :size="index === 0 ? 3 : 2.2"
              :class="{ 'next-primary': index === 0 }"
            />
          </div>
        </div>

        <!-- 游戏统计 -->
        <div class="stats-section">
          <div class="stat-item">
            <span class="stat-label">{{ t('score') }}</span>
            <span class="stat-value">{{ formatNumber(gameState.stats.score) }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">{{ t('level') }}</span>
            <span class="stat-value">{{ gameState.stats.level }}</span>
          </div>
          <div class="stat-item speed-item">
            <span class="stat-label">{{ t('speed') }}</span>
            <span class="stat-value speed-value" :class="{ 'speed-up': speedLevel > 1 }">{{ speedLevel }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">{{ t('lines') }}</span>
            <span class="stat-value">{{ gameState.stats.lines }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">{{ t('time') }}</span>
            <span class="stat-value">{{ formattedTime }}</span>
          </div>
        </div>

        <!-- 控制按钮 -->
        <div class="controls-section">
          <button
            v-if="isPlaying"
            @click="pauseGame"
            class="control-button pause-btn"
          >
            ⏸ {{ t('pause') }}
          </button>
          <button
            @click="resetGame"
            class="control-button reset-btn"
          >
            🔄 {{ t('restart') }}
          </button>
        </div>
      </div>
    </div>

    <!-- 移动端控制按钮 -->
    <div class="mobile-controls" v-if="isMobile">
      <div class="control-row">
        <button @click="rotateTetromino()" class="mobile-btn rotate-btn">↻</button>
        <button @click="flipTetromino" class="mobile-btn flip-btn">⇄</button>
        <button @click="dropTetromino" class="mobile-btn drop-btn">{{ t('mobile.drop') }}</button>
      </div>
      <div class="control-row">
        <button @click="moveTetromino('left')" class="mobile-btn move-btn">←</button>
        <button @click="moveTetromino('down')" class="mobile-btn move-btn">↓</button>
        <button @click="moveTetromino('right')" class="mobile-btn move-btn">→</button>
      </div>
    </div>



    <!-- 欢迎弹窗 -->
    <div v-if="showWelcomeHelp" class="welcome-overlay" @click="closeWelcomeHelp">
      <div class="welcome-modal" @click.stop>
        <div class="welcome-header">
          <h2>{{ t('welcome.title') }}</h2>
          <button @click="closeWelcomeHelp" class="close-btn">×</button>
        </div>

        <div class="welcome-content">
          <div class="welcome-section">
            <h3>{{ t('welcome.gameGoal') }}</h3>
            <p>{{ t('welcome.gameGoalDesc') }}</p>
          </div>

          <div class="welcome-section">
            <h3>{{ t('welcome.controls') }}</h3>
            <div class="key-grid">
              <div class="key-item">
                <span class="key">←→↓</span>
                <span class="desc">{{ t('keyboardHelp.actions.moveLeft') }}/{{ t('keyboardHelp.actions.moveRight') }}/{{ t('keyboardHelp.actions.moveDown') }}</span>
              </div>
              <div class="key-item">
                <span class="key">↑</span>
                <span class="desc">{{ t('keyboardHelp.actions.rotate') }}</span>
              </div>
              <div class="key-item">
                <span class="key">Q / E</span>
                <span class="desc">{{ t('keyboardHelp.actions.flipHorizontal') }}</span>
              </div>
              <div class="key-item">
                <span class="key">{{ currentLanguage === 'zh' ? '空格' : 'Space' }}</span>
                <span class="desc">{{ t('keyboardHelp.actions.drop') }}</span>
              </div>
              <div class="key-item">
                <span class="key">P</span>
                <span class="desc">{{ t('keyboardHelp.actions.pause') }}</span>
              </div>
              <div class="key-item">
                <span class="key">R</span>
                <span class="desc">{{ t('keyboardHelp.actions.restart') }}</span>
              </div>
            </div>
          </div>

          <div class="welcome-section">
            <h3>{{ t('welcome.tips') }}</h3>
            <ul>
              <li v-for="tip in t('welcome.tipsList')" :key="tip">{{ tip }}</li>
            </ul>
          </div>
        </div>

        <div class="welcome-footer">
          <button @click="closeWelcomeHelp" class="start-btn">{{ t('welcome.startButton') }}</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { useGameStore } from '@/stores/game'
import { Direction, RotationDirection } from '@/types/game'
import { useKeyboard } from '@/composables/useKeyboard'
import { useTouch } from '@/composables/useTouch'
import { t, currentLanguage, initLanguage } from '@/i18n'
import GameBoard from './GameBoard.vue'
import TetrominoPreview from './TetrominoPreview.vue'
import ControlPanel from './ControlPanel.vue'

const gameStore = useGameStore()
const gameContainer = ref<HTMLElement>()

// 欢迎弹窗状态
const showWelcomeHelp = ref(false)

// 控制系统
const keyboard = useKeyboard()
const touch = useTouch()

// 计算属性
const gameState = computed(() => gameStore.gameState)
const isPlaying = computed(() => gameStore.isPlaying)
const formattedTime = computed(() => gameStore.formattedTime)
const speedLevel = computed(() => gameStore.speedLevel)
const soundEnabled = computed(() => gameStore.soundEnabled)

// 检测移动端
const isMobile = computed(() => {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || touch.isTouchDevice()
})

// 格式化数字显示
function formatNumber(num: number): string {
  return num.toLocaleString()
}

// 游戏控制方法
const startGame = () => gameStore.startGame()
const pauseGame = () => gameStore.pauseGame()
const resumeGame = () => gameStore.resumeGame()
const resetGame = () => gameStore.resetGame()
const moveTetromino = (direction: string) => gameStore.moveTetromino(direction as Direction)
const rotateTetromino = () => gameStore.rotateTetromino(RotationDirection.CLOCKWISE)
const flipTetromino = () => gameStore.flipTetromino()
const dropTetromino = () => gameStore.dropTetromino()


// 检查是否首次访问
function checkFirstVisit() {
  const hasVisited = localStorage.getItem('tetris-visited')
  if (!hasVisited) {
    showWelcomeHelp.value = true
    localStorage.setItem('tetris-visited', 'true')
  }
}

// 关闭欢迎弹窗
function closeWelcomeHelp() {
  showWelcomeHelp.value = false
}

// 设置控制系统
function setupControls() {
  // 键盘控制
  keyboard.registerHandler('moveLeft', () => {
    if (isPlaying.value) moveTetromino('left')
  })

  keyboard.registerHandler('moveRight', () => {
    if (isPlaying.value) moveTetromino('right')
  })

  keyboard.registerHandler('moveDown', () => {
    if (isPlaying.value) moveTetromino('down')
  })

  keyboard.registerHandler('rotate', () => {
    if (isPlaying.value) rotateTetromino()
  })

  keyboard.registerHandler('flip', () => {
    if (isPlaying.value) flipTetromino()
  })

  keyboard.registerHandler('drop', () => {
    if (isPlaying.value) dropTetromino()
  })

  keyboard.registerHandler('pause', () => {
    if (isPlaying.value) {
      pauseGame()
    } else if (gameState.value.status === 'paused') {
      resumeGame()
    } else if (gameState.value.status === 'idle') {
      startGame()
    } else if (gameState.value.status === 'game_over') {
      resetGame()
    }
  })

  keyboard.registerHandler('restart', () => {
    resetGame()
  })

  // 触摸控制
  touch.registerHandler('swipeleft', () => {
    if (isPlaying.value) moveTetromino('left')
  })

  touch.registerHandler('swiperight', () => {
    if (isPlaying.value) moveTetromino('right')
  })

  touch.registerHandler('swipedown', () => {
    if (isPlaying.value) dropTetromino()
  })

  touch.registerHandler('swipeup', () => {
    if (isPlaying.value) rotateTetromino()
  })

  touch.registerHandler('tap', () => {
    if (isPlaying.value) {
      rotateTetromino()
    } else if (gameState.value.status === 'idle') {
      startGame()
    } else if (gameState.value.status === 'paused') {
      resumeGame()
    } else if (gameState.value.status === 'game_over') {
      resetGame()
    }
  })

  touch.registerHandler('doubletap', () => {
    if (isPlaying.value) flipTetromino()
  })

  touch.registerHandler('hold', () => {
    if (isPlaying.value) pauseGame()
  })
}

// 生命周期
onMounted(() => {
  // 初始化语言
  initLanguage()

  setupControls()

  // 绑定触摸事件到游戏容器
  if (gameContainer.value) {
    touch.bindToElement(gameContainer.value)
  }

  // 检查首次访问
  checkFirstVisit()
})

onUnmounted(() => {
  // 触摸事件会自动清理
})
</script>

<style scoped>
.tetris-game {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 12px;
  height: 100vh;
  color: white;
  max-width: 100vw;
  overflow: hidden;
  position: relative;
  box-sizing: border-box;
}

.tetris-game::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background:
    radial-gradient(circle at 30% 70%, rgba(255, 0, 255, 0.1) 0%, transparent 40%),
    radial-gradient(circle at 70% 30%, rgba(0, 255, 255, 0.1) 0%, transparent 40%);
  animation: gameGlow 10s ease-in-out infinite;
  pointer-events: none;
  z-index: -1;
}

@keyframes gameGlow {
  0%, 100% {
    opacity: 0.3;
    transform: scale(1);
  }
  50% {
    opacity: 0.6;
    transform: scale(1.1);
  }
}



/* 游戏标题 */
.game-header {
  position: relative;
  margin-bottom: 6px;
  width: 100%;
  text-align: center;
  flex-shrink: 0;
}

.game-title {
  position: relative;
  font-size: clamp(2rem, 6vw, 3.5rem);
  font-weight: bold;
  text-align: center;
  background: linear-gradient(45deg, #ff0080, #00ffff, #ff8000, #8000ff, #ffff00, #ff0080);
  background-size: 400% 400%;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  animation: neonGradient 4s ease-in-out infinite;
  filter: drop-shadow(0 0 10px rgba(255, 0, 128, 0.5))
          drop-shadow(0 0 20px rgba(0, 255, 255, 0.3))
          drop-shadow(0 0 30px rgba(255, 128, 0, 0.2));
}

@keyframes neonGradient {
  0%, 100% {
    background-position: 0% 50%;
    filter: drop-shadow(0 0 10px rgba(255, 0, 128, 0.8))
            drop-shadow(0 0 20px rgba(0, 255, 255, 0.5))
            drop-shadow(0 0 30px rgba(255, 128, 0, 0.3));
  }
  25% {
    background-position: 100% 50%;
    filter: drop-shadow(0 0 15px rgba(0, 255, 255, 0.8))
            drop-shadow(0 0 25px rgba(255, 128, 0, 0.5))
            drop-shadow(0 0 35px rgba(128, 0, 255, 0.3));
  }
  50% {
    background-position: 50% 100%;
    filter: drop-shadow(0 0 20px rgba(255, 128, 0, 0.8))
            drop-shadow(0 0 30px rgba(128, 0, 255, 0.5))
            drop-shadow(0 0 40px rgba(255, 255, 0, 0.3));
  }
  75% {
    background-position: 50% 0%;
    filter: drop-shadow(0 0 15px rgba(128, 0, 255, 0.8))
            drop-shadow(0 0 25px rgba(255, 255, 0, 0.5))
            drop-shadow(0 0 35px rgba(255, 0, 128, 0.3));
  }
}

.title-glow {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(45deg, #ff0080, #00ffff, #ff8000, #8000ff, #ffff00, #ff0080);
  background-size: 400% 400%;
  animation: neonGlow 4s ease-in-out infinite;
  filter: blur(30px);
  opacity: 0.6;
  z-index: -1;
}

@keyframes neonGlow {
  0%, 100% {
    background-position: 0% 50%;
    opacity: 0.4;
    transform: scale(1);
  }
  25% {
    background-position: 100% 50%;
    opacity: 0.7;
    transform: scale(1.05);
  }
  50% {
    background-position: 50% 100%;
    opacity: 0.8;
    transform: scale(1.1);
  }
  75% {
    background-position: 50% 0%;
    opacity: 0.6;
    transform: scale(1.05);
  }
}



/* 主游戏容器 */
.game-container {
  display: flex;
  gap: 30px;
  align-items: flex-start;
  justify-content: center;
  width: 100%;
  max-width: 1200px;
  flex: 1;
  min-height: 0;
  overflow: visible;
}

/* 游戏板容器 */
.game-board-container {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  flex: 0 0 auto;
  order: 1;
  max-height: 100%;
  overflow: hidden;
}

/* 右侧信息面板 */
.info-panel {
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 260px;
  max-width: 300px;
  flex: 0 0 auto;
  order: 2;
  height: fit-content;
  max-height: 100%;
  overflow: visible;
}

/* 简化控制面板 */
.simple-controls {
  display: flex;
  flex-direction: column;
  gap: 15px;
  min-width: 150px;
  max-width: 200px;
  flex: 0 0 auto;
  order: 2;
  align-items: center;
}

.simple-sound-btn {
  width: auto;
  min-width: 120px;
}

.next-section, .stats-section, .controls-section {
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.05) 100%);
  backdrop-filter: blur(15px);
  border-radius: 15px;
  padding: 18px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow:
    0 6px 24px rgba(0, 0, 0, 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.2),
    0 0 15px rgba(255, 255, 255, 0.1);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  flex-shrink: 0;
}

.next-section {
  padding: 16px 18px;
  min-height: 100px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
}

.next-section::before, .stats-section::before, .controls-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent);
  transition: left 0.5s ease;
}

.next-section:hover, .stats-section:hover, .controls-section:hover {
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.15) 0%, rgba(255, 255, 255, 0.08) 100%);
  transform: translateY(-3px);
  box-shadow:
    0 15px 50px rgba(0, 0, 0, 0.4),
    inset 0 1px 0 rgba(255, 255, 255, 0.3),
    0 0 30px rgba(255, 255, 255, 0.2);
  border-color: rgba(255, 255, 255, 0.3);
}

.next-section:hover::before, .stats-section:hover::before, .controls-section:hover::before {
  left: 100%;
}

.hold-section h3, .next-section h3 {
  text-align: center;
  margin-bottom: 12px;
  font-size: 1.1rem;
  font-weight: bold;
  color: #fff;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
}

.hold-preview {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.next-previews {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: 14px;
  flex-wrap: wrap;
  min-height: 50px;
  width: 100%;
}

.next-primary {
  transform: scale(1.15);
  opacity: 1;
  order: -1;
}

.next-previews > *:not(.next-primary) {
  opacity: 0.6;
  transform: scale(0.85);
}

/* 统计信息样式 */
.stat-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding: 10px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.15);
}

.stat-label {
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.8);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.stat-value {
  font-size: 1.2rem;
  font-weight: bold;
  color: #fff;
  text-shadow: 0 0 8px rgba(255, 255, 255, 0.3);
  transition: all 0.3s ease;
}

/* 速度等级特殊样式 */
.speed-item {
  position: relative;
}

.speed-value.speed-up {
  color: #ff6b6b;
  text-shadow:
    0 0 10px rgba(255, 107, 107, 0.6),
    0 0 20px rgba(255, 107, 107, 0.4),
    0 0 30px rgba(255, 107, 107, 0.2);
  animation: speedPulse 1s ease-in-out infinite alternate;
}

@keyframes speedPulse {
  from {
    transform: scale(1);
    text-shadow:
      0 0 10px rgba(255, 107, 107, 0.6),
      0 0 20px rgba(255, 107, 107, 0.4),
      0 0 30px rgba(255, 107, 107, 0.2);
  }
  to {
    transform: scale(1.05);
    text-shadow:
      0 0 15px rgba(255, 107, 107, 0.8),
      0 0 25px rgba(255, 107, 107, 0.6),
      0 0 35px rgba(255, 107, 107, 0.4);
  }
}



/* 游戏覆盖层 */
.game-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
  border-radius: 10px;
}

.overlay-content {
  text-align: center;
  color: white;
  padding: 40px;
  background: rgba(0, 0, 0, 0.1);
  border-radius: 20px;
  backdrop-filter: blur(15px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow:
    0 8px 32px rgba(0, 0, 0, 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.1);
}

.overlay-content h2 {
  font-size: 2.5rem;
  margin-bottom: 20px;
  background: linear-gradient(45deg, #ff0080, #00ffff, #ff8000, #8000ff);
  background-size: 300% 300%;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  animation: neonGradient 3s ease-in-out infinite;
  filter: drop-shadow(0 0 10px rgba(255, 0, 128, 0.6))
          drop-shadow(0 0 20px rgba(0, 255, 255, 0.4));
}

.final-score {
  margin: 20px 0;
  font-size: 1.2rem;
  line-height: 1.6;
}

.final-score p {
  margin: 5px 0;
}

/* 按钮样式 */
.start-button, .resume-button, .restart-button, .control-button {
  background: linear-gradient(45deg, #ff0080, #00ffff, #ff8000);
  background-size: 200% 200%;
  border: none;
  color: white;
  padding: 15px 30px;
  font-size: 1.1rem;
  font-weight: bold;
  border-radius: 30px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow:
    0 4px 15px rgba(0, 0, 0, 0.3),
    0 0 20px rgba(255, 0, 128, 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
  text-transform: uppercase;
  letter-spacing: 1px;
  position: relative;
  overflow: hidden;
  animation: buttonGlow 3s ease-in-out infinite;
}

@keyframes buttonGlow {
  0%, 100% {
    background-position: 0% 50%;
    box-shadow:
      0 4px 15px rgba(0, 0, 0, 0.3),
      0 0 20px rgba(255, 0, 128, 0.3),
      inset 0 1px 0 rgba(255, 255, 255, 0.2);
  }
  50% {
    background-position: 100% 50%;
    box-shadow:
      0 4px 15px rgba(0, 0, 0, 0.3),
      0 0 30px rgba(0, 255, 255, 0.4),
      inset 0 1px 0 rgba(255, 255, 255, 0.3);
  }
}

.start-button:hover, .resume-button:hover, .restart-button:hover, .control-button:hover {
  transform: translateY(-3px) scale(1.05);
  box-shadow:
    0 8px 25px rgba(0, 0, 0, 0.4),
    0 0 40px rgba(255, 128, 0, 0.5),
    inset 0 1px 0 rgba(255, 255, 255, 0.3);
  animation-duration: 1s;
}

.control-button {
  padding: 12px 24px;
  font-size: 1rem;
  margin-bottom: 12px;
  width: 100%;
}

.control-button.active {
  background: linear-gradient(45deg, #4ecdc4, #44a08d);
}

/* 移动端控制 */
.mobile-controls {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 10px;
  width: 100%;
  max-width: 350px;
  flex-shrink: 0;
}

.control-row {
  display: flex;
  gap: 10px;
  justify-content: center;
  flex-wrap: wrap;
}

.mobile-btn {
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.2) 0%, rgba(255, 255, 255, 0.1) 100%);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: white;
  padding: 15px 20px;
  font-size: 1.2rem;
  font-weight: bold;
  border-radius: 15px;
  cursor: pointer;
  transition: all 0.2s ease;
  min-width: 60px;
  backdrop-filter: blur(15px);
  box-shadow:
    0 4px 15px rgba(0, 0, 0, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.2),
    0 0 10px rgba(255, 255, 255, 0.1);
  position: relative;
  overflow: hidden;
}

.mobile-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  transition: left 0.3s ease;
}

.mobile-btn:active {
  transform: scale(0.95);
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.3) 0%, rgba(255, 255, 255, 0.2) 100%);
  box-shadow:
    0 2px 8px rgba(0, 0, 0, 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.3),
    0 0 15px rgba(255, 255, 255, 0.2);
}

.mobile-btn:active::before {
  left: 100%;
}



/* PC端优化 */
@media (min-width: 1024px) {
  .game-container {
    gap: 35px;
  }

  .info-panel {
    min-width: 280px;
    max-width: 320px;
    gap: 22px;
  }

  .tetris-game {
    gap: 12px;
    padding: 12px;
  }

  .next-section, .stats-section, .controls-section {
    padding: 20px;
  }

  .stat-label {
    font-size: 1rem;
  }

  .stat-value {
    font-size: 1.3rem;
  }
}

/* 全屏模式优化 */
@media (min-width: 1440px) {
  .game-container {
    gap: 45px;
    max-width: 1400px;
  }

  .info-panel {
    min-width: 300px;
    max-width: 350px;
    gap: 25px;
  }

  .next-section, .stats-section, .controls-section {
    padding: 22px;
    border-radius: 18px;
  }

  .stat-label {
    font-size: 1rem;
  }

  .stat-value {
    font-size: 1.4rem;
  }

  .control-button {
    padding: 12px 24px;
    font-size: 1rem;
  }
}

@media (max-width: 1024px) {
  .tetris-game {
    gap: 8px;
    padding: 8px;
  }

  .game-container {
    gap: 12px;
  }

  .info-panel {
    min-width: 160px;
    max-width: 200px;
    gap: 12px;
  }

  .hold-section, .next-section, .stats-section, .controls-section {
    padding: 12px;
  }
}

@media (max-width: 768px) {
  .tetris-game {
    gap: 6px;
    padding: 6px;
  }

  .game-header {
    margin-bottom: 6px;
  }

  .game-container {
    flex-direction: column;
    align-items: center;
    gap: 10px;
  }

  .game-board-container {
    order: 1;
  }

  .info-panel {
    order: 2;
    min-width: auto;
    width: 100%;
    max-width: 100%;
    display: grid;
    grid-template-columns: 1fr;
    grid-template-rows: auto auto auto;
    gap: 10px;
    max-height: 40vh;
    overflow-y: auto;
  }

  .simple-controls {
    order: 2;
    min-width: auto;
    width: 100%;
    max-width: 250px;
  }

  .next-section {
    grid-column: 1 / -1;
    grid-row: 1;
  }

  .next-previews {
    gap: 8px;
  }

  .stats-section {
    grid-column: 1;
    grid-row: 2;
  }

  .controls-section {
    grid-column: 1;
    grid-row: 3;
  }

  .keyboard-hints {
    display: none;
  }
}

@media (max-width: 480px) {
  .tetris-game {
    padding: 4px;
    gap: 4px;
  }



  .game-header {
    margin-bottom: 4px;
  }

  .game-container {
    gap: 8px;
  }

  .info-panel {
    gap: 8px;
    max-height: 35vh;
  }

  .next-section, .stats-section, .controls-section {
    padding: 10px;
    border-radius: 10px;
  }

  .simple-controls {
    max-width: 200px;
  }
}

@media (max-height: 800px) {
  .tetris-game {
    gap: 6px;
    padding: 6px;
  }

  .game-header {
    margin-bottom: 4px;
  }

  .game-title {
    font-size: clamp(1.2rem, 4vw, 2rem);
  }

  .game-container {
    gap: 12px;
  }

  .info-panel {
    gap: 10px;
    max-height: 60vh;
  }

  .next-section, .stats-section, .controls-section {
    padding: 10px;
  }

  .mobile-controls {
    margin-top: 8px;
    gap: 8px;
  }

  .keyboard-hints {
    margin-top: 8px;
    gap: 8px;
  }
}

@media (max-height: 600px) {
  .tetris-game {
    gap: 4px;
    padding: 4px;
  }

  .game-header {
    margin-bottom: 2px;
  }

  .game-title {
    font-size: clamp(1rem, 3vw, 1.5rem);
  }

  .game-container {
    gap: 8px;
  }

  .info-panel {
    gap: 6px;
    max-height: 50vh;
  }

  .next-section, .stats-section, .controls-section {
    padding: 8px;
    border-radius: 8px;
  }

  /* 移动端欢迎弹窗优化 */
  .welcome-modal {
    max-width: 95%;
    max-height: 90vh;
  }

  .welcome-header {
    padding: 20px 20px 15px;
  }

  .welcome-header h2 {
    font-size: 1.5rem;
  }

  .welcome-content {
    padding: 15px 20px;
  }

  .welcome-section h3 {
    font-size: 1.2rem;
  }

  .key-grid {
    grid-template-columns: 1fr;
    gap: 10px;
  }

  .welcome-footer {
    padding: 15px 20px 20px;
  }
}

/* 欢迎弹窗样式 */
.welcome-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  animation: fadeIn 0.3s ease;
}

.welcome-modal {
  background: linear-gradient(135deg, rgba(20, 20, 40, 0.95) 0%, rgba(40, 20, 60, 0.95) 100%);
  border-radius: 20px;
  border: 2px solid rgba(255, 255, 255, 0.2);
  box-shadow:
    0 20px 60px rgba(0, 0, 0, 0.5),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
  max-width: 600px;
  max-height: 80vh;
  width: 90%;
  overflow-y: auto;
  animation: slideIn 0.4s ease;
}

.welcome-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 25px 30px 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.welcome-header h2 {
  margin: 0;
  font-size: 1.8rem;
  background: linear-gradient(45deg, #ff0080, #00ffff, #ff8000);
  background-size: 200% 200%;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  animation: neonGradient 3s ease-in-out infinite;
}

.close-btn {
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.7);
  font-size: 2rem;
  cursor: pointer;
  padding: 0;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  color: white;
  transform: scale(1.1);
}

.welcome-content {
  padding: 20px 30px;
}

.welcome-section {
  margin-bottom: 25px;
}

.welcome-section h3 {
  margin: 0 0 15px 0;
  font-size: 1.3rem;
  color: #fff;
  text-shadow: 0 0 10px rgba(255, 255, 255, 0.3);
}

.welcome-section p {
  margin: 0 0 10px 0;
  color: rgba(255, 255, 255, 0.8);
  line-height: 1.6;
}

.welcome-section ul {
  margin: 0;
  padding-left: 20px;
  color: rgba(255, 255, 255, 0.8);
}

.welcome-section li {
  margin-bottom: 8px;
  line-height: 1.5;
}

.key-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
  margin-top: 15px;
}

.key-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.key {
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.2) 0%, rgba(255, 255, 255, 0.1) 100%);
  color: white;
  padding: 6px 12px;
  border-radius: 6px;
  font-family: 'Courier New', monospace;
  font-weight: bold;
  font-size: 0.9rem;
  min-width: 60px;
  text-align: center;
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.desc {
  color: rgba(255, 255, 255, 0.9);
  font-size: 0.95rem;
}

.welcome-footer {
  padding: 20px 30px 25px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  text-align: center;
}

.start-btn {
  background: linear-gradient(45deg, #ff0080, #00ffff, #ff8000);
  background-size: 200% 200%;
  border: none;
  color: white;
  padding: 15px 40px;
  border-radius: 25px;
  font-size: 1.1rem;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
  animation: neonGradient 3s ease-in-out infinite;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
}

.start-btn:hover {
  transform: translateY(-2px) scale(1.05);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.4);
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(-50px) scale(0.9);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}
</style>
