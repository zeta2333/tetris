<template>
  <div class="language-switch">
    <button 
      @click="toggleLanguage" 
      class="lang-btn"
      :title="currentLanguage === 'zh' ? '切换到英文' : 'Switch to Chinese'"
    >
      {{ currentLanguage === 'zh' ? '中' : 'EN' }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { getCurrentLanguage, setLanguage, currentLanguage, type Language } from '@/i18n'

function toggleLanguage() {
  const newLang: Language = currentLanguage.value === 'zh' ? 'en' : 'zh'
  setLanguage(newLang)
}
</script>

<style scoped>
.language-switch {
  position: fixed;
  top: 20px;
  left: 20px;
  z-index: 1000;
}

.lang-btn {
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.2) 0%, rgba(255, 255, 255, 0.1) 100%);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: white;
  width: 40px;
  height: 40px;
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
}

.lang-btn:hover {
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.3) 0%, rgba(255, 255, 255, 0.2) 100%);
  transform: translateY(-2px) scale(1.05);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
  border-color: rgba(255, 255, 255, 0.5);
}

.lang-btn:active {
  transform: translateY(0) scale(0.95);
}

/* 移动端优化 */
@media (max-width: 768px) {
  .language-switch {
    top: 15px;
    left: 15px;
  }
  
  .lang-btn {
    width: 35px;
    height: 35px;
    font-size: 0.8rem;
  }
}
</style>
