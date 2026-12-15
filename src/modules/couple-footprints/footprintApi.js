import { FOOTPRINT_API } from '../../api/endpoints.js'
import { queryOriginalUrlMap, queryThumbnailUrlMap } from '../../api/file-service.js'
import { getApi, sendJson } from '../../api/request.js'

function queryUrl(path, params) {
  const url = new URL(path)
  Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, String(value)))
  return url.toString()
}

function datePart(value) {
  return String(value || '').slice(0, 10)
}

async function attachPhotos(rows) {
  const imageIds = rows.map((item) => item.imageId).filter(Boolean)
  const thumbnails = await queryThumbnailUrlMap(imageIds).catch(() => new Map())
  const originals = await queryOriginalUrlMap(imageIds.filter((id) => !thumbnails.has(String(id))))
  return rows.map((item) => {
    const imageId = String(item.imageId ?? '')
    return {
      id: String(item.id),
      coupleId: String(item.coupleId),
      versionId: Number(item.versionId ?? 0),
      name: item.siteName || '',
      province: item.provinceName || '',
      city: item.cityName || '',
      address: item.address || '',
      date: datePart(item.visitTime),
      latitude: item.latitude ?? '',
      longitude: item.longitude ?? '',
      imageId,
      photo: thumbnails.get(imageId) || originals.get(imageId) || '',
      favorite: false,
    }
  })
}

export async function queryFootprints(coupleId) {
  const rows = await getApi(queryUrl(FOOTPRINT_API.query, { coupleId, pageIndex: 1, pageSize: 100 }), '查询足迹失败')
  return attachPhotos(Array.isArray(rows) ? rows : [])
}

export function addFootprint(dto) {
  return sendJson(FOOTPRINT_API.add, 'POST', dto, '新增足迹失败')
}

export function updateFootprint(dto) {
  return sendJson(FOOTPRINT_API.update, 'POST', dto, '修改足迹失败')
}

export function deleteFootprints(items) {
  return sendJson(FOOTPRINT_API.delete, 'DELETE', items.map(({ id, coupleId, versionId }) => ({ id, coupleId, versionId })), '删除足迹失败')
}
