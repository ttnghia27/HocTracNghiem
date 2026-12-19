<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { CheckCircle2, ImagePlus, Link2, Loader2, RotateCcw, Trash2, Upload } from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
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

const OPTION_KEYS = ['A', 'B', 'C', 'D'] as const

const questionText = ref('')
const imageUrl = ref('')
const imageMode = ref<'upload' | 'url'>('upload')
const isUploadingImage = ref(false)
const fileInputRef = ref<HTMLInputElement | null>(null)
const options = ref<Record<string, string>>({ A: '', B: '', C: '', D: '' })
const correctOptionId = ref<OptionId>('A')
const explanation = ref('')
const formError = ref('')

const hasPreviewImage = computed(() => isValidImageSrc(imageUrl.value))

function resetForm(source?: Question | null) {
  questionText.value = source?.questionText ?? ''
  imageUrl.value = source?.imageUrl ?? ''
  imageMode.value = source?.imageUrl && !source.imageUrl.startsWith('data:') ? 'url' : 'upload'
  const nextOptions: Record<string, string> = { A: '', B: '', C: '', D: '' }
  if (source?.options) {
    source.options.forEach((opt, idx) => {
      const key = OPTION_KEYS[idx] ?? opt.id
      nextOptions[key] = opt.text
    })
  }
  options.value = nextOptions
  correctOptionId.value = source?.correctOptionId ?? 'A'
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

function handleSubmit() {
  formError.value = ''
  if (!questionText.value.trim()) {
    formError.value = 'Vui lòng nhập nội dung câu hỏi.'
    return
  }

  const filledOptions = OPTION_KEYS.map((key) => ({
    id: key,
    text: (options.value[key] ?? '').trim(),
  }))

  if (filledOptions.some((o) => !o.text)) {
    formError.value = 'Vui lòng nhập đầy đủ cả 4 đáp án A, B, C, D.'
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
    correctOptionId: correctOptionId.value,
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

    <!-- 4 đáp án + chọn đáp án đúng -->
    <div class="grid gap-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <Label>
          Các đáp án <span class="text-destructive">*</span>
        </Label>
        <span class="flex items-center gap-1 text-xs text-muted-foreground">
          <CheckCircle2 class="size-3.5 text-success" />
          Chạm vào nút tròn để đánh dấu đáp án đúng
        </span>
      </div>

      <RadioGroup v-model="correctOptionId" class="grid gap-2.5 sm:grid-cols-2">
        <div
          v-for="key in OPTION_KEYS"
          :key="key"
          class="flex items-center gap-2.5 rounded-xl border p-2.5 transition-colors"
          :class="
            correctOptionId === key
              ? 'border-success/60 bg-success/8 ring-1 ring-success/25'
              : 'border-border bg-background hover:border-primary/40'
          "
        >
          <RadioGroupItem :id="`opt-radio-${key}`" :value="key" class="shrink-0" />
          <Label
            :for="`opt-radio-${key}`"
            class="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-xs font-bold"
            :class="
              correctOptionId === key
                ? 'bg-success text-success-foreground'
                : 'bg-muted text-muted-foreground'
            "
          >
            {{ key }}
          </Label>
          <Input
            v-model="options[key]"
            :placeholder="`Nhập đáp án ${key}...`"
            class="h-9 flex-1 border-0 bg-transparent px-1 shadow-none focus-visible:ring-0 dark:bg-transparent"
          />
        </div>
      </RadioGroup>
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
