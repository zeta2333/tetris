// 性能优化工具

// 性能监控工具
export class PerformanceMonitor {
  private frameCount = 0
  private lastTime = 0
  private fps = 0
  private memoryUsage = 0

  public updateFPS() {
    const now = performance.now()
    this.frameCount++

    if (now - this.lastTime >= 1000) {
      this.fps = Math.round((this.frameCount * 1000) / (now - this.lastTime))
      this.frameCount = 0
      this.lastTime = now

      // 更新内存使用情况
      if ('memory' in performance) {
        this.memoryUsage = Math.round((performance as any).memory.usedJSHeapSize / 1024 / 1024)
      }
    }
  }

  public getFPS(): number {
    return this.fps
  }

  public getMemoryUsage(): number {
    return this.memoryUsage
  }

  public logPerformance() {
    console.log(`FPS: ${this.fps}, Memory: ${this.memoryUsage}MB`)
  }

  public isPerformanceGood(): boolean {
    return this.fps >= 30 && this.memoryUsage < 100
  }
}

// 防抖函数
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number,
  immediate = false
): (...args: Parameters<T>) => void {
  let timeout: number | null = null
  
  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null
      if (!immediate) func(...args)
    }
    
    const callNow = immediate && !timeout
    
    if (timeout) clearTimeout(timeout)
    timeout = setTimeout(later, wait)
    
    if (callNow) func(...args)
  }
}

// 节流函数
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false
  
  return function executedFunction(...args: Parameters<T>) {
    if (!inThrottle) {
      func(...args)
      inThrottle = true
      setTimeout(() => {
        inThrottle = false
      }, limit)
    }
  }
}

// 请求动画帧节流
export function rafThrottle<T extends (...args: any[]) => any>(
  func: T
): (...args: Parameters<T>) => void {
  let rafId: number | null = null
  
  return function executedFunction(...args: Parameters<T>) {
    if (rafId) return
    
    rafId = requestAnimationFrame(() => {
      func(...args)
      rafId = null
    })
  }
}

// 延迟执行
export function delay(ms: number): Promise<void> {
  return new Promise(resolve => {
    setTimeout(resolve, ms)
  })
}

// 重试机制
export async function retry<T>(
  fn: () => Promise<T>,
  maxAttempts: number = 3,
  delayMs: number = 1000
): Promise<T> {
  let lastError: Error
  
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn()
    } catch (error) {
      lastError = error as Error
      
      if (attempt === maxAttempts) {
        throw lastError
      }
      
      await delay(delayMs * attempt)
    }
  }
  
  throw lastError!
}

// 对象池模式
export class ObjectPool<T> {
  private pool: T[] = []
  private createFn: () => T
  private resetFn?: (obj: T) => void

  constructor(createFn: () => T, resetFn?: (obj: T) => void) {
    this.createFn = createFn
    this.resetFn = resetFn
  }

  get(): T {
    if (this.pool.length > 0) {
      return this.pool.pop()!
    }
    return this.createFn()
  }

  release(obj: T): void {
    if (this.resetFn) {
      this.resetFn(obj)
    }
    this.pool.push(obj)
  }

  clear(): void {
    this.pool.length = 0
  }

  get size(): number {
    return this.pool.length
  }
}

// 缓存装饰器
export function memoize<T extends (...args: any[]) => any>(
  fn: T,
  keyGenerator?: (...args: Parameters<T>) => string
): T {
  const cache = new Map<string, ReturnType<T>>()
  
  return ((...args: Parameters<T>): ReturnType<T> => {
    const key = keyGenerator ? keyGenerator(...args) : JSON.stringify(args)
    
    if (cache.has(key)) {
      return cache.get(key)!
    }
    
    const result = fn(...args)
    cache.set(key, result)
    return result
  }) as T
}

// 批处理执行
export class BatchProcessor<T> {
  private batch: T[] = []
  private processFn: (items: T[]) => void
  private batchSize: number
  private timeout: number
  private timer: number | null = null

  constructor(
    processFn: (items: T[]) => void,
    batchSize: number = 10,
    timeout: number = 100
  ) {
    this.processFn = processFn
    this.batchSize = batchSize
    this.timeout = timeout
  }

  add(item: T): void {
    this.batch.push(item)
    
    if (this.batch.length >= this.batchSize) {
      this.flush()
    } else if (!this.timer) {
      this.timer = setTimeout(() => this.flush(), this.timeout)
    }
  }

  flush(): void {
    if (this.batch.length > 0) {
      this.processFn([...this.batch])
      this.batch.length = 0
    }
    
    if (this.timer) {
      clearTimeout(this.timer)
      this.timer = null
    }
  }
}

// 简单的事件发射器
export class EventEmitter<T extends Record<string, any[]>> {
  private listeners: Map<keyof T, Array<(...args: any[]) => void>> = new Map()

  on<K extends keyof T>(event: K, listener: (...args: T[K]) => void): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, [])
    }
    this.listeners.get(event)!.push(listener)
  }

  off<K extends keyof T>(event: K, listener: (...args: T[K]) => void): void {
    const eventListeners = this.listeners.get(event)
    if (eventListeners) {
      const index = eventListeners.indexOf(listener)
      if (index > -1) {
        eventListeners.splice(index, 1)
      }
    }
  }

  emit<K extends keyof T>(event: K, ...args: T[K]): void {
    const eventListeners = this.listeners.get(event)
    if (eventListeners) {
      eventListeners.forEach(listener => listener(...args))
    }
  }

  clear(): void {
    this.listeners.clear()
  }
}
