import { RECORD_API } from '../../api/endpoints.js'
import { queryOriginalUrlMap, queryThumbnailUrlMap } from '../../api/file-service.js'
import { getApi, sendJson } from '../../api/request.js'

function queryUrl(path, params) {
  const url = new URL(path)
  Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, String(value)))
  return url.toString()
}

function splitDescription(description) {
  const value = String(description || '')
  const [title, ...summary] = value.split('\n')
  return { title: title || '共同记录', summary: summary.join('\n') || title || '' }
}

export function joinDescription(title, summary) {
  return `${String(title || '').trim()}\n${String(summary || '').trim()}`.trim()
}

async function attachImages(rows) {
  const allImageIds = [...new Set(rows.flatMap((item) => item.imageIds || []).map(String))]
  const coverImageIds = [...new Set(rows.map((item) => String(item.imageIds?.[0] ?? '')).filter(Boolean))]
  const [thumbnails, originals] = await Promise.all([
    queryThumbnailUrlMap(coverImageIds).catch(() => new Map()),
    queryOriginalUrlMap(allImageIds),
  ])
  return rows.map((item) => {
    const imageIds = (item.imageIds || []).map(String)
    const copy = splitDescription(item.description)
    return {
      id: String(item.id),
      coupleId: String(item.coupleId),
      versionId: Number(item.versionId ?? 0),
      location: item.address || '',
      city: item.cityName || '',
      date: String(item.eventTime || '').slice(0, 10),
      title: copy.title,
      summary: copy.summary,
      mood: Number(item.moodIndex ?? 0),
      imageIds,
      thumbnail: thumbnails.get(imageIds[0]) || originals.get(imageIds[0]) || '',
      images: imageIds.map((id) => originals.get(id) || '').filter(Boolean),
    }
  })
}

export async function queryRecords(coupleId) {
  const rows = await getApi(queryUrl(RECORD_API.query, { coupleId, pageIndex: 1, pageSize: 100 }), '查询共同记录失败')
  return attachImages(Array.isArray(rows) ? rows : [])
}

export function addRecord(dto) {
  return sendJson(RECORD_API.add, 'POST', dto, '新增共同记录失败')
}

export function updateRecord(dto) {
  return sendJson(RECORD_API.update, 'POST', dto, '修改共同记录失败')
}

export function deleteRecord(item) {
  return sendJson(RECORD_API.delete, 'DELETE', {
    id: item.id,
    coupleId: item.coupleId,
    versionId: item.versionId,
  }, '删除共同记录失败')
}
