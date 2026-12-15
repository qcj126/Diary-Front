<template>
  <div class="records-app">
    <div class="night-scene" aria-hidden="true"><i></i><i></i><i></i><i></i></div>

    <header class="records-topbar">
      <button class="back-button" type="button" @click="$emit('back')">‹ 返回情侣空间</button>
      <div class="brand"><span>♥</span><div><b>共同记录</b><small>把两个人的故事一条一条收好</small></div></div>
      <div class="top-actions">
        <button class="delete-selected" type="button" :disabled="!selectedIds.length || loading" @click="deleteSelected">删除{{ selectedIds.length ? `（${selectedIds.length}）` : '' }}</button>
        <button class="create-button" type="button" :disabled="loading" @click="openEditor()">＋ 新增记录</button>
      </div>
    </header>

    <main class="records-stage">
      <section class="records-window">
        <header class="window-heading">
          <div><span>我们的故事清单</span><h1>共同记录册</h1></div>
          <label class="search-box"><span>⌕</span><input v-model.trim="search" placeholder="搜索地点或记录事件"></label>
        </header>

        <div class="table-shell">
          <div class="record-table table-head">
            <label class="check-cell"><input type="checkbox" :checked="allVisibleSelected" :indeterminate.prop="someVisibleSelected" aria-label="全选当前记录" @change="toggleAllVisible"><i></i></label>
            <b>序号</b><b>记忆缩影</b><b>地点</b><b>日期</b><b>记录事件</b><b>心情指数</b><b class="action-title">操作</b>
          </div>

          <div class="table-body">
            <article v-for="(record, index) in filteredRecords" :key="record.id" class="record-table record-row" :class="{ selected: selectedIds.includes(record.id) }">
              <label class="check-cell"><input v-model="selectedIds" type="checkbox" :value="record.id" :aria-label="`选择第 ${index + 1} 条记录`"><i></i></label>
              <strong class="record-number">{{ String(index + 1).padStart(2, '0') }}</strong>
              <button class="thumbnail" type="button" :disabled="!record.images.length" :aria-label="`查看 ${record.title} 首张原图`" @click="previewImage(record, 0)"><img v-if="record.thumbnail" :src="record.thumbnail" :alt="record.title"><span>{{ record.images.length }} 张图片</span></button>
              <div class="location-cell"><strong>{{ record.location }}</strong><small>{{ record.city }}</small></div>
              <time>{{ formatDate(record.date) }}</time>
              <div class="event-cell"><strong>{{ record.title }}</strong><small>{{ record.summary }}</small></div>
              <div class="mood-stars" :aria-label="`心情指数 ${record.mood} 星`"><button v-for="star in 5" :key="star" type="button" :class="{ active: star <= record.mood }" :aria-label="`设置为 ${star} 星`" @click="setMood(record, star)">★</button></div>
              <div class="row-actions"><button type="button" @click="openDetail(record)">详情</button><button type="button" @click="openAlbum(record)">相册</button><button type="button" @click="openEditor(record)">修改</button><button type="button" @click="deleteOne(record)">删除</button></div>
            </article>

            <div v-if="loading" class="empty-state"><span>♡</span><b>正在加载共同记录</b><small>请稍候…</small></div>
            <div v-else-if="!filteredRecords.length" class="empty-state"><span>♡</span><b>没有找到对应记录</b><small>换个关键词，或者新增一条共同记录吧</small></div>
          </div>
        </div>

        <footer class="window-footer"><span>共 {{ records.length }} 条记录</span><span>已选择 {{ selectedIds.length }} 条</span><span>平均心情 {{ averageMood }} 星</span></footer>
      </section>
    </main>

    <Transition name="modal">
      <div v-if="editorOpen" class="modal-backdrop" @click.self="closeEditor">
        <form class="record-dialog" @submit.prevent="saveRecord">
          <header><div><span>{{ draft.id ? '修改这段回忆' : '写下新的回忆' }}</span><h2>{{ draft.id ? '修改共同记录' : '新增共同记录' }}</h2></div><button type="button" aria-label="关闭" @click="closeEditor">×</button></header>
          <div class="form-grid">
            <label>记录事件<input v-model.trim="draft.title" required maxlength="40" placeholder="例如：第一次一起看日出"></label>
            <label>日期<input v-model="draft.date" required type="date"></label>
            <label>地点<input v-model.trim="draft.location" required maxlength="30" placeholder="景点或地点名称"></label>
            <label>城市<input v-model.trim="draft.city" required maxlength="30" placeholder="例如：重庆市"></label>
            <label class="full-row">事件描述<textarea v-model.trim="draft.summary" required maxlength="180" rows="4" placeholder="记录这一天最想留下的细节"></textarea></label>
          </div>
          <section class="mood-picker"><span>这次的心情指数</span><div><button v-for="star in 5" :key="star" type="button" :class="{ active: star <= draft.mood }" @click="draft.mood = star">★</button><b>{{ draft.mood }} 星</b></div></section>
          <section class="multi-image-upload">
            <label class="image-upload"><input ref="fileInput" type="file" accept=".png,.jpg,.jpeg,image/png,image/jpeg" multiple :disabled="Boolean(draft.id) || saving" @change="handleImages"><span>＋</span><div><b>{{ draft.id ? '修改暂不支持调整图片' : '上传这次记录的图片' }}</b><small>支持 JPG、PNG，第一张图片作为封面，最多 12 张</small></div><b>{{ draft.images.length }} / 12</b></label>
            <div v-if="draft.images.length" class="upload-preview"><div v-for="(image, index) in draft.images" :key="image + index" :class="{ cover: index === 0 }"><img :src="image" :alt="`第 ${index + 1} 张图片`"><span v-if="index === 0">封面</span><button v-if="!draft.id" type="button" :disabled="saving" :aria-label="`移除第 ${index + 1} 张图片`" @click="removeImage(index)">×</button></div></div>
          </section>
          <p v-if="formError" class="form-error">{{ formError }}</p>
          <footer><button type="button" :disabled="saving" @click="closeEditor">取消</button><button type="submit" :disabled="saving">{{ saving ? '保存中…' : '保存记录' }}</button></footer>
        </form>
      </div>
    </Transition>

    <Transition name="modal">
      <div v-if="detailRecord" class="modal-backdrop" @click.self="detailRecord = null">
        <article class="detail-dialog"><button type="button" aria-label="关闭详情" @click="detailRecord = null">×</button><img :src="detailRecord.images[0]" :alt="detailRecord.title"><div><small>{{ formatDate(detailRecord.date) }} · {{ detailRecord.city }}</small><h2>{{ detailRecord.title }}</h2><span>⌖ {{ detailRecord.location }}</span><p>{{ detailRecord.summary }}</p><div class="detail-stars">{{ '★'.repeat(detailRecord.mood) }}<i>{{ '★'.repeat(5 - detailRecord.mood) }}</i></div><button class="detail-album-button" type="button" @click="openAlbum(detailRecord)">查看全部 {{ detailRecord.images.length }} 张图片</button></div></article>
      </div>
    </Transition>

    <Transition name="image-lightbox">
      <div v-if="imagePreview" class="image-backdrop" @click.self="imagePreview = null">
        <button class="close-image-preview" type="button" aria-label="关闭原图" @click="imagePreview = null">×</button>
        <button v-if="imagePreview.record.images.length > 1" class="previous-image" type="button" aria-label="上一张" @click.stop="moveImagePreview(-1)">‹</button>
        <img :src="imagePreview.record.images[imagePreview.index]" :alt="imagePreview.record.title">
        <button v-if="imagePreview.record.images.length > 1" class="next-image" type="button" aria-label="下一张" @click.stop="moveImagePreview(1)">›</button>
        <span>{{ imagePreview.record.title }} · {{ imagePreview.index + 1 }} / {{ imagePreview.record.images.length }}</span>
      </div>
    </Transition>

    <Transition name="toast"><div v-if="toast" class="records-toast">♥ {{ toast }}</div></Transition>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { uploadImageFiles } from '../../api/chunked-image-upload.js'
