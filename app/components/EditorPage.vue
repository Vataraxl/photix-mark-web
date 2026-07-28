<template>
  <div class="h-screen flex flex-col bg-background overflow-hidden">
    <!-- Header - 桌面端 -->
    <header class="bg-background/80 backdrop-blur-xl border-b border-border h-16 flex-shrink-0 items-center px-6 shadow-sm hidden lg:flex">
      <div class="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity" @click="$emit('reset')" title="返回首页">
        <div class="w-10 h-10 flex items-center justify-center">
          <img :src="asset('/logo.svg')" alt="Photix Mark Logo" class="w-full h-full object-contain" />
        </div>
        <div>
          <h1 class="font-bold text-lg text-foreground tracking-tight">Photix Mark</h1>
          <p class="text-xs text-muted-foreground">{{ store.uploadedFiles.length }} 张图片</p>
        </div>
      </div>

      <div class="ml-auto flex items-center gap-3">
        <button
          @click="toggleDark"
          class="p-2 rounded-full bg-surface-variant hover:bg-surface-variant/80 transition-colors"
          :title="isDark ? '切换到浅色模式' : '切换到深色模式'"
        >
          <svg v-if="isDark" class="w-4 h-4 text-on-surface-variant" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
          <svg v-else class="w-4 h-4 text-on-surface-variant" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
          </svg>
        </button>
        <Button @click="$emit('reset')" variant="outline" size="sm">
          <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
          </svg>
          重新开始
        </Button>
      </div>
    </header>

    <!-- Mobile Header - 移动端简化版 -->
    <header class="bg-background/95 backdrop-blur-xl border-b border-border h-12 flex-shrink-0 flex items-center justify-between px-3 shadow-sm lg:hidden">
      <!-- 返回按钮 -->
      <button @click="$emit('reset')" class="p-2 hover:bg-muted rounded-lg transition-colors">
        <svg class="w-5 h-5 text-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      <!-- 应用到全部按钮 -->
      <Button
        @click="applyToAll"
        :disabled="processing || store.currentTemplateId === 'noProcess'"
        variant="secondary"
        size="sm"
        class="text-xs px-3 py-1.5 rounded-full"
      >
        应用到全部
      </Button>

      <!-- 导出按钮 -->
      <Button
        @click="downloadAll"
        variant="default"
        size="sm"
        class="text-xs px-3 py-1.5 font-medium"
      >
        导出全部
      </Button>
    </header>

    <!-- Main Editor - 桌面端 -->
    <main class="flex-1 hidden lg:block" style="min-height: 0; overflow: hidden; padding: 16px;">
      <div class="h-full grid grid-cols-12" style="gap: 16px;">
        <!-- Left: Image Carousel (70%) -->
        <div class="col-span-12 lg:col-span-8" style="min-height: 0;">
          <div class="h-full bg-muted backdrop-blur-xl shadow-lg shadow-primary/5 rounded-lg" style="overflow: hidden; padding: 12px;">
            <ClientOnly>
              <ImageCarousel
                :files="store.uploadedFiles"
                :current-index="store.currentIndex"
                :processors="effectiveProcessors"
                :user-config="store.currentConfig"
                :preview-urls="store.previewUrls"
                :custom-logos="store.customLogos"
                :image-states="store.imageStates"
                :exif-cache="store.exifCache"
                :current-exif="store.currentExif"
                :selected-signature="store.selectedSignature"
                @update:current-index="store.currentIndex = $event"
                @update:exif-overrides="store.updateCurrentExifOverrides"
                @append-files="handleAppendFiles"
                @remove-file="store.removeFile"
              />
            </ClientOnly>
          </div>
        </div>

        <!-- Right: Control Panel (30%) -->
        <div class="col-span-12 lg:col-span-4" style="min-height: 0; overflow: hidden;">
          <div class="h-full overflow-y-auto space-y-4" style="padding-right: 4px;">
          <!-- Template Selection -->
          <Card class="bg-card/80 backdrop-blur-xl shadow-lg shadow-primary/5">
            <CardHeader class="border-b bg-muted py-3">
              <CardTitle class="text-base">模板选择</CardTitle>
            </CardHeader>
            <CardContent>
              <TemplateSelector
                :templates="templates"
                :selected-id="store.currentTemplateId"
                @select="store.selectTemplate"
              />
            </CardContent>
          </Card>

          <!-- Template Configuration -->
          <Card v-if="store.currentTemplateId !== 'noProcess'" class="bg-card/80 backdrop-blur-xl shadow-lg shadow-primary/5">
            <CardHeader class="border-b bg-muted py-3">
              <CardTitle class="text-base">模板配置</CardTitle>
            </CardHeader>
            <CardContent>
              <TemplateConfigComponent
                :template="currentTemplate"
                :exif="store.currentExif"
                :has-signature-image="!!store.selectedSignature"
                v-model="store.currentConfig"
              />
            </CardContent>
          </Card>

          <!-- Brand Logo Manager -->
          <Card v-if="store.uploadedFiles.length > 0" class="bg-card/80 backdrop-blur-xl shadow-lg shadow-primary/5">
            <CardHeader class="border-b bg-muted py-3">
              <CardTitle class="text-base">品牌 Logo</CardTitle>
            </CardHeader>
            <CardContent>
              <BrandLogoManager
                :brands="store.dynamicBrandStats"
                :no-brand-count="store.dynamicNoBrandCount"
                @logo-uploaded="handleLogoUploaded"
              />
            </CardContent>
          </Card>

          <!-- Signature Manager -->
          <Card v-if="store.uploadedFiles.length > 0" class="bg-card/80 backdrop-blur-xl shadow-lg shadow-primary/5">
            <CardHeader class="border-b bg-muted py-3">
              <CardTitle class="text-base">签名图片</CardTitle>
            </CardHeader>
            <CardContent>
              <SignatureUploader />
            </CardContent>
          </Card>

          <!-- Action Buttons -->
          <div class="space-y-3">
            <!-- Apply Buttons -->
            <div class="space-y-2">
              <Button
                @click="applyToAll"
                :disabled="processing || store.currentTemplateId === 'noProcess'"
                class="w-full"
                size="lg"
              >
                <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                应用到所有图片
              </Button>


            </div>

            <!-- Download Buttons -->
            <div class="space-y-2 pt-2 border-t">
              <Button
                @click="downloadCurrent"
                variant="secondary"
                class="w-full"
              >
                <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                导出当前图片
              </Button>

              <Button
                @click="downloadAll"
                variant="secondary"
                class="w-full"
              >
                <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
                </svg>
                导出全部图片
              </Button>
            </div>
          </div>
          </div>
        </div>
      </div>
    </main>

    <!-- Mobile Main - 移动端布局 -->
    <main class="flex-1 lg:hidden flex flex-col relative bg-muted/30" style="min-height: 0; overflow: hidden;">
      <!-- Preview Area -->
      <div class="flex-1" style="min-height: 0; padding: 4px;">
        <div class="h-full bg-card/90 backdrop-blur-xl shadow-lg rounded-lg" style="overflow: hidden; padding: 6px;">
          <ClientOnly>
            <ImageCarousel
              :files="store.uploadedFiles"
              :current-index="store.currentIndex"
              :processors="effectiveProcessors"
              :user-config="store.currentConfig"
              :preview-urls="store.previewUrls"
              :custom-logos="store.customLogos"
              :image-states="store.imageStates"
              :exif-cache="store.exifCache"
              :current-exif="store.currentExif"
              :selected-signature="store.selectedSignature"
              @update:current-index="store.currentIndex = $event"
              @update:exif-overrides="store.updateCurrentExifOverrides"
              @append-files="handleAppendFiles"
              @remove-file="store.removeFile"
            />
          </ClientOnly>
        </div>
      </div>

      <!-- Bottom Control Tabs -->
      <div class="flex-shrink-0 bg-background/95 backdrop-blur-xl border-t border-border">
        <!-- Tab Content -->
        <div class="overflow-y-auto" style="max-height: 50vh;">
          <!-- 模板选择 Tab -->
          <div v-show="currentMobileTab === 'template'" class="px-3 pt-2 pb-3 space-y-2">
            <TemplateSelector
              :templates="templates"
              :selected-id="store.currentTemplateId"
              @select="store.selectTemplate"
            />

            <!-- Template Configuration -->
            <TemplateConfigComponent
              v-if="store.currentTemplateId !== 'noProcess'"
              :template="currentTemplate"
              :exif="store.currentExif"
              v-model="store.currentConfig"
            />
          </div>

          <!-- 品牌管理 Tab -->
          <div v-show="currentMobileTab === 'brand'" class="px-3 pt-2 pb-3 space-y-4">
            <BrandLogoManager
              :brands="store.dynamicBrandStats"
              :no-brand-count="store.dynamicNoBrandCount"
              :custom-logos="store.customLogos"
              @update:custom-logos="store.setCustomLogos"
              @logo-uploaded="handleLogoUploaded"
            />

            <!-- 签名图片 -->
            <div class="border-t border-border pt-3">
              <p class="text-sm font-semibold text-foreground mb-2">签名图片</p>
              <SignatureUploader />
            </div>
          </div>

          <!-- 应用 Tab -->
          <div v-show="currentMobileTab === 'apply'" class="p-3 space-y-2">
            <Button
              @click="applyToAll"
              :disabled="processing || store.currentTemplateId === 'noProcess'"
              class="w-full"
              size="lg"
            >
              <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              应用到所有图片
            </Button>


          </div>

          <!-- 导出 Tab -->
          <div v-show="currentMobileTab === 'export'" class="p-3 space-y-2">
            <Button
              @click="downloadCurrent"
              variant="secondary"
              class="w-full"
              size="lg"
            >
              <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              导出当前图片
            </Button>

            <Button
              @click="downloadAll"
              variant="secondary"
              class="w-full"
            >
              <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
              </svg>
              导出全部图片
            </Button>
          </div>
        </div>

        <!-- Bottom Icon Navigation -->
        <div class="border-t border-border bg-background">
          <div class="flex items-center justify-around px-2 py-2 safe-area-inset-bottom">
            <button
              v-for="tab in mobileTabs"
              :key="tab.id"
              @click="currentMobileTab = tab.id"
              :class="[
                'flex flex-col items-center justify-center gap-1 px-4 py-1.5 rounded-lg transition-all min-w-[64px]',
                currentMobileTab === tab.id
                  ? 'text-primary'
                  : 'text-muted-foreground'
              ]"
            >
              <component :is="tab.icon" class="w-5 h-5" />
              <span class="text-[10px] font-medium">{{ tab.label }}</span>
            </button>
          </div>
        </div>
      </div>
    </main>

    <!-- Processing Progress Modal -->
    <ProcessingProgress
      v-if="processing || downloading"
      :progress="processing ? progress : downloadProgress"
    />


  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed, defineComponent, onMounted } from 'vue'
