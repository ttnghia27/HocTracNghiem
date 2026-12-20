<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ImagePlus, Link2, Loader2, Plus, RotateCcw, Trash2, Upload } from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { OptionId, Question } from '@/types/quiz'
import { fileToCompressedBase64 } from '@/utils/storage'
import { isValidImageSrc } from '@/utils/validators'

const props = defineProps<{
  initialQuestion?: Question | null
  submitLabel?: string
  showCancel?: boolean
}>()

const emit = defineEmits<{
  (e: 'submit', payload: Omit<Question, 'id'>): void
  (e: 'cancel'): void
}>()

const OPTION_KEYS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

const questionText = ref('')
const imageUrl = ref('')
const imageMode = ref<'upload' | 'url'>('upload')
const isUploadingImage = ref(false)
const fileInputRef = ref<HTMLInputElement | null>(null)
const options = ref<Array<{ id: OptionId; text: string }>>([
  { id: 'A', text: '' },
  { id: 'B', text: '' },
  { id: 'C', text: '' },
  { id: 'D', text: '' },
])
const correctMode = ref<'single' | 'multiple'>('single')
const correctOptionIds = ref<OptionId[]>([])
const explanation = ref('')
const formError = ref('')

const hasPreviewImage = computed(() => isValidImageSrc(imageUrl.value))

function resetForm(source?: Question | null) {
  questionText.value = source?.questionText ?? ''
  imageUrl.value = source?.imageUrl ?? ''
  imageMode.value = source?.imageUrl && !source.imageUrl.startsWith('data:') ? 'url' : 'upload'
  options.value = source?.options.length
    ? source.options.map((option) => ({ id: option.id, text: option.text }))
    : [
        { id: 'A', text: '' },
        { id: 'B', text: '' },
        { id: 'C', text: '' },
        { id: 'D', text: '' },
      ]
  const sourceCorrectIds =
    source?.correctOptionIds?.length
      ? [...source.correctOptionIds]
      : source?.correctOptionId
        ? [source.correctOptionId]
        : []
  correctOptionIds.value = sourceCorrectIds
  correctMode.value = sourceCorrectIds.length > 1 ? 'multiple' : 'single'
  explanation.value = source?.explanation ?? ''
  formError.value = ''
  if (fileInputRef.value) fileInputRef.value.value = ''
}

watch(
  () => props.initialQuestion,
  (val) => resetForm(val),
  { immediate: true },
)

async function handleImageFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  if (file.size > 10 * 1024 * 1024) {
    toast.error('Ảnh vượt quá 10MB. Vui lòng chọn ảnh nhẹ hơn.')
    input.value = ''
    return
  }

  isUploadingImage.value = true
  try {
    const base64 = await fileToCompressedBase64(file)
    imageUrl.value = base64
    toast.success('Đã tải ảnh lên và tự động tối ưu dung lượng.')
  } catch (err) {
    toast.error(err instanceof Error ? err.message : 'Không thể xử lý hình ảnh.')
  } finally {
    isUploadingImage.value = false
    input.value = ''
  }
}

function clearImage() {
  imageUrl.value = ''
  if (fileInputRef.value) fileInputRef.value.value = ''
}

function addOption() {
  if (options.value.length >= OPTION_KEYS.length) return
  options.value.push({ id: OPTION_KEYS[options.value.length], text: '' })
}

function removeOption(index: number) {
  if (options.value.length <= 1) return
  const removedId = options.value[index]?.id
  const remainingIds = options.value
    .filter((_, optionIndex) => optionIndex !== index)
    .map((option) => option.id)
  options.value.splice(index, 1)
  if (removedId) {
    correctOptionIds.value = correctOptionIds.value.filter((id) => id !== removedId)
  }
  options.value.forEach((option, optionIndex) => {
    option.id = OPTION_KEYS[optionIndex]
  })
  correctOptionIds.value = correctOptionIds.value
    .map((id) => {
      const newIndex = remainingIds.indexOf(id)
      return newIndex >= 0 ? OPTION_KEYS[newIndex] : undefined
    })
    .filter((id): id is OptionId => !!id)
}

function setCorrectMode(mode: 'single' | 'multiple') {
  correctMode.value = mode
  if (mode === 'single' && correctOptionIds.value.length > 1) {
    correctOptionIds.value = [correctOptionIds.value[0]]
  }
  if (mode === 'multiple' && correctOptionIds.value.length === 0 && options.value[0]) {
    correctOptionIds.value = [options.value[0].id]
  }
}

