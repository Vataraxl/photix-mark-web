import { ref, watchEffect } from 'vue'

const isDark = ref(false)

function applyTheme() {
  document.documentElement.classList.toggle('dark', isDark.value)
  localStorage.setItem('photix-theme', isDark.value ? 'dark' : 'light')
}

// 初始化
const saved = localStorage.getItem('photix-theme')
isDark.value = saved === 'dark'

// 也检查系统偏好
if (!saved) {
  isDark.value = window.matchMedia('(prefers-color-scheme: dark)').matches
}

applyTheme()

watchEffect(() => {
  applyTheme()
})

export function useDarkMode() {
  function toggle() {
    isDark.value = !isDark.value
  }

  return { isDark, toggle }
}