import { useTemplates } from '~/composables/useTemplates'
import { useBatchProcessor } from '~/composables/useBatchProcessor'
import { useImageProcessor } from '~/composables/useImageProcessor'
import { useToast } from '~/composables/useToast'
import { asset } from '~/utils/asset'
import { useConfirm } from '~/composables/useConfirm'
import { useExif } from '~/composables/useExif'
import { useDarkMode } from '~/composables/useDarkMode'
import { downloadImages } from '~/utils/download'
import { canvasToBlob } from '~/utils/canvas'
import { buildCustomLogoConfig } from '~/utils/customLogos'
import { useEditorStore } from '~/stores/editor'
import type { TemplateConfig } from '~/lib/templates/types'
import type { ProcessorStep } from '~/lib/processors/types'
import type { ResponsiveProcessors } from '~/lib/templates/types'
import Button from '~/components/ui/Button.vue'
import Card from '~/components/ui/Card.vue'
import CardHeader from '~/components/ui/CardHeader.vue'
import CardTitle from '~/components/ui/CardTitle.vue'
import CardContent from '~/components/ui/CardContent.vue'
import BrandLogoManager from '~/components/BrandLogoManager.vue'
import SignatureUploader from '~/components/SignatureUploader.vue'
import ImageCarousel from '~/components/ImageCarousel.vue'
import ClientOnly from '~/components/ClientOnly.vue'
import TemplateSelector from '~/components/TemplateSelector.vue'
import TemplateConfigComponent from '~/components/TemplateConfig.vue'
import ProcessingProgress from '~/components/ProcessingProgress.vue'