function toggleCorrectOption(optionId: OptionId) {
  if (correctMode.value === 'single') {
    correctOptionIds.value = [optionId]
    return
  }
  if (correctOptionIds.value.includes(optionId)) {
    correctOptionIds.value = correctOptionIds.value.filter((id) => id !== optionId)
  } else {
    correctOptionIds.value = [...correctOptionIds.value, optionId]
  }
}

function handleSubmit() {
  formError.value = ''
  if (!questionText.value.trim()) {
    formError.value = 'Vui lòng nhập nội dung câu hỏi.'
    return
  }

  const filledOptions = options.value.map((option) => ({
    id: option.id,
    text: option.text.trim(),
  }))

  if (filledOptions.length < 1 || filledOptions.some((o) => !o.text)) {
    formError.value = 'Mỗi lựa chọn phải có nội dung. Có thể dùng từ 1 lựa chọn trở lên.'
    return
  }

  if (correctOptionIds.value.length === 0) {
    formError.value = 'Vui lòng chọn ít nhất một đáp án đúng.'
    return
  }

  if (correctMode.value === 'single' && correctOptionIds.value.length !== 1) {
    formError.value = 'Chế độ một đáp án chỉ được chọn 1 đáp án đúng.'
    return
  }

  if (imageUrl.value.trim() && !isValidImageSrc(imageUrl.value)) {
    formError.value = 'Đường dẫn ảnh không hợp lệ. Hãy dùng URL http(s):// hoặc tải ảnh từ thiết bị.'
    return
  }

  emit('submit', {
    questionText: questionText.value.trim(),
    imageUrl: imageUrl.value.trim() || undefined,
    options: filledOptions,
    correctOptionId: correctMode.value === 'single' ? correctOptionIds.value[0] : undefined,
    correctOptionIds: correctOptionIds.value,
    explanation: explanation.value.trim() || undefined,
  })

  if (!props.initialQuestion) {
    resetForm(null)
  }
}
</script>

