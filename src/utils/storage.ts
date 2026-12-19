import type { Topic } from '@/types/quiz'

const STORAGE_KEY = 'quizlab_topics_v1'
const DB_NAME = 'quizlab_db'
const DB_VERSION = 1
const STORE_NAME = 'app_state'
const IDB_KEY = 'topics'

export type StorageBackend = 'localStorage' | 'indexedDB'

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB không được hỗ trợ trên trình duyệt này.'))
      return
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME)
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('Không thể mở IndexedDB.'))
  })
}

async function saveToIndexedDB(topics: Topic[]): Promise<void> {
  const db = await openDatabase()
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)
    store.put(JSON.parse(JSON.stringify(topics)), IDB_KEY)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error ?? new Error('Không thể ghi dữ liệu vào IndexedDB.'))
  })
  db.close()
}

async function loadFromIndexedDB(): Promise<Topic[] | null> {
  try {
    const db = await openDatabase()
    const result = await new Promise<Topic[] | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly')
      const store = tx.objectStore(STORE_NAME)
      const request = store.get(IDB_KEY)
      request.onsuccess = () => resolve((request.result as Topic[] | undefined) ?? null)
      request.onerror = () => reject(request.error)
    })
    db.close()
    return Array.isArray(result) ? result : null
  } catch {
    return null
  }
}

export function loadTopicsSync(): Topic[] | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as Topic[]) : null
  } catch {
    return null
  }
}

export async function loadTopicsAsync(): Promise<{ topics: Topic[] | null; backend: StorageBackend }> {
  const local = loadTopicsSync()
  const idb = await loadFromIndexedDB()
  if (idb && (!local || local.length === 0)) {
    return { topics: idb, backend: 'indexedDB' }
  }
  if (local) {
    return { topics: local, backend: 'localStorage' }
  }
  if (idb) {
    return { topics: idb, backend: 'indexedDB' }
  }
  return { topics: null, backend: 'localStorage' }
}

/**
 * Lưu dữ liệu vào localStorage; nếu vượt quá giới hạn dung lượng (do nhiều ảnh Base64),
 * tự động chuyển sang IndexedDB để không mất dữ liệu của người dùng.
 */
export async function saveTopics(topics: Topic[]): Promise<StorageBackend> {
  const serialized = JSON.stringify(topics)
  try {
    localStorage.setItem(STORAGE_KEY, serialized)
    return 'localStorage'
  } catch {
    await saveToIndexedDB(topics)
    try {
      // Xóa bản cũ trên localStorage để tránh nạp dữ liệu lệch phiên bản
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Bỏ qua nếu không thể xóa
    }
    return 'indexedDB'
  }
}

/**
 * Đọc file ảnh từ máy tính/điện thoại, tự động thu gọn kích thước hợp lý
 * rồi chuyển sang Base64 để tối ưu dung lượng lưu trữ và tải mượt trên mobile.
 */
export function fileToCompressedBase64(
  file: File,
  maxWidth = 1200,
  quality = 0.82,
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Vui lòng chọn tệp hình ảnh hợp lệ (JPG, PNG, WebP, GIF).'))
      return
    }

    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Không thể đọc tệp hình ảnh.'))
    reader.onload = () => {
      const dataUrl = reader.result as string

      // Giữ nguyên SVG hoặc GIF để không mất định dạng vector/animation
      if (file.type === 'image/svg+xml' || file.type === 'image/gif') {
        resolve(dataUrl)
        return
      }

      const img = new Image()
      img.onerror = () => resolve(dataUrl)
      img.onload = () => {
        if (img.width <= maxWidth && file.size <= 350 * 1024) {
          resolve(dataUrl)
          return
        }
        const scale = Math.min(1, maxWidth / img.width)
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve(dataUrl)
          return
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        const outputType = file.type === 'image/png' && file.size < 500 * 1024
          ? 'image/png'
          : 'image/jpeg'
        resolve(canvas.toDataURL(outputType, quality))
      }
      img.src = dataUrl
    }
    reader.readAsDataURL(file)
  })
}

export function generateId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`
}

export function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}
