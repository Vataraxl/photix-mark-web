import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import type { ImageState } from '~/lib/editor/types'
import { mergeExifWithOverrides } from '~/lib/editor/exif'
import { useCache } from '~/composables/useCache'

const cache = useCache()

// 缓存开关状态
const cacheEnabled = ref(cache.enabled.value)

watch(() => cache.enabled.value, (val) => {
  cacheEnabled.value = val
})

export interface SignatureImage {
  id: string
  name: string
  dataUrl: string
}

export interface ProcessedResult {
  canvas: HTMLCanvasElement
  blob: Blob
}

export const useEditorStore = defineStore('editor', () => {
  // ===== 文件与状态 =====
  const uploadedFiles = ref<File[]>([])
  const imageStates = ref<Map<File, ImageState>>(new Map())
  const processedCache = ref<Map<File, ProcessedResult>>(new Map())
  const previewUrls = ref<Map<File, string>>(new Map())
  const exifCache = ref<Map<File, Record<string, any>>>(new Map())

  // ===== 品牌 & Logo =====
  const brandStats = ref<Map<string, number>>(new Map())
  const noBrandCount = ref(0)
  const customLogos = ref<Map<string, string>>(new Map())

  // ===== 签名图片 =====
  const signatureImages = ref<SignatureImage[]>([])
  const selectedSignature = ref('')

  // ===== 当前编辑状态 =====
  const currentIndex = ref(0)
  const currentTemplateId = ref('noProcess')
  const currentConfig = ref<Record<string, any>>({})
  const currentExif = ref<Record<string, any>>({})
  const currentExifOverrides = ref<Record<string, any>>({})

  // ===== 计算属性 =====
  const currentFile = computed(() => {
    if (uploadedFiles.value.length === 0) return null
    if (currentIndex.value >= uploadedFiles.value.length) return uploadedFiles.value[uploadedFiles.value.length - 1]
    return uploadedFiles.value[currentIndex.value]
  })

  const dynamicBrandStats = computed(() => {
    const stats = new Map<string, number>()
    for (const file of uploadedFiles.value) {
      const exif = exifCache.value.get(file)
      const brand = exif?.Make?.trim()
      if (brand) {
        stats.set(brand, (stats.get(brand) || 0) + 1)
      }
    }
    return stats
  })

  const dynamicNoBrandCount = computed(() => {
    let count = 0
    for (const file of uploadedFiles.value) {
      const exif = exifCache.value.get(file)
      if (!exif?.Make?.trim()) {
        count++
      }
    }
    return count
  })

  // ===== Actions =====

  /** 设置上传文件并初始化状态 */
  function setUploadedFiles(files: File[], exifDataList: { file: File; exif: Record<string, any> }[]) {
    uploadedFiles.value = files
    imageStates.value.clear()
    processedCache.value.clear()
    previewUrls.value.clear()
    exifCache.value.clear()
    brandStats.value.clear()
    noBrandCount.value = 0
    currentIndex.value = 0
    currentTemplateId.value = 'noProcess'
    currentConfig.value = {}
    currentExif.value = {}
    currentExifOverrides.value = {}

    for (const { file, exif } of exifDataList) {
      imageStates.value.set(file, {
        templateId: 'noProcess',
        config: {},
        exifOverrides: {}
      })
      exifCache.value.set(file, exif)

      if (exif.Make?.trim()) {
        const brand = exif.Make.trim()
        brandStats.value.set(brand, (brandStats.value.get(brand) || 0) + 1)
      } else {
        noBrandCount.value++
      }
    }
  }

  /** 重置全部状态 */
  function resetAll() {
    uploadedFiles.value = []
    imageStates.value.clear()
    processedCache.value.clear()
    previewUrls.value.clear()
    exifCache.value.clear()
    brandStats.value.clear()
    noBrandCount.value = 0
    customLogos.value.clear()
    signatureImages.value = []
    selectedSignature.value = ''
    currentIndex.value = 0
    currentTemplateId.value = 'noProcess'
    currentConfig.value = {}
    currentExif.value = {}
    currentExifOverrides.value = {}
  }

  /** 获取合并后的 EXIF */
  function getMergedExifForFile(file: File, overrides?: Record<string, any>): Record<string, any> {
    const state = imageStates.value.get(file)
    const baseExif = exifCache.value.get(file) || {}
    return mergeExifWithOverrides(baseExif, overrides ?? state?.exifOverrides)
  }

  /** 获取图片有效状态（对于当前图片优先用实时 UI 状态） */
  function getEffectiveImageState(file: File): ImageState | undefined {
    const state = imageStates.value.get(file)
    if (file === currentFile.value) {
      return {
        templateId: currentTemplateId.value,
        config: { ...currentConfig.value },
        exifOverrides: { ...currentExifOverrides.value }
      }
    }
    return state
  }

  /** 保存当前 UI 状态到当前图片 */
  function saveCurrentImageState() {
    const file = currentFile.value
    if (!file) return
    const next = new Map(imageStates.value)
    next.set(file, {
      templateId: currentTemplateId.value,
      config: { ...currentConfig.value },
      exifOverrides: { ...currentExifOverrides.value }
    })
    imageStates.value = next
  }

  /** 加载当前图片状态到 UI */
  function loadCurrentImageState() {
    const file = currentFile.value
    if (!file) return
    const state = imageStates.value.get(file)
    if (state) {
      currentTemplateId.value = state.templateId
      currentConfig.value = { ...state.config }
      currentExifOverrides.value = { ...(state.exifOverrides || {}) }
    } else {
      currentExifOverrides.value = {}
    }
    currentExif.value = getMergedExifForFile(file)
  }

  /** 更新当前 EXIF 覆盖 */
  function updateCurrentExifOverrides(overrides: Record<string, any>) {
    currentExifOverrides.value = { ...overrides }
    const file = currentFile.value
    if (file) {
      currentExif.value = getMergedExifForFile(file, overrides)
      // 清除缓存
      const nextProcessed = new Map(processedCache.value)
      const nextPreview = new Map(previewUrls.value)
      nextProcessed.delete(file)
      nextPreview.delete(file)
      processedCache.value = nextProcessed
      previewUrls.value = nextPreview
      saveCurrentImageState()
    }
  }

  /** 选择模板 */
  function selectTemplate(id: string) {
    currentTemplateId.value = id
    currentConfig.value = {}
    cache.saveTemplate(id)
    const file = currentFile.value
    if (file) {
      const nextProcessed = new Map(processedCache.value)
      const nextPreview = new Map(previewUrls.value)
      nextProcessed.delete(file)
      nextPreview.delete(file)
      processedCache.value = nextProcessed
      previewUrls.value = nextPreview
      saveCurrentImageState()
    }
  }

  /** 添加到所有相同模板图片的配置同步 */
  function syncConfigToSameTemplate() {
    const file = currentFile.value
    const templateId = currentTemplateId.value
    const config = { ...currentConfig.value }
    const nextStates = new Map(imageStates.value)
    const nextProcessed = new Map(processedCache.value)
    const nextPreview = new Map(previewUrls.value)

    for (const f of uploadedFiles.value) {
      if (f === file) continue
      const state = nextStates.get(f)
      if (state && state.templateId === templateId) {
        nextStates.set(f, {
          templateId: state.templateId,
          config,
          exifOverrides: { ...(state.exifOverrides || {}) }
        })
        nextProcessed.delete(f)
        nextPreview.delete(f)
      }
    }

    imageStates.value = nextStates
    processedCache.value = nextProcessed
    previewUrls.value = nextPreview
  }

  /** 追加文件 */
  function appendFiles(newFiles: File[], exifDataList: { file: File; exif: Record<string, any> }[]) {
    const nextStates = new Map(imageStates.value)
    const nextExif = new Map(exifCache.value)

    for (const { file, exif } of exifDataList) {
      nextStates.set(file, {
        templateId: 'noProcess',
        config: {},
        exifOverrides: {}
      })
      nextExif.set(file, exif)
    }

    uploadedFiles.value = [...uploadedFiles.value, ...newFiles]
    imageStates.value = nextStates
    exifCache.value = nextExif
  }

  /** 删除文件 */
  function removeFile(index: number) {
    const fileToRemove = uploadedFiles.value[index]
    if (!fileToRemove) return

    const prevIndex = currentIndex.value
    const nextFiles = uploadedFiles.value.filter((_, i) => i !== index)
    const nextStates = new Map(imageStates.value)
    const nextProcessed = new Map(processedCache.value)
    const nextPreview = new Map(previewUrls.value)
    const nextExif = new Map(exifCache.value)

    nextStates.delete(fileToRemove)
    nextProcessed.delete(fileToRemove)
    nextPreview.delete(fileToRemove)
    nextExif.delete(fileToRemove)

    uploadedFiles.value = nextFiles
    imageStates.value = nextStates
    processedCache.value = nextProcessed
    previewUrls.value = nextPreview
    exifCache.value = nextExif

    if (nextFiles.length === 0) {
      currentIndex.value = 0
      return
    }

    if (index < prevIndex) {
      currentIndex.value = prevIndex - 1
    } else if (index === prevIndex) {
      currentIndex.value = Math.min(index, nextFiles.length - 1)
    }
    loadCurrentImageState()
  }

  /** 添加签名图片 */
  function addSignatureImage(dataUrl: string, name: string) {
    const sig: SignatureImage = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name,
      dataUrl
    }
    signatureImages.value = [...signatureImages.value, sig]
    selectedSignature.value = dataUrl
    cache.saveSignatures(signatureImages.value, dataUrl)
  }

  /** 删除签名图片 */
  function removeSignatureImage(id: string) {
    const next = signatureImages.value.filter(s => s.id !== id)
    const removed = signatureImages.value.find(s => s.id === id)
    signatureImages.value = next
    if (removed && selectedSignature.value === removed.dataUrl) {
      selectedSignature.value = next.length > 0 ? next[0].dataUrl : ''
    }
    cache.saveSignatures(signatureImages.value, selectedSignature.value)
  }

  /** 选择签名图片 */
  function selectSignature(dataUrl: string) {
    selectedSignature.value = dataUrl
    cache.saveSignatures(signatureImages.value, dataUrl)
  }

  /** 设置自定义 Logo */
  function setCustomLogos(logos: Map<string, string>) {
    customLogos.value = logos
    cache.saveLogos(Array.from(logos.entries()))
  }

  /** 更新处理缓存 */
  function setProcessedCache(cache: Map<File, ProcessedResult>) {
    processedCache.value = cache
  }

  /** 更新预览 URL */
  function setPreviewUrls(urls: Map<File, string>) {
    previewUrls.value = urls
  }

  /** 更新 imageStates */
  function setImageStates(states: Map<File, ImageState>) {
    imageStates.value = states
  }

  /** 从缓存恢复设置 */
  function restoreFromCache() {
    cache.restoreFromCache(
      (id, config) => {
        currentTemplateId.value = id
        if (config && Object.keys(config).length > 0) {
          currentConfig.value = { ...config }
        }
      },
      (images, selected) => {
        signatureImages.value = images
        selectedSignature.value = selected
      },
      (logos) => {
        customLogos.value = new Map(logos)
      }
    )
  }

  // 监听配置变化，防抖写入缓存
  watch(
    () => currentConfig.value,
    (config) => {
      if (config && Object.keys(config).length > 0) {
        cache.saveTemplateConfig(config)
      }
    },
    { deep: true }
  )

  return {
    // state
    uploadedFiles,
    imageStates,
    processedCache,
    previewUrls,
    exifCache,
    brandStats,
    noBrandCount,
    customLogos,
    signatureImages,
    selectedSignature,
    currentIndex,
    currentTemplateId,
    currentConfig,
    currentExif,
    currentExifOverrides,
    // getters
    currentFile,
    dynamicBrandStats,
    dynamicNoBrandCount,
    // actions
    setUploadedFiles,
    resetAll,
    getMergedExifForFile,
    getEffectiveImageState,
    saveCurrentImageState,
    loadCurrentImageState,
    updateCurrentExifOverrides,
    selectTemplate,
    syncConfigToSameTemplate,
    appendFiles,
    removeFile,
    addSignatureImage,
    removeSignatureImage,
    selectSignature,
    setCustomLogos,
    setProcessedCache,
    setPreviewUrls,
    setImageStates,
    restoreFromCache,
    cacheEnabled
  }
})