<template>
  <form class="grid gap-5" @submit.prevent="handleSubmit">
    <!-- Nội dung câu hỏi -->
    <div class="grid gap-2">
      <Label for="q-text">
        Nội dung câu hỏi <span class="text-destructive">*</span>
      </Label>
      <Textarea
        id="q-text"
        v-model="questionText"
        placeholder="Nhập đề bài câu hỏi trắc nghiệm..."
        class="min-h-28 text-sm leading-relaxed"
      />
    </div>

    <!-- Hình ảnh minh họa -->
    <div class="grid gap-2.5 rounded-xl border border-dashed border-border bg-muted/30 p-4">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <Label class="flex items-center gap-1.5">
          <ImagePlus class="size-4 text-primary" />
          Hình ảnh minh họa (tùy chọn)
        </Label>
        <div class="inline-flex rounded-lg border bg-background p-0.5 text-xs">
          <button
            type="button"
            class="inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium transition-colors"
            :class="imageMode === 'upload' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'"
            @click="imageMode = 'upload'"
          >
            <Upload class="size-3" />
            Tải từ máy
          </button>
          <button
            type="button"
            class="inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium transition-colors"
            :class="imageMode === 'url' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'"
            @click="imageMode = 'url'"
          >
            <Link2 class="size-3" />
            Dán URL
          </button>
        </div>
      </div>

      <div v-if="imageMode === 'upload'" class="flex flex-col gap-2 sm:flex-row sm:items-center">
        <input
          ref="fileInputRef"
          type="file"
          accept="image/*"
          class="hidden"
          @change="handleImageFileChange"
        />
        <Button
          type="button"
          variant="outline"
          class="w-full sm:w-auto"
          :disabled="isUploadingImage"
          @click="fileInputRef?.click()"
        >
          <Loader2 v-if="isUploadingImage" class="size-4 animate-spin" />
          <Upload v-else class="size-4" />
          {{ isUploadingImage ? 'Đang nén ảnh...' : 'Chọn ảnh từ thiết bị' }}
        </Button>
        <span class="text-xs text-muted-foreground">
          Hỗ trợ JPG, PNG, WebP, GIF, SVG. Tự động nén gọn khi chuyển sang Base64.
        </span>
      </div>

      <div v-else class="grid gap-1.5">
        <Input
          v-model="imageUrl"
          type="url"
          placeholder="https://example.com/image.png"
        />
      </div>

      <div v-if="hasPreviewImage" class="relative mt-1 overflow-hidden rounded-xl border bg-background p-2">
        <img
          :src="imageUrl"
          alt="Xem trước hình ảnh câu hỏi"
          class="mx-auto max-h-56 w-auto rounded-lg object-contain"
        />
        <Button
          type="button"
          variant="destructive"
          size="sm"
          class="absolute top-3.5 right-3.5 shadow-md"
          @click="clearImage"
        >
          <Trash2 class="size-3.5" />
          Xóa ảnh
        </Button>
      </div>
    </div>

    <!-- Các lựa chọn + đáp án đúng -->
    <div class="grid gap-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <Label>Các lựa chọn <span class="text-destructive">*</span></Label>
        <div class="inline-flex rounded-lg border bg-background p-0.5 text-xs">
          <button
            type="button"
            class="rounded-md px-2.5 py-1 font-medium"
            :class="correctMode === 'single' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'"
            @click="setCorrectMode('single')"
          >
            Một đáp án đúng
          </button>
          <button
            type="button"
            class="rounded-md px-2.5 py-1 font-medium"
            :class="correctMode === 'multiple' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'"
            @click="setCorrectMode('multiple')"
          >
            Nhiều đáp án đúng
          </button>
        </div>
      </div>

      <div class="grid gap-2.5">
        <div
          v-for="(option, index) in options"
          :key="option.id"
          class="flex items-center gap-2.5 rounded-xl border p-2.5"
          :class="
            correctOptionIds.includes(option.id)
              ? 'border-success/60 bg-success/8 ring-1 ring-success/25'
              : 'border-border bg-background'
          "
        >
          <input
            v-if="correctMode === 'multiple'"
            type="checkbox"
            :checked="correctOptionIds.includes(option.id)"
            :aria-label="`Đáp án ${option.id} là đáp án đúng`"
            @change="toggleCorrectOption(option.id)"
          />
          <input
            v-else
            type="radio"
            name="correct-option"
            :checked="correctOptionIds.includes(option.id)"
            :aria-label="`Đáp án ${option.id} là đáp án đúng`"
            @change="toggleCorrectOption(option.id)"
          />
          <span class="flex size-7 shrink-0 items-center justify-center rounded-lg bg-muted text-xs font-bold">
            {{ option.id }}
          </span>
          <Input
            v-model="option.text"
            :placeholder="`Nhập lựa chọn ${option.id}...`"
            class="h-9 flex-1 border-0 bg-transparent px-1 shadow-none focus-visible:ring-0 dark:bg-transparent"
          />
          <Button
            v-if="options.length > 1"
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Xóa lựa chọn"
            @click="removeOption(index)"
          >
            <Trash2 class="size-4" />
          </Button>
        </div>
      </div>

      <Button
        v-if="options.length < OPTION_KEYS.length"
        type="button"
        variant="outline"
        class="w-full sm:w-auto"
        @click="addOption"
      >
        <Plus class="size-4" />
        Thêm lựa chọn
      </Button>
    </div>

    <!-- Giải thích -->
    <div class="grid gap-2">
      <Label for="q-explanation">Giải thích đáp án (tùy chọn)</Label>
      <Textarea
        id="q-explanation"
        v-model="explanation"
        placeholder="Hiển thị sau khi người học chọn đáp án để hiểu rõ bản chất..."
        class="min-h-20"
      />
    </div>

    <p
      v-if="formError"
      class="rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
    >
      {{ formError }}
    </p>

    <div class="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
      <Button
        v-if="showCancel"
        type="button"
        variant="outline"
        @click="emit('cancel')"
      >
        Hủy
      </Button>
      <Button
        v-else
        type="button"
        variant="outline"
        @click="resetForm(null)"
      >
        <RotateCcw class="size-4" />
        Làm mới form
      </Button>
      <Button type="submit" size="default">
        {{ submitLabel ?? (initialQuestion ? 'Cập nhật câu hỏi' : 'Thêm câu hỏi vào bộ đề') }}
      </Button>
    </div>
  </form>
</template>
