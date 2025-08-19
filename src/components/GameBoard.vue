<template>
  <div class="game-board" ref="boardRef" :style="{ '--cell-size': cellSize + 'px' }">
    <!-- 游戏网格 -->
    <div class="board-grid">
      <div 
        v-for="(row, y) in displayBoard" 
        :key="y" 
        class="board-row"
      >
        <div 
          v-for="(cell, x) in row" 
          :key="x" 
          class="board-cell"
          :class="{
            'filled': cell > 0,
            'current-piece': isCurrentPiece(x, y),
            'ghost-piece': isGhostPiece(x, y),
            'clearing': isClearingLine(y)
          }"
          :style="getCellStyle(cell, x, y)"
        >
          <div class="cell-inner">
            <div class="cell-highlight"></div>
            <div class="cell-shadow"></div>
          </div>
        </div>
      </div>
    </div>

    <!-- 粒子效果 -->
    <div class="particles-container">
      <div 
        v-for="particle in particles" 
        :key="particle.id"
        class="particle"
        :style="getParticleStyle(particle)"
      ></div>
    </div>

    <!-- 连击效果 -->
    <div v-if="comboEffect" class="combo-effect">
      <span class="combo-text">{{ comboEffect.text }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { useGameStore } from '@/stores/game'
import { TETROMINO_COLORS } from '@/game/tetrominos'
import type { Particle } from '@/types/game'
import { Direction, TetrominoType } from '@/types/game'

const gameStore = useGameStore()
const boardRef = ref<HTMLElement>()

// 屏幕高度检测
const screenHeight = ref(window.innerHeight)
const isSmallScreen = computed(() => screenHeight.value < 800)

// 动态计算方块大小
const cellSize = computed(() => {
  // 计算可用高度（减去标题、间距、内边距等）
  const availableHeight = screenHeight.value - 180 // 减少预留空间，让方块更大
  const maxCellSize = Math.floor(availableHeight / 21) // 20行 + 1行缓冲

  // 提高最小和最大尺寸限制
  return Math.max(24, Math.min(36, maxCellSize))
})

// 计算属性
const gameState = computed(() => gameStore.gameState)
const particles = computed(() => gameStore.particles)

// 组合效果
const comboEffect = ref<{ text: string; timestamp: number } | null>(null)

// 创建显示用的游戏板（不包含当前方块，当前方块通过CSS类单独处理）
const displayBoard = computed(() => {
  // 只返回已固定的方块，当前方块通过isCurrentPiece函数和CSS类来显示
  return gameState.value.board.map(row => [...row])
})

// 计算幽灵方块位置
const ghostPosition = computed(() => {
  const current = gameState.value.currentTetromino
  if (!current) return null
  
  let ghostY = current.position.y
  
  // 模拟下落直到碰撞
  while (isValidPosition(current.position.x, ghostY + 1, current.matrix)) {
    ghostY++
  }
  
  return { x: current.position.x, y: ghostY }
})

// 检查位置是否有效
function isValidPosition(x: number, y: number, matrix: number[][]): boolean {
  for (let my = 0; my < matrix.length; my++) {
    for (let mx = 0; mx < matrix[my].length; mx++) {
      if (matrix[my][mx]) {
        const boardX = x + mx
        const boardY = y + my
        
        if (boardX < 0 || boardX >= gameState.value.config.boardWidth || 
            boardY >= gameState.value.config.boardHeight) {
          return false
        }
        
        if (boardY >= 0 && gameState.value.board[boardY][boardX]) {
          return false
        }
      }
    }
  }
  return true
}

// 检查是否是当前方块的位置
function isCurrentPiece(x: number, y: number): boolean {
  const current = gameState.value.currentTetromino
  if (!current) return false
  
  const relativeX = x - current.position.x
  const relativeY = y - current.position.y
  
  return relativeY >= 0 && relativeY < current.matrix.length &&
         relativeX >= 0 && relativeX < current.matrix[relativeY].length &&
         current.matrix[relativeY][relativeX] === 1
}

// 检查是否是幽灵方块的位置
function isGhostPiece(x: number, y: number): boolean {
  const current = gameState.value.currentTetromino
  const ghost = ghostPosition.value
  if (!current || !ghost || isCurrentPiece(x, y)) return false
  
  const relativeX = x - ghost.x
  const relativeY = y - ghost.y
  
  return relativeY >= 0 && relativeY < current.matrix.length &&
         relativeX >= 0 && relativeX < current.matrix[relativeY].length &&
         current.matrix[relativeY][relativeX] === 1
}

// 检查是否是正在清除的行
function isClearingLine(y: number): boolean {
  // 这里可以添加行清除动画的逻辑
  return false
}

// 获取单元格样式
function getCellStyle(cell: number, x: number, y: number) {
  let backgroundColor = 'transparent'
  let borderColor = 'rgba(255, 255, 255, 0.05)'
  let boxShadow = `inset 0 0 0 1px ${borderColor}`

  // 最优先检查当前方块 - 现在cell应该始终为0（因为displayBoard不包含当前方块）
  if (isCurrentPiece(x, y)) {
    // 当前方块 - 保持鲜艳的彩色
    const current = gameState.value.currentTetromino
    if (current) {
      backgroundColor = TETROMINO_COLORS[current.type]
      borderColor = 'rgba(255, 255, 255, 0.7)'
      boxShadow = `
        inset 0 0 0 2px rgba(255, 255, 255, 0.7),
        inset 0 2px 12px rgba(255, 255, 255, 0.6),
        inset 0 -2px 12px rgba(0, 0, 0, 0.6),
        0 0 30px ${TETROMINO_COLORS[current.type]}90,
        0 5px 20px rgba(0, 0, 0, 0.7)
      `
    }
    return { backgroundColor, borderColor, boxShadow }
  }

  // 检查幽灵方块
  if (isGhostPiece(x, y)) {
    const current = gameState.value.currentTetromino
    if (current) {
      backgroundColor = 'transparent'
      borderColor = TETROMINO_COLORS[current.type]
      boxShadow = `inset 0 0 0 2px ${borderColor}60`
    }
    return { backgroundColor, borderColor, boxShadow }
  }

  // 检查已固定的方块
  if (cell >= 2) {
    const tetrominoTypes = Object.values(TetrominoType)
    const typeIndex = cell - 2

    if (typeIndex >= 0 && typeIndex < tetrominoTypes.length) {
      const tetrominoType = tetrominoTypes[typeIndex]
      // 使用预定义的暗色调颜色
      const dimmedColors = {
        [TetrominoType.I]: '#1a3d4d', // 暗青色
        [TetrominoType.O]: '#4d4d1a', // 暗黄色
        [TetrominoType.T]: '#4d1a4d', // 暗紫色
        [TetrominoType.S]: '#1a4d1a', // 暗绿色
        [TetrominoType.Z]: '#4d1a1a', // 暗红色
        [TetrominoType.J]: '#1a1a4d', // 暗蓝色
        [TetrominoType.L]: '#4d2d1a'  // 暗橙色
      }
      backgroundColor = dimmedColors[tetrominoType] || '#3a3a4a'
      borderColor = 'rgba(255, 255, 255, 0.15)'
      boxShadow = `
        inset 0 0 0 1px rgba(255, 255, 255, 0.15),
        inset 0 1px 2px rgba(255, 255, 255, 0.08),
        inset 0 -1px 2px rgba(0, 0, 0, 0.2),
        0 1px 3px rgba(0, 0, 0, 0.3)
      `
    } else {
      // 默认已固定方块颜色
      backgroundColor = '#3a3a4a'
      borderColor = '#2a2a3a'
      boxShadow = `
        inset 0 0 0 1px ${borderColor},
        inset 0 1px 2px rgba(255, 255, 255, 0.05),
        0 1px 3px rgba(0, 0, 0, 0.3)
      `
    }
    return { backgroundColor, borderColor, boxShadow }
  }

  // 空格子 - 非常暗的背景
  backgroundColor = 'rgba(255, 255, 255, 0.02)'
  borderColor = 'rgba(255, 255, 255, 0.03)'
  boxShadow = `inset 0 0 0 1px ${borderColor}`

  return {
    backgroundColor,
    borderColor,
    boxShadow
  }
}

// 获取粒子样式
function getParticleStyle(particle: Particle) {
  const opacity = 1 - (particle.life / particle.maxLife)
  return {
    left: `${particle.x}px`,
    top: `${particle.y}px`,
    width: `${particle.size}px`,
    height: `${particle.size}px`,
    backgroundColor: particle.color,
    opacity: opacity.toString(),
    transform: `scale(${opacity})`
  }
}

// 监听游戏状态变化，触发特效
watch(() => gameState.value.stats.lines, (newLines, oldLines) => {
  if (newLines > oldLines) {
    const linesCleared = newLines - oldLines
    
    // 显示连击效果
    if (linesCleared >= 4) {
      comboEffect.value = { text: 'TETRIS!', timestamp: Date.now() }
    } else if (linesCleared >= 2) {
      comboEffect.value = { text: `${linesCleared} LINES!`, timestamp: Date.now() }
    }
    
    // 清除连击效果
    setTimeout(() => {
      comboEffect.value = null
    }, 2000)
    
    // 添加粒子效果
    if (boardRef.value) {
      const rect = boardRef.value.getBoundingClientRect()
      gameStore.addParticles(
        rect.width / 2, 
        rect.height / 2, 
        linesCleared * 5,
        '#ffd700'
      )
    }
  }
})

// 监听方块锁定，添加震动效果
watch(() => gameState.value.currentTetromino, (newTetromino, oldTetromino) => {
  if (oldTetromino && !newTetromino) {
    // 方块被锁定，添加震动效果
    if (boardRef.value) {
      boardRef.value.classList.add('shake')
      setTimeout(() => {
        boardRef.value?.classList.remove('shake')
      }, 200)
    }
  }
})

// 窗口大小变化监听
function handleResize() {
  screenHeight.value = window.innerHeight
}

onMounted(() => {
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
.game-board {
  position: relative;
  background: rgba(0, 0, 0, 0.6);
  border-radius: 15px;
  padding: 25px;
  backdrop-filter: blur(15px);
  border: 2px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
  max-height: 100%;
  overflow: hidden;
}

.board-grid {
  display: grid;
  grid-template-rows: repeat(20, 1fr);
  gap: 1px;
  background: rgba(0, 0, 0, 0.4);
  border-radius: 5px;
  overflow: hidden;
}

.board-row {
  display: grid;
  grid-template-columns: repeat(10, 1fr);
  gap: 1px;
}

.board-cell {
  width: var(--cell-size, 28px);
  height: var(--cell-size, 28px);
  position: relative;
  transition: all 0.1s ease;
  border: 1px solid transparent;
  border-radius: 3px;
}

.board-cell.filled {
  background: linear-gradient(135deg, #4a5568 0%, #2d3748 100%);
}

.board-cell.current-piece {
  animation: pulse 0.5s ease-in-out infinite alternate;
}

.board-cell.ghost-piece {
  border-style: dashed;
  opacity: 0.5;
}

.board-cell.clearing {
  animation: clearLine 0.5s ease-in-out;
}

.cell-inner {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
}

.cell-highlight {
  position: absolute;
  top: 1px;
  left: 1px;
  right: 1px;
  height: 30%;
  background: linear-gradient(to bottom, rgba(255, 255, 255, 0.3), transparent);
  border-radius: 2px 2px 0 0;
}

.cell-shadow {
  position: absolute;
  bottom: 1px;
  left: 1px;
  right: 1px;
  height: 30%;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.3), transparent);
  border-radius: 0 0 2px 2px;
}

/* 粒子效果 */
.particles-container {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  overflow: hidden;
}

.particle {
  position: absolute;
  border-radius: 50%;
  pointer-events: none;
  animation: particleFloat 2s ease-out forwards;
}

/* 连击效果 */
.combo-effect {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
  z-index: 10;
}

.combo-text {
  font-size: 2rem;
  font-weight: bold;
  color: #ffd700;
  text-shadow: 0 0 10px #ffd700, 0 0 20px #ffd700;
  animation: comboAnimation 2s ease-out forwards;
}

/* 动画 */
@keyframes pulse {
  from { transform: scale(1); }
  to { transform: scale(1.05); }
}

@keyframes clearLine {
  0% { opacity: 1; transform: scaleX(1); }
  50% { opacity: 0.5; transform: scaleX(1.1); }
  100% { opacity: 0; transform: scaleX(0); }
}

@keyframes particleFloat {
  0% {
    transform: translateY(0) rotate(0deg);
    opacity: 1;
  }
  100% {
    transform: translateY(-100px) rotate(360deg);
    opacity: 0;
  }
}

@keyframes comboAnimation {
  0% {
    transform: translate(-50%, -50%) scale(0);
    opacity: 0;
  }
  20% {
    transform: translate(-50%, -50%) scale(1.2);
    opacity: 1;
  }
  80% {
    transform: translate(-50%, -50%) scale(1);
    opacity: 1;
  }
  100% {
    transform: translate(-50%, -50%) scale(0.8);
    opacity: 0;
  }
}

.shake {
  animation: shake 0.2s ease-in-out;
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-2px); }
  75% { transform: translateX(2px); }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .board-cell {
    width: 20px;
    height: 20px;
  }
  
  .combo-text {
    font-size: 1.5rem;
  }
}

@media (max-width: 480px) {
  .board-cell {
    width: 18px;
    height: 18px;
  }
  
  .game-board {
    padding: 15px;
  }
}
</style>
