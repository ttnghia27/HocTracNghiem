<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileJson,
  Sparkles,
  Upload,
} from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import type { Question } from '@/types/quiz'
import { downloadSampleJsonFile, SAMPLE_IMPORT_QUESTIONS } from '@/utils/sampleData'
import { validateAndParseQuestionsJson } from '@/utils/validators'

const emit = defineEmits<{
  (e: 'import', payload: { questions: Question[]; mode: 'append' | 'replace' }): void
}>()

const rawJson = ref('')
const importMode = ref<'append' | 'replace'>('append')
const fileInputRef = ref<HTMLInputElement | null>(null)
const isDragging = ref(false)
const loadedFileName = ref('')

const validation = computed(() => {
  if (!rawJson.value.trim()) return null
  return validateAndParseQuestionsJson(rawJson.value)
})

function fillSampleIntoTextarea() {
  const sample = {
    questions: SAMPLE_IMPORT_QUESTIONS.map(({ id: _id, ...rest }) => rest),
  }
  rawJson.value = JSON.stringify(sample, null, 2)
  loadedFileName.value = 'sample-quiz.json (dữ liệu mẫu)'
  toast.success('Đã chèn dữ liệu JSON mẫu. Bạn có thể xem trước và bấm Nhập câu hỏi.')
}

async function readJsonFile(file: File) {
  if (!file.name.toLowerCase().endsWith('.json') && file.type !== 'application/json') {
    toast.error('Vui lòng chọn tệp có định dạng .json')
    return
  }
  try {
    const text = await file.text()
    rawJson.value = text
    loadedFileName.value = file.name
    const check = validateAndParseQuestionsJson(text)
    if (check.valid) {
      toast.success(`Đã đọc tệp "${file.name}" (${check.questions.length} câu hỏi hợp lệ).`)
    } else {
      toast.warning(`Tệp "${file.name}" có lỗi cú pháp hoặc thiếu trường dữ liệu. Hãy xem chi tiết bên dưới.`)
    }
  } catch {
    toast.error('Không thể đọc tệp JSON.')
  }
}

function onFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (file) {
    void readJsonFile(file)
  }
  input.value = ''
}

function onDrop(event: DragEvent) {
  isDragging.value = false
  const file = event.dataTransfer?.files?.[0]
  if (file) {
    void readJsonFile(file)
  }
}

function handleImport() {
  const result = validateAndParseQuestionsJson(rawJson.value)
  if (!result.valid) {
    toast.error(result.errors[0] ?? 'Dữ liệu JSON chưa hợp lệ.')
    return
  }
  emit('import', {
    questions: result.questions,
    mode: importMode.value,
  })
  rawJson.value = ''
  loadedFileName.value = ''
}
</script>

