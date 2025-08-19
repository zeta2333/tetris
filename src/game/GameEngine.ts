import type { 
  GameState, 
  CurrentTetromino, 
  Position, 
  GameConfig,
  GameStats
} from '@/types/game'
import {
  TetrominoType,
  GameStatus,
  Direction,
  RotationDirection
} from '@/types/game'
import { TETROMINO_SHAPES, generateTetrominoSequence } from './tetrominos'

export class GameEngine {
  private state: GameState
  private tetrominoSequence: TetrominoType[] = []
  private sequenceIndex = 0

  constructor(config?: Partial<GameConfig>) {
    this.state = this.createInitialState(config)
    this.generateNewSequence()
  }

  private createInitialState(config?: Partial<GameConfig>): GameState {
    const defaultConfig: GameConfig = {
      boardWidth: 10,
      boardHeight: 20,
      initialSpeed: 1000, // 初始速度1秒
      speedIncrement: 80, // 每10行增加80ms速度
      linesPerLevel: 10,
      previewCount: 3
    }

    const gameConfig = { ...defaultConfig, ...config }

    return {
      status: GameStatus.IDLE,
      board: Array(gameConfig.boardHeight).fill(null).map(() => 
        Array(gameConfig.boardWidth).fill(0)
      ),
      currentTetromino: null,
      nextTetrominos: [],
      holdTetromino: null,
      canHold: true,
      stats: {
        score: 0,
        level: 1,
        lines: 0,
        time: 0
      },
      config: gameConfig
    }
  }

  private generateNewSequence(): void {
    this.tetrominoSequence = generateTetrominoSequence()
    this.sequenceIndex = 0
  }

  private getNextTetrominoType(): TetrominoType {
    if (this.sequenceIndex >= this.tetrominoSequence.length) {
      this.generateNewSequence()
    }
    return this.tetrominoSequence[this.sequenceIndex++]
  }

  private createTetromino(type: TetrominoType): CurrentTetromino {
    const shape = TETROMINO_SHAPES[type]
    return {
      type,
      color: shape.color,
      matrix: shape.matrix,
      position: {
        x: Math.floor((this.state.config.boardWidth - shape.matrix[0].length) / 2),
        y: 0
      },
      rotation: 0
    }
  }

  private isValidPosition(tetromino: CurrentTetromino, position: Position, matrix?: number[][]): boolean {
    const tetrominoMatrix = matrix || tetromino.matrix
    
    for (let y = 0; y < tetrominoMatrix.length; y++) {
      for (let x = 0; x < tetrominoMatrix[y].length; x++) {
        if (tetrominoMatrix[y][x]) {
          const boardX = position.x + x
          const boardY = position.y + y

          // 检查边界
          if (boardX < 0 || boardX >= this.state.config.boardWidth || 
              boardY >= this.state.config.boardHeight) {
            return false
          }

          // 检查是否与已有方块重叠
          if (boardY >= 0 && this.state.board[boardY][boardX]) {
            return false
          }
        }
      }
    }
    return true
  }

  private lockTetromino(): void {
    if (!this.state.currentTetromino) return

    const { matrix, position, type } = this.state.currentTetromino
    const typeIndex = Object.values(TetrominoType).indexOf(type) + 2

    // 将方块固定到游戏板上
    for (let y = 0; y < matrix.length; y++) {
      for (let x = 0; x < matrix[y].length; x++) {
        if (matrix[y][x]) {
          const boardY = position.y + y
          const boardX = position.x + x
          if (boardY >= 0) {
            this.state.board[boardY][boardX] = typeIndex // 存储方块类型信息
          }
        }
      }
    }

    // 检查并清除完整的行
    this.clearLines()

    // 生成新方块
    this.spawnNextTetromino()
    this.state.canHold = true
  }

  private clearLines(): void {
    const linesToClear: number[] = []
    
    // 找出需要清除的行
    for (let y = 0; y < this.state.config.boardHeight; y++) {
      if (this.state.board[y].every(cell => cell !== 0)) {
        linesToClear.push(y)
      }
    }

    if (linesToClear.length > 0) {
      // 清除行
      linesToClear.forEach(lineIndex => {
        this.state.board.splice(lineIndex, 1)
        this.state.board.unshift(Array(this.state.config.boardWidth).fill(0))
      })

      // 更新统计
      this.updateStats(linesToClear.length)
    }
  }

  private updateStats(linesCleared: number): void {
    this.state.stats.lines += linesCleared
    
    // 计算分数
    const baseScore = [0, 40, 100, 300, 1200][linesCleared] || 0
    this.state.stats.score += baseScore * this.state.stats.level

    // 检查是否升级
    const newLevel = Math.floor(this.state.stats.lines / this.state.config.linesPerLevel) + 1
    if (newLevel > this.state.stats.level) {
      this.state.stats.level = newLevel
    }
  }