// Emits
const emit = defineEmits<{
  reset: [force?: boolean]
}>()

// Store
const store = useEditorStore()
const { isDark, toggle: toggleDark } = useDarkMode()

// 从缓存恢复设置
store.restoreFromCache()

// Toast & Confirm
const { success, error: showError } = useToast()
const { confirm } = useConfirm()

// 模板管理
const { templates } = useTemplates()
const { readExif } = useExif()

// 根据ID获取模板对象
const currentTemplate = computed<TemplateConfig>(() => {
  return templates.value.find(t => t.id === store.currentTemplateId) || templates.value[0]
})

// 批量处理
const { processBatch, processing, progress } = useBatchProcessor()
const { processImage } = useImageProcessor()

// 下载进度
const downloading = ref(false)
const downloadProgress = ref({ current: 0, total: 0, percent: 0 })

// 移动端 Tab 状态
const currentMobileTab = ref('template')

// 移动端 Tab 配置
const mobileTabs = [
  {
    id: 'template',
    label: '模板',
    icon: defineComponent({
      template: `
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 5a1 1 0 011-1h4a1 1 0 011 1v7a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM14 5a1 1 0 011-1h4a1 1 0 011 1v7a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 16a1 1 0 011-1h4a1 1 0 011 1v3a1 1 0 01-1 1H5a1 1 0 01-1-1v-3zM14 16a1 1 0 011-1h4a1 1 0 011 1v3a1 1 0 01-1 1h-4a1 1 0 01-1-1v-3z" />
        </svg>
      `
    })
  },
  {
    id: 'brand',
    label: '品牌',
    icon: defineComponent({
      template: `
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      `
    })
  },
  {
    id: 'apply',
    label: '应用',
    icon: defineComponent({
      template: `
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      `
    })
  },
  {
    id: 'export',
    label: '导出',
    icon: defineComponent({
      template: `
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
        </svg>
      `
    })
  }
]