<template>
  <div class="grid gap-5">
    <!-- Khu vực tải file + nút mẫu -->
    <div
      class="flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed p-6 text-center transition-colors sm:p-8"
      :class="
        isDragging
          ? 'border-primary bg-primary/8'
          : 'border-border bg-muted/30 hover:border-primary/50'
      "
      @dragover.prevent="isDragging = true"
      @dragleave.prevent="isDragging = false"
      @drop.prevent="onDrop"
    >
      <div class="flex size-12 items-center justify-center rounded-2xl bg-primary/12 text-primary">
        <FileJson class="size-6" />
      </div>
      <div class="space-y-1">
        <p class="text-sm font-semibold sm:text-base">
          Kéo thả tệp <code>.json</code> vào đây hoặc chọn từ thiết bị
        </p>
        <p class="text-xs text-muted-foreground">
          Hỗ trợ mảng câu hỏi <code>[...]</code> hoặc object <code>{ "questions": [...] }</code>
        </p>
      </div>

      <input
        ref="fileInputRef"
        type="file"
        accept=".json,application/json"
        class="hidden"
        @change="onFileChange"
      />

      <div class="flex flex-wrap items-center justify-center gap-2 pt-1">
        <Button type="button" @click="fileInputRef?.click()">
          <Upload class="size-4" />
          Chọn file .json
        </Button>
        <Button type="button" variant="outline" @click="downloadSampleJsonFile()">
          <Download class="size-4" />
          Tải file JSON mẫu
        </Button>
        <Button type="button" variant="secondary" @click="fillSampleIntoTextarea">
          <Sparkles class="size-4" />
          Dùng thử mẫu ngay
        </Button>
      </div>

      <Badge v-if="loadedFileName" variant="outline" class="mt-1">
        Đã nạp: {{ loadedFileName }}
      </Badge>
    </div>

    <!-- Dán JSON trực tiếp -->
    <div class="grid gap-2">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <Label for="json-textarea">Hoặc dán trực tiếp chuỗi JSON</Label>
        <Button
          v-if="rawJson"
          type="button"
          variant="ghost"
          size="sm"
          class="h-7 text-xs"
          @click="rawJson = ''; loadedFileName = ''"
        >
          Xóa nội dung
        </Button>
      </div>
      <Textarea
        id="json-textarea"
        v-model="rawJson"
        placeholder='[
  {
    "questionText": "Thủ đô của Việt Nam là gì?",
    "options": [
      { "id": "A", "text": "Hà Nội" },
      { "id": "B", "text": "Đà Nẵng" },
      { "id": "C", "text": "TP.HCM" },
      { "id": "D", "text": "Huế" }
    ],
    "correctOptionId": "A",
    "explanation": "Hà Nội là thủ đô của Việt Nam."
  }
]'
        class="min-h-56 font-mono text-xs leading-relaxed"
      />
    </div>

    <!-- Kiểm tra cú pháp real-time -->
    <div
      v-if="validation"
      class="rounded-xl border p-4 text-sm"
      :class="
        validation.valid
          ? 'border-success/40 bg-success/8 text-foreground'
          : 'border-destructive/40 bg-destructive/8 text-foreground'
      "
    >
      <div class="flex items-start gap-2.5">
        <CheckCircle2 v-if="validation.valid" class="mt-0.5 size-5 shrink-0 text-success" />
        <AlertCircle v-else class="mt-0.5 size-5 shrink-0 text-destructive" />
        <div class="min-w-0 flex-1 space-y-2">
          <p v-if="validation.valid" class="font-semibold text-success">
            JSON hợp lệ! Sẵn sàng nhập {{ validation.questions.length }} câu hỏi vào bộ đề.
          </p>
          <p v-else class="font-semibold text-destructive">
            Phát hiện {{ validation.errors.length }} lỗi cần khắc phục:
          </p>

          <ul v-if="validation.errors.length" class="list-disc space-y-1 pl-5 text-xs text-destructive">
            <li v-for="(err, i) in validation.errors.slice(0, 8)" :key="i">{{ err }}</li>
            <li v-if="validation.errors.length > 8">
              ...và {{ validation.errors.length - 8 }} lỗi khác.
            </li>
          </ul>

          <ul v-if="validation.warnings.length" class="list-disc space-y-1 pl-5 text-xs text-amber-700 dark:text-amber-300">
            <li v-for="(warn, i) in validation.warnings.slice(0, 4)" :key="i">{{ warn }}</li>
          </ul>

          <!-- Xem trước 3 câu đầu -->
          <div v-if="validation.valid" class="space-y-1.5 pt-1">
            <p class="text-xs font-medium text-muted-foreground">Xem trước nhanh:</p>
            <div
              v-for="(q, i) in validation.questions.slice(0, 3)"
              :key="i"
              class="rounded-lg border bg-background/80 px-3 py-2 text-xs"
            >
              <span class="font-semibold text-primary">Câu {{ i + 1 }}:</span>
              <span class="ml-1">{{ q.questionText }}</span>
              <Badge variant="success" class="ml-2">Đáp án: {{ q.correctOptionId }}</Badge>
            </div>
            <p v-if="validation.questions.length > 3" class="text-xs text-muted-foreground">
              ...và {{ validation.questions.length - 3 }} câu hỏi nữa.
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Chọn chế độ nhập & nút hành động -->
    <div class="flex flex-col gap-3 rounded-xl border bg-card p-4 sm:flex-row sm:items-end sm:justify-between">
      <div class="grid w-full gap-1.5 sm:max-w-xs">
        <Label>Chế độ nhập vào bộ đề</Label>
        <Select v-model="importMode">
          <SelectTrigger>
            <SelectValue placeholder="Chọn chế độ" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="append">Thêm nối vào danh sách hiện tại</SelectItem>
            <SelectItem value="replace">Thay thế toàn bộ câu hỏi cũ</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Button
        type="button"
        size="default"
        class="w-full sm:w-auto"
        :disabled="!validation?.valid"
        @click="handleImport"
      >
        <Upload class="size-4" />
        {{
          validation?.valid
            ? `Nhập ${validation.questions.length} câu hỏi`
            : 'Nhập câu hỏi từ JSON'
        }}
      </Button>
    </div>
  </div>
</template>