  private spawnNextTetromino(): void {
    // 如果没有下一个方块，生成新的序列
    if (this.state.nextTetrominos.length === 0) {
      for (let i = 0; i < this.state.config.previewCount; i++) {
        this.state.nextTetrominos.push(this.getNextTetrominoType())
      }
    }

    const nextType = this.state.nextTetrominos.shift()!
    this.state.nextTetrominos.push(this.getNextTetrominoType())
    
    this.state.currentTetromino = this.createTetromino(nextType)

    // 检查游戏是否结束
    if (!this.isValidPosition(this.state.currentTetromino, this.state.currentTetromino.position)) {
      this.state.status = GameStatus.GAME_OVER
    }
  }

  // 公共方法
  public startGame(): void {
    this.state.status = GameStatus.PLAYING
    this.spawnNextTetromino()
  }

  public pauseGame(): void {
    if (this.state.status === GameStatus.PLAYING) {
      this.state.status = GameStatus.PAUSED
    }
  }

  public resumeGame(): void {
    if (this.state.status === GameStatus.PAUSED) {
      this.state.status = GameStatus.PLAYING
    }
  }

  public resetGame(): void {
    this.state = this.createInitialState(this.state.config)
    this.generateNewSequence()
  }

  public moveTetromino(direction: Direction): boolean {
    if (!this.state.currentTetromino || this.state.status !== GameStatus.PLAYING) {
      return false
    }

    const newPosition = { ...this.state.currentTetromino.position }
    
    switch (direction) {
      case Direction.LEFT:
        newPosition.x--
        break
      case Direction.RIGHT:
        newPosition.x++
        break
      case Direction.DOWN:
        newPosition.y++
        break
    }

    if (this.isValidPosition(this.state.currentTetromino, newPosition)) {
      this.state.currentTetromino.position = newPosition
      return true
    } else if (direction === Direction.DOWN) {
      // 如果向下移动失败，锁定方块
      this.lockTetromino()
    }

    return false
  }

  public rotateTetromino(direction: RotationDirection = RotationDirection.CLOCKWISE): boolean {
    if (!this.state.currentTetromino || this.state.status !== GameStatus.PLAYING) {
      return false
    }

    const shape = TETROMINO_SHAPES[this.state.currentTetromino.type]
    const currentRotation = this.state.currentTetromino.rotation
    const newRotation = direction === RotationDirection.CLOCKWISE
      ? (currentRotation + 1) % 4
      : (currentRotation + 3) % 4

    const newMatrix = shape.rotations[newRotation]

    if (this.isValidPosition(this.state.currentTetromino, this.state.currentTetromino.position, newMatrix)) {
      this.state.currentTetromino.rotation = newRotation
      this.state.currentTetromino.matrix = newMatrix
      return true
    }

    return false
  }

  public flipTetromino(): boolean {
    if (!this.state.currentTetromino || this.state.status !== GameStatus.PLAYING) {
      return false
    }

    const currentMatrix = this.state.currentTetromino.matrix
    // 仅支持水平翻转
    const newMatrix = currentMatrix.map(row => [...row].reverse())

    if (this.isValidPosition(this.state.currentTetromino, this.state.currentTetromino.position, newMatrix)) {
      this.state.currentTetromino.matrix = newMatrix
      return true
    }

    return false
  }

  public dropTetromino(): void {
    if (!this.state.currentTetromino || this.state.status !== GameStatus.PLAYING) {
      return
    }

    while (this.moveTetromino(Direction.DOWN)) {
      // 继续下落直到不能移动
    }
  }

  public holdTetromino(): boolean {
    if (!this.state.currentTetromino || !this.state.canHold || this.state.status !== GameStatus.PLAYING) {
      return false
    }

    const currentType = this.state.currentTetromino.type
    
    if (this.state.holdTetromino) {
      // 交换当前方块和保留方块
      this.state.currentTetromino = this.createTetromino(this.state.holdTetromino)
    } else {
      // 生成新方块
      this.spawnNextTetromino()
    }

    this.state.holdTetromino = currentType
    this.state.canHold = false
    
    return true
  }

  public getState(): GameState {
    return { ...this.state }
  }

  public getCurrentSpeed(): number {
    // 基于消除的行数计算速度，每消除10行速度增加
    const linesCleared = this.state.stats.lines
    const speedIncrease = Math.floor(linesCleared / 10) * this.state.config.speedIncrement

    return Math.max(
      50, // 最快速度限制为50ms
      this.state.config.initialSpeed - speedIncrease
    )
  }

  public getSpeedLevel(): number {
    // 返回当前速度等级（每10行为一个等级）
    return Math.floor(this.state.stats.lines / 10) + 1
  }
}
