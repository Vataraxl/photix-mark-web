<template>
  <div class="space-y-3">
    <!-- 上传区域 -->
    <div
      @drop.prevent="handleDrop"
      @dragover.prevent="isDragging = true"
      @dragleave.prevent="isDragging = false"
      @click="triggerFileInput"
      :class="[
        'border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all duration-200',
        isDragging
          ? 'border-primary bg-primary/5 scale-[1.02]'
          : 'border-border hover:border-primary/50 hover:bg-muted/50'
      ]"
    >
      <svg class="w-8 h-8 mx-auto mb-2 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
      </svg>
      <p class="text-xs font-medium text-foreground mb-0.5">导入签名图片</p>
      <p class="text-[11px] text-muted-foreground">支持 PNG / SVG / JPEG / WebP 透明背景</p>
    </div>

    <input
      ref="fileInput"
      type="file"
      accept="image/png,image/svg+xml,image/jpeg,image/webp"
      @change="handleFileSelect"
      class="hidden"
    />

    <!-- 签名列表 -->
    <div v-if="store.signatureImages.length > 0" class="space-y-2">
      <div class="flex items-center justify-between">
        <span class="text-xs font-medium text-foreground">已导入的签名</span>
        <button
          v-if="store.selectedSignature"
          @click="store.selectSignature('')"
          class="text-[11px] text-muted-foreground hover:text-destructive transition-colors"
        >
          取消选择
        </button>
      </div>

      <div class="grid grid-cols-3 gap-2">
        <div
          v-for="sig in store.signatureImages"
          :key="sig.id"
          @click="store.selectSignature(sig.dataUrl)"
          :class="[
            'relative aspect-square rounded-lg border-2 cursor-pointer overflow-hidden transition-all',
            store.selectedSignature === sig.dataUrl
              ? 'border-primary ring-2 ring-primary/20'
              : 'border-border hover:border-primary/30'
          ]"
        >
          <!-- 棋盘格背景 -->
          <div class="absolute inset-0" style="background-image: linear-gradient(45deg, hsl(var(--muted)) 25%, transparent 25%), linear-gradient(-45deg, hsl(var(--muted)) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, hsl(var(--muted)) 75%), linear-gradient(-45deg, transparent 75%, hsl(var(--muted)) 75%); background-size: 12px 12px; background-position: 0 0, 0 6px, 6px -6px, -6px 0px;"></div>

          <img
            :src="sig.dataUrl"
            :alt="sig.name"
            class="relative w-full h-full object-contain p-1"
          />

          <!-- 删除按钮 -->
          <button
            @click.stop="store.removeSignatureImage(sig.id)"
            class="absolute top-0.5 right-0.5 w-5 h-5 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"
          >
            <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          <!-- 选中标识 -->
          <div
            v-if="store.selectedSignature === sig.dataUrl"
            class="absolute bottom-0 left-0 right-0 bg-primary/80 text-white text-[10px] text-center py-0.5 font-medium"
          >
            已选择
          </div>
        </div>
      </div>
    </div>

    <!-- 空状态提示 -->
    <div v-else class="text-center py-2">
      <p class="text-[11px] text-muted-foreground">还没有导入签名图片</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useEditorStore } from '~/stores/editor'

const store = useEditorStore()

const fileInput = ref<HTMLInputElement>()
const isDragging = ref(false)

// 支持的签名图片格式
const SIGNATURE_ACCEPT_TYPES = ['image/png', 'image/svg+xml', 'image/jpeg', 'image/webp']

function triggerFileInput() {
  fileInput.value?.click()
}

function handleFileSelect(event: Event) {
  const target = event.target as HTMLInputElement
  if (target.files) {
    processFiles(Array.from(target.files))
  }
  target.value = ''
}

function handleDrop(event: DragEvent) {
  isDragging.value = false
  if (event.dataTransfer?.files) {
    processFiles(Array.from(event.dataTransfer.files))
  }
}

async function processFiles(files: File[]) {
  const validFiles = files.filter(file => SIGNATURE_ACCEPT_TYPES.includes(file.type))

  for (const file of validFiles) {
    const dataUrl = await fileToDataURL(file)
    store.addSignatureImage(dataUrl, file.name)
  }
}

function fileToDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}
</script>
