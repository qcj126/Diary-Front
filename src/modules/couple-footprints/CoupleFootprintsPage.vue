<template>
  <div class="footprint-app" :data-theme="theme">
    <header class="footprint-topbar">
      <button class="back-button" type="button" @click="$emit('back')"><span>‹</span>返回情侣空间</button>
      <div class="brand"><span class="brand-heart">♥</span><span><b>我们的足迹地图</b><small>{{ footprints.length }} 个共同地点</small></span></div>
      <button class="add-button" type="button" :disabled="loading" @click="openCreateDialog">＋ 添加足迹</button>
    </header>

    <main class="footprint-layout">
      <aside class="timeline-panel">
        <header>
          <div><span>共同走过的地方</span><h1>足迹清单</h1></div>
          <div class="list-header-actions">
            <b>{{ favoriteCount }} 个喜欢</b>
            <label class="record-checkbox header-checkbox" title="全选足迹">
              <input
                type="checkbox"
                :checked="allSelected"
                :indeterminate="someSelected"
                aria-label="全选足迹"
                @change="toggleAll"
              >
              <span></span>
            </label>
            <Transition name="batch-drawer">
              <button v-if="selectedIds.length >= 2" class="batch-delete-button" type="button" @click="deleteSelected">
                删除 {{ selectedIds.length }} 条
              </button>
            </Transition>
          </div>
        </header>

        <div class="timeline-list">
          <div v-if="loading" class="map-fallback"><b>正在加载足迹…</b></div>
          <div
            v-for="item in sortedFootprints"
            :key="item.id"
            class="footprint-row"
            :class="{ selected: isSelected(item.id) }"
          >
            <div
              class="footprint-item"
              :class="{ active: activeId === item.id }"
              role="button"
              tabindex="0"
              @click="selectFootprint(item)"
              @keydown.enter="selectFootprint(item)"
            >
              <span class="footprint-thumbnail" :class="{ empty: !item.photo }">
                <img v-if="item.photo" :src="item.photo" :alt="item.name">
                <i v-else>⌖</i>
              </span>
              <span class="place-copy"><small>{{ item.province }} · {{ item.city }}</small><strong>{{ item.name }}</strong><span>{{ item.address }}</span></span>
              <time class="footprint-date">{{ item.date }}</time>
              <span class="footprint-row-controls">
                <button class="favorite-button" type="button" :class="{ liked: item.favorite }" :aria-label="item.favorite ? '取消喜欢' : '标记喜欢'" @click.stop="toggleFavorite(item)">♥</button>
                <label class="record-checkbox" title="选择这条足迹" @click.stop>
                  <input type="checkbox" :checked="isSelected(item.id)" :aria-label="`选择${item.name}`" @change="toggleSelection(item.id)">
                  <span></span>
                </label>
              </span>
            </div>

            <Transition name="row-drawer">
              <div v-if="isSelected(item.id) && selectedIds.length === 1" class="row-action-drawer">
                <button type="button" @click="openEditDialog(item)">修改</button>
                <button type="button" @click="deleteOne(item)">删除</button>
              </div>
            </Transition>
          </div>
        </div>
      </aside>

      <section class="map-panel">
        <div ref="mapElement" class="map-canvas" :class="{ failed: mapFailed }">
          <div v-if="mapFailed" class="map-fallback"><span>⌖</span><b>地图暂时无法加载</b><small>足迹数据仍然可以正常添加和查看</small></div>
        </div>

        <div class="map-legend"><span><i></i>共同足迹</span><span><i></i>当前地点</span></div>
      </section>
    </main>

    <Transition name="dialog">
      <div v-if="dialogOpen" class="dialog-backdrop" @click.self="closeCreateDialog">
        <form class="footprint-dialog" @submit.prevent="saveFootprint">
          <header><div><span>{{ editingId === null ? '记录新的共同地点' : '更新这段共同足迹' }}</span><h2>{{ editingId === null ? '添加足迹' : '修改足迹' }}</h2></div><button type="button" aria-label="关闭" @click="closeCreateDialog">×</button></header>

          <div class="form-grid">
            <label class="place-name">地点名称<input v-model.trim="draft.name" required maxlength="30" placeholder="例如：洪崖洞夜景"></label>
            <label>到访日期<input v-model="draft.date" required type="date"></label>
            <label>省份<input v-model.trim="draft.province" required maxlength="20" placeholder="重庆市"></label>
            <label>城市<input v-model.trim="draft.city" required maxlength="20" placeholder="重庆市"></label>
            <label class="full-row">详细地址<input v-model.trim="draft.address" required maxlength="100" placeholder="区、街道、门牌号或景点详细位置"></label>
            <label>纬度（可选）<input v-model="draft.latitude" inputmode="decimal" placeholder="29.5628"></label>
            <label>经度（可选）<input v-model="draft.longitude" inputmode="decimal" placeholder="106.5528"></label>
          </div>

          <section class="coordinate-tip"><span>⌖</span><p><b>经纬度用于精准落点</b><small>可以不填；填写时需要经纬度同时填写。地图使用开放街图坐标定位。</small></p></section>

          <label class="photo-upload" :class="{ filled: draft.photo }">
            <input ref="fileInput" type="file" accept=".png,.jpg,.jpeg,image/png,image/jpeg" :disabled="editingId !== null || saving" @change="handlePhotoChange">
            <img v-if="draft.photo" :src="draft.photo" alt="足迹照片预览">
            <span v-else>＋</span>
            <div><b>{{ editingId !== null ? '当前封面暂不支持替换' : draft.photo ? '已选择一张照片' : '上传最有意义的照片' }}</b><small>仅限一张，支持 JPG、PNG，大小限制以后端配置为准</small></div>
            <button v-if="draft.photo && editingId === null" type="button" :disabled="saving" @click.prevent="removePhoto">移除照片</button>
          </label>

          <p v-if="formError" class="form-error">{{ formError }}</p>
          <footer><button type="button" :disabled="saving" @click="closeCreateDialog">取消</button><button type="submit" :disabled="saving">{{ saving ? '保存中…' : editingId === null ? '保存足迹' : '保存修改' }}</button></footer>
        </form>
      </div>
    </Transition>

    <Transition name="toast"><div v-if="toast" class="footprint-toast">♥ {{ toast }}</div></Transition>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { uploadImageFiles } from '../../api/chunked-image-upload.js'
