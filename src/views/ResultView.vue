<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  CheckCircle2,
  History,
  Home,
  Lightbulb,
  MinusCircle,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-vue-next'
import ImageLightbox from '@/components/ImageLightbox.vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { useQuizStore } from '@/stores/quizStore'
import type { Question, QuizAnswerItem } from '@/types/quiz'

const props = defineProps<{
  id: string
}>()

const router = useRouter()
const store = useQuizStore()

const topic = computed(() => store.getTopicById(props.id))
const selectedSessionCompletedAt = ref<string | null>(null)
const topicHistory = computed(() =>
  store.quizHistory
    .filter((item) => item.topicId === props.id)
    .sort((a, b) => b.completedAt.localeCompare(a.completedAt)),
)
const session = computed(() => {
  if (selectedSessionCompletedAt.value) {
    const selected = topicHistory.value.find(
      (item) => item.completedAt === selectedSessionCompletedAt.value,
    )
    if (selected) return selected
  }
  if (store.lastResult && store.lastResult.topicId === props.id) {
    return store.lastResult
  }
  return topicHistory.value[0] ?? null
})

const reviewFilter = ref<'wrong' | 'all'>('wrong')
const lightboxOpen = ref(false)
const lightboxUrl = ref('')
const lightboxCaption = ref('')

const wrongOrSkippedItems = computed(() =>
  session.value ? session.value.answers.filter((a) => !a.isCorrect) : [],
)

const displayedItems = computed(() => {
  if (!session.value) return []
  return reviewFilter.value === 'wrong' ? wrongOrSkippedItems.value : session.value.answers
})

const evaluation = computed(() => {
  const pct = session.value?.percentage ?? 0
  if (pct >= 90) return { label: 'Xuất sắc!', desc: 'Bạn đã nắm rất vững bộ đề này.', color: 'text-success' }
  if (pct >= 75) return { label: 'Rất tốt!', desc: 'Chỉ còn vài điểm nhỏ nữa là hoàn hảo.', color: 'text-success' }
  if (pct >= 50) return { label: 'Khá ổn!', desc: 'Hãy xem lại các câu sai để nhớ sâu hơn nhé.', color: 'text-primary' }
  return { label: 'Cần ôn thêm', desc: 'Đừng nản! Ôn kỹ giải thích và thử làm lại ngay.', color: 'text-destructive' }
})

function openLightbox(url: string, caption: string) {
  lightboxUrl.value = url
  lightboxCaption.value = caption
  lightboxOpen.value = true
}

function questionCorrectIds(question: Question) {
  return question.correctOptionIds?.length
    ? question.correctOptionIds
    : question.correctOptionId
      ? [question.correctOptionId]
      : []
}

function itemSelectedIds(item: QuizAnswerItem) {
  return item.selectedOptionIds?.length
    ? item.selectedOptionIds
    : item.selectedOptionId
      ? [item.selectedOptionId]
      : []
}

function getReviewOptionClass(item: QuizAnswerItem, optionId: string) {
  if (questionCorrectIds(item.question).includes(optionId)) {
    return 'border-success/60 bg-success/15 text-success font-semibold'
  }
  if (itemSelectedIds(item).includes(optionId)) {
    return 'border-destructive/60 bg-destructive/15 text-destructive font-semibold'
  }
  return 'border-border/60 bg-muted/20 text-muted-foreground'
}

function getReviewOptionBadgeClass(item: QuizAnswerItem, optionId: string) {
  if (questionCorrectIds(item.question).includes(optionId)) {
    return 'bg-success text-success-foreground'
  }
  if (itemSelectedIds(item).includes(optionId)) {
    return 'bg-destructive text-destructive-foreground'
  }
  return 'bg-background border text-foreground/70'
}

function formatAttemptDate(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat('vi-VN', {
        dateStyle: 'short',
        timeStyle: 'short',
      }).format(date)
}
</script>

