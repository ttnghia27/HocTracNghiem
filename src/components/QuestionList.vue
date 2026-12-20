<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  CheckCircle2,
  FileText,
  ImageIcon,
  Pencil,
  Search,
  Trash2,
  ZoomIn,
} from 'lucide-vue-next'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { Question } from '@/types/quiz'

const props = defineProps<{
  questions: Question[]
}>()

const emit = defineEmits<{
  (e: 'edit', question: Question): void
  (e: 'delete', question: Question): void
  (e: 'preview-image', payload: { url: string; caption: string }): void
}>()

const searchQuery = ref('')

const filteredQuestions = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return props.questions
  return props.questions.filter(
    (item) =>
      item.questionText.toLowerCase().includes(q) ||
      item.options.some((o) => o.text.toLowerCase().includes(q)) ||
      (item.explanation?.toLowerCase().includes(q) ?? false),
  )
})
</script>

<template>
  <div class="space-y-4">
    <div v-if="questions.length > 0" class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <div class="relative w-full sm:max-w-sm">
        <Search class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          v-model="searchQuery"
          placeholder="Tìm theo nội dung câu hỏi, đáp án..."
          class="pl-9"
        />
      </div>
      <p class="text-xs text-muted-foreground">
        Hiển thị <strong class="text-foreground">{{ filteredQuestions.length }}</strong> / {{ questions.length }} câu hỏi
      </p>
    </div>

    <div
      v-if="questions.length === 0"
      class="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed bg-muted/20 px-6 py-14 text-center"
    >
      <div class="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
        <FileText class="size-6" />
      </div>
      <p class="text-base font-semibold">Chưa có câu hỏi nào trong bộ đề</p>
      <p class="max-w-sm text-sm text-muted-foreground">
        Hãy chuyển sang tab <strong>Thêm thủ công</strong> hoặc <strong>Import từ JSON</strong> để xây dựng ngân hàng câu hỏi.
      </p>
    </div>

    <div
      v-else-if="filteredQuestions.length === 0"
      class="rounded-2xl border border-dashed px-6 py-10 text-center text-sm text-muted-foreground"
    >
      Không tìm thấy câu hỏi nào khớp với "{{ searchQuery }}".
    </div>

    <div v-else class="grid gap-3.5">
      <article
        v-for="(question, idx) in filteredQuestions"
        :key="question.id"
        class="rounded-2xl border bg-card p-4 shadow-xs transition-shadow hover:shadow-sm sm:p-5"
      >
        <div class="flex items-start justify-between gap-3">
          <div class="flex min-w-0 flex-1 items-start gap-3">
            <span
              class="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary tabular-nums"
            >
              {{ idx + 1 }}
            </span>
            <div class="min-w-0 flex-1 space-y-2.5">
              <p class="whitespace-pre-line text-sm font-semibold leading-relaxed sm:text-[15px]">
                {{ question.questionText }}
              </p>

              <!-- Hình ảnh -->
              <div v-if="question.imageUrl" class="inline-block">
                <button
                  type="button"
                  class="group relative overflow-hidden rounded-xl border bg-muted/40"
                  @click="emit('preview-image', { url: question.imageUrl!, caption: question.questionText })"
                >
                  <img
                    :src="question.imageUrl"
                    :alt="question.questionText"
                    class="max-h-36 w-auto object-contain"
                  />
                  <span
                    class="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-md bg-black/65 px-2 py-0.5 text-[11px] font-medium text-white opacity-90"
                  >
                    <ZoomIn class="size-3" />
                    Phóng to
                  </span>
                </button>
              </div>

              <!-- Đáp án -->
              <div class="grid gap-2 sm:grid-cols-2">
                <div
                  v-for="opt in question.options"
                  :key="opt.id"
                  class="flex items-center gap-2 rounded-lg border px-3 py-2 text-xs sm:text-sm"
                  :class="
                    (question.correctOptionIds?.includes(opt.id) ??
                      (question.correctOptionId ? opt.id === question.correctOptionId : false))
                      ? 'border-success/45 bg-success/10 font-medium text-foreground'
                      : 'border-border/70 bg-muted/25 text-muted-foreground'
                  "
                >
                  <span
                    class="flex size-5 shrink-0 items-center justify-center rounded-md text-[11px] font-bold"
                    :class="
                      (question.correctOptionIds?.includes(opt.id) ??
                        (question.correctOptionId ? opt.id === question.correctOptionId : false))
                        ? 'bg-success text-success-foreground'
                        : 'bg-background text-foreground/70 border'
                    "
                  >
                    {{ opt.id }}
                  </span>
                  <span class="min-w-0 flex-1 break-words">{{ opt.text }}</span>
                  <CheckCircle2
                    v-if="question.correctOptionIds?.includes(opt.id) ??
                      (question.correctOptionId ? opt.id === question.correctOptionId : false)"
                    class="size-4 shrink-0 text-success"
                  />
                </div>
              </div>

              <!-- Meta / Giải thích -->
              <div class="flex flex-wrap items-center gap-2 pt-0.5">
                <Badge variant="success">
                  Đáp án đúng:
                  {{ question.correctOptionIds?.join(', ') ?? question.correctOptionId }}
                </Badge>
                <Badge v-if="question.imageUrl" variant="secondary">
                  <ImageIcon class="size-3" />
                  Có ảnh
                </Badge>
              </div>
              <p
                v-if="question.explanation"
                class="rounded-lg bg-muted/55 px-3 py-2 text-xs leading-relaxed text-muted-foreground"
              >
                <strong class="text-foreground">Giải thích:</strong> {{ question.explanation }}
              </p>
            </div>
          </div>

          <div class="flex shrink-0 flex-col gap-1.5 sm:flex-row">
            <Button
              variant="outline"
              size="icon-sm"
              aria-label="Sửa câu hỏi"
              title="Sửa câu hỏi"
              @click="emit('edit', question)"
            >
              <Pencil class="size-3.5" />
            </Button>
            <Button
              variant="outline"
              size="icon-sm"
              class="text-destructive hover:bg-destructive/10 hover:text-destructive"
              aria-label="Xóa câu hỏi"
              title="Xóa câu hỏi"
              @click="emit('delete', question)"
            >
              <Trash2 class="size-3.5" />
            </Button>
          </div>
        </div>
      </article>
    </div>
  </div>
</template>