import { addRecord, deleteRecord, joinDescription, queryRecords, updateRecord } from './recordApi.js'

const emit = defineEmits(['back', 'open-album'])
const props = defineProps({ coupleId: { type: [String, Number], required: true } })
const records = ref([])
const selectedIds = ref([])
const search = ref('')
const editorOpen = ref(false)
const detailRecord = ref(null)
const imagePreview = ref(null)
const toast = ref('')
const formError = ref('')
const fileInput = ref(null)
const loading = ref(true)
const saving = ref(false)
const draft = reactive(emptyDraft())
let toastTimer = 0

const filteredRecords = computed(() => records.value.filter(item => `${item.location}${item.city}${item.title}${item.summary}`.includes(search.value)))
const visibleIds = computed(() => filteredRecords.value.map(item => item.id))
const allVisibleSelected = computed(() => visibleIds.value.length > 0 && visibleIds.value.every(id => selectedIds.value.includes(id)))
const someVisibleSelected = computed(() => !allVisibleSelected.value && visibleIds.value.some(id => selectedIds.value.includes(id)))
const averageMood = computed(() => records.value.length ? (records.value.reduce((sum, item) => sum + item.mood, 0) / records.value.length).toFixed(1) : '0.0')

onMounted(loadData)
onBeforeUnmount(() => releaseImages(records.value))

