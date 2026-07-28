<template>
  <div class="min-h-screen bg-background flex flex-col items-center justify-center p-4">
    <!-- Dark Mode Toggle -->
    <button
      @click="toggleDark"
      class="fixed top-4 right-4 p-2.5 rounded-full bg-surface-variant hover:bg-surface-variant/80 transition-colors shadow-md-elevation-1 z-50"
      :title="isDark ? '切换到浅色模式' : '切换到深色模式'"
    >
      <svg v-if="isDark" class="w-5 h-5 text-on-surface-variant" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
      </svg>
      <svg v-else class="w-5 h-5 text-on-surface-variant" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
      </svg>
    </button>

    <div class="max-w-lg w-full animate-fade-in-up">
      <!-- Logo & Title -->
      <div class="text-center mb-8">
        <div class="w-20 h-20 flex items-center justify-center mx-auto mb-4">
          <img :src="asset('/logo.svg')" alt="Photix Mark Logo" class="w-full h-full object-contain" />
        </div>
        <h1 class="text-4xl md:text-5xl font-bold text-on-surface tracking-tight mb-2">
          Photix Mark
          <span class="text-sm md:text-base font-normal text-muted-foreground ml-2">renewed by Vatarax</span>
        </h1>
        <p class="text-base md:text-lg text-muted-foreground">为你的摄影作品，优雅地附上专属水印与参数</p>
      </div>

      <!-- Features -->
      <div class="grid grid-cols-3 gap-3 mb-8">
        <div class="text-center card-surface p-4">
          <div class="w-10 h-10 bg-primary-container rounded-full flex items-center justify-center mx-auto mb-2">
            <svg class="w-5 h-5 text-on-primary-container" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <p class="text-sm text-on-surface font-medium">隐私安全</p>
        </div>
        <div class="text-center card-surface p-4">
          <div class="w-10 h-10 bg-primary-container rounded-full flex items-center justify-center mx-auto mb-2">
            <svg class="w-5 h-5 text-on-primary-container" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <p class="text-sm text-on-surface font-medium">批量处理</p>
        </div>
        <div class="text-center card-surface p-4">
          <div class="w-10 h-10 bg-primary-container rounded-full flex items-center justify-center mx-auto mb-2">
            <svg class="w-5 h-5 text-on-primary-container" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
            </svg>
          </div>
          <p class="text-sm text-on-surface font-medium">实时预览</p>
        </div>
      </div>

      <!-- Upload Card -->
      <Card class="card-surface">
        <ImageUploader @upload="handleUpload" />
      </Card>
    </div>

    <!-- Footer -->
    <div class="mt-12 text-center space-y-3">
      <!-- Cache Settings -->
      <div class="flex items-center justify-center gap-2">
        <span class="text-xs text-muted-foreground">记住我的设置</span>
        <button
          @click="cacheEnabled = !cacheEnabled"
          :class="[
            'relative inline-flex h-5 w-9 items-center rounded-full transition-colors',
            cacheEnabled ? 'bg-primary' : 'bg-muted border border-border'
          ]"
        >
          <span
            :class="[
              'inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform',
              cacheEnabled ? 'translate-x-4' : 'translate-x-1'
            ]"
          />
        </button>
      </div>
      <p class="text-xs text-muted-foreground">© 2025 Photix Mark</p>
      <a
        href="https://github.com/LeoonLiang/photix-mark-web"
        target="_blank"
        rel="noopener noreferrer"
        class="inline-flex items-center justify-center p-2 rounded-full hover:bg-muted transition-colors"
        title="GitHub"
      >
        <svg class="w-5 h-5 text-muted-foreground hover:text-foreground transition-colors" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
        </svg>
      </a>
    </div>
  </div>
</template>

<script setup lang="ts">
import Card from '~/components/ui/Card.vue'
import ImageUploader from '~/components/ImageUploader.vue'
import { asset } from '~/utils/asset'
import { useDarkMode } from '~/composables/useDarkMode'
import { useCache } from '~/composables/useCache'

const { isDark, toggle: toggleDark } = useDarkMode()
const { enabled: cacheEnabled } = useCache()

const emit = defineEmits<{
  upload: [files: File[]]
}>()

function handleUpload(files: File[]) {
  emit('upload', files)
}
</script>
