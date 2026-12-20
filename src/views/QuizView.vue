<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Flag,
  Lightbulb,
  Play,
  Shuffle,
  XCircle,
  ZoomIn,
} from 'lucide-vue-next'
import ImageLightbox from '@/components/ImageLightbox.vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { Switch } from '@/components/ui/switch'
import { useQuizStore } from '@/stores/quizStore'
import type { OptionId, Question, QuizAnswerItem, QuizResultSession } from '@/types/quiz'
import { shuffleArray } from '@/utils/storage'

const props = defineProps<{
  id: string
}>()

const router = useRouter()
const store = useQuizStore()

const topic = computed(() => store.getTopicById(props.id))

const phase = ref<'intro' | 'active'>('intro')
const shuffleEnabled = ref(false)
const activeQuestions = ref<Question[]>([])
const currentIndex = ref(0)
const selectedMap = ref<Record<string, OptionId[]>>({})
const flaggedQuestionIds = ref<string[]>([])

const lightboxOpen = ref(false)
const lightboxUrl = ref('')
const lightboxCaption = ref('')

const currentQuestion = computed(() => activeQuestions.value[currentIndex.value] ?? null)
const totalQuestions = computed(() => activeQuestions.value.length)
const currentSelection = computed(() =>
  currentQuestion.value ? (selectedMap.value[currentQuestion.value.id] ?? []) : [],
)
const isCurrentAnswered = computed(() => currentSelection.value.length > 0)
const correctIds = computed(() =>
  currentQuestion.value
    ? currentQuestion.value.correctOptionIds?.length
      ? currentQuestion.value.correctOptionIds
      : currentQuestion.value.correctOptionId
        ? [currentQuestion.value.correctOptionId]
        : []
    : [],
)
const isMultipleAnswerQuestion = computed(() => correctIds.value.length > 1)
const isCurrentCorrect = computed(() =>
  currentQuestion.value
    ? currentSelection.value.length === correctIds.value.length &&
      correctIds.value.every((id) => currentSelection.value.includes(id))
    : false,
)

const answeredCount = computed(() => Object.keys(selectedMap.value).length)
const correctCount = computed(() =>
  activeQuestions.value.reduce((sum, q) => {
    const ids = q.correctOptionIds?.length ? q.correctOptionIds : q.correctOptionId ? [q.correctOptionId] : []
    const selected = selectedMap.value[q.id] ?? []
    return sum + (selected.length === ids.length && ids.every((id) => selected.includes(id)) ? 1 : 0)
  }, 0),
)

const progressPercent = computed(() => {
  if (totalQuestions.value === 0) return 0
  return Math.round(((currentIndex.value + 1) / totalQuestions.value) * 100)
})

const isLastQuestion = computed(() => currentIndex.value >= totalQuestions.value - 1)

function startQuiz() {
  if (!topic.value || topic.value.questions.length === 0) return
  const base = topic.value.questions.map((q) => ({
    ...q,
    options: q.options.map((o) => ({ ...o })),
  }))
  activeQuestions.value = shuffleEnabled.value ? shuffleArray(base) : base
  selectedMap.value = {}
  flaggedQuestionIds.value = []
  currentIndex.value = 0
  phase.value = 'active'
}

function toggleCurrentQuestionFlag() {
  if (!currentQuestion.value) return
  const questionId = currentQuestion.value.id
  flaggedQuestionIds.value = flaggedQuestionIds.value.includes(questionId)
    ? flaggedQuestionIds.value.filter((id) => id !== questionId)
    : [...flaggedQuestionIds.value, questionId]
}

function isQuestionFlagged(questionId: string) {
  return flaggedQuestionIds.value.includes(questionId)
}

