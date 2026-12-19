<script setup lang="ts">
import { ref, watch } from 'vue'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { Topic } from '@/types/quiz'

const props = defineProps<{
  open: boolean
  editingTopic?: Topic | null
}>()

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void
  (e: 'save', payload: { title: string; description: string }): void
}>()

const title = ref('')
const description = ref('')
const error = ref('')

watch(
  () => [props.open, props.editingTopic] as const,
  ([isOpen, topic]) => {
    if (isOpen) {
      title.value = topic?.title ?? ''
      description.value = topic?.description ?? ''
      error.value = ''
    }
  },
  { immediate: true },
)

function handleSubmit() {
  if (!title.value.trim()) {
    error.value = 'Vui lòng nhập tên chủ đề / bộ đề.'
    return
  }
  emit('save', {
    title: title.value.trim(),
    description: description.value.trim(),
  })
  emit('update:open', false)
}
</script>

<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent class="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>
          {{ editingTopic ? 'Chỉnh sửa thông tin bộ đề' : 'Tạo bộ đề mới' }}
        </DialogTitle>
        <DialogDescription>
          {{
            editingTopic
              ? 'Cập nhật tên và mô tả giúp bạn phân loại ngân hàng câu hỏi rõ ràng hơn.'
              : 'Đặt tên cho chủ đề học tập. Sau khi tạo, bạn có thể thêm câu hỏi thủ công hoặc import JSON.'
          }}
        </DialogDescription>
      </DialogHeader>

      <form class="grid gap-4 py-1" @submit.prevent="handleSubmit">
        <div class="grid gap-2">
          <Label for="topic-title">
            Tên bộ đề <span class="text-destructive">*</span>
          </Label>
          <Input
            id="topic-title"
            v-model="title"
            placeholder="Ví dụ: Lịch sử Việt Nam, AWS Cloud, Tiếng Anh B1..."
            maxlength="100"
            autofocus
          />
          <p v-if="error" class="text-xs text-destructive">{{ error }}</p>
        </div>

        <div class="grid gap-2">
          <Label for="topic-desc">Mô tả ngắn (tùy chọn)</Label>
          <Textarea
            id="topic-desc"
            v-model="description"
            placeholder="Ghi chú phạm vi kiến thức, mục tiêu ôn tập..."
            class="min-h-24"
            maxlength="300"
          />
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" @click="emit('update:open', false)">
            Hủy
          </Button>
          <Button type="submit">
            {{ editingTopic ? 'Lưu thay đổi' : 'Tạo bộ đề' }}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
