import type { Question, Topic } from '@/types/quiz'

export const SAMPLE_IMPORT_QUESTIONS: Question[] = [
  {
    id: 'sample_q1',
    questionText: 'Trong Vue 3 Composition API, hàm nào được dùng để tạo state phản ứng (reactive) cho giá trị nguyên thủy như string hoặc number?',
    options: [
      { id: 'A', text: 'ref()' },
      { id: 'B', text: 'reactive()' },
      { id: 'C', text: 'computed()' },
      { id: 'D', text: 'watch()' },
    ],
    correctOptionId: 'A',
    explanation: 'ref() dùng được cho mọi kiểu dữ liệu (đặc biệt là primitive như number, string, boolean) và truy cập qua .value trong script.',
  },
  {
    id: 'sample_q2',
    questionText: 'Thành phần nào trong Pinia tương đương với computed property trong Vue component?',
    options: [
      { id: 'A', text: 'state' },
      { id: 'B', text: 'actions' },
      { id: 'C', text: 'getters' },
      { id: 'D', text: 'plugins' },
    ],
    correctOptionId: 'C',
    explanation: 'Getters trong Pinia đóng vai trò như computed properties cho store, tự động cache và cập nhật khi state phụ thuộc thay đổi.',
  },
  {
    id: 'sample_q3',
    questionText: 'Thuộc tính HTTP status code nào biểu thị tài nguyên mới đã được tạo thành công trên server?',
    options: [
      { id: 'A', text: '200 OK' },
      { id: 'B', text: '201 Created' },
      { id: 'C', text: '204 No Content' },
      { id: 'D', text: '304 Not Modified' },
    ],
    correctOptionId: 'B',
    explanation: '201 Created thường được trả về sau request POST thành công để xác nhận tài nguyên mới đã được tạo.',
  },
  {
    id: 'sample_q4',
    questionText: 'Quan sát sơ đồ mô hình hộp (CSS Box Model) sau: phần nằm giữa border và nội dung (content) gọi là gì?',
    imageUrl: 'data:image/svg+xml;utf8,%3Csvg xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22 viewBox%3D%220 0 600 300%22%3E%3Crect width%3D%22600%22 height%3D%22300%22 rx%3D%2218%22 fill%3D%22%23f1f5f9%22%2F%3E%3Crect x%3D%2250%22 y%3D%2224%22 width%3D%22500%22 height%3D%22252%22 rx%3D%2214%22 fill%3D%22%23fed7aa%22 stroke%3D%22%23ea580c%22 stroke-width%3D%222%22 stroke-dasharray%3D%226 4%22%2F%3E%3Ctext x%3D%2268%22 y%3D%2248%22 font-family%3D%22sans-serif%22 font-size%3D%2215%22 font-weight%3D%22700%22 fill%3D%22%239a3412%22%3EMargin%3C%2Ftext%3E%3Crect x%3D%22105%22 y%3D%2262%22 width%3D%22390%22 height%3D%22176%22 rx%3D%2212%22 fill%3D%22%23fef08a%22 stroke%3D%22%23ca8a04%22 stroke-width%3D%223%22%2F%3E%3Ctext x%3D%22123%22 y%3D%2286%22 font-family%3D%22sans-serif%22 font-size%3D%2215%22 font-weight%3D%22700%22 fill%3D%22%23854d0e%22%3EBorder%3C%2Ftext%3E%3Crect x%3D%22160%22 y%3D%22100%22 width%3D%22280%22 height%3D%22100%22 rx%3D%2210%22 fill%3D%22%23bbf7d0%22 stroke%3D%22%2316a34a%22 stroke-width%3D%222%22%2F%3E%3Ctext x%3D%22178%22 y%3D%22124%22 font-family%3D%22sans-serif%22 font-size%3D%2216%22 font-weight%3D%22800%22 fill%3D%22%23166534%22%3E%3F%3F%3F%3C%2Ftext%3E%3Crect x%3D%22225%22 y%3D%22132%22 width%3D%22150%22 height%3D%2252%22 rx%3D%228%22 fill%3D%22%23bfdbfe%22 stroke%3D%22%232563eb%22 stroke-width%3D%222%22%2F%3E%3Ctext x%3D%22300%22 y%3D%22164%22 text-anchor%3D%22middle%22 font-family%3D%22sans-serif%22 font-size%3D%2216%22 font-weight%3D%22700%22 fill%3D%22%231e3a8a%22%3EContent%3C%2Ftext%3E%3C%2Fsvg%3E',
    options: [
      { id: 'A', text: 'Margin' },
      { id: 'B', text: 'Outline' },
      { id: 'C', text: 'Padding' },
      { id: 'D', text: 'Gap' },
    ],
    correctOptionId: 'C',
    explanation: 'Trong CSS Box Model, thứ tự từ trong ra ngoài là: Content → Padding → Border → Margin.',
  },
  {
    id: 'sample_q5',
    questionText: 'Lệnh nào trong Git dùng để tạo một nhánh (branch) mới và chuyển ngay sang nhánh đó?',
    options: [
      { id: 'A', text: 'git branch -n feature/login' },
      { id: 'B', text: 'git switch -c feature/login' },
      { id: 'C', text: 'git commit -b feature/login' },
      { id: 'D', text: 'git merge --new feature/login' },
    ],
    correctOptionId: 'B',
    explanation: 'git switch -c <tên-nhánh> (hoặc git checkout -b <tên-nhánh>) tạo nhánh mới và tự động checkout sang nhánh đó.',
  },
]