import { addFootprint, deleteFootprints, queryFootprints, updateFootprint } from './footprintApi.js'

defineEmits(['back'])
const props = defineProps({ coupleId: { type: [String, Number], required: true } })

const theme = localStorage.getItem('diary-love-couple-theme') === 'cute' ? 'cute' : 'neon'
const footprints = ref([])
const activeId = ref(footprints.value[0]?.id ?? null)
const selectedIds = ref([])
const editingId = ref(null)
const dialogOpen = ref(false)
const formError = ref('')
const toast = ref('')
const mapElement = ref(null)
const fileInput = ref(null)
const mapFailed = ref(false)
const loading = ref(true)
const saving = ref(false)
const draft = reactive(emptyDraft())
let map = null
let toastTimer = 0
const markers = new Map()

const sortedFootprints = computed(() => [...footprints.value].sort((a, b) => b.date.localeCompare(a.date)))
const favoriteCount = computed(() => footprints.value.filter(item => item.favorite).length)
const allSelected = computed(() => footprints.value.length > 0 && footprints.value.every(item => selectedIds.value.includes(item.id)))
const someSelected = computed(() => !allSelected.value && selectedIds.value.some(id => footprints.value.some(item => item.id === id)))

onMounted(async () => {
  await loadData()
  await initializeMap()
})
onBeforeUnmount(() => {
  releasePhotos(footprints.value)
  map?.remove()
  window.clearTimeout(toastTimer)
})

function emptyDraft() {
  return { name: '', province: '', city: '', address: '', date: new Date().toISOString().slice(0, 10), latitude: '', longitude: '', photo: '', photoFile: null, imageId: '' }
}

async function loadData() {
  loading.value = true
  try {
    const rows = await queryFootprints(props.coupleId)
    releasePhotos(footprints.value)
    footprints.value = rows
    activeId.value = rows.some(item => item.id === activeId.value) ? activeId.value : rows[0]?.id ?? null
  } catch (error) {
    showToast(error instanceof Error ? error.message : '足迹加载失败')
  } finally {
    loading.value = false
  }
}

function releasePhotos(rows) {
  rows.forEach((item) => { if (String(item.photo || '').startsWith('blob:')) URL.revokeObjectURL(item.photo) })
}

