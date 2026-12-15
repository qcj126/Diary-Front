export const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:10000'

export function resolveApiUrl(path) {
  const value = String(path ?? '').trim()
  if (!value || /^(https?:)?\/\//i.test(value) || value.startsWith('data:') || value.startsWith('blob:')) return value
  return `${API_BASE}${value.startsWith('/') ? '' : '/'}${value}`
}

export const AUTH_API = {
  login: `${API_BASE}/user/login`,
  refresh: `${API_BASE}/user/refresh`,
  register: `${API_BASE}/user/register`,
  resetPw: `${API_BASE}/user/resetPw`,
  verifyCode: `${API_BASE}/user/verifycode`,
}

export const LOVE_DASHBOARD_API = {
  couples: {
    add: `${API_BASE}/love/add/couples`,
    query: `${API_BASE}/love/query/couples`,
    update: `${API_BASE}/love/update/couples`,
    delete: (id) => `${API_BASE}/love/delete/couples/${encodeURIComponent(id)}`,
  },
  anniversaries: {
    add: `${API_BASE}/love/add/anniversaries`,
    query: (coupleId) => `${API_BASE}/love/query/anniversaries/${encodeURIComponent(coupleId)}`,
    update: `${API_BASE}/love/update/anniversaries`,
    delete: (id) => `${API_BASE}/love/delete/anniversaries/${encodeURIComponent(id)}`,
  },
  locations: {
    query: (coupleId) => `${API_BASE}/love/query/locations/${encodeURIComponent(coupleId)}`,
    update: `${API_BASE}/love/update/locations`,
    delete: (id) => `${API_BASE}/love/delete/locations/${encodeURIComponent(id)}`,
  },
  records: {
    add: `${API_BASE}/love/add/records`,
    query: `${API_BASE}/love/query/records`,
    detail: (id) => `${API_BASE}/love/query/records/${encodeURIComponent(id)}`,
    update: `${API_BASE}/love/update/records`,
    delete: (id) => `${API_BASE}/love/delete/records/${encodeURIComponent(id)}`,
  },
  recordImages: {
    add: `${API_BASE}/love/add/record-images`,
    query: (recordId) => `${API_BASE}/love/query/record-images/${encodeURIComponent(recordId)}`,
    update: `${API_BASE}/love/update/record-images`,
    delete: (id) => `${API_BASE}/love/delete/record-images/${encodeURIComponent(id)}`,
  },
  recordMoods: {
    query: (recordId) => `${API_BASE}/love/query/record-moods/${encodeURIComponent(recordId)}`,
  },
  moods: {
    add: `${API_BASE}/love/add/moods`,
    query: (enabled) => enabled == null
      ? `${API_BASE}/love/query/moods`
      : `${API_BASE}/love/query/moods?enabled=${encodeURIComponent(enabled)}`,
    update: `${API_BASE}/love/update/moods`,
    delete: (id) => `${API_BASE}/love/delete/moods/${encodeURIComponent(id)}`,
  },
  files: {
    queryImageUrls: `${API_BASE}/file/query/images/urls`,
  },
}

export const IMAGE_API = {
  uploadConfig: `${API_BASE}/file/upload/images/config`,
  initializeUpload: `${API_BASE}/file/upload/images/init`,
  uploadChunk: (uploadId, chunkIndex) => `${API_BASE}/file/upload/images/${encodeURIComponent(uploadId)}/chunks/${encodeURIComponent(chunkIndex)}`,
  completeUpload: (uploadId) => `${API_BASE}/file/upload/images/${encodeURIComponent(uploadId)}/complete`,
  queryUrls: `${API_BASE}/file/query/images/urls`,
  queryThumbnailUrls: `${API_BASE}/file/query/thumbnails/urls`,
  thumbnailFile: (imageId) => `${API_BASE}/file/thumbnails/${encodeURIComponent(imageId)}`,
  queryStatuses: `${API_BASE}/file/query/images/statuses`,
  originalFile: (imageId) => `${API_BASE}/file/originals/${encodeURIComponent(imageId)}`,
  carousel: `${API_BASE}/file/query/images/carousel`,
  delete: (imageId) => `${API_BASE}/file/delete/${encodeURIComponent(imageId)}`,
  bindReferences: `${API_BASE}/file/references/bind`,
}

export const FOOTPRINT_API = {
  add: `${API_BASE}/footprint/insert`,
  update: `${API_BASE}/footprint/update`,
  delete: `${API_BASE}/footprint/delete`,
  query: `${API_BASE}/footprint/qry`,
  detail: (id) => `${API_BASE}/footprint/qry/${encodeURIComponent(id)}`,
}

export const RECORD_API = {
  add: `${API_BASE}/record/insert`,
  update: `${API_BASE}/record/update`,
  delete: `${API_BASE}/record/delete`,
  query: `${API_BASE}/record/query`,
  detail: (id) => `${API_BASE}/record/query/${encodeURIComponent(id)}`,
}

export const AI_API = {
  sentiment: {
    submit: `${API_BASE}/ai/sentiment/task/love-record-analyze`,
    taskStatus: (taskId) => `${API_BASE}/ai/sentiment/tasks/${encodeURIComponent(taskId)}`,
    taskResult: (taskId) => `${API_BASE}/ai/sentiment/tasks/${encodeURIComponent(taskId)}/result`,
  },
}

export const API_ENDPOINTS = {
  auth: AUTH_API,
  loveDashboard: LOVE_DASHBOARD_API,
  image: IMAGE_API,
  footprint: FOOTPRINT_API,
  record: RECORD_API,
  ai: AI_API,
}
