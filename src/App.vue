<script setup lang="ts">
import { onMounted } from 'vue'
import { RouterView } from 'vue-router'
import { Toaster } from '@/components/ui/sonner'
import AppHeader from '@/components/AppHeader.vue'
import { useQuizStore } from '@/stores/quizStore'

const store = useQuizStore()

onMounted(() => {
  store.initStore()
})
</script>

<template>
  <div class="flex min-h-dvh flex-col bg-background text-foreground">
    <AppHeader />
    <main class="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
      <RouterView />
    </main>
    <footer class="border-t border-border/60 py-5 text-center text-xs text-muted-foreground">
      <div class="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 sm:flex-row sm:px-6">
        <span>QuizLab — Học &amp; Quản lý Ngân hàng Câu hỏi Trắc nghiệm</span>
        <span>
          Lưu trữ trực tiếp trên trình duyệt ({{ store.storageBackend === 'indexedDB' ? 'IndexedDB' : 'localStorage' }})
        </span>
      </div>
    </footer>
    <Toaster position="top-right" :rich-colors="true" />
  </div>
</template>