export function getInitialSeedTopics(): Topic[] {
  const now = new Date().toISOString()
  return [
    {
      id: 'topic_frontend_vue',
      title: 'Vue 3 & Frontend Cơ bản',
      description: 'Ôn tập kiến thức trọng tâm về Composition API, Pinia, CSS Box Model, HTTP và Git.',
      createdAt: now,
      stats: {
        totalAttempts: 2,
        highestScore: {
          correct: 4,
          total: 5,
          percentage: 80,
          attemptedAt: now,
        },
        lastScore: {
          correct: 4,
          total: 5,
          percentage: 80,
          attemptedAt: now,
        },
      },
      questions: SAMPLE_IMPORT_QUESTIONS.map((q) => ({ ...q, options: q.options.map((o) => ({ ...o })) })),
    },
    {
      id: 'topic_english_toeic',
      title: 'Tiếng Anh Giao tiếp & TOEIC',
      description: 'Bộ câu hỏi trắc nghiệm từ vựng và ngữ pháp phổ biến trong môi trường công sở.',
      createdAt: now,
      stats: {
        totalAttempts: 0,
        highestScore: null,
        lastScore: null,
      },
      questions: [
        {
          id: 'eng_q1',
          questionText: 'The meeting has been ______ until next Monday because the director is traveling.',
          options: [
            { id: 'A', text: 'postponed' },
            { id: 'B', text: 'attending' },
            { id: 'C', text: 'arriving' },
            { id: 'D', text: 'purchased' },
          ],
          correctOptionId: 'A',
          explanation: '"postponed" (hoãn lại) phù hợp nhất với ngữ cảnh dời cuộc họp sang thứ Hai tuần sau.',
        },
        {
          id: 'eng_q2',
          questionText: 'All employees are required to ______ the updated safety guidelines before Friday.',
          options: [
            { id: 'A', text: 'review' },
            { id: 'B', text: 'reviewed' },
            { id: 'C', text: 'reviewing' },
            { id: 'D', text: 'reviewer' },
          ],
          correctOptionId: 'A',
          explanation: 'Sau cấu trúc "be required to + V-infinitive", cần động từ nguyên mẫu "review".',
        },
        {
          id: 'eng_q3',
          questionText: 'Ms. Nguyen will be responsible ______ coordinating the product launch event.',
          options: [
            { id: 'A', text: 'about' },
            { id: 'B', text: 'with' },
            { id: 'C', text: 'for' },
            { id: 'D', text: 'into' },
          ],
          correctOptionId: 'C',
          explanation: 'Cụm cố định: "be responsible for + V-ing / N" nghĩa là chịu trách nhiệm về việc gì.',
        },
        {
          id: 'eng_q4',
          questionText: 'Please submit your expense report ______ the end of the month for reimbursement.',
          options: [
            { id: 'A', text: 'between' },
            { id: 'B', text: 'by' },
            { id: 'C', text: 'among' },
            { id: 'D', text: 'during' },
          ],
          correctOptionId: 'B',
          explanation: '"by + mốc thời gian" mang nghĩa trước hoặc muộn nhất là vào thời điểm đó.',
        },
      ],
    },
    {
      id: 'topic_algorithms_js',
      title: 'JavaScript & Thuật toán',
      description: 'Các câu hỏi tư duy nhanh về độ phức tạp Big-O, closure, promise và cấu trúc dữ liệu.',
      createdAt: now,
      stats: {
        totalAttempts: 1,
        highestScore: {
          correct: 3,
          total: 4,
          percentage: 75,
          attemptedAt: now,
        },
        lastScore: {
          correct: 3,
          total: 4,
          percentage: 75,
          attemptedAt: now,
        },
      },
      questions: [
        {
          id: 'js_q1',
          questionText: 'Độ phức tạp thời gian trung bình của thuật toán tìm kiếm nhị phân (Binary Search) trên mảng đã sắp xếp là gì?',
          options: [
            { id: 'A', text: 'O(1)' },
            { id: 'B', text: 'O(log n)' },
            { id: 'C', text: 'O(n)' },
            { id: 'D', text: 'O(n log n)' },
          ],
          correctOptionId: 'B',
          explanation: 'Mỗi bước tìm kiếm nhị phân loại bỏ một nửa không gian tìm kiếm nên độ phức tạp là O(log n).',
        },
        {
          id: 'js_q2',
          questionText: 'Phương thức nào của Promise chỉ chờ tất cả các promise hoàn thành, bất kể thành công hay thất bại (fulfilled/rejected)?',
          options: [
            { id: 'A', text: 'Promise.all()' },
            { id: 'B', text: 'Promise.race()' },
            { id: 'C', text: 'Promise.allSettled()' },
            { id: 'D', text: 'Promise.any()' },
          ],
          correctOptionId: 'C',
          explanation: 'Promise.allSettled() luôn resolve với mảng kết quả mô tả trạng thái từng promise mà không bị ngắt khi có 1 promise reject.',
        },
        {
          id: 'js_q3',
          questionText: 'Cấu trúc dữ liệu nào hoạt động theo nguyên lý LIFO (Last In, First Out)?',
          options: [
            { id: 'A', text: 'Queue (Hàng đợi)' },
            { id: 'B', text: 'Stack (Ngăn xếp)' },
            { id: 'C', text: 'Linked List' },
            { id: 'D', text: 'Hash Map' },
          ],
          correctOptionId: 'B',
          explanation: 'Stack (ngăn xếp) lấy phần tử vào sau cùng ra đầu tiên (LIFO).',
        },
        {
          id: 'js_q4',
          questionText: 'Kết quả của biểu thức `[1, 2, 3].map(n => n * 2).filter(n => n > 3)` là gì?',
          options: [
            { id: 'A', text: '[4, 6]' },
            { id: 'B', text: '[2, 4, 6]' },
            { id: 'C', text: '[6]' },
            { id: 'D', text: '[3, 4, 6]' },
          ],
          correctOptionId: 'A',
          explanation: 'Sau map() mảng thành [2, 4, 6]. Sau filter(n => n > 3) còn lại [4, 6].',
        },
      ],
    },
  ]
}

export function downloadSampleJsonFile(filename = 'sample-quiz.json'): void {
  const payload = {
    title: 'Bộ đề mẫu Frontend & Kiến thức chung',
    description: 'Tệp JSON mẫu dùng để import nhanh câu hỏi trắc nghiệm vào QuizLab.',
    questions: SAMPLE_IMPORT_QUESTIONS.map(({ id: _id, ...rest }) => rest),
  }
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function downloadTopicExportJson(topic: Topic): void {
  const payload = {
    title: topic.title,
    description: topic.description,
    questions: topic.questions.map(({ id: _id, ...rest }) => rest),
  }
  const safeName = topic.title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${safeName || 'quiz-export'}.json`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
