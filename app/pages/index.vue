<template>
  <!-- 未上传状态：欢迎页 -->
  <HomePage v-if="store.uploadedFiles.length === 0" @upload="handleUpload" />

  <!-- 已上传状态：编辑器 -->
  <EditorPage v-else @reset="handleReset" />
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useExif } from '~/composables/useExif'
import { useConfirm } from '~/composables/useConfirm'
import { initProcessors } from '~/lib/processors'
import { useEditorStore } from '~/stores/editor'
import HomePage from '~/components/HomePage.vue'
import EditorPage from '~/components/EditorPage.vue'

// 初始化处理器
onMounted(() => {
  initProcessors()
})

// Store
const store = useEditorStore()

// EXIF 读取
const { readExif } = useExif()

// Confirm dialog
const { confirm } = useConfirm()

// 处理上传
async function handleUpload(files: File[]) {
  const exifDataList: { file: File; exif: Record<string, any> }[] = []

  for (const file of files) {
    try {
      const exif = await readExif(file)
      exifDataList.push({ file, exif })
    } catch (error) {
      console.error('Failed to read EXIF:', error)
      exifDataList.push({ file, exif: {} })
    }
  }

  store.setUploadedFiles(files, exifDataList)
}

// 重置应用
async function handleReset(force = false) {
  if (force) {
    store.resetAll()
    return
  }

  const confirmed = await confirm({
    title: '重新开始',
    message: '确定要重新开始吗？当前的编辑将丢失。',
    confirmText: '重新开始',
    cancelText: '取消'
  })

  if (confirmed) {
    store.resetAll()
  }
}
</script>

<style scoped>
@keyframes fade-in-up {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
.animate-fade-in-up {
  animation: fade-in-up 0.5s ease-out forwards;
}
</style>
