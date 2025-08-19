<template>
  <div class="tetromino-preview" :style="containerStyle">
    <div class="preview-grid">
      <div 
        v-for="(row, y) in matrix" 
        :key="y" 
        class="preview-row"
      >
        <div 
          v-for="(cell, x) in row" 
          :key="x" 
          class="preview-cell"
          :class="{ 'filled': cell === 1 }"
          :style="getCellStyle(cell)"
        >
          <div v-if="cell === 1" class="cell-inner">
            <div class="cell-highlight"></div>
            <div class="cell-shadow"></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { TETROMINO_SHAPES, TETROMINO_COLORS } from '@/game/tetrominos'
import type { TetrominoType } from '@/types/game'

interface Props {
  type: TetrominoType
  size?: number
  animated?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  size: 4,
  animated: true
})

// 获取方块形状矩阵
const originalMatrix = computed(() => {
  return TETROMINO_SHAPES[props.type].matrix
})

// 创建4x4的固定网格，将方块居中显示
const matrix = computed(() => {
  const original = originalMatrix.value
  const originalHeight = original.length
  const originalWidth = original[0].length

  // 创建4x4的空网格
  const fixedGrid = Array(4).fill(null).map(() => Array(4).fill(0))

  // 计算居中偏移
  const offsetY = Math.floor((4 - originalHeight) / 2)
  const offsetX = Math.floor((4 - originalWidth) / 2)

  // 将原始方块放置到居中位置
  for (let y = 0; y < originalHeight; y++) {
    for (let x = 0; x < originalWidth; x++) {
      const targetY = y + offsetY
      const targetX = x + offsetX
      if (targetY >= 0 && targetY < 4 && targetX >= 0 && targetX < 4) {
        fixedGrid[targetY][targetX] = original[y][x]
      }
    }
  }

  return fixedGrid
})

// 获取方块颜色
const color = computed(() => {
  return TETROMINO_COLORS[props.type]
})

// 容器样式 - 固定尺寸避免不同方块导致的尺寸变化
const containerStyle = computed(() => {
  const cellSize = Math.floor(props.size * 6) // 减小单元格大小
  const fixedSize = 4 // 固定使用4x4网格，确保所有方块容器尺寸一致

  return {
    width: `${fixedSize * cellSize}px`,
    height: `${fixedSize * cellSize}px`,
    '--cell-size': `${cellSize}px`,
    '--grid-size': fixedSize
  }
})

// 获取单元格样式
function getCellStyle(cell: number) {
  if (cell === 0) {
    return {
      backgroundColor: 'transparent',
      border: 'none'
    }
  }
  
  const cellSize = Math.floor(props.size * 6)
  
  return {
    width: `${cellSize}px`,
    height: `${cellSize}px`,
    backgroundColor: color.value,
    border: `1px solid ${color.value}`,
    boxShadow: `
      inset 0 0 0 1px rgba(255, 255, 255, 0.2),
      0 2px 4px rgba(0, 0, 0, 0.3),
      0 0 8px ${color.value}40
    `
  }
}
</script>

<style scoped>
.tetromino-preview {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(5px);
  transition: all 0.3s ease;
  min-width: 0;
  min-height: 0;
}

.tetromino-preview:hover {
  background: rgba(255, 255, 255, 0.08);
  transform: scale(1.05);
}

.preview-grid {
  display: grid;
  gap: 0;
  grid-template-rows: repeat(var(--grid-size), var(--cell-size));
  justify-content: center;
  align-content: center;
}

.preview-row {
  display: grid;
  gap: 0;
  grid-template-columns: repeat(var(--grid-size), var(--cell-size));
}

.preview-cell {
  position: relative;
  transition: all 0.2s ease;
  border-radius: 2px;
}

.preview-cell.filled {
  animation: glow 2s ease-in-out infinite alternate;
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
  background: linear-gradient(to bottom, rgba(255, 255, 255, 0.4), transparent);
  border-radius: 1px 1px 0 0;
}

.cell-shadow {
  position: absolute;
  bottom: 1px;
  left: 1px;
  right: 1px;
  height: 30%;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.4), transparent);
  border-radius: 0 0 1px 1px;
}

/* 动画效果 */
@keyframes glow {
  from {
    filter: brightness(1) saturate(1);
  }
  to {
    filter: brightness(1.2) saturate(1.3);
  }
}

/* 不同大小的适配 */
.tetromino-preview[data-size="3"] {
  padding: 8px;
}

.tetromino-preview[data-size="2"] {
  padding: 6px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .tetromino-preview {
    padding: 8px;
  }
}

@media (max-width: 480px) {
  .tetromino-preview {
    padding: 6px;
  }
}
</style>
