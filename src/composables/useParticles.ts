import { ref, onMounted, onUnmounted } from 'vue'
import type { Particle } from '@/types/game'

export function useParticles() {
  const particles = ref<Particle[]>([])
  const animationFrame = ref<number | null>(null)

  // 创建粒子
  const createParticle = (
    x: number, 
    y: number, 
    options: Partial<{
      vx: number
      vy: number
      color: string
      size: number
      life: number
      maxLife: number
      gravity: number
      friction: number
    }> = {}
  ): Particle => {
    return {
      id: `particle_${Date.now()}_${Math.random()}`,
      x,
      y,
      vx: options.vx ?? (Math.random() - 0.5) * 4,
      vy: options.vy ?? (Math.random() - 0.5) * 4,
      color: options.color ?? '#ffffff',
      size: options.size ?? 2 + Math.random() * 3,
      life: 0,
      maxLife: options.maxLife ?? 60 + Math.random() * 30
    }
  }

  // 添加粒子
  const addParticles = (
    x: number, 
    y: number, 
    count: number = 10, 
    options: Parameters<typeof createParticle>[2] = {}
  ) => {
    for (let i = 0; i < count; i++) {
      particles.value.push(createParticle(x, y, options))
    }
  }

  // 添加爆炸效果
  const addExplosion = (x: number, y: number, color: string = '#ffd700') => {
    // 减少粒子数量以提高性能
    const particleCount = Math.min(12, 8 + Math.random() * 6)

    for (let i = 0; i < particleCount; i++) {
      const angle = (Math.PI * 2 * i) / particleCount
      const speed = 2 + Math.random() * 3

      particles.value.push(createParticle(x, y, {
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color,
        size: 3 + Math.random() * 4,
        maxLife: 30 + Math.random() * 15 // 减少生命周期
      }))
    }
  }

  // 添加线条清除效果
  const addLineClearEffect = (y: number, boardWidth: number, cellSize: number) => {
    // 减少粒子数量以提高性能
    const particleCount = Math.min(20, boardWidth * 2)

    for (let i = 0; i < particleCount; i++) {
      const x = (i / 2) * cellSize + Math.random() * cellSize
      const particleY = y * cellSize + Math.random() * cellSize

      particles.value.push(createParticle(x, particleY, {
        vx: (Math.random() - 0.5) * 6,
        vy: -2 - Math.random() * 3,
        color: `hsl(${Math.random() * 60 + 30}, 100%, 60%)`, // 黄色到橙色
        size: 2 + Math.random() * 3,
        maxLife: 40 + Math.random() * 20 // 减少生命周期
      }))
    }
  }

  // 添加彩虹效果
  const addRainbowEffect = (x: number, y: number) => {
    const colors = ['#ff0000', '#ff7f00', '#ffff00', '#00ff00', '#0000ff', '#4b0082', '#9400d3']
    
    colors.forEach((color, index) => {
      setTimeout(() => {
        addParticles(x, y, 8, {
          color,
          vx: (Math.random() - 0.5) * 4,
          vy: -1 - Math.random() * 2,
          size: 3 + Math.random() * 2,
          maxLife: 80 + Math.random() * 40
        })
      }, index * 50)
    })
  }

  // 添加星星效果
  const addStarEffect = (x: number, y: number, count: number = 5) => {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count
      const distance = 20 + Math.random() * 30
      
      particles.value.push(createParticle(
        x + Math.cos(angle) * distance,
        y + Math.sin(angle) * distance,
        {
          vx: Math.cos(angle) * 0.5,
          vy: Math.sin(angle) * 0.5,
          color: '#ffffff',
          size: 4 + Math.random() * 2,
          maxLife: 120 + Math.random() * 60
        }
      ))
    }
  }

  // 添加火花效果
  const addSparkEffect = (x: number, y: number) => {
    const sparkCount = 8 + Math.random() * 6
    
    for (let i = 0; i < sparkCount; i++) {
      const angle = Math.random() * Math.PI * 2
      const speed = 1 + Math.random() * 2
      
      particles.value.push(createParticle(x, y, {
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: `hsl(${Math.random() * 60 + 15}, 100%, 70%)`, // 橙色到黄色
        size: 1 + Math.random() * 2,
        maxLife: 30 + Math.random() * 20
      }))
    }
  }

  // 更新粒子
  const updateParticles = () => {
    particles.value = particles.value.filter(particle => {
      // 更新位置
      particle.x += particle.vx
      particle.y += particle.vy

      // 应用重力
      particle.vy += 0.1

      // 应用摩擦力
      particle.vx *= 0.99
      particle.vy *= 0.99

      // 更新生命周期
      particle.life++

      // 移除过期粒子或超出屏幕的粒子
      return particle.life < particle.maxLife &&
             particle.y < window.innerHeight + 100 &&
             particle.x > -100 &&
             particle.x < window.innerWidth + 100
    })

    // 强制限制粒子数量，防止性能问题
    if (particles.value.length > 150) {
      particles.value = particles.value.slice(-100)
    }
  }

  // 清除所有粒子
  const clearParticles = () => {
    particles.value = []
  }

  // 获取粒子样式
  const getParticleStyle = (particle: Particle) => {
    const opacity = 1 - (particle.life / particle.maxLife)
    const scale = opacity
    
    return {
      position: 'absolute' as const,
      left: `${particle.x}px`,
      top: `${particle.y}px`,
      width: `${particle.size}px`,
      height: `${particle.size}px`,
      backgroundColor: particle.color,
      borderRadius: '50%',
      opacity: opacity.toString(),
      transform: `scale(${scale})`,
      pointerEvents: 'none' as const,
      zIndex: 1000
    }
  }

  // 生命周期管理（移除自动动画循环）
  onUnmounted(() => {
    clearParticles()
  })

  return {
    particles,
    addParticles,
    addExplosion,
    addLineClearEffect,
    addRainbowEffect,
    addStarEffect,
    addSparkEffect,
    updateParticles,
    clearParticles,
    getParticleStyle
  }
}
