import { ref, onMounted, onUnmounted } from 'vue'

export interface TouchGesture {
  type: 'swipe' | 'tap' | 'hold'
  direction?: 'left' | 'right' | 'up' | 'down'
  startX: number
  startY: number
  endX: number
  endY: number
  duration: number
  distance: number
}

export interface TouchConfig {
  swipeThreshold: number
  tapThreshold: number
  holdThreshold: number
  doubleTapThreshold: number
}

const defaultConfig: TouchConfig = {
  swipeThreshold: 50,
  tapThreshold: 10,
  holdThreshold: 500,
  doubleTapThreshold: 300
}

export function useTouch(element?: HTMLElement, config: Partial<TouchConfig> = {}) {
  const touchConfig = { ...defaultConfig, ...config }
  const isTouch = ref(false)
  const touchStart = ref<{ x: number; y: number; time: number } | null>(null)
  const lastTap = ref<{ time: number; x: number; y: number } | null>(null)
  
  // 手势处理器
  const handlers = ref<{
    [key: string]: (gesture: TouchGesture) => void
  }>({})

  // 注册手势处理器
  const registerHandler = (gesture: string, handler: (gesture: TouchGesture) => void) => {
    handlers.value[gesture] = handler
  }

  // 计算两点间距离
  const getDistance = (x1: number, y1: number, x2: number, y2: number): number => {
    return Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2))
  }

  // 获取滑动方向
  const getSwipeDirection = (startX: number, startY: number, endX: number, endY: number): string => {
    const deltaX = endX - startX
    const deltaY = endY - startY
    
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      return deltaX > 0 ? 'right' : 'left'
    } else {
      return deltaY > 0 ? 'down' : 'up'
    }
  }

  // 处理触摸开始
  const handleTouchStart = (event: TouchEvent) => {
    if (event.touches.length === 1) {
      const touch = event.touches[0]
      touchStart.value = {
        x: touch.clientX,
        y: touch.clientY,
        time: Date.now()
      }
      isTouch.value = true
    }
  }

  // 处理触摸移动
  const handleTouchMove = (event: TouchEvent) => {
    // 防止页面滚动
    event.preventDefault()
  }

  // 处理触摸结束
  const handleTouchEnd = (event: TouchEvent) => {
    if (!touchStart.value) return
    
    const touch = event.changedTouches[0]
    const endTime = Date.now()
    const duration = endTime - touchStart.value.time
    const distance = getDistance(
      touchStart.value.x,
      touchStart.value.y,
      touch.clientX,
      touch.clientY
    )

    const gesture: TouchGesture = {
      type: 'tap',
      startX: touchStart.value.x,
      startY: touchStart.value.y,
      endX: touch.clientX,
      endY: touch.clientY,
      duration,
      distance
    }

    // 判断手势类型
    if (duration >= touchConfig.holdThreshold && distance < touchConfig.tapThreshold) {
      // 长按
      gesture.type = 'hold'
      const handler = handlers.value.hold
      if (handler) handler(gesture)
    } else if (distance >= touchConfig.swipeThreshold) {
      // 滑动
      gesture.type = 'swipe'
      gesture.direction = getSwipeDirection(
        touchStart.value.x,
        touchStart.value.y,
        touch.clientX,
        touch.clientY
      ) as any
      
      const handler = handlers.value[`swipe${gesture.direction}`] || handlers.value.swipe
      if (handler) handler(gesture)
    } else if (distance < touchConfig.tapThreshold) {
      // 点击
      gesture.type = 'tap'
      
      // 检查双击
      if (lastTap.value && 
          endTime - lastTap.value.time < touchConfig.doubleTapThreshold &&
          getDistance(lastTap.value.x, lastTap.value.y, touch.clientX, touch.clientY) < touchConfig.tapThreshold) {
        const handler = handlers.value.doubletap
        if (handler) handler(gesture)
        lastTap.value = null
      } else {
        const handler = handlers.value.tap
        if (handler) handler(gesture)
        lastTap.value = {
          time: endTime,
          x: touch.clientX,
          y: touch.clientY
        }
      }
    }

    touchStart.value = null
    isTouch.value = false
  }

  // 处理触摸取消
  const handleTouchCancel = () => {
    touchStart.value = null
    isTouch.value = false
  }

  // 绑定事件到指定元素
  const bindToElement = (el: HTMLElement) => {
    el.addEventListener('touchstart', handleTouchStart, { passive: false })
    el.addEventListener('touchmove', handleTouchMove, { passive: false })
    el.addEventListener('touchend', handleTouchEnd, { passive: false })
    el.addEventListener('touchcancel', handleTouchCancel, { passive: false })
  }

  // 解绑事件
  const unbindFromElement = (el: HTMLElement) => {
    el.removeEventListener('touchstart', handleTouchStart)
    el.removeEventListener('touchmove', handleTouchMove)
    el.removeEventListener('touchend', handleTouchEnd)
    el.removeEventListener('touchcancel', handleTouchCancel)
  }

  // 检测设备是否支持触摸
  const isTouchDevice = (): boolean => {
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0
  }

  // 获取当前配置
  const getConfig = () => ({ ...touchConfig })

  // 更新配置
  const updateConfig = (newConfig: Partial<TouchConfig>) => {
    Object.assign(touchConfig, newConfig)
  }

  // 生命周期管理
  onMounted(() => {
    if (element) {
      bindToElement(element)
    }
  })

  onUnmounted(() => {
    if (element) {
      unbindFromElement(element)
    }
  })

  return {
    isTouch,
    registerHandler,
    bindToElement,
    unbindFromElement,
    isTouchDevice,
    getConfig,
    updateConfig
  }
}