async function initializeMap() {
  try {
    await nextTick()
    if (!mapElement.value) return
    map = L.map(mapElement.value, { zoomControl: false, attributionControl: true })
    L.control.zoom({ position: 'bottomright' }).addTo(map)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap contributors' }).addTo(map)
    rebuildMarkers()
    window.setTimeout(() => map?.invalidateSize(), 120)
  } catch { mapFailed.value = true }
}

function rebuildMarkers() {
  if (!map) return
  markers.forEach(marker => marker.remove())
  markers.clear()
  const bounds = []
  footprints.value.filter(hasCoordinates).forEach(item => {
    const point = [Number(item.latitude), Number(item.longitude)]
    bounds.push(point)
    const icon = L.divIcon({ className: 'footprint-marker-wrap', html: '<span class="footprint-marker">♥</span>', iconSize: [42, 42], iconAnchor: [21, 36], popupAnchor: [0, -34] })
    const marker = L.marker(point, { icon }).addTo(map)
    marker.bindPopup(`<div class="footprint-popup"><b>${escapeHtml(item.name)}</b><span>${escapeHtml(item.address)}</span></div>`)
    marker.on('click', () => { activeId.value = item.id })
    markers.set(item.id, marker)
  })
  if (bounds.length > 1) map.fitBounds(bounds, { padding: [70, 70], maxZoom: 13 })
  else if (bounds.length === 1) map.setView(bounds[0], 14)
  else map.setView([29.5628, 106.5528], 11)
}

function selectFootprint(item) {
  activeId.value = item.id
  if (!map || !hasCoordinates(item)) return
  map.flyTo([Number(item.latitude), Number(item.longitude)], Math.max(map.getZoom(), 14), { duration: 0.75 })
}

function toggleFavorite(item) {
  item.favorite = !item.favorite
  showToast(item.favorite ? '已标记为喜欢' : '已取消喜欢')
}

function hasCoordinates(item) {
  return Number.isFinite(Number(item.latitude)) && Number.isFinite(Number(item.longitude)) && item.latitude !== '' && item.longitude !== ''
}

function openCreateDialog() {
  editingId.value = null
  Object.assign(draft, emptyDraft())
  formError.value = ''
  dialogOpen.value = true
}

function openEditDialog(item) {
  editingId.value = item.id
  Object.assign(draft, {
    name: item.name,
    province: item.province,
    city: item.city,
    address: item.address,
    date: item.date,
    latitude: item.latitude,
    longitude: item.longitude,
    photo: item.photo || '',
    photoFile: null,
    imageId: item.imageId,
  })
  formError.value = ''
  dialogOpen.value = true
}

function closeCreateDialog() {
  if (editingId.value === null && String(draft.photo || '').startsWith('blob:')) URL.revokeObjectURL(draft.photo)
  dialogOpen.value = false
  formError.value = ''
}

function handlePhotoChange(event) {
  const file = event.target.files?.[0]
  if (!file) return
  if (!['image/png', 'image/jpeg'].includes(file.type)) { formError.value = '请选择 JPG 或 PNG 图片'; event.target.value = ''; return }
  if (String(draft.photo).startsWith('blob:')) URL.revokeObjectURL(draft.photo)
  draft.photoFile = file
  draft.photo = URL.createObjectURL(file)
  formError.value = ''
}

function removePhoto() {
  if (String(draft.photo).startsWith('blob:')) URL.revokeObjectURL(draft.photo)
  draft.photo = ''
  draft.photoFile = null
  if (fileInput.value) fileInput.value.value = ''
}

