<template>
  <div class="keyboard-help-container">
    <!-- 帮助按钮 -->
    <button 
      @click="showHelp = !showHelp" 
      class="help-button"
      :class="{ active: showHelp }"
      :title="t('keyboardHelp.title')"
    >
      ?
    </button>

    <!-- 帮助弹窗 -->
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
import { t, currentLanguage } from '@/i18n'

const showHelp = ref(false)
</script>

<style scoped>
.keyboard-help-container {
  position: relative;
}

.help-button {
  position: fixed;
  bottom: 20px;
  right: 20px;
  width: 45px;
  height: 45px;
  border: none;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  color: rgba(255, 255, 255, 0.7);
  font-size: 20px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
}

.help-button:hover {
  background: rgba(255, 255, 255, 0.2);
  color: rgba(255, 255, 255, 0.9);
  transform: scale(1.1);
}

.help-button.active {
  background: rgba(255, 255, 255, 0.25);
  color: white;
}

.help-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(5px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
}

.help-modal {
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.15) 0%, rgba(255, 255, 255, 0.08) 100%);
  backdrop-filter: blur(20px);
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
  max-width: 500px;
  width: 90%;
  max-height: 80vh;
  overflow-y: auto;
  color: white;
}

.help-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 25px 30px 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.help-header h3 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
  background: linear-gradient(45deg, #ff0080, #00ffff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.close-button {
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.7);
  font-size: 24px;
  cursor: pointer;
  padding: 0;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: all 0.3s ease;
}

.close-button:hover {
  background: rgba(255, 255, 255, 0.1);
  color: white;
}

.help-content {
  padding: 20px 30px 30px;
}

.help-section {
  margin-bottom: 25px;
}

.help-section:last-child {
  margin-bottom: 0;
}

.help-section h4 {
  margin: 0 0 15px 0;
  font-size: 1.1rem;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.9);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.help-items {
  display: grid;
  gap: 10px;
}

.help-item {
  display: flex;
  align-items: center;
  gap: 15px;
}

.help-item .key {
  background: rgba(255, 255, 255, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 6px;
  padding: 6px 10px;
  font-family: monospace;
  font-size: 0.9rem;
  font-weight: bold;
  min-width: 40px;
  text-align: center;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.help-item .action {
  font-size: 0.95rem;
  color: rgba(255, 255, 255, 0.8);
}

/* 动画效果 */
.help-modal-enter-active,
.help-modal-leave-active {
  transition: all 0.3s ease;
}

.help-modal-enter-from,
.help-modal-leave-to {
  opacity: 0;
}

.help-modal-enter-from .help-modal,
.help-modal-leave-to .help-modal {
  transform: scale(0.8) translateY(20px);
}
</style>
