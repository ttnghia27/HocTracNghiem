export type OptionId = 'A' | 'B' | 'C' | 'D' | string

export interface QuizOption {
  id: OptionId
  text: string
}

export interface Question {
  id: string
  questionText: string
  imageUrl?: string
  options: QuizOption[]
  correctOptionId: OptionId
  explanation?: string
}

export interface ScoreRecord {
  correct: number
  total: number
  percentage: number
  attemptedAt: string
}

export interface TopicStats {
  totalAttempts: number
  highestScore: ScoreRecord | null
  lastScore: ScoreRecord | null
}

export interface Topic {
  id: string
  title: string
  description: string
  createdAt: string
  stats: TopicStats
  questions: Question[]
}

export interface QuizAnswerItem {
  question: Question
  selectedOptionId: OptionId | null
  isCorrect: boolean
}

export interface QuizResultSession {
  topicId: string
  topicTitle: string
  completedAt: string
  correctCount: number
  wrongCount: number
  skippedCount: number
  totalCount: number
  percentage: number
  shuffled: boolean
  answers: QuizAnswerItem[]
}

export interface ImportQuestionPayload {
  id?: string
  questionText: string
  imageUrl?: string
  options: QuizOption[]
  correctOptionId: OptionId
  explanation?: string
}

export interface ValidationResult {
  valid: boolean
  questions: Question[]
  errors: string[]
  warnings: string[]
}