async function saveFootprint() {
  const hasLat = draft.latitude !== ''
  const hasLng = draft.longitude !== ''
  if (hasLat !== hasLng) { formError.value = '经纬度需要同时填写'; return }
  const latitude = hasLat ? Number(draft.latitude) : ''
  const longitude = hasLng ? Number(draft.longitude) : ''
  if (hasLat && (!Number.isFinite(latitude) || latitude < -90 || latitude > 90 || !Number.isFinite(longitude) || longitude < -180 || longitude > 180)) { formError.value = '请输入有效的经纬度'; return }
  const current = editingId.value === null ? null : footprints.value.find(item => item.id === editingId.value)
  if (!current && !draft.photoFile) { formError.value = '请上传一张足迹封面'; return }
  saving.value = true
  try {
    const common = {
      coupleId: String(props.coupleId),
      siteName: draft.name,
      provinceName: draft.province,
      cityName: draft.city,
      address: draft.address,
      visitTime: `${draft.date}T00:00:00`,
      latitude: hasLat ? latitude : null,
      longitude: hasLng ? longitude : null,
    }
    if (current) {
      await updateFootprint({ ...common, id: current.id, versionId: current.versionId, imageId: current.imageId })
    } else {
      const [imageId] = await uploadImageFiles([draft.photoFile])
      await addFootprint({ ...common, imageId, clientReqId: crypto.randomUUID() })
    }
    closeCreateDialog()
    await loadData()
    rebuildMarkers()
    showToast(current ? '足迹信息已更新' : '新的共同足迹已保存')
  } catch (error) {
    formError.value = error instanceof Error ? error.message : '足迹保存失败'
  } finally {
    saving.value = false
  }
}

function isSelected(id) { return selectedIds.value.includes(id) }

function toggleSelection(id) {
  selectedIds.value = isSelected(id)
    ? selectedIds.value.filter(itemId => itemId !== id)
    : [...selectedIds.value, id]
}

function toggleAll(event) {
  selectedIds.value = event.target.checked ? footprints.value.map(item => item.id) : []
}

async function deleteOne(item) {
  if (!window.confirm(`确定删除“${item.name}”这条足迹吗？`)) return
  await removeFootprints([item])
}

async function deleteSelected() {
  if (selectedIds.value.length < 2) return
  if (!window.confirm(`确定删除选中的 ${selectedIds.value.length} 条足迹吗？`)) return
  const selected = footprints.value.filter(item => selectedIds.value.includes(item.id))
  await removeFootprints(selected)
}

async function removeFootprints(items) {
  try {
    await deleteFootprints(items)
    selectedIds.value = []
    await loadData()
    rebuildMarkers()
    showToast(items.length > 1 ? `已删除 ${items.length} 条足迹` : '足迹已删除')
  } catch (error) {
    showToast(error instanceof Error ? error.message : '足迹删除失败')
  }
}