// 监听索引变化
watch(() => store.currentIndex, () => {
  store.loadCurrentImageState()
})

// 监听 exif 变化
watch(
  () => store.currentFile ? store.exifCache.get(store.currentFile) : null,
  () => {
    const file = store.currentFile
    if (!file) return
    store.currentExif = store.getMergedExifForFile(file, store.currentExifOverrides)
  },
  { deep: true }
)

// 监听模板选择变化 - 清除缓存
watch(() => store.currentTemplateId, () => {
  const file = store.currentFile
  if (file) {
    const newProcessed = new Map(store.processedCache)
    const newPreview = new Map(store.previewUrls)
    newProcessed.delete(file)
    newPreview.delete(file)
    store.setProcessedCache(newProcessed)
    store.setPreviewUrls(newPreview)
  }
  store.saveCurrentImageState()
})

// 监听配置变化 - 清除缓存并同步到相同模板的其他图片
watch(() => store.currentConfig, () => {
  const file = store.currentFile
  if (file) {
    const newProcessed = new Map(store.processedCache)
    const newPreview = new Map(store.previewUrls)
    newProcessed.delete(file)
    newPreview.delete(file)
    store.setProcessedCache(newProcessed)
    store.setPreviewUrls(newPreview)
  }
  store.saveCurrentImageState()
  store.syncConfigToSameTemplate()
}, { deep: true })

// 监听签名选择变化
watch(() => store.selectedSignature, (value) => {
  const file = store.currentFile
  if (file) {
    const newProcessed = new Map(store.processedCache)
    const newPreview = new Map(store.previewUrls)
    newProcessed.delete(file)
    newPreview.delete(file)
    store.setProcessedCache(newProcessed)
    store.setPreviewUrls(newPreview)
  }

  // 自动启用签名
  if (value && store.currentConfig.signatureEnabled === false) {
    store.currentConfig = {
      ...store.currentConfig,
      signatureEnabled: true
    }
  }

  store.saveCurrentImageState()
})

// 获取有效处理器（附加签名处理器）
function getEffectiveProcessors(template: TemplateConfig): ProcessorStep[] | ResponsiveProcessors {
  const baseProcessors = template.processors

  if (!store.selectedSignature) return baseProcessors
  if (store.currentConfig.signatureEnabled === false) return baseProcessors

  const hasSig = (procs: ProcessorStep[]) => procs.some(p => p.processor_name === 'signature_overlay')

  const sigStep: ProcessorStep = {
    processor_name: 'signature_overlay',
    signaturePosition: store.currentConfig.signaturePosition,
    signatureSize: store.currentConfig.signatureSize,
    signatureOpacity: store.currentConfig.signatureOpacity,
    signatureMargin: store.currentConfig.signatureMargin,
    signatureRotation: store.currentConfig.signatureRotation
  }

  if (Array.isArray(baseProcessors)) {
    return hasSig(baseProcessors) ? baseProcessors : [...baseProcessors, sigStep]
  }

  return {
    landscape: hasSig(baseProcessors.landscape) ? baseProcessors.landscape : [...baseProcessors.landscape, sigStep],
    portrait: hasSig(baseProcessors.portrait) ? baseProcessors.portrait : [...baseProcessors.portrait, sigStep],
    square: baseProcessors.square
      ? (hasSig(baseProcessors.square) ? baseProcessors.square : [...baseProcessors.square, sigStep])
      : undefined
  }
}

