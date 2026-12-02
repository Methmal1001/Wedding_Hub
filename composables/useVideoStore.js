// Video clips uploaded with a listing are too large for localStorage, so the
// files live in this browser's IndexedDB (like the rest of the demo data, a
// real site would upload them to a server). Listing data only keeps
// { id, name, poster, duration } and the file is looked up by id.
const DB_NAME = 'wh-media'
const STORE = 'videos'

let dbPromise = null
const openDb = () => {
  if (!import.meta.client || !window.indexedDB) return Promise.reject(new Error('IndexedDB is not available'))
  dbPromise ||= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1)
    req.onupgradeneeded = () => req.result.createObjectStore(STORE)
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => {
      dbPromise = null
      reject(req.error)
    }
  })
  return dbPromise
}

const run = async (mode, fn) => {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode)
    const req = fn(tx.objectStore(STORE))
    tx.oncomplete = () => resolve(req?.result)
    tx.onerror = () => reject(tx.error)
    tx.onabort = () => reject(tx.error)
  })
}

export const saveVideoBlob = (id, blob) => run('readwrite', (s) => s.put(blob, id))
export const getVideoBlob = (id) => run('readonly', (s) => s.get(id))
export const deleteVideoBlobs = (ids = []) =>
  ids.length ? run('readwrite', (s) => { ids.forEach((id) => s.delete(id)) }).catch(() => {}) : Promise.resolve()

// Playable URL for a stored clip ('' when it is not in this browser).
const urls = new Map()
export const videoObjectUrl = async (id) => {
  if (urls.has(id)) return urls.get(id)
  const blob = await getVideoBlob(id).catch(() => null)
  if (!blob) return ''
  const url = URL.createObjectURL(blob)
  urls.set(id, url)
  return url
}

// A clip's playable source: a file path (sample clips) or a stored upload.
export const resolveVideoSrc = async (v) => (v.src ? v.src : v.id ? videoObjectUrl(v.id) : '')

// 0:08 / 1:05
export const fmtDuration = (s) => {
  const n = Math.max(0, Math.round(Number(s) || 0))
  return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`
}

// Reads a video file's length and grabs a poster frame (small JPEG data URL).
export const inspectVideo = (file, { posterWidth = 640 } = {}) =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const v = document.createElement('video')
    v.muted = true
    v.playsInline = true
    v.preload = 'auto'
    const fail = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Unreadable video'))
    }
    v.onerror = fail
    v.onloadedmetadata = () => {
      const duration = Number.isFinite(v.duration) ? v.duration : 0
      v.onseeked = () => {
        try {
          const scale = Math.min(1, posterWidth / (v.videoWidth || posterWidth))
          const c = document.createElement('canvas')
          c.width = Math.round((v.videoWidth || 640) * scale)
          c.height = Math.round((v.videoHeight || 360) * scale)
          c.getContext('2d').drawImage(v, 0, 0, c.width, c.height)
          const poster = c.toDataURL('image/jpeg', 0.78)
          URL.revokeObjectURL(url)
          resolve({ duration, poster, width: v.videoWidth, height: v.videoHeight })
        } catch {
          fail()
        }
      }
      v.currentTime = Math.min(1, duration ? duration / 3 : 0.1)
    }
    v.src = url
  })