<template>
  <div v-if="!session" class="mx-auto max-w-lg rounded-2xl border bg-card p-8 text-center shadow-xs">
    <h1 class="text-xl font-bold">Chưa có kết quả bài làm gần đây</h1>
    <p class="mt-2 text-sm text-muted-foreground">
      Hãy bắt đầu làm bài để hệ thống chấm điểm và thống kê chi tiết.
    </p>
    <div class="mt-5 flex justify-center gap-2">
      <Button variant="outline" @click="router.push('/')">Về trang chủ</Button>
      <Button
        v-if="topic"
        @click="router.push({ name: 'quiz', params: { id: topic.id } })"
      >
        Làm bài ngay
      </Button>
    </div>
  </div>

  <div v-else class="mx-auto max-w-3xl space-y-6 pb-8">
    <!-- Summary Hero Card -->
    <Card class="overflow-hidden">
      <CardHeader class="border-b bg-muted/35 text-center sm:p-8">
        <div
          class="mx-auto mb-2 flex size-16 items-center justify-center rounded-2xl shadow-sm"
          :class="
            session.percentage >= 70
              ? 'bg-success/15 text-success'
              : session.percentage >= 50
                ? 'bg-primary/15 text-primary'
                : 'bg-destructive/15 text-destructive'
          "
        >
          <Trophy class="size-8" />
        </div>
        <p class="text-sm font-medium text-muted-foreground">{{ session.topicTitle }}</p>
        <CardTitle class="text-4xl font-extrabold tracking-tight tabular-nums sm:text-5xl" :class="evaluation.color">
          {{ session.percentage }}%
        </CardTitle>
        <p class="text-lg font-bold">{{ evaluation.label }}</p>
        <CardDescription class="mx-auto max-w-md">{{ evaluation.desc }}</CardDescription>
      </CardHeader>

      <CardContent class="space-y-5 py-6">
        <Progress :model-value="session.percentage" class="h-3" />

        <div class="grid grid-cols-3 gap-3 text-center">
          <div class="rounded-xl border border-success/30 bg-success/10 p-3">
            <p class="flex items-center justify-center gap-1 text-xs font-medium text-success">
              <CheckCircle2 class="size-3.5" />
              Đúng
            </p>
            <p class="mt-1 text-xl font-bold text-success tabular-nums">
              {{ session.correctCount }}
            </p>
          </div>
          <div class="rounded-xl border border-destructive/30 bg-destructive/10 p-3">
            <p class="flex items-center justify-center gap-1 text-xs font-medium text-destructive">
              <XCircle class="size-3.5" />
              Sai
            </p>
            <p class="mt-1 text-xl font-bold text-destructive tabular-nums">
              {{ session.wrongCount }}
            </p>
          </div>
          <div class="rounded-xl border bg-muted/50 p-3">
            <p class="flex items-center justify-center gap-1 text-xs font-medium text-muted-foreground">
              <MinusCircle class="size-3.5" />
              Bỏ qua
            </p>
            <p class="mt-1 text-xl font-bold tabular-nums">
              {{ session.skippedCount }}
            </p>
          </div>
        </div>

        <div
          v-if="topic"
          class="flex flex-wrap items-center justify-center gap-4 rounded-xl bg-muted/45 px-4 py-3 text-xs sm:text-sm"
        >
          <span class="flex items-center gap-1.5 text-muted-foreground">
            <History class="size-4 text-primary" />
            Tổng số lần làm: <strong class="text-foreground tabular-nums">{{ topic.stats.totalAttempts }}</strong>
          </span>
          <span v-if="topic.stats.highestScore" class="flex items-center gap-1.5 text-muted-foreground">
            <Trophy class="size-4 text-foreground" />
            Điểm cao nhất:
            <strong class="text-foreground tabular-nums">
              {{ topic.stats.highestScore.correct }}/{{ topic.stats.highestScore.total }} - {{ topic.stats.highestScore.percentage }}%
            </strong>
          </span>
        </div>

        <div class="flex flex-col gap-2.5 pt-1 sm:flex-row">
          <Button
            size="lg"
            class="flex-1"
            @click="router.push({ name: 'quiz', params: { id: session.topicId } })"
          >
            <RotateCcw class="size-4" />
            Làm lại ngay
          </Button>
          <Button
            variant="outline"
            size="lg"
            class="flex-1"
            @click="router.push('/')"
          >
            <Home class="size-4" />
            Về trang chủ
          </Button>
        </div>
      </CardContent>
    </Card>

    <section v-if="topicHistory.length > 0" class="space-y-3">
      <div class="flex items-center justify-between gap-3">
        <h2 class="text-lg font-bold tracking-tight">Lịch sử làm bài</h2>
        <Badge variant="secondary">{{ topicHistory.length }} lần</Badge>
      </div>
      <div class="grid gap-2">
        <button
          v-for="(attempt, index) in topicHistory"
          :key="`${attempt.completedAt}-${index}`"
          type="button"
          class="flex w-full items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3 text-left transition-colors hover:bg-muted/50"
          :class="attempt.completedAt === session?.completedAt ? 'ring-1 ring-primary' : ''"
          @click="selectedSessionCompletedAt = attempt.completedAt"
        >
          <div class="min-w-0">
            <p class="text-sm font-semibold">{{ formatAttemptDate(attempt.completedAt) }}</p>
            <p class="mt-0.5 text-xs text-muted-foreground">
              {{ attempt.correctCount }}/{{ attempt.totalCount }} câu đúng
            </p>
          </div>
          <Badge :variant="attempt.percentage >= 50 ? 'success' : 'destructive'">
            {{ attempt.percentage }}%
          </Badge>
        </button>
      </div>
    </section>

    <!-- Review wrong answers -->
    <section class="space-y-4">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 class="text-lg font-bold tracking-tight">Xem lại bài làm</h2>
        <div class="inline-flex rounded-xl border bg-muted p-1">
          <button
            type="button"
            class="rounded-lg px-3.5 py-1.5 text-xs font-semibold sm:text-sm"
            :class="reviewFilter === 'wrong' ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'"
            @click="reviewFilter = 'wrong'"
          >
            Câu làm sai ({{ wrongOrSkippedItems.length }})
          </button>
          <button
            type="button"
            class="rounded-lg px-3.5 py-1.5 text-xs font-semibold sm:text-sm"
            :class="reviewFilter === 'all' ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'"
            @click="reviewFilter = 'all'"
          >
            Tất cả ({{ session.totalCount }})
          </button>
        </div>
      </div>

      <div
        v-if="reviewFilter === 'wrong' && wrongOrSkippedItems.length === 0"
        class="rounded-2xl border border-success/30 bg-success/8 px-6 py-10 text-center"
      >
        <CheckCircle2 class="mx-auto size-10 text-success" />
        <p class="mt-2 text-base font-bold text-success">Tuyệt vời! Bạn không làm sai câu nào.</p>
        <p class="mt-1 text-sm text-muted-foreground">
          Chuyển sang tab "Tất cả" để xem lại toàn bộ câu hỏi và lời giải.
        </p>
      </div>

      <div v-else class="grid gap-3.5">
        <article
          v-for="(item, idx) in displayedItems"
          :key="item.question.id"
          class="rounded-2xl border bg-card p-4 shadow-xs sm:p-5"
          :class="
            item.isCorrect
              ? 'border-success/35'
              : itemSelectedIds(item).length === 0
                ? 'border-border'
                : 'border-destructive/35'
          "
        >
          <div class="flex flex-wrap items-center justify-between gap-2 pb-2.5">
            <span class="text-xs font-semibold text-muted-foreground">
              Câu #{{ idx + 1 }}
            </span>
            <Badge v-if="item.isCorrect" variant="success">
              <CheckCircle2 />
              Trả lời đúng
            </Badge>
            <Badge v-else-if="itemSelectedIds(item).length === 0" variant="secondary">
              <MinusCircle />
              Chưa chọn
            </Badge>
            <Badge v-else variant="destructive">
              <XCircle />
              Trả lời sai
            </Badge>
          </div>

          <p class="whitespace-pre-line text-sm font-semibold leading-relaxed sm:text-base">
            {{ item.question.questionText }}
          </p>

          <button
            v-if="item.question.imageUrl"
            type="button"
            class="mt-3 overflow-hidden rounded-xl border bg-muted/40 p-1.5"
            @click="openLightbox(item.question.imageUrl!, item.question.questionText)"
          >
            <img
              :src="item.question.imageUrl"
              :alt="item.question.questionText"
              class="max-h-40 w-auto rounded-lg object-contain"
            />
          </button>

          <div class="mt-3 grid gap-2 sm:grid-cols-2">
            <div
              v-for="opt in item.question.options"
              :key="opt.id"
              class="flex items-center gap-2 rounded-lg border px-3 py-2 text-xs sm:text-sm"
              :class="getReviewOptionClass(item, opt.id)"
            >
              <span
                class="flex size-5.5 shrink-0 items-center justify-center rounded-md text-[11px] font-bold"
                :class="getReviewOptionBadgeClass(item, opt.id)"
              >
                {{ opt.id }}
              </span>
              <span class="min-w-0 flex-1 break-words">{{ opt.text }}</span>
              <CheckCircle2
                v-if="questionCorrectIds(item.question).includes(opt.id)"
                class="size-4 shrink-0 text-success"
              />
              <XCircle
                v-else-if="itemSelectedIds(item).includes(opt.id)"
                class="size-4 shrink-0 text-destructive"
              />
            </div>
          </div>

          <p
            v-if="item.question.explanation"
            class="mt-3 flex items-start gap-2 rounded-xl bg-muted/55 px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground sm:text-sm"
          >
            <Lightbulb class="mt-0.5 size-4 shrink-0 text-foreground" />
            <span><strong class="text-foreground">Giải thích:</strong> {{ item.question.explanation }}</span>
          </p>
        </article>
      </div>
    </section>

    <ImageLightbox
      v-model:open="lightboxOpen"
      :image-url="lightboxUrl"
      :caption="lightboxCaption"
    />
  </div>
</template>
