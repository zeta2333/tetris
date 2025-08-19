import { ref, computed } from 'vue'

// 支持的语言
export type Language = 'zh' | 'en'

// 当前语言状态
const currentLanguage = ref<Language>('zh') // 默认中文

// 语言包
const messages = {
  zh: {
    // 游戏标题和基础
    title: '俄罗斯方块',
    startGame: '开始游戏',
    gameOver: '游戏结束',
    paused: '游戏暂停',
    
    // 统计信息
    score: '分数',
    level: '等级',
    speed: '速度',
    lines: '行数',
    time: '时间',
    
    // 控制按钮
    pause: '暂停',
    resume: '继续',
    restart: '重新开始',
    
    // NEXT和HOLD区域
    next: '下一个',
    hold: '暂存',
    
    // 欢迎弹窗
    welcome: {
      title: '🎮 欢迎来到俄罗斯方块！',
      gameGoal: '🎯 游戏目标',
      gameGoalDesc: '通过移动、旋转和翻转方块来填满水平行，消除方块获得分数！',
      controls: '⌨️ 快捷键操作',
      tips: '💡 小贴士',
      tipsList: [
        '右下角有详细的键盘帮助按钮',
        '右上角可以控制音效开关',
        '支持移动端触摸操作'
      ],
      startButton: '开始游戏'
    },
    
    // 键盘帮助
    keyboardHelp: {
      title: '键盘快捷键',
      movement: '移动控制',
      rotationFlip: '旋转和翻转',
      gameControl: '游戏控制',
      actions: {
        moveLeft: '向左移动',
        moveRight: '向右移动',
        moveDown: '向下移动',
        rotate: '旋转',
        flipHorizontal: '水平翻转',
        drop: '快速下落',
        pause: '暂停游戏',
        restart: '重新开始'
      }
    },
    
    // 移动端控制
    mobile: {
      rotate: '旋转',
      flip: '翻转',
      drop: '下落'
    },
    
    // 音效控制
    sound: '音效',
    soundOn: '音效开启',
    soundOff: '音效关闭'
  },
  
  en: {
    // 游戏标题和基础
    title: 'Tetris',
    startGame: 'START GAME',
    gameOver: 'GAME OVER',
    paused: 'PAUSED',
    
    // 统计信息
    score: 'SCORE',
    level: 'LEVEL',
    speed: 'SPEED',
    lines: 'LINES',
    time: 'TIME',
    
    // 控制按钮
    pause: 'PAUSE',
    resume: 'RESUME',
    restart: 'RESTART',
    
    // NEXT和HOLD区域
    next: 'NEXT',
    hold: 'HOLD',
    
    // 欢迎弹窗
    welcome: {
      title: '🎮 Welcome to Tetris!',
      gameGoal: '🎯 Game Goal',
      gameGoalDesc: 'Move, rotate and flip blocks to fill horizontal lines and clear them for points!',
      controls: '⌨️ Keyboard Controls',
      tips: '💡 Tips',
      tipsList: [
        'Detailed keyboard help button in bottom right corner',
        'Sound control in top right corner',
        'Mobile touch controls supported'
      ],
      startButton: 'Start Game'
    },
    
    // 键盘帮助
    keyboardHelp: {
      title: 'Keyboard Shortcuts',
      movement: 'Movement',
      rotationFlip: 'Rotation & Flip',
      gameControl: 'Game Control',
      actions: {
        moveLeft: 'Move Left',
        moveRight: 'Move Right',
        moveDown: 'Move Down',
        rotate: 'Rotate',
        flipHorizontal: 'Flip Horizontal',
        drop: 'Hard Drop',
        pause: 'Pause',
        restart: 'Restart'
      }
    },
    
    // 移动端控制
    mobile: {
      rotate: 'Rotate',
      flip: 'Flip',
      drop: 'Drop'
    },
    
    // 音效控制
    sound: 'Sound',
    soundOn: 'Sound On',
    soundOff: 'Sound Off'
  }
}

// 获取当前语言的翻译
export const t = computed(() => {
  return (key: string) => {
    const keys = key.split('.')
    let value: any = messages[currentLanguage.value]
    
    for (const k of keys) {
      value = value?.[k]
    }
    
    return value || key
  }
})

// 切换语言
export function setLanguage(lang: Language) {
  currentLanguage.value = lang
  localStorage.setItem('tetris-language', lang)
}

// 获取当前语言
export function getCurrentLanguage() {
  return currentLanguage.value
}

// 初始化语言（从localStorage读取）
export function initLanguage() {
  const savedLang = localStorage.getItem('tetris-language') as Language
  if (savedLang && ['zh', 'en'].includes(savedLang)) {
    currentLanguage.value = savedLang
  }
}

// 导出语言状态
export { currentLanguage }
