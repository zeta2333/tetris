import type { TetrominoShape } from '@/types/game'
import { TetrominoType } from '@/types/game'

// 方块颜色配置
export const TETROMINO_COLORS = {
  [TetrominoType.I]: '#00f5ff', // 青色
  [TetrominoType.O]: '#ffed4e', // 黄色
  [TetrominoType.T]: '#d946ef', // 紫色
  [TetrominoType.S]: '#22c55e', // 绿色
  [TetrominoType.Z]: '#ef4444', // 红色
  [TetrominoType.J]: '#3b82f6', // 蓝色
  [TetrominoType.L]: '#f97316'  // 橙色
}

// 方块形状定义
export const TETROMINO_SHAPES: Record<TetrominoType, TetrominoShape> = {
  [TetrominoType.I]: {
    type: TetrominoType.I,
    color: TETROMINO_COLORS[TetrominoType.I],
    matrix: [
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0]
    ],
    rotations: [
      // 0度
      [
        [0, 0, 0, 0],
        [1, 1, 1, 1],
        [0, 0, 0, 0],
        [0, 0, 0, 0]
      ],
      // 90度
      [
        [0, 0, 1, 0],
        [0, 0, 1, 0],
        [0, 0, 1, 0],
        [0, 0, 1, 0]
      ],
      // 180度
      [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [1, 1, 1, 1],
        [0, 0, 0, 0]
      ],
      // 270度
      [
        [0, 1, 0, 0],
        [0, 1, 0, 0],
        [0, 1, 0, 0],
        [0, 1, 0, 0]
      ]
    ]
  },

  [TetrominoType.O]: {
    type: TetrominoType.O,
    color: TETROMINO_COLORS[TetrominoType.O],
    matrix: [
      [1, 1],
      [1, 1]
    ],
    rotations: [
      [
        [1, 1],
        [1, 1]
      ],
      [
        [1, 1],
        [1, 1]
      ],
      [
        [1, 1],
        [1, 1]
      ],
      [
        [1, 1],
        [1, 1]
      ]
    ]
  },

  [TetrominoType.T]: {
    type: TetrominoType.T,
    color: TETROMINO_COLORS[TetrominoType.T],
    matrix: [
      [0, 1, 0],
      [1, 1, 1],
      [0, 0, 0]
    ],
    rotations: [
      // 0度
      [
        [0, 1, 0],
        [1, 1, 1],
        [0, 0, 0]
      ],
      // 90度
      [
        [0, 1, 0],
        [0, 1, 1],
        [0, 1, 0]
      ],
      // 180度
      [
        [0, 0, 0],
        [1, 1, 1],
        [0, 1, 0]
      ],
      // 270度
      [
        [0, 1, 0],
        [1, 1, 0],
        [0, 1, 0]
      ]
    ]
  },

  [TetrominoType.S]: {
    type: TetrominoType.S,
    color: TETROMINO_COLORS[TetrominoType.S],
    matrix: [
      [0, 1, 1],
      [1, 1, 0],
      [0, 0, 0]
    ],
    rotations: [
      // 0度
      [
        [0, 1, 1],
        [1, 1, 0],
        [0, 0, 0]
      ],
      // 90度
      [
        [0, 1, 0],
        [0, 1, 1],
        [0, 0, 1]
      ],
      // 180度
      [
        [0, 0, 0],
        [0, 1, 1],
        [1, 1, 0]
      ],
      // 270度
      [
        [1, 0, 0],
        [1, 1, 0],
        [0, 1, 0]
      ]
    ]
  },

  [TetrominoType.Z]: {
    type: TetrominoType.Z,
    color: TETROMINO_COLORS[TetrominoType.Z],
    matrix: [
      [1, 1, 0],
      [0, 1, 1],
      [0, 0, 0]
    ],
    rotations: [
      // 0度
      [
        [1, 1, 0],
        [0, 1, 1],
        [0, 0, 0]
      ],
      // 90度
      [
        [0, 0, 1],
        [0, 1, 1],
        [0, 1, 0]
      ],
      // 180度
      [
        [0, 0, 0],
        [1, 1, 0],
        [0, 1, 1]
      ],
      // 270度
      [
        [0, 1, 0],
        [1, 1, 0],
        [1, 0, 0]
      ]
    ]
  },

  [TetrominoType.J]: {
    type: TetrominoType.J,
    color: TETROMINO_COLORS[TetrominoType.J],
    matrix: [
      [1, 0, 0],
      [1, 1, 1],
      [0, 0, 0]
    ],
    rotations: [
      // 0度
      [
        [1, 0, 0],
        [1, 1, 1],
        [0, 0, 0]
      ],
      // 90度
      [
        [0, 1, 1],
        [0, 1, 0],
        [0, 1, 0]
      ],
      // 180度
      [
        [0, 0, 0],
        [1, 1, 1],
        [0, 0, 1]
      ],
      // 270度
      [
        [0, 1, 0],
        [0, 1, 0],
        [1, 1, 0]
      ]
    ]
  },

  [TetrominoType.L]: {
    type: TetrominoType.L,
    color: TETROMINO_COLORS[TetrominoType.L],
    matrix: [
      [0, 0, 1],
      [1, 1, 1],
      [0, 0, 0]
    ],
    rotations: [
      // 0度
      [
        [0, 0, 1],
        [1, 1, 1],
        [0, 0, 0]
      ],
      // 90度
      [
        [0, 1, 0],
        [0, 1, 0],
        [0, 1, 1]
      ],
      // 180度
      [
        [0, 0, 0],
        [1, 1, 1],
        [1, 0, 0]
      ],
      // 270度
      [
        [1, 1, 0],
        [0, 1, 0],
        [0, 1, 0]
      ]
    ]
  }
}

// 获取随机方块类型
export function getRandomTetrominoType(): TetrominoType {
  const types = Object.values(TetrominoType)
  return types[Math.floor(Math.random() * types.length)]
}

// 生成方块序列（7-bag算法）
export function generateTetrominoSequence(): TetrominoType[] {
  const types = Object.values(TetrominoType)
  const sequence: TetrominoType[] = []
  
  // 洗牌算法
  for (let i = types.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[types[i], types[j]] = [types[j], types[i]]
  }
  
  return types
}
