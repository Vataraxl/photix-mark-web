import { ref, watch } from 'vue'

const CACHE_KEY = 'photix-cache'
const MAX_SIZE = 4 * 1024 * 1024 // 4MB 安全上限

export interface CacheData {
  templateId: string
  templateConfig: Record<string, any>
  signatureImages: { id: string; name: string; dataUrl: string }[]
  selectedSignature: string
  customLogos: [string, string][]
  enabled: boolean
}

function getDefaultCache(): CacheData {
  return {
    templateId: '',
    templateConfig: {},
    signatureImages: [],
    selectedSignature: '',
    customLogos: [],
    enabled: false
  }
}

let cached: CacheData = getDefaultCache()

function load(): CacheData {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      cached = { ...getDefaultCache(), ...parsed }
    }
  } catch {
    cached = getDefaultCache()
  }
  return cached
}

function save(data: Partial<CacheData>): boolean {
  Object.assign(cached, data)

  if (!cached.enabled) return false

  try {
    const json = JSON.stringify(cached)
    // 检查大小
    if (new Blob([json]).size > MAX_SIZE) {
      console.warn('[Cache] Data exceeds size limit, clearing large fields')
      // 尝试保存不含签名图片的版本
      const slim = { ...cached, signatureImages: [], selectedSignature: '' }
      const slimJson = JSON.stringify(slim)
      if (new Blob([slimJson]).size <= MAX_SIZE) {
        localStorage.setItem(CACHE_KEY, slimJson)
        return true
      }
      return false
    }
    localStorage.setItem(CACHE_KEY, json)
    return true
  } catch (e) {
    // quota exceeded
    console.warn('[Cache] Storage quota exceeded, clearing cache')
    try {
      localStorage.removeItem(CACHE_KEY)
    } catch {}
    return false
  }
}

function clear() {
  cached = getDefaultCache()
  try {
    localStorage.removeItem(CACHE_KEY)
  } catch {}
}

// 初始化加载
load()

// 防抖保存配置（避免滑块/输入频繁写入）
let debounceTimer: ReturnType<typeof setTimeout> | null = null
function saveConfigDebounced(config: Record<string, any>) {
  cached.templateConfig = config
  if (!cached.enabled) return

  if (debounceTimer) clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    save({ templateConfig: config })
  }, 400)
}

export function useCache() {
  const enabled = ref(cached.enabled)

  watch(enabled, (val) => {
    save({ enabled: val })
    if (!val) {
      clear()
    }
  })

  function restoreFromCache(
    onTemplate: (id: string, config: Record<string, any>) => void,
    onSignatures: (images: CacheData['signatureImages'], selected: string) => void,
    onLogos: (logos: [string, string][]) => void
  ) {
    if (!cached.enabled) return

    if (cached.templateId) {
      onTemplate(cached.templateId, cached.templateConfig || {})
    }
    if (cached.signatureImages.length > 0) {
      onSignatures(cached.signatureImages, cached.selectedSignature)
    }
    if (cached.customLogos.length > 0) {
      onLogos(cached.customLogos)
    }
  }

  function saveTemplate(id: string, config?: Record<string, any>) {
    const data: Partial<CacheData> = { templateId: id }
    if (config !== undefined) {
      data.templateConfig = config
    }
    save(data)
  }

  function saveTemplateConfig(config: Record<string, any>) {
    saveConfigDebounced(config)
  }

  function saveSignatures(images: CacheData['signatureImages'], selected: string) {
    save({ signatureImages: images, selectedSignature: selected })
  }

  function saveLogos(logos: [string, string][]) {
    save({ customLogos: logos })
  }

  return {
    enabled,
    saveTemplate,
    saveTemplateConfig,
    saveSignatures,
    saveLogos,
    restoreFromCache,
    clearCache: clear
  }
}