function selectOption(optionId: OptionId) {
  if (!currentQuestion.value) return
  const question = currentQuestion.value
  const multiple = (question.correctOptionIds?.length ?? 0) > 1
  if (!multiple) {
    if (selectedMap.value[question.id]?.length) return
    selectedMap.value = { ...selectedMap.value, [question.id]: [optionId] }
    return
  }
  const selected = selectedMap.value[question.id] ?? []
  selectedMap.value = {
    ...selectedMap.value,
    [question.id]: selected.includes(optionId)
      ? selected.filter((id) => id !== optionId)
      : [...selected, optionId],
  }
}

function getOptionClass(optionId: OptionId): string {
  const q = currentQuestion.value
  if (!q) return ''
  const picked = currentSelection.value
  if (!picked.length) {
    return 'border-border bg-card hover:border-primary/60'
  }
  if (correctIds.value.includes(optionId)) {
    return 'border-success bg-success/12 text-foreground ring-1 ring-success/35'
  }
  if (picked.includes(optionId) && !correctIds.value.includes(optionId)) {
    return 'border-destructive bg-destructive/12 text-foreground ring-1 ring-destructive/35'
  }
  return 'border-border/60 bg-muted/30 text-muted-foreground opacity-70'
}

function getOptionBadgeClass(optionId: OptionId): string {
  const q = currentQuestion.value
  if (!q) return ''
  const picked = currentSelection.value
  if (!picked.length) return 'bg-muted text-foreground'
  if (correctIds.value.includes(optionId)) return 'bg-success text-success-foreground'
  if (picked.includes(optionId) && !correctIds.value.includes(optionId)) {
    return 'bg-destructive text-destructive-foreground'
  }
  return 'bg-muted text-muted-foreground'
}

function getNavPillClass(idx: number, q: Question): string {
  const picked = selectedMap.value[q.id] ?? []
  const ids = q.correctOptionIds?.length ? q.correctOptionIds : q.correctOptionId ? [q.correctOptionId] : []
  const isCurrent = idx === currentIndex.value
  const ring = isCurrent ? 'ring-2 ring-primary ring-offset-2 ring-offset-background' : ''
  const flagClass = isQuestionFlagged(q.id)
    ? 'border-2 border-amber-500'
    : 'border border-transparent'
  if (picked.length) {
    const answerClass = picked.length === ids.length && ids.every((id) => picked.includes(id))
      ? `bg-success text-success-foreground ${ring}`
      : `bg-destructive text-destructive-foreground ${ring}`
    return `${answerClass} ${flagClass}`
  }
  return isCurrent
    ? `bg-primary text-primary-foreground ${ring} ${flagClass}`
    : `bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground ${flagClass}`
}

function goPrev() {
  if (currentIndex.value > 0) {
    currentIndex.value -= 1
    window.scrollTo({ top: 0 })
  }
}

function goNext() {
  if (!isLastQuestion.value) {
    currentIndex.value += 1
    window.scrollTo({ top: 0 })
  } else {
    finishQuiz()
  }
}

function finishQuiz() {
  if (!topic.value) return
  const answers: QuizAnswerItem[] = activeQuestions.value.map((q) => {
    const picked = selectedMap.value[q.id] ?? []
    const ids = q.correctOptionIds?.length ? q.correctOptionIds : q.correctOptionId ? [q.correctOptionId] : []
    return {
      question: q,
      selectedOptionId: picked.length === 1 ? picked[0] : null,
      selectedOptionIds: picked,
      isCorrect: picked.length === ids.length && ids.every((id) => picked.includes(id)),
    }
  })

  const correct = answers.filter((a) => a.isCorrect).length
  const skipped = answers.filter((a) => (a.selectedOptionIds?.length ?? 0) === 0).length
  const wrong = answers.length - correct - skipped
  const percentage = answers.length > 0 ? Math.round((correct / answers.length) * 100) : 0

  const session: QuizResultSession = {
    topicId: topic.value.id,
    topicTitle: topic.value.title,
    completedAt: new Date().toISOString(),
    correctCount: correct,
    wrongCount: wrong,
    skippedCount: skipped,
    totalCount: answers.length,
    percentage,
    shuffled: shuffleEnabled.value,
    answers,
  }

  store.recordQuizResult(session)
  router.push({ name: 'result', params: { id: topic.value.id } })
}

