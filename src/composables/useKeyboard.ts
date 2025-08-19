import { onMounted, onUnmounted, ref } from 'vue'

export interface KeyboardConfig {
  moveLeft: string[]
  moveRight: string[]
  moveDown: string[]
  rotate: string[]
  flip: string[]
  drop: string[]
  pause: string[]
  restart: string[]
}

const defaultConfig: KeyboardConfig = {
  moveLeft: ['ArrowLeft', 'KeyA'],
  moveRight: ['ArrowRight', 'KeyD'],
  moveDown: ['ArrowDown', 'KeyS'],
  rotate: ['ArrowUp', 'KeyW', 'KeyX'],
  flip: ['KeyQ', 'KeyE'],
  drop: ['Space'],
  pause: ['KeyP', 'Escape'],
  restart: ['KeyR']
}

export function useKeyboard(config: Partial<KeyboardConfig> = {}) {
  const keyConfig = { ...defaultConfig, ...config }
  const pressedKeys = ref<Set<string>>(new Set())
  const keyRepeatTimers = ref<Map<string, number>>(new Map())
  
  // 键盘事件处理器
  const handlers = ref<{
    [key: string]: (event: KeyboardEvent) => void
  }>({})

  // 注册按键处理器
  const registerHandler = (action: string, handler: (event: KeyboardEvent) => void) => {
    handlers.value[action] = handler
  }

  // 检查按键是否匹配某个动作
  const isKeyForAction = (code: string, action: keyof KeyboardConfig): boolean => {
    return keyConfig[action].includes(code)
  }

  // 处理按键按下
  const handleKeyDown = (event: KeyboardEvent) => {
    const { code } = event
    
    // 防止重复触发
    if (pressedKeys.value.has(code)) return
    
    pressedKeys.value.add(code)

    // 检查各种动作
    for (const [action, keys] of Object.entries(keyConfig)) {
      if (keys.includes(code)) {
        event.preventDefault()
        
        const handler = handlers.value[action]
        if (handler) {
          handler(event)
        }

        // 设置重复按键（仅对移动操作）
        if (['moveLeft', 'moveRight', 'moveDown'].includes(action)) {
          setupKeyRepeat(code, action, event)
        }
        
        break
      }
    }
  }

  // 处理按键释放
  const handleKeyUp = (event: KeyboardEvent) => {
    const { code } = event
    
    pressedKeys.value.delete(code)
    
    // 清除重复按键定时器
    const timer = keyRepeatTimers.value.get(code)
    if (timer) {
      clearInterval(timer)
      keyRepeatTimers.value.delete(code)
    }
  }

  // 设置按键重复
  const setupKeyRepeat = (code: string, action: string, event: KeyboardEvent) => {
    // 清除现有定时器
    const existingTimer = keyRepeatTimers.value.get(code)
    if (existingTimer) {
      clearInterval(existingTimer)
    }

    // 设置新的重复定时器
    const timer = setInterval(() => {
      if (pressedKeys.value.has(code)) {
        const handler = handlers.value[action]
        if (handler) {
          handler(event)
        }
      } else {
        clearInterval(timer)
        keyRepeatTimers.value.delete(code)
      }
    }, 150) // 重复间隔

    keyRepeatTimers.value.set(code, timer)
  }

  // 检查按键是否被按下
  const isKeyPressed = (code: string): boolean => {
    return pressedKeys.value.has(code)
  }

  // 检查动作是否被激活
  const isActionActive = (action: keyof KeyboardConfig): boolean => {
    return keyConfig[action].some(key => pressedKeys.value.has(key))
  }

  // 清除所有按键状态
  const clearAllKeys = () => {
    pressedKeys.value.clear()
    keyRepeatTimers.value.forEach(timer => clearInterval(timer))
    keyRepeatTimers.value.clear()
  }

  // 获取当前配置
  const getConfig = () => ({ ...keyConfig })

  // 更新配置
  const updateConfig = (newConfig: Partial<KeyboardConfig>) => {
    Object.assign(keyConfig, newConfig)
  }

  // 获取动作的按键描述
  const getActionKeys = (action: keyof KeyboardConfig): string[] => {
    return [...keyConfig[action]]
  }

  // 格式化按键显示
  const formatKey = (code: string): string => {
    const keyMap: { [key: string]: string } = {
      'ArrowLeft': '←',
      'ArrowRight': '→',
      'ArrowUp': '↑',
      'ArrowDown': '↓',
      'Space': 'Space',
      'Escape': 'Esc',
      'Shift': 'Shift',
      'KeyA': 'A',
      'KeyB': 'B',
      'KeyC': 'C',
      'KeyD': 'D',
      'KeyE': 'E',
      'KeyF': 'F',
      'KeyG': 'G',
      'KeyH': 'H',
      'KeyI': 'I',
      'KeyJ': 'J',
      'KeyK': 'K',
      'KeyL': 'L',
      'KeyM': 'M',
      'KeyN': 'N',
      'KeyO': 'O',
      'KeyP': 'P',
      'KeyQ': 'Q',
      'KeyR': 'R',
      'KeyS': 'S',
      'KeyT': 'T',
      'KeyU': 'U',
      'KeyV': 'V',
      'KeyW': 'W',
      'KeyX': 'X',
      'KeyY': 'Y',
      'KeyZ': 'Z'
    }
    
    return keyMap[code] || code
  }

  // 生命周期管理
  onMounted(() => {
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    
    // 处理窗口失焦时清除按键状态
    window.addEventListener('blur', clearAllKeys)
    window.addEventListener('focus', clearAllKeys)
  })

  onUnmounted(() => {
    window.removeEventListener('keydown', handleKeyDown)
    window.removeEventListener('keyup', handleKeyUp)
    window.removeEventListener('blur', clearAllKeys)
    window.removeEventListener('focus', clearAllKeys)
    
    // 清理定时器
    clearAllKeys()
  })

  return {
    pressedKeys,
    registerHandler,
    isKeyPressed,
    isActionActive,
    clearAllKeys,
    getConfig,
    updateConfig,
    getActionKeys,
    formatKey,
    isKeyForAction
  }
}
