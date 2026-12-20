import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { toast } from 'vue-sonner'
import type { Question, QuizResultSession, Topic } from '@/types/quiz'
import {
  generateId,
  loadTopicsAsync,
  loadTopicsSync,
  saveTopics,
  type StorageBackend,
} from '@/utils/storage'

const INIT_FLAG_KEY = 'quizlab_initialized_v1'
const LAST_RESULT_KEY = 'quizlab_last_result_v1'
const QUIZ_HISTORY_KEY = 'quizlab_quiz_history_v1'
const THEME_KEY = 'quizlab_theme_v1'
const DEFAULT_TOPIC_IDS = new Set([
  'topic_frontend_vue',
  'topic_english_toeic',
  'topic_algorithms_js',
])

export const useQuizStore = defineStore('quiz', () => {
  const topics = ref<Topic[]>([])
  const storageBackend = ref<StorageBackend>('localStorage')
  const isHydrated = ref(false)
  const lastResult = ref<QuizResultSession | null>(loadLastResult())
  const quizHistory = ref<QuizResultSession[]>(loadQuizHistory())
  const theme = ref<'light' | 'dark'>(loadInitialTheme())

  function loadInitialTheme(): 'light' | 'dark' {
    try {
      const saved = localStorage.getItem(THEME_KEY)
      if (saved === 'light' || saved === 'dark') return saved
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark'
    } catch {
      // Bỏ qua nếu không truy cập được localStorage
    }
    return 'light'
  }

  function applyTheme(next: 'light' | 'dark') {
    theme.value = next
    document.documentElement.classList.toggle('dark', next === 'dark')
    try {
      localStorage.setItem(THEME_KEY, next)
    } catch {
      // Bỏ qua
    }
  }

  function toggleTheme() {
    applyTheme(theme.value === 'dark' ? 'light' : 'dark')
  }

  function loadLastResult(): QuizResultSession | null {
    try {
      const raw = sessionStorage.getItem(LAST_RESULT_KEY)
      if (!raw) return null
      return JSON.parse(raw) as QuizResultSession
    } catch {
      return null
    }
  }

  function loadQuizHistory(): QuizResultSession[] {
    try {
      const raw = localStorage.getItem(QUIZ_HISTORY_KEY)
      if (!raw) return []
      const parsed = JSON.parse(raw)
      return Array.isArray(parsed) ? (parsed as QuizResultSession[]) : []
    } catch {
      return []
    }
  }

  function persistQuizHistory() {
    try {
      localStorage.setItem(QUIZ_HISTORY_KEY, JSON.stringify(quizHistory.value))
    } catch {
      // Bỏ qua nếu dung lượng lưu trữ không đủ.
    }
  }

  function initStore() {
    applyTheme(theme.value)

    // Đọc đồng bộ từ localStorage trước để hiển thị tức thì
    const syncTopics = loadTopicsSync()

    if (syncTopics) {
      const filteredTopics = syncTopics.filter((topic) => !DEFAULT_TOPIC_IDS.has(topic.id))
      topics.value = filteredTopics
      isHydrated.value = true
      if (filteredTopics.length !== syncTopics.length) {
        void persistTopics()
      }
    } else {
      topics.value = []
      isHydrated.value = true
      try {
        localStorage.setItem(INIT_FLAG_KEY, '1')
      } catch {
        // Bỏ qua
      }
    }

    // Kiểm tra thêm IndexedDB (trường hợp dữ liệu lớn trước đó đã fallback sang IndexedDB)
    void loadTopicsAsync().then(({ topics: asyncTopics, backend }) => {
      if (asyncTopics) {
        const filteredTopics = asyncTopics.filter((topic) => !DEFAULT_TOPIC_IDS.has(topic.id))
        topics.value = filteredTopics
        if (filteredTopics.length !== asyncTopics.length) {
          void persistTopics()
        }
      }
      if (backend === 'indexedDB') {
        storageBackend.value = 'indexedDB'
      }
      isHydrated.value = true
    })
  }

  async function persistTopics() {
    try {
      const backend = await saveTopics(topics.value)
      const switchedToIdb = storageBackend.value === 'localStorage' && backend === 'indexedDB'
      storageBackend.value = backend
      try {
        localStorage.setItem(INIT_FLAG_KEY, '1')
      } catch {
        // Bỏ qua
      }
      if (switchedToIdb) {
        toast.info('Dữ liệu lớn đã được tự động chuyển sang IndexedDB để lưu trữ an toàn.')
      }
    } catch (err) {
      toast.error(
        err instanceof Error
          ? `Không thể lưu dữ liệu: ${err.message}`
          : 'Không thể lưu dữ liệu vào trình duyệt.',
      )
    }
  }

  const totalQuestionsCount = computed(() =>
    topics.value.reduce((sum, topic) => sum + topic.questions.length, 0),
  )

  const totalAttemptsCount = computed(() =>
    topics.value.reduce((sum, topic) => sum + topic.stats.totalAttempts, 0),
  )

  function getTopicById(topicId: string): Topic | undefined {
    return topics.value.find((t) => t.id === topicId)
  }

  function createTopic(payload: { title: string; description: string }): Topic {
    const newTopic: Topic = {
      id: generateId('topic'),
      title: payload.title.trim(),
      description: payload.description.trim(),
      createdAt: new Date().toISOString(),
      stats: {
        totalAttempts: 0,
        highestScore: null,
        lastScore: null,
      },
      questions: [],
    }
    topics.value.unshift(newTopic)
    void persistTopics()
    return newTopic
  }

  function updateTopic(topicId: string, payload: { title: string; description: string }): boolean {
    const topic = getTopicById(topicId)
    if (!topic) return false
    topic.title = payload.title.trim()
    topic.description = payload.description.trim()
    void persistTopics()
    return true
  }

  function deleteTopic(topicId: string): boolean {
    const index = topics.value.findIndex((t) => t.id === topicId)
    if (index === -1) return false
    topics.value.splice(index, 1)
    if (lastResult.value?.topicId === topicId) {
      lastResult.value = null
      try {
        sessionStorage.removeItem(LAST_RESULT_KEY)
      } catch {
        // Bỏ qua
      }
    }
    quizHistory.value = quizHistory.value.filter((session) => session.topicId !== topicId)
    persistQuizHistory()
    void persistTopics()
    return true
  }

  function addQuestion(topicId: string, question: Omit<Question, 'id'>): Question | null {
    const topic = getTopicById(topicId)
    if (!topic) return null
    const newQuestion: Question = {
      ...question,
      id: generateId('q'),
    }
    topic.questions.push(newQuestion)
    void persistTopics()
    return newQuestion
  }

  function updateQuestion(
    topicId: string,
    questionId: string,
    updated: Omit<Question, 'id'>,
  ): boolean {
    const topic = getTopicById(topicId)
    if (!topic) return false
    const idx = topic.questions.findIndex((q) => q.id === questionId)
    if (idx === -1) return false
    topic.questions[idx] = { ...updated, id: questionId }
    void persistTopics()
    return true
  }

  function deleteQuestion(topicId: string, questionId: string): boolean {
    const topic = getTopicById(topicId)
    if (!topic) return false
    const idx = topic.questions.findIndex((q) => q.id === questionId)
    if (idx === -1) return false
    topic.questions.splice(idx, 1)
    void persistTopics()
    return true
  }

  function importQuestions(
    topicId: string,
    incoming: Question[],
    mode: 'append' | 'replace' = 'append',
  ): number {
    const topic = getTopicById(topicId)
    if (!topic) return 0
    const normalized = incoming.map((q) => ({
      ...q,
      id: generateId('q'),
      options: q.options.map((o) => ({ ...o })),
    }))
    if (mode === 'replace') {
      topic.questions = normalized
    } else {
      topic.questions.push(...normalized)
    }
    void persistTopics()
    return normalized.length
  }

  function recordQuizResult(session: QuizResultSession) {
    lastResult.value = session
    quizHistory.value = [session, ...quizHistory.value].slice(0, 50)
    persistQuizHistory()
    try {
      sessionStorage.setItem(LAST_RESULT_KEY, JSON.stringify(session))
    } catch {
      // Bỏ qua nếu ảnh quá lớn cho sessionStorage
    }

    const topic = getTopicById(session.topicId)
    if (!topic) return

    const newScore = {
      correct: session.correctCount,
      total: session.totalCount,
      percentage: session.percentage,
      attemptedAt: session.completedAt,
    }

    topic.stats.totalAttempts += 1
    topic.stats.lastScore = newScore

    const currentBest = topic.stats.highestScore
    if (
      !currentBest ||
      newScore.percentage > currentBest.percentage ||
      (newScore.percentage === currentBest.percentage && newScore.correct > currentBest.correct)
    ) {
      topic.stats.highestScore = newScore
    }

    void persistTopics()
  }

  return {
    topics,
    storageBackend,
    isHydrated,
    lastResult,
    quizHistory,
    theme,
    totalQuestionsCount,
    totalAttemptsCount,
    initStore,
    toggleTheme,
    getTopicById,
    createTopic,
    updateTopic,
    deleteTopic,
    addQuestion,
    updateQuestion,
    deleteQuestion,
    importQuestions,
    recordQuizResult,
  }
})