function showToast(message) { toast.value = message; window.clearTimeout(toastTimer); toastTimer = window.setTimeout(() => { toast.value = '' }, 2200) }
function escapeHtml(value) { return String(value).replace(/[&<>'"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[char]) }
</script>

<style scoped>
.footprint-app{--bg:#061018;--surface:rgba(10,27,39,.9);--surface-soft:rgba(13,35,48,.76);--line:rgba(99,239,246,.2);--line-strong:#65edf5;--primary:#64edf5;--secondary:#4a8fff;--text:#ecfeff;--muted:#8aa4ae;--shadow:0 24px 60px rgba(0,0,0,.28);min-height:100vh;color:var(--text);background:radial-gradient(circle at 82% 8%,rgba(36,125,167,.25),transparent 30%),linear-gradient(135deg,#050b11,#071822 55%,#061018);font-family:Inter,"Noto Sans SC",sans-serif}.footprint-app[data-theme="cute"]{--bg:#fff2f7;--surface:rgba(255,251,253,.94);--surface-soft:#fff7fb;--line:rgba(238,100,149,.2);--line-strong:#ed6797;--primary:#ed6797;--secondary:#ff9fbd;--text:#624457;--muted:#9a7184;--shadow:0 22px 55px rgba(195,76,120,.15);background:radial-gradient(circle at 80% 10%,#ffd6e5,transparent 30%),linear-gradient(135deg,#fff8fb,#ffeaf2)}*{box-sizing:border-box}.footprint-app button,.footprint-app input{font:inherit}.footprint-topbar{height:76px;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:0 3vw;border-bottom:1px solid var(--line);background:color-mix(in srgb,var(--bg) 82%,transparent);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)}.back-button,.add-button{width:max-content;padding:11px 16px;border:1px solid var(--line);border-radius:14px;color:var(--text);background:var(--surface-soft);cursor:pointer}.back-button span{margin-right:7px;font-size:22px}.add-button{justify-self:end;color:#07151a;border-color:transparent;background:linear-gradient(135deg,var(--primary),var(--secondary));font-weight:800}.footprint-app[data-theme="cute"] .add-button{color:#fff}.brand{display:flex;align-items:center;gap:11px}.brand>span:last-child{display:grid;text-align:left}.brand b{font-size:16px}.brand small{margin-top:3px;color:var(--muted);font-size:12px}.brand-heart{display:grid;place-items:center;width:38px;height:38px;border-radius:14px;color:#07151a;background:var(--primary);box-shadow:0 0 24px color-mix(in srgb,var(--primary) 40%,transparent)}.footprint-app[data-theme="cute"] .brand-heart{color:#fff;border-radius:50%}.footprint-layout{height:calc(100vh - 76px);display:grid;grid-template-columns:minmax(360px,31vw) 1fr;gap:16px;padding:16px}.timeline-panel,.map-panel{min-height:0;border:1px solid var(--line);border-radius:26px;background:var(--surface);box-shadow:var(--shadow);overflow:hidden}.timeline-panel{display:flex;flex-direction:column;padding:22px}.timeline-panel>header{display:flex;justify-content:space-between;align-items:flex-start;padding:2px 4px 18px}.timeline-panel header span{color:var(--primary);font-size:13px;font-weight:800}.timeline-panel h1{margin:4px 0 0;font:900 30px/1.1 Georgia,"Noto Serif SC",serif}.timeline-panel>header>b{padding:7px 10px;border-radius:99px;color:var(--muted);background:var(--surface-soft);font-size:12px}.timeline-list{min-height:0;display:grid;gap:10px;overflow:auto;padding:2px 4px 14px}.timeline-list::-webkit-scrollbar{width:5px}.timeline-list::-webkit-scrollbar-thumb{border-radius:99px;background:var(--line)}.footprint-item{display:grid;grid-template-columns:68px minmax(0,1fr) 42px;align-items:center;gap:13px;min-height:94px;padding:11px;border:1px solid var(--line);border-radius:19px;color:var(--text);background:var(--surface-soft);text-align:left;cursor:pointer;transition:.25s}.footprint-item:hover,.footprint-item.active{border-color:var(--line-strong);transform:translateX(3px);box-shadow:0 10px 25px color-mix(in srgb,var(--primary) 10%,transparent)}.date-box{height:70px;display:grid;place-content:center;border-radius:15px;color:#07151a;background:linear-gradient(145deg,var(--primary),var(--secondary));text-align:center}.footprint-app[data-theme="cute"] .date-box{color:#fff}.date-box b{font-size:23px;line-height:1}.date-box small{margin-top:3px;font-weight:800}.date-box i{margin-top:3px;font-size:10px;font-style:normal;opacity:.7}.place-copy{min-width:0;display:grid}.place-copy small{color:var(--primary);font-size:12px}.place-copy strong{overflow:hidden;margin:4px 0;font-size:16px;text-overflow:ellipsis;white-space:nowrap}.place-copy span{overflow:hidden;color:var(--muted);font-size:12px;text-overflow:ellipsis;white-space:nowrap}.favorite-button{display:grid;place-items:center;width:38px;height:38px;border:1px solid var(--line);border-radius:50%;color:var(--muted);font-size:19px;transition:.2s}.favorite-button:hover{transform:scale(1.08)}.favorite-button.liked{color:#fff;border-color:#ff5d92;background:#ff5d92;box-shadow:0 7px 18px rgba(255,93,146,.3)}.map-panel{position:relative}.map-canvas{position:absolute;inset:0;background:#dce9e7}.map-canvas.failed{display:grid;place-items:center;background:var(--surface-soft)}.map-fallback{display:grid;justify-items:center;color:var(--muted)}.map-fallback>span{font-size:70px;color:var(--primary)}.map-fallback b{margin:12px 0 5px;color:var(--text);font-size:20px}.place-preview{position:absolute;z-index:500;left:22px;bottom:22px;width:min(620px,calc(100% - 110px));display:grid;grid-template-columns:94px minmax(0,1fr) auto;align-items:center;gap:16px;padding:12px;border:1px solid var(--line);border-radius:22px;background:color-mix(in srgb,var(--surface) 92%,transparent);box-shadow:var(--shadow);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)}.place-photo{width:94px;height:76px;overflow:hidden;border-radius:15px;background:linear-gradient(145deg,var(--primary),var(--secondary))}.place-photo img{width:100%;height:100%;object-fit:cover}.place-photo.empty{display:grid;place-items:center;color:#fff;font-size:35px}.preview-copy{min-width:0}.preview-copy small{color:var(--primary);font-size:12px}.preview-copy h2{overflow:hidden;margin:5px 0 3px;font:900 21px Georgia,"Noto Serif SC",serif;text-overflow:ellipsis;white-space:nowrap}.preview-copy p{overflow:hidden;margin:0;color:var(--muted);font-size:12px;text-overflow:ellipsis;white-space:nowrap}.place-preview>a,.no-coordinate{padding:10px 12px;border-radius:12px;color:#07151a;background:var(--primary);font-size:12px;font-weight:800;text-decoration:none;white-space:nowrap}.footprint-app[data-theme="cute"] .place-preview>a{color:#fff}.no-coordinate{color:var(--muted);background:var(--surface-soft)}.map-legend{position:absolute;z-index:500;right:18px;top:18px;display:flex;gap:12px;padding:9px 12px;border-radius:99px;color:var(--muted);background:color-mix(in srgb,var(--surface) 90%,transparent);font-size:12px;box-shadow:var(--shadow)}.map-legend span{display:flex;align-items:center;gap:6px}.map-legend i{width:8px;height:8px;border-radius:50%;background:var(--primary);box-shadow:0 0 10px var(--primary)}.map-legend span:last-child i{background:#ff5d92;box-shadow:0 0 10px #ff5d92}.dialog-backdrop{position:fixed;z-index:1000;inset:0;display:grid;place-items:center;padding:20px;background:rgba(1,8,13,.68);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}.footprint-dialog{width:min(760px,96vw);max-height:94vh;overflow:auto;padding:28px;border:1px solid var(--line);border-radius:28px;color:var(--text);background:var(--surface);box-shadow:0 35px 100px rgba(0,0,0,.35)}.footprint-dialog>header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:22px}.footprint-dialog header span{color:var(--primary);font-size:13px;font-weight:800}.footprint-dialog h2{margin:4px 0 0;font:900 34px Georgia,"Noto Serif SC",serif}.footprint-dialog header button{width:38px;height:38px;border:1px solid var(--line);border-radius:50%;color:var(--text);background:var(--surface-soft);cursor:pointer}.form-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:14px}.form-grid label{display:grid;gap:7px;color:var(--muted);font-size:13px;font-weight:700}.form-grid .full-row{grid-column:1/-1}.form-grid input{width:100%;height:46px;padding:0 13px;border:1px solid var(--line);border-radius:13px;outline:0;color:var(--text);background:var(--surface-soft)}.form-grid input:focus{border-color:var(--line-strong);box-shadow:0 0 0 3px color-mix(in srgb,var(--primary) 12%,transparent)}.coordinate-tip{display:flex;align-items:center;gap:12px;margin:17px 0;padding:13px;border:1px dashed var(--line);border-radius:15px;background:var(--surface-soft)}.coordinate-tip>span{color:var(--primary);font-size:26px}.coordinate-tip p{display:grid;margin:0}.coordinate-tip small{margin-top:3px;color:var(--muted)}.photo-upload{position:relative;display:grid;grid-template-columns:72px minmax(0,1fr) auto;align-items:center;gap:14px;min-height:94px;padding:11px;border:1px dashed var(--line-strong);border-radius:18px;background:var(--surface-soft);cursor:pointer}.photo-upload>input{display:none}.photo-upload>span,.photo-upload>img{width:72px;height:70px;border-radius:14px}.photo-upload>span{display:grid;place-items:center;color:#07151a;background:linear-gradient(145deg,var(--primary),var(--secondary));font-size:27px}.photo-upload>img{object-fit:cover}.photo-upload div{display:grid}.photo-upload div small{margin-top:5px;color:var(--muted)}.photo-upload>button{padding:8px 11px;border:1px solid var(--line);border-radius:10px;color:var(--text);background:transparent;cursor:pointer}.form-error{margin:12px 0 0;color:#ff6c91;font-size:13px}.footprint-dialog>footer{display:flex;justify-content:space-between;margin-top:20px}.footprint-dialog>footer button{min-width:145px;height:48px;border:1px solid var(--line);border-radius:14px;color:var(--text);background:var(--surface-soft);font-weight:800;cursor:pointer}.footprint-dialog>footer button:last-child{color:#07151a;border:0;background:linear-gradient(135deg,var(--primary),var(--secondary))}.footprint-app[data-theme="cute"] .footprint-dialog>footer button:last-child{color:#fff}.footprint-toast{position:fixed;z-index:1100;left:50%;bottom:25px;padding:12px 18px;border:1px solid var(--line);border-radius:99px;color:var(--text);background:var(--surface);box-shadow:var(--shadow);transform:translateX(-50%)}.dialog-enter-active,.dialog-leave-active{transition:.28s cubic-bezier(.16,1,.3,1)}.dialog-enter-active .footprint-dialog,.dialog-leave-active .footprint-dialog{transition:.28s cubic-bezier(.16,1,.3,1)}.dialog-enter-from,.dialog-leave-to{opacity:0}.dialog-enter-from .footprint-dialog,.dialog-leave-to .footprint-dialog{opacity:0;transform:scale(.94) translateY(12px)}.toast-enter-active,.toast-leave-active{transition:.22s}.toast-enter-from,.toast-leave-to{opacity:0;transform:translate(-50%,10px)}:deep(.leaflet-container){font-family:inherit}:deep(.leaflet-tile-pane){filter:saturate(.7) contrast(.92)}.footprint-app[data-theme="cute"] :deep(.leaflet-tile-pane){filter:saturate(.65) brightness(1.05)}:deep(.footprint-marker-wrap){border:0;background:transparent}:deep(.footprint-marker){position:relative;display:grid;place-items:center;width:38px;height:38px;border:4px solid #fff;border-radius:50% 50% 50% 12px;color:#fff;background:#ff5d92;box-shadow:0 8px 20px rgba(113,30,64,.3);font-size:16px;transform:rotate(-45deg)}:deep(.footprint-marker)::first-letter{transform:rotate(45deg)}:deep(.footprint-popup){display:grid;gap:4px;min-width:150px}:deep(.footprint-popup span){color:#68777c;font-size:12px}@media(max-width:900px){.footprint-layout{height:auto;min-height:calc(100vh - 76px);grid-template-columns:1fr}.timeline-panel{height:420px}.map-panel{height:560px}}@media(max-width:620px){.footprint-topbar{grid-template-columns:1fr auto;padding:0 14px}.brand{display:none}.back-button,.add-button{padding:9px 11px}.footprint-layout{padding:10px}.timeline-panel{padding:16px}.place-preview{left:10px;bottom:10px;width:calc(100% - 20px);grid-template-columns:68px 1fr}.place-photo{width:68px;height:64px}.place-preview>a,.no-coordinate{grid-column:1/-1;text-align:center}.map-legend{display:none}.form-grid{grid-template-columns:1fr}.form-grid .full-row{grid-column:auto}.photo-upload{grid-template-columns:62px 1fr}.photo-upload>span,.photo-upload>img{width:62px;height:62px}.photo-upload>button{grid-column:1/-1}.footprint-dialog{padding:20px}.footprint-dialog>footer button{min-width:0;width:46%}}
.list-header-actions{display:flex;align-items:center;justify-content:flex-end;gap:8px;min-width:0}.list-header-actions>b{padding:7px 10px;border-radius:99px;color:var(--muted);background:var(--surface-soft);font-size:12px;white-space:nowrap}.record-checkbox{position:relative;display:grid;place-items:center;flex:0 0 24px;width:24px;height:24px;cursor:pointer}.record-checkbox input{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}.record-checkbox>span{position:relative;width:18px;height:18px;border:1px solid var(--line-strong);border-radius:6px;background:var(--surface);box-shadow:inset 0 1px rgba(255,255,255,.08);transition:.2s}.record-checkbox input:checked+span,.record-checkbox input:indeterminate+span{border-color:var(--primary);background:var(--primary)}.record-checkbox input:checked+span:after{content:'✓';position:absolute;inset:0;display:grid;place-items:center;color:#07151a;font-size:12px;font-weight:900}.record-checkbox input:indeterminate+span:after{content:'';position:absolute;left:4px;right:4px;top:8px;height:2px;border-radius:99px;background:#07151a}.footprint-app[data-theme="cute"] .record-checkbox input:checked+span:after,.footprint-app[data-theme="cute"] .record-checkbox input:indeterminate+span:after{color:#fff}.batch-delete-button{height:31px;min-width:76px;padding:0 10px;overflow:hidden;border:1px solid rgba(255,93,146,.42);border-radius:10px;color:#ff6f9e;background:rgba(255,93,146,.09);cursor:pointer;font-size:12px;font-weight:800;white-space:nowrap}.footprint-row{display:flex;align-items:stretch;gap:7px;min-width:0;overflow:hidden;border-radius:19px}.footprint-item{flex:1;min-width:0;grid-template-columns:68px minmax(0,1fr) 38px 24px;gap:10px}.footprint-item:focus-visible{outline:2px solid var(--primary);outline-offset:-2px}.favorite-button{padding:0;background:transparent;cursor:pointer}.row-action-drawer{flex:0 0 108px;display:grid;grid-template-columns:1fr 1fr;gap:5px;overflow:hidden}.row-action-drawer button{min-width:49px;border:1px solid var(--line);border-radius:13px;color:var(--text);background:var(--surface-soft);cursor:pointer;font-size:12px;font-weight:800}.row-action-drawer button:first-child{color:var(--primary)}.row-action-drawer button:last-child{color:#ff6f91;border-color:rgba(255,111,145,.3);background:rgba(255,93,146,.08)}.row-drawer-enter-active,.row-drawer-leave-active{transition:flex-basis .3s cubic-bezier(.16,1,.3,1),opacity .2s ease,transform .3s cubic-bezier(.16,1,.3,1)}.row-drawer-enter-from,.row-drawer-leave-to{flex-basis:0;opacity:0;transform:translateX(100%)}.batch-drawer-enter-active,.batch-drawer-leave-active{transition:max-width .3s cubic-bezier(.16,1,.3,1),opacity .2s ease,transform .3s cubic-bezier(.16,1,.3,1),padding .3s}.batch-drawer-enter-from,.batch-drawer-leave-to{max-width:0;padding-left:0;padding-right:0;opacity:0;transform:translateX(-10px)}
@media(max-width:620px){.timeline-panel>header{align-items:center}.list-header-actions>b{display:none}.footprint-item{grid-template-columns:58px minmax(0,1fr) 34px 22px;gap:7px;padding:8px}.date-box{height:64px}.row-action-drawer{flex-basis:92px}.row-action-drawer button{min-width:41px;padding:0 4px;font-size:11px}.batch-delete-button{min-width:68px;padding:0 7px}}
@media(prefers-reduced-motion:reduce){.row-drawer-enter-active,.row-drawer-leave-active,.batch-drawer-enter-active,.batch-drawer-leave-active{transition-duration:.01ms!important}}
.footprint-item{grid-template-columns:78px minmax(0,1fr) 92px;grid-template-rows:auto 1fr auto;align-items:stretch;min-height:106px;padding:10px 11px}
.footprint-thumbnail{grid-column:1;grid-row:1/4;display:grid;place-items:center;width:78px;height:84px;align-self:center;overflow:hidden;border:1px solid var(--line);border-radius:15px;background:linear-gradient(145deg,color-mix(in srgb,var(--primary) 22%,var(--surface-soft)),var(--surface-soft))}
.footprint-thumbnail img{width:100%;height:100%;object-fit:cover}.footprint-thumbnail i{color:var(--primary);font-size:30px;font-style:normal}
.place-copy{grid-column:2;grid-row:1/4;align-content:center}.footprint-date{grid-column:3;grid-row:1;justify-self:end;color:var(--muted);font-size:11px;font-weight:700;white-space:nowrap}
.footprint-row-controls{grid-column:3;grid-row:3;align-self:end;justify-self:end;display:flex!important;align-items:center;justify-content:flex-end;gap:8px;color:inherit!important}
.footprint-row-controls .favorite-button{width:30px;height:30px;font-size:16px}.footprint-row-controls .record-checkbox{width:22px;height:22px;flex-basis:22px}
@media(max-width:620px){.footprint-item{grid-template-columns:62px minmax(0,1fr) 78px;grid-template-rows:auto 1fr auto;gap:8px}.footprint-thumbnail{width:62px;height:68px}.footprint-date{font-size:10px}.footprint-row-controls{gap:5px}.footprint-row-controls .favorite-button{width:27px;height:27px}}
</style>