const effectiveProcessors = computed(() => getEffectiveProcessors(currentTemplate.value))

// 获取带有签名图片的配置
function getConfigWithSignature(file: File, config: Record<string, any>) {
  const baseConfig = getConfigWithCustomLogo(file, config)
  if (store.selectedSignature && store.currentConfig.signatureEnabled !== false) {
    return {
      ...baseConfig,
      signatureImage: store.selectedSignature
    }
  }
  return baseConfig
}

function getConfigWithCustomLogo(file: File, config: Record<string, any>) {
  const exif = store.getMergedExifForFile(file)
  const brand = exif?.Make?.trim()
  return {
    ...config,
    ...buildCustomLogoConfig(brand, store.customLogos)
  }
}

// 处理追加文件
async function handleAppendFiles(newFiles: File[]) {
  if (newFiles.length === 0) return

  const exifDataList: { file: File; exif: Record<string, any> }[] = []
  for (const file of newFiles) {
    try {
      const exif = await readExif(file)
      exifDataList.push({ file, exif })
    } catch (error) {
      console.error('Failed to read EXIF for appended file:', error)
      exifDataList.push({ file, exif: {} })
    }
  }

  store.appendFiles(newFiles, exifDataList)
}

// 处理Logo上传成功
async function handleLogoUploaded(brand: string, updatedLogos: Map<string, string>) {
  const brandName = brand || '无品牌'
  const filesToReprocess: File[] = []

  for (const file of store.uploadedFiles) {
    const state = store.getEffectiveImageState(file)
    const exif = store.getMergedExifForFile(file)
    const fileBrand = exif?.Make?.trim()

    if (!state || state.templateId === 'noProcess') continue

    if (brand === '') {
      if (!fileBrand) filesToReprocess.push(file)
    } else {
      if (fileBrand === brand) filesToReprocess.push(file)
    }
  }

  if (filesToReprocess.length === 0) {
    success(`${brandName} Logo 已更新`)
    return
  }

  success(`${brandName} Logo 已更新，正在重新处理 ${filesToReprocess.length} 张图片...`)

  try {
    let processedCount = 0
    const newProcessedCache = new Map(store.processedCache)
    const newPreviewUrls = new Map(store.previewUrls)

    for (const file of filesToReprocess) {
      const state = store.getEffectiveImageState(file)
      if (!state) continue

      const template = templates.value.find(t => t.id === state.templateId)
      if (!template) continue

      const exif = store.getMergedExifForFile(file)
      const fileBrand = exif?.Make?.trim()
      const configWithLogo = {
        ...state.config,
        ...buildCustomLogoConfig(fileBrand, updatedLogos),
        ...(store.selectedSignature && store.currentConfig.signatureEnabled !== false
          ? { signatureImage: store.selectedSignature }
          : {})
      }

      try {
        const canvas = await processImage(file, getEffectiveProcessors(template) as any, configWithLogo, state.exifOverrides)
        const blob = await canvasToBlob(canvas)
        newProcessedCache.set(file, { canvas, blob })
        const previewUrl = canvas.toDataURL('image/jpeg', 0.8)
        newPreviewUrls.set(file, previewUrl)
        processedCount++
      } catch (error) {
        console.error(`Failed to reprocess ${file.name}:`, error)
      }
    }

    store.setProcessedCache(newProcessedCache)
    store.setPreviewUrls(newPreviewUrls)
    success(`${brandName} Logo 已应用到 ${processedCount} 张图片`)
  } catch (error) {
    console.error('Reprocess error:', error)
    showError('重新处理失败，请重试')
  }
}