function emptyDraft() { return { id: null, title: '', location: '', city: '', date: new Date().toISOString().slice(0, 10), summary: '', mood: 3, images: [], imageIds: [], files: [], versionId: 0 } }
function formatDate(value) { const [year, month, day] = String(value).split('-'); return `${year}.${month}.${day}` }
function showToast(message) { toast.value = message; window.clearTimeout(toastTimer); toastTimer = window.setTimeout(() => { toast.value = '' }, 2200) }
async function loadData() {
  loading.value = true
  try {
    const rows = await queryRecords(props.coupleId)
    releaseImages(records.value)
    records.value = rows
  } catch (error) {
    showToast(error instanceof Error ? error.message : '共同记录加载失败')
  } finally {
    loading.value = false
  }
}
function releaseImages(rows) {
  rows.flatMap(item => [item.thumbnail, ...(item.images || [])]).forEach(url => {
    if (String(url || '').startsWith('blob:')) URL.revokeObjectURL(url)
  })
}
async function setMood(record, mood) {
  try {
    await updateRecord({ id: record.id, coupleId: record.coupleId, versionId: record.versionId, moodIndex: mood })
    await loadData()
    showToast(`心情指数已改为 ${mood} 星`)
  } catch (error) { showToast(error instanceof Error ? error.message : '心情修改失败') }
}
function toggleAllVisible(event) { const checked = event.target.checked; selectedIds.value = checked ? [...new Set([...selectedIds.value, ...visibleIds.value])] : selectedIds.value.filter(id => !visibleIds.value.includes(id)) }
function openDetail(record) { detailRecord.value = record }
function previewImage(record, index = 0) {
  if (!record.images.length) return
  imagePreview.value = { record, index }
}
function moveImagePreview(direction) {
  const count = imagePreview.value.record.images.length
  imagePreview.value.index = (imagePreview.value.index + direction + count) % count
}
function openAlbum(record) { detailRecord.value = null; emit('open-album', record.id) }

