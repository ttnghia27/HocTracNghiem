<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  Download,
  FileJson,
  ListChecks,
  Pencil,
  Play,
  PlusCircle,
} from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import DeleteConfirmDialog from '@/components/DeleteConfirmDialog.vue'
import ImageLightbox from '@/components/ImageLightbox.vue'
import JsonImportPanel from '@/components/JsonImportPanel.vue'
import QuestionForm from '@/components/QuestionForm.vue'
import QuestionList from '@/components/QuestionList.vue'
import TopicFormDialog from '@/components/TopicFormDialog.vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useQuizStore } from '@/stores/quizStore'
import type { Question } from '@/types/quiz'
import { downloadTopicExportJson } from '@/utils/sampleData'

const props = defineProps<{
  id: string
}>()

const router = useRouter()
const store = useQuizStore()

const topic = computed(() => store.getTopicById(props.id))
const activeTab = ref('list')

const editTopicOpen = ref(false)
const editQuestionOpen = ref(false)
const editingQuestion = ref<Question | null>(null)
const deleteQuestionOpen = ref(false)
const questionToDelete = ref<Question | null>(null)

const lightboxOpen = ref(false)
const lightboxUrl = ref('')
const lightboxCaption = ref('')

function handleUpdateTopic(payload: { title: string; description: string }) {
  if (!topic.value) return
  store.updateTopic(topic.value.id, payload)
  toast.success('Đã cập nhật thông tin bộ đề.')
}

function handleAddQuestion(payload: Omit<Question, 'id'>) {
  if (!topic.value) return
  store.addQuestion(topic.value.id, payload)
  toast.success('Đã thêm câu hỏi mới vào bộ đề.')
}

function handleImportQuestions(payload: { questions: Question[]; mode: 'append' | 'replace' }) {
  if (!topic.value) return
  const count = store.importQuestions(topic.value.id, payload.questions, payload.mode)
  toast.success(
    payload.mode === 'replace'
      ? `Đã thay thế ngân hàng bằng ${count} câu hỏi mới.`
      : `Đã thêm ${count} câu hỏi từ JSON vào bộ đề.`,
  )
  activeTab.value = 'list'
}

function openEditQuestion(question: Question) {
  editingQuestion.value = question
  editQuestionOpen.value = true
}

function handleSaveEditedQuestion(payload: Omit<Question, 'id'>) {
  if (!topic.value || !editingQuestion.value) return
  const questionId = editingQuestion.value.id
  store.updateQuestion(topic.value.id, questionId, payload)
  editQuestionOpen.value = false
  editingQuestion.value = null
  activeTab.value = 'list'
  toast.success('Đã cập nhật câu hỏi.')
}

function askDeleteQuestion(question: Question) {
  questionToDelete.value = question
  deleteQuestionOpen.value = true
}

function confirmDeleteQuestion() {
  if (!topic.value || !questionToDelete.value) return
  store.deleteQuestion(topic.value.id, questionToDelete.value.id)
  toast.success('Đã xóa câu hỏi khỏi bộ đề.')
  questionToDelete.value = null
}

function openLightbox(payload: { url: string; caption: string }) {
  lightboxUrl.value = payload.url
  lightboxCaption.value = payload.caption
  lightboxOpen.value = true
}

function handleExportTopic() {
  if (!topic.value) return
  if (topic.value.questions.length === 0) {
    toast.info('Bộ đề chưa có câu hỏi để xuất JSON.')
    return
  }
  downloadTopicExportJson(topic.value)
  toast.success('Đã xuất file JSON của bộ đề.')
}
</script>

