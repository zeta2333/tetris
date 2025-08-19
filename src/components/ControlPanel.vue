<template>
  <div class="control-panel">
    <!-- 语言切换按钮 -->
    <button 
      @click="toggleLanguage" 
      class="control-btn lang-btn"
      :title="currentLanguage === 'zh' ? '切换到英文' : 'Switch to Chinese'"
    >
      {{ currentLanguage === 'zh' ? '中' : 'EN' }}
    </button>

    <!-- 音效控制按钮 -->
    <button
      @click="toggleSound"
      class="control-btn sound-btn"
      :class="{ active: gameStore.soundEnabled }"
      :title="gameStore.soundEnabled ? t('soundOff') : t('soundOn')"
    >
      {{ gameStore.soundEnabled ? '🔊' : '🔇' }}
    </button>

    <!-- 键盘帮助按钮 -->
    <button 
      @click="toggleHelp" 
      class="control-btn help-btn"
      :class="{ active: showHelp }"
      :title="t('keyboardHelp.title')"
    >
      ⌨️
    </button>

    <!-- 键盘帮助弹窗 -->
    <Transition name="help-modal">
      <div v-if="showHelp" class="help-modal-overlay" @click="showHelp = false">
        <div class="help-modal" @click.stop>
          <div class="help-header">
            <h3>{{ t('keyboardHelp.title') }}</h3>
            <button @click="showHelp = false" class="close-button">×</button>
          </div>
          
          <div class="help-content">
            <div class="help-section">
              <h4>{{ t('keyboardHelp.movement') }}</h4>
              <div class="help-items">
                <div class="help-item">
                  <span class="key">←</span>
                  <span class="action">{{ t('keyboardHelp.actions.moveLeft') }}</span>
                </div>
                <div class="help-item">
                  <span class="key">→</span>
                  <span class="action">{{ t('keyboardHelp.actions.moveRight') }}</span>
                </div>
                <div class="help-item">
                  <span class="key">↓</span>
                  <span class="action">{{ t('keyboardHelp.actions.moveDown') }}</span>
                </div>
              </div>
            </div>

            <div class="help-section">
              <h4>{{ t('keyboardHelp.rotationFlip') }}</h4>
              <div class="help-items">
                <div class="help-item">
                  <span class="key">↑</span>
                  <span class="action">{{ t('keyboardHelp.actions.rotate') }}</span>
                </div>
                <div class="help-item">
                  <span class="key">Q / E</span>
                  <span class="action">{{ t('keyboardHelp.actions.flipHorizontal') }}</span>
                </div>
              </div>
            </div>

            <div class="help-section">
              <h4>{{ t('keyboardHelp.gameControl') }}</h4>
              <div class="help-items">
                <div class="help-item">
                  <span class="key">{{ currentLanguage === 'zh' ? '空格' : 'Space' }}</span>
                  <span class="action">{{ t('keyboardHelp.actions.drop') }}</span>
                </div>
                <div class="help-item">
                  <span class="key">P</span>
                  <span class="action">{{ t('keyboardHelp.actions.pause') }}</span>
                </div>
                <div class="help-item">
                  <span class="key">R</span>
                  <span class="action">{{ t('keyboardHelp.actions.restart') }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { t, currentLanguage, setLanguage, type Language } from '@/i18n'
import { useGameStore } from '@/stores/game'

const gameStore = useGameStore()
const showHelp = ref(false)

// 语言切换
function toggleLanguage() {
  const newLang: Language = currentLanguage.value === 'zh' ? 'en' : 'zh'
  setLanguage(newLang)
}

// 音效切换
function toggleSound() {
  gameStore.toggleSound()
}

// 帮助弹窗切换
function toggleHelp() {
  showHelp.value = !showHelp.value
}

// 音效状态通过gameStore直接访问
</script>

<style scoped>
.control-panel {
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 1000;
  display: flex;
  gap: 12px;
  align-items: center;
}

.control-btn {
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.2) 0%, rgba(255, 255, 255, 0.1) 100%);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: white;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  cursor: pointer;
  font-weight: bold;
  font-size: 0.9rem;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.control-btn:hover {
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.3) 0%, rgba(255, 255, 255, 0.2) 100%);
  transform: translateY(-2px) scale(1.05);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
  border-color: rgba(255, 255, 255, 0.5);
}

.control-btn:active {
  transform: translateY(0) scale(0.95);
}

/* 语言按钮特殊样式 */
.lang-btn {
  font-size: 0.85rem;
  font-weight: 600;
}

/* 音效按钮特殊样式 */
.sound-btn {
  font-size: 1.1rem;
}

.sound-btn.active {
  background: linear-gradient(135deg, rgba(76, 175, 80, 0.3) 0%, rgba(76, 175, 80, 0.2) 100%);
  border-color: rgba(76, 175, 80, 0.5);
  box-shadow: 0 4px 15px rgba(76, 175, 80, 0.3);
}

/* 帮助按钮特殊样式 */
.help-btn {
  font-size: 1rem;
}

.help-btn.active {
  background: linear-gradient(135deg, rgba(33, 150, 243, 0.3) 0%, rgba(33, 150, 243, 0.2) 100%);
  border-color: rgba(33, 150, 243, 0.5);
  box-shadow: 0 4px 15px rgba(33, 150, 243, 0.3);
}

/* 帮助弹窗样式 */
.help-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  backdrop-filter: blur(5px);
}

.help-modal {
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
  border-radius: 20px;
  padding: 30px;
  max-width: 600px;
  width: 90%;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.help-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 25px;
  padding-bottom: 15px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.help-header h3 {
  color: #fff;
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
}

.close-button {
  background: none;
  border: none;
  color: #fff;
  font-size: 1.5rem;
  cursor: pointer;
  padding: 5px;
  border-radius: 50%;
  width: 35px;
  height: 35px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.close-button:hover {
  background: rgba(255, 255, 255, 0.1);
  transform: scale(1.1);
}

.help-content {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 25px;
}

.help-section h4 {
  color: #64b5f6;
  margin: 0 0 15px 0;
  font-size: 1.1rem;
  font-weight: 600;
}

.help-items {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.help-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 0;
}

.key {
  background: linear-gradient(135deg, #333 0%, #555 100%);
  color: #fff;
  padding: 6px 12px;
  border-radius: 8px;
  font-family: 'Courier New', monospace;
  font-weight: bold;
  font-size: 0.9rem;
  min-width: 50px;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.action {
  color: #e0e0e0;
  font-size: 0.95rem;
  flex: 1;
}

/* 动画效果 */
.help-modal-enter-active,
.help-modal-leave-active {
  transition: all 0.3s ease;
}

.help-modal-enter-from,
.help-modal-leave-to {
  opacity: 0;
  transform: scale(0.9);
}

/* 移动端适配 */
@media (max-width: 768px) {
  .control-panel {
    top: 15px;
    right: 15px;
    gap: 10px;
  }
  
  .control-btn {
    width: 40px;
    height: 40px;
    font-size: 0.8rem;
  }
  
  .help-modal {
    padding: 20px;
    margin: 20px;
    max-height: 85vh;
  }
  
  .help-content {
    grid-template-columns: 1fr;
    gap: 20px;
  }
}

@media (max-width: 480px) {
  .control-panel {
    gap: 8px;
  }
  
  .control-btn {
    width: 36px;
    height: 36px;
    font-size: 0.75rem;
  }
}
</style>