function openEditor(record = null) {
  Object.assign(draft, record ? { ...record, images: [...record.images], imageIds: [...record.imageIds], files: [] } : emptyDraft())
  formError.value = ''
  editorOpen.value = true
}
function closeEditor() {
  if (!draft.id) draft.images.forEach(url => { if (String(url).startsWith('blob:')) URL.revokeObjectURL(url) })
  editorOpen.value = false
  formError.value = ''
}
function removeImage(index) {
  if (String(draft.images[index] || '').startsWith('blob:')) URL.revokeObjectURL(draft.images[index])
  draft.images.splice(index, 1)
  draft.files.splice(index, 1)
}
async function handleImages(event) {
  const files = [...(event.target.files || [])]
  if (!files.length) return
  if (draft.images.length + files.length > 12) { formError.value = '每条记录最多上传 12 张图片'; event.target.value = ''; return }
  if (files.some(file => !['image/png', 'image/jpeg'].includes(file.type))) { formError.value = '请选择 JPG 或 PNG 图片'; event.target.value = ''; return }
  draft.files.push(...files)
  draft.images.push(...files.map(file => URL.createObjectURL(file)))
  formError.value = ''
  event.target.value = ''
}
async function saveRecord() {
  if (!draft.images.length) { formError.value = '请至少上传一张记录图片'; return }
  const isEditing = Boolean(draft.id)
  saving.value = true
  try {
    const common = {
      coupleId: String(props.coupleId),
      address: draft.location,
      cityName: draft.city,
      description: joinDescription(draft.title, draft.summary),
      moodIndex: Number(draft.mood),
      eventTime: `${draft.date}T00:00:00`,
    }
    if (draft.id) {
      await updateRecord({ ...common, id: draft.id, versionId: draft.versionId })
    } else {
      const imageIds = await uploadImageFiles(draft.files)
      const result = await addRecord({ ...common, imageIds, clientReqId: crypto.randomUUID() })
      if (Number(result?.affectRecordRow) !== 1 && !String(result?.msg || '').includes('已存在')) {
        throw new Error(result?.msg || '共同记录新增失败')
      }
    }
    closeEditor()
    await loadData()
    showToast(isEditing ? '共同记录已更新' : '新的共同记录已保存')
  } catch (error) {
    formError.value = error instanceof Error ? error.message : '共同记录保存失败'
  } finally {
    saving.value = false
  }
}
async function deleteOne(record) {
  if (!window.confirm(`确定删除“${record.title}”吗？`)) return
  try {
    await deleteRecord(record)
    selectedIds.value = selectedIds.value.filter(id => id !== record.id)
    await loadData()
    showToast('记录已删除')
  } catch (error) { showToast(error instanceof Error ? error.message : '记录删除失败') }
}
async function deleteSelected() {
  if (!selectedIds.value.length || !window.confirm(`确定删除选中的 ${selectedIds.value.length} 条记录吗？`)) return
  try {
    const selected = records.value.filter(item => selectedIds.value.includes(item.id))
    for (const record of selected) await deleteRecord(record)
    selectedIds.value = []
    await loadData()
    showToast('选中的共同记录已删除')
  } catch (error) {
    await loadData()
    showToast(error instanceof Error ? error.message : '记录删除失败')
  }
}
</script>