<template>
  <div v-if="!topic" class="mx-auto max-w-lg rounded-2xl border bg-card p-8 text-center shadow-xs">
    <h1 class="text-xl font-bold">Không tìm thấy bộ đề</h1>
    <p class="mt-2 text-sm text-muted-foreground">
      Bộ đề này có thể đã bị xóa hoặc đường dẫn không hợp lệ.
    </p>
    <Button class="mt-5" @click="router.push('/')">Về trang chủ</Button>
  </div>

  <div v-else class="space-y-6">
    <!-- Topic header -->
    <Card>
      <CardHeader class="gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div class="min-w-0 space-y-2">
          <div class="flex flex-wrap items-center gap-2">
            <Badge variant="default" class="tabular-nums">
              {{ topic.questions.length }} câu hỏi
            </Badge>
            <Badge variant="outline" class="tabular-nums">
              {{ topic.stats.totalAttempts }} lần làm
            </Badge>
            <Badge v-if="topic.stats.highestScore" variant="success" class="tabular-nums">
              Cao nhất: {{ topic.stats.highestScore.correct }}/{{ topic.stats.highestScore.total }} ({{ topic.stats.highestScore.percentage }}%)
            </Badge>
          </div>
          <CardTitle class="text-xl sm:text-2xl">{{ topic.title }}</CardTitle>
          <CardDescription>
            {{ topic.description || 'Quản lý danh sách câu hỏi, thêm thủ công hoặc import từ tệp JSON.' }}
          </CardDescription>
        </div>

        <div class="flex flex-wrap gap-2 shrink-0">
          <Button variant="outline" size="sm" @click="editTopicOpen = true">
            <Pencil class="size-3.5" />
            Sửa tên
          </Button>
          <Button variant="outline" size="sm" @click="handleExportTopic">
            <Download class="size-3.5" />
            Xuất JSON
          </Button>
          <Button
            size="sm"
            :disabled="topic.questions.length === 0"
            @click="router.push({ name: 'quiz', params: { id: topic.id } })"
          >
            <Play class="size-3.5" />
            Làm bài ngay
          </Button>
        </div>
      </CardHeader>
    </Card>

    <!-- Tabs -->
    <Tabs v-model="activeTab" class="w-full">
      <TabsList class="grid w-full grid-cols-3 sm:inline-flex sm:w-fit">
        <TabsTrigger value="manual">
          <PlusCircle />
          <span class="truncate">Thêm thủ công</span>
        </TabsTrigger>
        <TabsTrigger value="import">
          <FileJson />
          <span class="truncate">Import JSON</span>
        </TabsTrigger>
        <TabsTrigger value="list">
          <ListChecks />
          <span class="truncate">Câu hỏi ({{ topic.questions.length }})</span>
        </TabsTrigger>
      </TabsList>

      <!-- Tab 1: Manual Add -->
      <TabsContent value="manual">
        <Card>
          <CardHeader>
            <CardTitle class="text-lg">Thêm câu hỏi mới</CardTitle>
            <CardDescription>
              Hỗ trợ tải ảnh trực tiếp từ máy tính/điện thoại (tự nén Base64) hoặc dán URL ảnh.
            </CardDescription>
          </CardHeader>
          <CardContent class="pb-6">
            <QuestionForm @submit="handleAddQuestion" />
          </CardContent>
        </Card>
      </TabsContent>

      <!-- Tab 2: Import JSON -->
      <TabsContent value="import">
        <Card>
          <CardHeader>
            <CardTitle class="text-lg">Import câu hỏi từ file JSON</CardTitle>
            <CardDescription>
              Tự động kiểm tra lỗi cú pháp, cấu trúc đáp án và xem trước trước khi lưu vào bộ đề.
            </CardDescription>
          </CardHeader>
          <CardContent class="pb-6">
            <JsonImportPanel @import="handleImportQuestions" />
          </CardContent>
        </Card>
      </TabsContent>

      <!-- Tab 3: Question Bank List -->
      <TabsContent value="list">
        <QuestionList
          :questions="topic.questions"
          @edit="openEditQuestion"
          @delete="askDeleteQuestion"
          @preview-image="openLightbox"
        />
      </TabsContent>
    </Tabs>

    <!-- Edit Topic Dialog -->
    <TopicFormDialog
      v-model:open="editTopicOpen"
      :editing-topic="topic"
      @save="handleUpdateTopic"
    />

    <!-- Edit Question Dialog -->
    <Dialog v-model:open="editQuestionOpen">
      <DialogContent class="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Chỉnh sửa câu hỏi</DialogTitle>
          <DialogDescription>
            Cập nhật nội dung, hình ảnh, các đáp án hoặc lời giải thích.
          </DialogDescription>
        </DialogHeader>
        <QuestionForm
          :initial-question="editingQuestion"
          submit-label="Lưu thay đổi"
          show-cancel
          @submit="handleSaveEditedQuestion"
          @cancel="editQuestionOpen = false"
        />
      </DialogContent>
    </Dialog>

    <!-- Delete Question Dialog -->
    <DeleteConfirmDialog
      v-model:open="deleteQuestionOpen"
      title="Xóa câu hỏi này?"
      :description="`Câu hỏi &quot;${questionToDelete?.questionText.slice(0, 80) ?? ''}${(questionToDelete?.questionText.length ?? 0) > 80 ? '...' : ''}&quot; sẽ bị xóa khỏi bộ đề.`"
      confirm-text="Xóa câu hỏi"
      @confirm="confirmDeleteQuestion"
    />

    <!-- Zoom image -->
    <ImageLightbox
      v-model:open="lightboxOpen"
      :image-url="lightboxUrl"
      :caption="lightboxCaption"
    />
  </div>
</template>
