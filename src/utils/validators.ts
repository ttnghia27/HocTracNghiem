import type { ImportQuestionPayload, Question, ValidationResult } from '@/types/quiz'
import { generateId } from '@/utils/storage'

const DEFAULT_OPTION_IDS = ['A', 'B', 'C', 'D']

export function validateAndParseQuestionsJson(rawJson: string): ValidationResult {
  const trimmed = rawJson.trim()
  if (!trimmed) {
    return {
      valid: false,
      questions: [],
      errors: ['Nội dung JSON đang trống. Hãy dán chuỗi JSON hoặc tải lên tệp .json.'],
      warnings: [],
    }
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(trimmed)
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Lỗi cú pháp không xác định'
    return {
      valid: false,
      questions: [],
      errors: [`Cú pháp JSON không hợp lệ: ${msg}`],
      warnings: [],
    }
  }

  // Hỗ trợ cả dạng mảng trực tiếp [...] lẫn dạng object { "questions": [...] }
  let list: unknown[]
  if (Array.isArray(parsed)) {
    list = parsed
  } else if (
    parsed !== null &&
    typeof parsed === 'object' &&
    'questions' in parsed &&
    Array.isArray((parsed as { questions: unknown }).questions)
  ) {
    list = (parsed as { questions: unknown[] }).questions
  } else {
    return {
      valid: false,
      questions: [],
      errors: [
        'Dữ liệu phải là một mảng câu hỏi `[...]` hoặc object có thuộc tính `"questions": [...]`.',
      ],
      warnings: [],
    }
  }

  if (list.length === 0) {
    return {
      valid: false,
      questions: [],
      errors: ['Danh sách câu hỏi không được để trống.'],
      warnings: [],
    }
  }

  const errors: string[] = []
  const warnings: string[] = []
  const validQuestions: Question[] = []

  list.forEach((item, index) => {
    const label = `Câu #${index + 1}`
    if (!item || typeof item !== 'object') {
      errors.push(`${label}: phải là một object hợp lệ.`)
      return
    }

    const q = item as Partial<ImportQuestionPayload>

    if (typeof q.questionText !== 'string' || !q.questionText.trim()) {
      errors.push(`${label}: thiếu hoặc để trống trường "questionText".`)
      return
    }

    if (!Array.isArray(q.options) || q.options.length < 1) {
      errors.push(`${label}: trường "options" phải là mảng có ít nhất 1 lựa chọn.`)
      return
    }

    const normalizedOptions = q.options.map((rawOpt, optIdx) => {
      const opt: unknown = rawOpt
      if (typeof opt === 'string') {
        return {
          id: DEFAULT_OPTION_IDS[optIdx] ?? String(optIdx + 1),
          text: opt.trim(),
        }
      }
      if (opt && typeof opt === 'object') {
        const obj = opt as { id?: unknown; text?: unknown }
        return {
          id: String(obj.id ?? DEFAULT_OPTION_IDS[optIdx] ?? optIdx + 1).trim(),
          text: String(obj.text ?? '').trim(),
        }
      }
      return { id: '', text: '' }
    })

    const hasEmptyOption = normalizedOptions.some((o) => !o.id || !o.text)
    if (hasEmptyOption) {
      errors.push(`${label}: có đáp án bị thiếu "id" hoặc "text".`)
      return
    }

    const optionIds = normalizedOptions.map((o) => o.id)
    const uniqueIds = new Set(optionIds)
    if (uniqueIds.size !== optionIds.length) {
      errors.push(`${label}: các "id" của đáp án bị trùng lặp (${optionIds.join(', ')}).`)
      return
    }

    const rawCorrectIds = Array.isArray(q.correctOptionIds)
      ? q.correctOptionIds.map((id) => String(id).trim()).filter(Boolean)
      : [String(q.correctOptionId ?? '').trim()].filter(Boolean)
    const invalidCorrectIds = rawCorrectIds.filter((id) => !uniqueIds.has(id))
    if (rawCorrectIds.length === 0) {
      errors.push(`${label}: cần có "correctOptionId" hoặc "correctOptionIds".`)
      return
    }
    if (invalidCorrectIds.length > 0) {
      errors.push(
        `${label}: đáp án đúng "${invalidCorrectIds.join(', ')}" không khớp với các lựa chọn (${optionIds.join(', ')}).`,
      )
      return
    }

    const imageUrl = typeof q.imageUrl === 'string' && q.imageUrl.trim() ? q.imageUrl.trim() : undefined
    const explanation =
      typeof q.explanation === 'string' && q.explanation.trim() ? q.explanation.trim() : undefined

    validQuestions.push({
      id: typeof q.id === 'string' && q.id.trim() ? q.id.trim() : generateId('q'),
      questionText: q.questionText.trim(),
      imageUrl,
      options: normalizedOptions,
      correctOptionId: rawCorrectIds.length === 1 ? rawCorrectIds[0] : undefined,
      correctOptionIds: rawCorrectIds,
      explanation,
    })
  })

  return {
    valid: errors.length === 0 && validQuestions.length > 0,
    questions: validQuestions,
    errors,
    warnings,
  }
}

export function isValidImageSrc(url: string): boolean {
  const trimmed = url.trim()
  if (!trimmed) return false
  if (trimmed.startsWith('data:image/')) return true
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}
