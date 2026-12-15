import { IMAGE_API } from './endpoints.js'
import { loadProtectedFileUrl } from './protected-file.js'
import { sendJson } from './request.js'

function uniqueIds(imageIds) {
  return [...new Set(Array.from(imageIds || [], (id) => String(id ?? '').trim()).filter(Boolean))]
}

async function queryUrlMap(endpoint, imageIds) {
  const ids = uniqueIds(imageIds)
  if (!ids.length) return new Map()
  const rows = await sendJson(endpoint, 'POST', ids, '查询图片地址失败')
  const pairs = await Promise.all((Array.isArray(rows) ? rows : []).map(async (row) => {
    const imageId = String(row?.id ?? row?.imageId ?? '').trim()
    const url = String(row?.url ?? row?.imageUrl ?? '').trim()
    if (!imageId || !url) return null
    return [imageId, await loadProtectedFileUrl(url)]
  }))
  return new Map(pairs.filter(Boolean))
}

export function queryOriginalUrlMap(imageIds) {
  return queryUrlMap(IMAGE_API.queryUrls, imageIds)
}

export function queryThumbnailUrlMap(imageIds) {
  return queryUrlMap(IMAGE_API.queryThumbnailUrls, imageIds)
}

export function deleteImage(imageId) {
  return sendJson(IMAGE_API.delete(imageId), 'POST', null, '删除图片失败')
}
