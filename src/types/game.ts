// 游戏相关类型定义

// 方块类型
export enum TetrominoType {
  I = 'I',
  O = 'O', 
  T = 'T',
  S = 'S',
  Z = 'Z',
  J = 'J',
  L = 'L'
}

// 游戏状态
export enum GameStatus {
  IDLE = 'idle',
  PLAYING = 'playing',
  PAUSED = 'paused',
  GAME_OVER = 'game_over'
}

// 方向
export enum Direction {
  LEFT = 'left',
  RIGHT = 'right',
  DOWN = 'down'
}

// 旋转方向
export enum RotationDirection {
  CLOCKWISE = 'clockwise',
  COUNTER_CLOCKWISE = 'counter_clockwise'
}

// 注释：移除了FlipDirection枚举，现在只支持水平翻转

// 位置坐标
export interface Position {
  x: number
  y: number
}

// 方块形状定义
export interface TetrominoShape {
  type: TetrominoType
  color: string
  matrix: number[][]
  rotations: number[][][]
}

// 当前方块状态
export interface CurrentTetromino {
  type: TetrominoType
  color: string
  matrix: number[][]
  position: Position
  rotation: number
}

// 游戏配置
export interface GameConfig {
  boardWidth: number
  boardHeight: number
  initialSpeed: number
  speedIncrement: number
  linesPerLevel: number
  previewCount: number
}

// 游戏统计
export interface GameStats {
  score: number
  level: number
  lines: number
  time: number
}

// 游戏状态
export interface GameState {
  status: GameStatus
  board: number[][]
  currentTetromino: CurrentTetromino | null
  nextTetrominos: TetrominoType[]
  holdTetromino: TetrominoType | null
  canHold: boolean
  stats: GameStats
  config: GameConfig
}

// 动画类型
export enum AnimationType {
  DROP = 'drop',
  CLEAR_LINE = 'clear_line',
  ROTATE = 'rotate',
  MOVE = 'move',
  LOCK = 'lock',
  LEVEL_UP = 'level_up'
}

// 动画状态
export interface Animation {
  type: AnimationType
  duration: number
  startTime: number
  data?: any
}

// 粒子效果
export interface Particle {
  id: string
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  color: string
  size: number
}

// 音效类型
export enum SoundType {
  MOVE = 'move',
  ROTATE = 'rotate',
  DROP = 'drop',
  CLEAR_LINE = 'clear_line',
  LEVEL_UP = 'level_up',
  GAME_OVER = 'game_over',
  HOLD = 'hold'
}
