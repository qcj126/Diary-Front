export const RECORDS_STORAGE_KEY = 'diary-love-couple-records-v1'

const makePhoto = (title, colors, symbol) => `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${colors[0]}"/><stop offset="1" stop-color="${colors[1]}"/></linearGradient><filter id="b"><feGaussianBlur stdDeviation="38"/></filter></defs><rect width="1200" height="800" fill="url(#g)"/><circle cx="240" cy="190" r="150" fill="#fff" opacity=".16" filter="url(#b)"/><circle cx="920" cy="590" r="210" fill="#fff" opacity=".13" filter="url(#b)"/><text x="600" y="385" text-anchor="middle" font-size="180">${symbol}</text><text x="600" y="560" text-anchor="middle" fill="#fff" font-family="sans-serif" font-size="54" font-weight="700">${title}</text></svg>`)}`
const photoSet = (title, symbol, palettes) => palettes.map((colors, index) => makePhoto(`${title} · ${index + 1}`, colors, symbol))

export const defaultCoupleRecords = [
  { id: 1, title: '第一次一起看日出', location: '南山一棵树', city: '重庆市', date: '2026-11-18', summary: '这是一条包含 10 张照片的假记录，用于检查首图缩略图、五图陈列和完整相册。', mood: 5, images: photoSet('一起看日出', '🌅', [['#6d5dfc', '#ff89ba'], ['#725ed8', '#f3ad78'], ['#5754bd', '#8edbe2'], ['#9b5fc8', '#f0839d'], ['#5478b8', '#f5bd79'], ['#6b4faa', '#e77ebf'], ['#4f73c8', '#ef91c5'], ['#8b62d0', '#7ed5e4'], ['#6556b9', '#f0a673'], ['#5968ae', '#de7fae']]) },
  { id: 2, title: '周末古镇散步', location: '磁器口古镇', city: '重庆市', date: '2026-10-03', summary: '沿着青石路慢慢走，买了两份麻花，还拍到一只很亲人的猫。', mood: 4, images: photoSet('古镇散步', '🏮', [['#4e9ac7', '#a178d4'], ['#7662b8', '#e58e96'], ['#496f91', '#d6a66f'], ['#5a6db3', '#bc7fa5'], ['#478f9a', '#d5927c'], ['#6454a0', '#e0a15f']]) },
  { id: 3, title: '雨后的咖啡约会', location: '鹅岭二厂', city: '重庆市', date: '2026-08-22', summary: '雨停后城市雾蒙蒙的，我们在窗边聊了整个下午。', mood: 5, images: photoSet('咖啡约会', '☕', [['#775fa8', '#e591ac'], ['#556b93', '#c58da7'], ['#7b5d94', '#d3a072'], ['#5a79a6', '#bc8ac5'], ['#8c6683', '#e3998f']]) },
  { id: 4, title: '第一次共同下厨', location: '我们的家', city: '重庆市', date: '2026-07-09', summary: '番茄牛腩比预想中成功，厨房虽然有点乱，但晚餐很好吃。', mood: 5, images: photoSet('共同下厨', '🍅', [['#ef6f91', '#f5b45e'], ['#d95c7f', '#f49b62'], ['#be5b86', '#e7b45e'], ['#e36e6e', '#f0c574'], ['#cc5e91', '#ee8d6e'], ['#df755d', '#f6ae85']]) },
  { id: 5, title: '山城步道慢慢走', location: '山城步道', city: '重庆市', date: '2026-04-05', summary: '走过老街、石阶和长江边，把这座城市重新认识了一遍。', mood: 4, images: photoSet('山城步道', '🌉', [['#486aa8', '#7fd1ca'], ['#535ca1', '#a69bd7'], ['#3f789d', '#7bc4aa'], ['#5f67a4', '#cf89b4'], ['#477e91', '#dfae77']]) },
]

export function normalizeCoupleRecord(record) {
  const images = Array.isArray(record.images) ? record.images.filter(Boolean) : [record.image].filter(Boolean)
  return { ...record, images }
}

export function loadCoupleRecords() {
  try {
    const saved = JSON.parse(localStorage.getItem(RECORDS_STORAGE_KEY) || '[]')
    const records = (Array.isArray(saved) && saved.length ? saved : defaultCoupleRecords).map(normalizeCoupleRecord)
    const demoRecord = defaultCoupleRecords[0]
    return records.map(record => record.id === demoRecord.id && record.title === demoRecord.title && record.images.length < 10
      ? { ...record, summary: demoRecord.summary, images: [...demoRecord.images] }
      : record)
  } catch {
    return defaultCoupleRecords.map(normalizeCoupleRecord)
  }
}

export function saveCoupleRecords(records) {
  localStorage.setItem(RECORDS_STORAGE_KEY, JSON.stringify(records))
}
