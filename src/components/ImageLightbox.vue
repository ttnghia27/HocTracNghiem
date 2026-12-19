<script setup lang="ts">
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

defineProps<{
  open: boolean
  imageUrl: string
  caption?: string
}>()

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void
}>()
</script>

<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent class="max-w-4xl p-3 sm:p-5">
      <DialogHeader class="px-1">
        <DialogTitle class="text-base">Xem ảnh phóng to</DialogTitle>
        <DialogDescription v-if="caption" class="line-clamp-2 text-xs">
          {{ caption }}
        </DialogDescription>
      </DialogHeader>
      <div class="flex max-h-[75dvh] items-center justify-center overflow-auto rounded-xl bg-muted/60 p-2">
        <img
          v-if="imageUrl"
          :src="imageUrl"
          :alt="caption || 'Hình ảnh câu hỏi'"
          class="max-h-[70dvh] w-auto rounded-lg object-contain"
        />
      </div>
    </DialogContent>
  </Dialog>
</template>