function openLightbox(url: string, caption: string) {
  lightboxUrl.value = url
  lightboxCaption.value = caption
  lightboxOpen.value = true
}
</script>

<template>
  <div v-if="!topic" class="mx-auto max-w-lg rounded-2xl border bg-card p-8 text-center shadow-xs">
    <h1 class="text-xl font-bold">Không tìm thấy bộ đề</h1>
    <Button class="mt-5" @click="router.push('/')">Về trang chủ</Button>
  </div>

  <div
    v-else-if="topic.questions.length === 0"
    class="mx-auto max-w-lg rounded-2xl border bg-card p-8 text-center shadow-xs"
  >
    <h1 class="text-xl font-bold">Bộ đề chưa có câu hỏi</h1>
    <p class="mt-2 text-sm text-muted-foreground">
      Hãy thêm ít nhất 1 câu hỏi hoặc import file JSON trước khi bắt đầu làm bài.
    </p>
    <div class="mt-5 flex justify-center gap-2">
      <Button variant="outline" @click="router.push('/')">Về trang chủ</Button>
      <Button @click="router.push({ name: 'manage-topic', params: { id: topic.id } })">
        Thêm câu hỏi
      </Button>
    </div>
  </div>

  <!-- Pre-quiz setup screen -->
  <div v-else-if="phase === 'intro'" class="mx-auto max-w-xl space-y-6 py-2 sm:py-6">
    <Card class="overflow-hidden">
      <CardHeader class="space-y-2 border-b bg-muted/35 pb-5">
        <div class="flex flex-wrap items-center gap-2">
          <Badge variant="default">{{ topic.questions.length }} câu hỏi</Badge>
          <Badge v-if="topic.stats.highestScore" variant="success">
            Kỷ lục: {{ topic.stats.highestScore.correct }}/{{ topic.stats.highestScore.total }} ({{ topic.stats.highestScore.percentage }}%)
          </Badge>
        </div>
        <CardTitle class="text-xl sm:text-2xl">{{ topic.title }}</CardTitle>
        <CardDescription>
          {{ topic.description || 'Sẵn sàng kiểm tra kiến thức với bộ câu hỏi này.' }}
        </CardDescription>
      </CardHeader>

      <CardContent class="space-y-4 py-5">
        <div class="flex items-center justify-between gap-4 rounded-xl border bg-background p-4">
          <div class="flex items-start gap-3">
            <div class="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground">
              <Shuffle class="size-4.5" />
            </div>
            <div class="space-y-0.5">
              <Label for="shuffle-switch" class="text-sm font-semibold">
                Đảo thứ tự câu hỏi
              </Label>
              <p class="text-xs text-muted-foreground">
                Xáo trộn ngẫu nhiên vị trí các câu hỏi trước khi bắt đầu làm bài.
              </p>
            </div>
          </div>
          <Switch id="shuffle-switch" v-model="shuffleEnabled" />
        </div>

        <div class="grid grid-cols-2 gap-3 text-xs text-muted-foreground">
          <div class="rounded-xl bg-muted/50 p-3">
            <p class="font-medium text-foreground">Phản hồi tức thì</p>
            <p class="mt-0.5">Hiện đúng/sai và giải thích ngay sau mỗi câu.</p>
          </div>
          <div class="rounded-xl bg-muted/50 p-3">
            <p class="font-medium text-foreground">Tự động lưu điểm</p>
            <p class="mt-0.5">Cập nhật số lần làm và kỷ lục điểm cao nhất.</p>
          </div>
        </div>
      </CardContent>

      <CardFooter class="flex flex-col gap-2 border-t bg-muted/20 pt-4 sm:flex-row">
        <Button variant="outline" class="w-full sm:w-auto" @click="router.push('/')">
          <ArrowLeft class="size-4" />
          Quay lại
        </Button>
        <Button size="lg" class="w-full sm:flex-1" @click="startQuiz">
          <Play class="size-4.5" />
          Bắt đầu làm bài
        </Button>
      </CardFooter>
    </Card>
  </div>

  <!-- Active Quiz Runner -->
  <div v-else-if="currentQuestion" class="mx-auto max-w-3xl space-y-5 pb-8">
    <!-- Top progress bar -->
    <div class="rounded-2xl border bg-card p-4 shadow-xs space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <Badge variant="default" class="px-3 py-1 text-xs font-semibold tabular-nums">
            Câu {{ currentIndex + 1 }}/{{ totalQuestions }}
          </Badge>
          <span class="hidden max-w-[240px] truncate text-sm font-medium text-muted-foreground sm:inline">
            {{ topic.title }}
          </span>
        </div>

        <div class="flex items-center gap-2">
          <Badge variant="success" class="tabular-nums">
            Đúng: {{ correctCount }}/{{ answeredCount }}
          </Badge>
          <Button variant="outline" size="sm" @click="finishQuiz">
            <Flag class="size-3.5" />
            Nộp bài
          </Button>
        </div>
      </div>

      <Progress :model-value="progressPercent" />
    </div>

    <!-- Main Question Card -->
    <Card class="overflow-hidden">
      <CardHeader class="space-y-4 pb-4">
        <div class="flex items-start justify-between gap-3">
          <h1 class="min-w-0 whitespace-pre-line text-lg font-bold leading-relaxed sm:text-xl">
            {{ currentQuestion.questionText }}
          </h1>
          <Button
            type="button"
            variant="outline"
            size="sm"
            class="shrink-0"
            :class="isQuestionFlagged(currentQuestion.id) ? 'border-amber-500 bg-amber-500/10 text-amber-600' : ''"
            @click="toggleCurrentQuestionFlag"
          >
            <Flag class="size-4" :fill="isQuestionFlagged(currentQuestion.id) ? 'currentColor' : 'none'" />
            {{ isQuestionFlagged(currentQuestion.id) ? 'Đã đánh dấu' : 'Đánh dấu' }}
          </Button>
        </div>

        <div v-if="currentQuestion.imageUrl" class="flex justify-center">
          <button
            type="button"
            class="group relative w-full overflow-hidden rounded-xl border bg-muted/40 p-2"
            @click="openLightbox(currentQuestion.imageUrl!, currentQuestion.questionText)"
          >
            <img
              :src="currentQuestion.imageUrl"
              :alt="currentQuestion.questionText"
              class="mx-auto max-h-72 w-auto rounded-lg object-contain sm:max-h-80"
            />
            <span
              class="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-lg bg-black/70 px-2.5 py-1 text-xs font-medium text-white shadow-sm"
            >
              <ZoomIn class="size-3.5" />
              Chạm để phóng to
            </span>
          </button>
        </div>
      </CardHeader>

      <CardContent class="space-y-3 pb-5">
        <button
          v-for="opt in currentQuestion.options"
          :key="opt.id"
          type="button"
          :disabled="isCurrentAnswered && !isMultipleAnswerQuestion"
          class="flex min-h-14 w-full items-center gap-3.5 rounded-xl border-2 px-4 py-3 text-left disabled:cursor-default sm:min-h-15 sm:px-5 sm:py-3.5"
          :class="getOptionClass(opt.id)"
          @click="selectOption(opt.id)"
        >
          <span
            class="flex size-9 shrink-0 items-center justify-center rounded-lg text-sm font-bold"
            :class="getOptionBadgeClass(opt.id)"
          >
            {{ opt.id }}
          </span>
          <span class="min-w-0 flex-1 text-sm font-medium leading-snug break-words sm:text-base">
            {{ opt.text }}
          </span>
          <CheckCircle2
            v-if="isCurrentAnswered && correctIds.includes(opt.id)"
            class="size-5.5 shrink-0 text-success"
          />
          <XCircle
            v-else-if="
              isCurrentAnswered &&
              currentSelection.includes(opt.id) &&
              !correctIds.includes(opt.id)
            "
            class="size-5.5 shrink-0 text-destructive"
          />
        </button>

        <!-- Instant Feedback & Explanation -->
        <div
          v-if="isCurrentAnswered"
          class="mt-4 rounded-xl border p-4 text-sm leading-relaxed"
          :class="
            isCurrentCorrect
              ? 'border-success/40 bg-success/10'
              : 'border-destructive/40 bg-destructive/10'
          "
        >
          <div class="flex items-start gap-2.5">
            <CheckCircle2
              v-if="isCurrentCorrect"
              class="mt-0.5 size-5 shrink-0 text-success"
            />
            <XCircle v-else class="mt-0.5 size-5 shrink-0 text-destructive" />
            <div class="space-y-1.5">
              <p class="font-bold" :class="isCurrentCorrect ? 'text-success' : 'text-destructive'">
                {{
                  isCurrentCorrect
                    ? 'Chính xác! Làm tốt lắm.'
                    : `Chưa đúng. Đáp án đúng là ${correctIds.join(', ')}.`
                }}
              </p>
              <p v-if="currentQuestion.explanation" class="flex items-start gap-1.5 text-foreground/85">
                <Lightbulb class="mt-0.5 size-4 shrink-0 text-foreground" />
                <span>{{ currentQuestion.explanation }}</span>
              </p>
            </div>
          </div>
        </div>
      </CardContent>

      <!-- Bottom navigation -->
      <CardFooter class="flex items-center justify-between gap-3 border-t bg-muted/20 pt-4">
        <Button
          variant="outline"
          size="lg"
          class="flex-1 sm:flex-none"
          :disabled="currentIndex === 0"
          @click="goPrev"
        >
          <ArrowLeft class="size-4" />
          Quay lại
        </Button>

        <Button
          size="lg"
          class="flex-1 sm:min-w-44 sm:flex-none"
          :variant="isLastQuestion ? 'success' : 'default'"
          @click="goNext"
        >
          {{ isLastQuestion ? 'Xem kết quả' : 'Câu tiếp theo' }}
          <ArrowRight v-if="!isLastQuestion" class="size-4" />
          <Flag v-else class="size-4" />
        </Button>
      </CardFooter>
    </Card>

    <!-- Question number navigator -->
    <div class="rounded-2xl border bg-card p-4 shadow-xs">
      <p class="mb-2.5 text-xs font-medium text-muted-foreground">
        Chuyển nhanh đến câu hỏi ({{ answeredCount }}/{{ totalQuestions }} đã trả lời)
      </p>
      <div class="flex flex-wrap gap-2">
        <button
          v-for="(q, idx) in activeQuestions"
          :key="q.id"
          type="button"
          class="relative flex size-9 items-center justify-center rounded-lg text-xs font-bold tabular-nums"
          :class="getNavPillClass(idx, q)"
          @click="currentIndex = idx"
        >
          {{ idx + 1 }}
          <Flag
            v-if="isQuestionFlagged(q.id)"
            class="absolute -top-2 -right-1.5 size-3.5 fill-amber-500 text-amber-600"
          />
        </button>
      </div>
      <p v-if="flaggedQuestionIds.length" class="mt-3 text-xs text-amber-700">
        Đã đánh dấu {{ flaggedQuestionIds.length }} câu để quay lại làm.
      </p>
    </div>

    <ImageLightbox
      v-model:open="lightboxOpen"
      :image-url="lightboxUrl"
      :caption="lightboxCaption"
    />
  </div>
</template>