// 应用到所有图片
async function applyToAll() {
  const confirmed = await confirm({
    title: '应用到全部图片',
    message: `确定要将当前模板应用到全部 ${store.uploadedFiles.length} 张图片吗？`,
    confirmText: '应用',
    cancelText: '取消'
  })

  if (!confirmed) return

  const newImageStates = new Map(store.imageStates)
  store.uploadedFiles.forEach(file => {
    const state = store.getEffectiveImageState(file)
    newImageStates.set(file, {
      templateId: store.currentTemplateId,
      config: { ...store.currentConfig },
      exifOverrides: { ...(state?.exifOverrides || {}) }
    })
  })
  store.setImageStates(newImageStates)

  if (store.currentTemplateId === 'noProcess') {
    store.setProcessedCache(new Map())
    store.setPreviewUrls(new Map())
    success('已应用到所有图片！')
    return
  }

  try {
    const results = await processBatch(
      store.uploadedFiles,
      getEffectiveProcessors(currentTemplate.value) as any,
      store.currentConfig,
      (file) => {
        return {
          config: getConfigWithSignature(file, store.currentConfig),
          exifOverride: store.getEffectiveImageState(file)?.exifOverrides
        }
      }
    )

    const newProcessedCache = new Map(store.processedCache)
    const newPreviewUrls = new Map(store.previewUrls)

    results.forEach(result => {
      newProcessedCache.set(result.file, { canvas: result.canvas, blob: result.blob })
      const previewUrl = result.canvas.toDataURL('image/jpeg', 0.8)
      newPreviewUrls.set(result.file, previewUrl)
    })

    store.setProcessedCache(newProcessedCache)
    store.setPreviewUrls(newPreviewUrls)
    success('处理完成！所有图片已应用模板。')
  } catch (error) {
    console.error('Processing error:', error)
    showError('处理失败，请重试')
  }
}

// 下载当前图片
async function downloadCurrent() {
  try {
    const activeFile = store.currentFile
    if (!activeFile) return
    const state = store.getEffectiveImageState(activeFile)
    if (!state) return

    let blob: Blob
    const cached = store.processedCache.get(activeFile)

    if (cached) {
      blob = cached.blob
    } else {
      const template = templates.value.find(t => t.id === state.templateId)
      if (!template) return

      const configWithLogo = getConfigWithSignature(activeFile, state.config)
      const canvas = await processImage(
        activeFile,
        getEffectiveProcessors(template) as any,
        configWithLogo,
        state.exifOverrides
      )
      blob = await canvasToBlob(canvas)

      const newProcessedCache = new Map(store.processedCache)
      newProcessedCache.set(activeFile, { canvas, blob })
      store.setProcessedCache(newProcessedCache)
    }

    await downloadImages([{ blob, name: activeFile.name }])
    success('导出成功！')
  } catch (error) {
    console.error('Download error:', error)
    showError('导出失败，请重试')
  }
}

// 下载全部图片
async function downloadAll() {
  if (store.uploadedFiles.length === 0) return

  try {
    downloading.value = true
    const results = []
    let skippedCount = 0
    let processedCount = 0

    const totalToProcess = store.uploadedFiles.filter(file => {
      const state = store.imageStates.get(file)
      return state && state.templateId !== 'noProcess'
    }).length

    downloadProgress.value = { current: 0, total: totalToProcess, percent: 0 }
    const newProcessedCache = new Map(store.processedCache)

    for (let i = 0; i < store.uploadedFiles.length; i++) {
      const file = store.uploadedFiles[i]
      const state = store.getEffectiveImageState(file)
      if (!state) continue

      if (state.templateId === 'noProcess') {
        skippedCount++
        continue
      }

      let blob: Blob
      const cached = newProcessedCache.get(file)

      if (cached) {
        blob = cached.blob
      } else {
        const template = templates.value.find(t => t.id === state.templateId)
        if (!template) continue

        const configWithLogo = getConfigWithSignature(file, state.config)
        const canvas = await processImage(
          file,
          getEffectiveProcessors(template) as any,
          configWithLogo,
          state.exifOverrides
        )
        blob = await canvasToBlob(canvas)
        newProcessedCache.set(file, { canvas, blob })
      }

      results.push({ blob, name: file.name })
      processedCount++

      downloadProgress.value = {
        current: processedCount,
        total: totalToProcess,
        percent: totalToProcess > 0 ? Math.round((processedCount / totalToProcess) * 100) : 0
      }
    }

    store.setProcessedCache(newProcessedCache)

    if (results.length === 0) {
      showError('没有已处理的图片可以导出')
      return
    }

    await downloadImages(results)

    if (skippedCount > 0) {
      success(`成功导出 ${results.length} 张图片，跳过 ${skippedCount} 张未处理图片`)
    } else {
      success(`成功导出 ${results.length} 张图片`)
    }
  } catch (error) {
    console.error('Download error:', error)
    showError('导出失败，请重试')
  } finally {
    downloading.value = false
  }
}

// 初始化时加载第一张图片的状态
onMounted(() => {
  store.loadCurrentImageState()
})
</script>