<style scoped>
.records-app{--purple:#6542d8;--pink:#e488b1;--cyan:#69cfe9;--yellow:#f2c867;--green:#76d99a;min-height:100vh;overflow:hidden;color:#251f36;background:linear-gradient(145deg,#4220a2,#6d36c7 45%,#ba50c8);font-family:Inter,"Noto Sans SC",sans-serif}.records-app button,.records-app input,.records-app textarea{font:inherit}.night-scene{position:fixed;inset:0;overflow:hidden;background:radial-gradient(circle at 70% 35%,rgba(255,113,225,.5),transparent 28%),radial-gradient(circle at 25% 70%,rgba(55,192,255,.35),transparent 30%),linear-gradient(155deg,#392097,#7739c5 52%,#e86fae);pointer-events:none}.night-scene:before{content:"";position:absolute;inset:0;opacity:.7;background-image:radial-gradient(circle,#fff 0 1.5px,transparent 2px);background-size:52px 52px;mask-image:linear-gradient(#000,transparent 72%)}.night-scene:after{content:"";position:absolute;left:-8%;right:-8%;bottom:-22%;height:60%;background:linear-gradient(13deg,transparent 45%,rgba(255,255,255,.25) 46% 47%,transparent 48%),linear-gradient(167deg,transparent 45%,rgba(255,92,210,.35) 46% 47%,transparent 48%),linear-gradient(#27225d,#161739);clip-path:polygon(0 62%,12% 45%,24% 57%,38% 28%,50% 52%,63% 22%,75% 50%,88% 33%,100% 55%,100% 100%,0 100%)}.night-scene i{position:absolute;width:380px;height:25px;border-radius:50%;background:rgba(255,255,255,.24);filter:blur(13px);transform:rotate(-24deg)}.night-scene i:nth-child(1){left:-40px;top:18%}.night-scene i:nth-child(2){right:5%;top:32%;transform:rotate(20deg)}.night-scene i:nth-child(3){left:30%;bottom:18%;background:rgba(255,78,210,.38)}.night-scene i:nth-child(4){right:-10%;bottom:32%;background:rgba(82,211,255,.35)}.records-topbar{position:relative;z-index:5;height:76px;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:0 3vw;color:#fff;border-bottom:1px solid rgba(255,255,255,.2);background:rgba(52,24,124,.26);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)}.back-button,.top-actions button{height:42px;padding:0 16px;border:1px solid rgba(255,255,255,.35);border-radius:14px;color:#fff;background:rgba(255,255,255,.12);cursor:pointer}.back-button{justify-self:start}.brand{display:flex;align-items:center;gap:11px}.brand>span{display:grid;place-items:center;width:39px;height:39px;border-radius:50%;background:linear-gradient(145deg,#ff9fca,#8c70ff)}.brand div{display:grid}.brand small{margin-top:2px;color:rgba(255,255,255,.7);font-size:11px}.top-actions{justify-self:end;display:flex;gap:9px}.top-actions .delete-selected{color:#7f264e;background:#f5b1cd}.top-actions .delete-selected:disabled{opacity:.45;cursor:not-allowed}.top-actions .create-button{color:#194755;border-color:transparent;background:#7cd8ec;font-weight:800}.records-stage{position:relative;z-index:2;height:calc(100vh - 76px);display:grid;place-items:center;padding:24px}.records-window{width:min(1460px,96vw);height:min(790px,calc(100vh - 120px));display:flex;flex-direction:column;overflow:hidden;border:1px solid rgba(255,255,255,.46);border-radius:30px;background:rgba(239,229,251,.73);box-shadow:0 35px 90px rgba(32,15,79,.32),inset 0 0 0 2px rgba(255,255,255,.16);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)}.window-heading{display:flex;align-items:center;justify-content:space-between;padding:22px 27px 18px}.window-heading>div>span{color:#6945b0;font-size:12px;font-weight:800}.window-heading h1{margin:3px 0 0;font:900 31px/1 Georgia,"Noto Serif SC",serif}.search-box{width:min(360px,34vw);height:42px;display:flex;align-items:center;gap:8px;padding:0 14px;border:1px solid rgba(96,62,164,.16);border-radius:99px;background:rgba(255,255,255,.58)}.search-box span{font-size:21px}.search-box input{min-width:0;flex:1;border:0;outline:0;background:transparent}.table-shell{min-height:0;display:flex;flex:1;flex-direction:column;margin:0 20px;border:1px solid rgba(100,69,158,.16);border-radius:21px;overflow:hidden}.record-table{display:grid;grid-template-columns:48px 62px 92px minmax(120px,.8fr) 116px minmax(230px,1.8fr) 150px 260px;align-items:center;gap:12px;padding:0 17px}.table-head{min-height:62px;color:#302743;background:rgba(255,255,255,.68)}.table-head>b{font-size:13px}.action-title{text-align:center}.table-body{min-height:0;overflow:auto}.table-body::-webkit-scrollbar{width:7px}.table-body::-webkit-scrollbar-thumb{border-radius:99px;background:rgba(89,58,155,.24)}.record-row{min-height:105px;border-top:1px solid rgba(255,255,255,.5);background:rgba(255,255,255,.34);transition:.2s}.record-row:nth-child(even){background:rgba(232,220,245,.42)}.record-row:hover,.record-row.selected{background:rgba(255,255,255,.64)}.check-cell{display:grid;place-items:center}.check-cell input{position:absolute;opacity:0}.check-cell i{width:20px;height:20px;border:2px solid rgba(77,55,128,.34);border-radius:6px;background:rgba(255,255,255,.45)}.check-cell input:checked+i{border-color:#7554d5;background:#7554d5;box-shadow:inset 0 0 0 4px #fff}.record-number{color:#7152b9;font:900 17px monospace}.thumbnail{position:relative;width:78px;height:68px;overflow:hidden;padding:0;border:3px solid rgba(255,255,255,.74);border-radius:15px;background:#ddd;cursor:pointer;box-shadow:0 7px 16px rgba(64,39,109,.16)}.thumbnail img{width:100%;height:100%;object-fit:cover;transition:.25s}.thumbnail span{position:absolute;inset:auto 0 0;padding:3px;color:#fff;background:rgba(33,24,57,.62);font-size:9px;opacity:.9;transition:.2s}.thumbnail:hover img{transform:scale(1.08)}.location-cell,.event-cell{min-width:0;display:grid}.location-cell strong,.event-cell strong{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.location-cell small,.event-cell small{overflow:hidden;margin-top:5px;color:#756a84;font-size:11px;text-overflow:ellipsis;white-space:nowrap}.record-row time{font-size:13px}.mood-stars{display:flex;gap:1px}.mood-stars button,.mood-picker button{padding:0;border:0;color:rgba(92,69,130,.22);background:none;font-size:20px;cursor:pointer;transition:.15s}.mood-stars button:hover,.mood-stars button.active,.mood-picker button:hover,.mood-picker button.active{color:#f0b83e;transform:translateY(-1px)}.row-actions{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.row-actions button{height:34px;border:0;border-radius:99px;color:#5f3048;background:#e8a2bf;cursor:pointer}.row-actions button:nth-child(2){color:#4f367d;background:#c6b1ee}.row-actions button:nth-child(3){color:#195067;background:#75d0e7}.row-actions button:nth-child(4){color:#6e5420;background:#f0cb70}.empty-state{height:100%;display:grid;place-content:center;justify-items:center;color:#786c86}.empty-state span{font-size:50px}.empty-state b{margin:8px 0}.window-footer{display:flex;justify-content:flex-end;gap:22px;padding:14px 28px;color:#665a76;font-size:12px}.modal-backdrop,.image-backdrop{position:fixed;z-index:100;inset:0;display:grid;place-items:center;padding:20px;background:rgba(24,12,61,.68);backdrop-filter:blur(13px);-webkit-backdrop-filter:blur(13px)}.record-dialog{width:min(820px,96vw);max-height:94vh;overflow:auto;padding:27px;border:1px solid rgba(255,255,255,.5);border-radius:28px;color:#31243f;background:rgba(245,238,251,.94);box-shadow:0 35px 90px rgba(20,8,61,.38)}.record-dialog>header{display:flex;justify-content:space-between}.record-dialog header span{color:#7c4ec0;font-size:12px;font-weight:800}.record-dialog h2{margin:4px 0 22px;font:900 33px Georgia,"Noto Serif SC",serif}.record-dialog header button,.detail-dialog>button,.image-backdrop>button{width:38px;height:38px;border:1px solid rgba(90,62,140,.18);border-radius:50%;background:#fff;cursor:pointer}.form-grid{display:grid;grid-template-columns:1fr 1fr;gap:13px}.form-grid label{display:grid;gap:7px;color:#62576f;font-size:13px;font-weight:700}.form-grid .full-row{grid-column:1/-1}.form-grid input,.form-grid textarea{width:100%;padding:12px;border:1px solid rgba(93,64,147,.18);border-radius:13px;outline:0;background:rgba(255,255,255,.7);resize:vertical}.form-grid input:focus,.form-grid textarea:focus{border-color:#865dd5;box-shadow:0 0 0 3px rgba(134,93,213,.1)}.mood-picker{display:flex;align-items:center;justify-content:space-between;margin:16px 0;padding:14px;border-radius:15px;background:rgba(255,255,255,.5)}.mood-picker>span{font-size:13px;font-weight:800}.mood-picker>div{display:flex;align-items:center}.mood-picker button{font-size:26px}.mood-picker b{margin-left:9px;color:#8c6d35;font-size:12px}.multi-image-upload{display:grid;gap:12px}.image-upload{display:grid;grid-template-columns:72px 1fr auto;align-items:center;gap:14px;min-height:92px;padding:10px;border:1px dashed #9873d0;border-radius:18px;background:rgba(255,255,255,.42);cursor:pointer}.image-upload>input{display:none}.image-upload>span{display:grid;place-items:center;width:72px;height:68px;border-radius:14px;color:#fff;background:linear-gradient(145deg,#8064de,#e78db8);font-size:28px}.image-upload>div{display:grid}.image-upload small{margin-top:5px;color:#786c84}.image-upload>b{padding:8px 11px;border-radius:99px;color:#67499d;background:#eee5fb;font-size:12px}.upload-preview{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px}.upload-preview>div{position:relative;aspect-ratio:1.25;overflow:hidden;border:3px solid transparent;border-radius:13px;background:#ddd}.upload-preview>div.cover{border-color:#f0b83e}.upload-preview img{width:100%;height:100%;object-fit:cover}.upload-preview span{position:absolute;left:5px;bottom:5px;padding:3px 6px;border-radius:99px;color:#fff;background:#d49a24;font-size:9px}.upload-preview button{position:absolute;right:4px;top:4px;width:23px;height:23px;border:0;border-radius:50%;color:#fff;background:rgba(44,25,72,.72);cursor:pointer}.form-error{color:#bd3764}.record-dialog>footer{display:flex;justify-content:space-between;margin-top:20px}.record-dialog>footer button{min-width:150px;height:47px;border:1px solid rgba(87,60,135,.2);border-radius:14px;background:#fff;cursor:pointer}.record-dialog>footer button:last-child{color:#fff;border:0;background:linear-gradient(135deg,#7755d6,#da76ac);font-weight:800}.detail-dialog{position:relative;width:min(840px,94vw);display:grid;grid-template-columns:1.1fr .9fr;overflow:hidden;border:1px solid rgba(255,255,255,.56);border-radius:30px;color:#31243f;background:rgba(245,238,251,.96);box-shadow:0 35px 90px rgba(20,8,61,.4)}.detail-dialog>button{position:absolute;z-index:2;right:16px;top:16px}.detail-dialog>img{width:100%;height:500px;object-fit:cover}.detail-dialog>div{align-self:center;padding:38px}.detail-dialog small{color:#7950be}.detail-dialog h2{margin:8px 0 15px;font:900 36px Georgia,"Noto Serif SC",serif}.detail-dialog>div>span{color:#6b6076}.detail-dialog p{margin:24px 0;color:#62566e;line-height:1.8}.detail-stars{color:#f0b83e;font-size:24px}.detail-stars i{color:#d8cedf;font-style:normal}.detail-album-button{margin-top:18px;padding:10px 14px;border:0;border-radius:99px;color:#fff;background:linear-gradient(135deg,#7654d5,#d875ad);cursor:pointer}.image-backdrop{z-index:120;grid-template-rows:1fr auto}.image-backdrop>button{position:absolute;right:24px;top:24px;font-size:20px}.image-backdrop img{max-width:92vw;max-height:84vh;border:8px solid rgba(255,255,255,.8);border-radius:20px;box-shadow:0 30px 80px rgba(0,0,0,.45)}.image-backdrop>span{padding:9px 15px;border-radius:99px;color:#fff;background:rgba(30,18,65,.65)}.records-toast{position:fixed;z-index:130;left:50%;bottom:25px;padding:12px 18px;border-radius:99px;color:#fff;background:rgba(48,28,92,.92);box-shadow:0 16px 35px rgba(24,11,61,.28);transform:translateX(-50%)}.modal-enter-active,.modal-leave-active,.image-lightbox-enter-active,.image-lightbox-leave-active{transition:.28s cubic-bezier(.16,1,.3,1)}.modal-enter-from,.modal-leave-to,.image-lightbox-enter-from,.image-lightbox-leave-to{opacity:0}.modal-enter-from .record-dialog,.modal-enter-from .detail-dialog,.modal-leave-to .record-dialog,.modal-leave-to .detail-dialog{transform:scale(.94) translateY(12px)}.toast-enter-active,.toast-leave-active{transition:.2s}.toast-enter-from,.toast-leave-to{opacity:0;transform:translate(-50%,10px)}@media(max-width:1180px){.record-table{grid-template-columns:44px 55px 78px minmax(105px,.8fr) 105px minmax(190px,1.5fr) 130px 230px;gap:8px;padding:0 11px}.row-actions{gap:4px}.row-actions button{font-size:11px}}@media(max-width:900px){.records-app{overflow:auto}.records-topbar{grid-template-columns:1fr auto}.brand{display:none}.records-stage{height:auto;min-height:calc(100vh - 76px);padding:12px}.records-window{height:calc(100vh - 100px)}.table-shell{overflow-x:auto}.record-table{min-width:1160px}.window-heading{gap:15px}.detail-dialog{grid-template-columns:1fr;max-height:94vh;overflow:auto}.detail-dialog>img{height:330px}.detail-dialog>div{padding:28px}}@media(max-width:600px){.records-topbar{padding:0 12px}.back-button,.top-actions button{padding:0 10px;font-size:12px}.window-heading{align-items:flex-start;flex-direction:column}.search-box{width:100%}.records-window{height:calc(100vh - 96px)}.window-footer{justify-content:space-between;gap:5px;padding:12px;font-size:10px}.form-grid{grid-template-columns:1fr}.form-grid .full-row{grid-column:auto}.image-upload{grid-template-columns:62px 1fr}.image-upload>span{width:62px;height:58px}.image-upload>b{grid-column:1/-1;justify-self:start}.upload-preview{grid-template-columns:repeat(3,minmax(0,1fr))}.record-dialog{padding:20px}.record-dialog>footer button{min-width:0;width:46%}}
.image-backdrop{grid-template-columns:76px minmax(0,1fr) 76px;grid-template-rows:minmax(0,1fr) auto}
.image-backdrop img{grid-column:2;grid-row:1;justify-self:center}
.image-backdrop>span{grid-column:1/-1;grid-row:2}
.image-backdrop>.close-image-preview{position:absolute;right:24px;top:24px}
.image-backdrop>.previous-image,.image-backdrop>.next-image{position:static;align-self:center;width:54px;height:54px;border:1px solid rgba(255,255,255,.4);color:#fff;background:rgba(37,24,72,.62);font-size:34px;line-height:1;backdrop-filter:blur(8px)}
.image-backdrop>.previous-image{grid-column:1;grid-row:1}.image-backdrop>.next-image{grid-column:3;grid-row:1}
@media(max-width:600px){.image-backdrop{grid-template-columns:44px minmax(0,1fr) 44px;padding:10px}.image-backdrop>.previous-image,.image-backdrop>.next-image{width:38px;height:38px;font-size:26px}.image-backdrop img{max-width:100%;border-width:5px}}
</style>
