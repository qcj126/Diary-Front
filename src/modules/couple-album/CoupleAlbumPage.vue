<template>
  <div class="album-app">
    <div class="album-sky" aria-hidden="true"><i></i><i></i><i></i></div>
    <header class="album-topbar">
      <button type="button" @click="$emit('back')">‹ {{ initialRecordId ? '返回共同记录' : '返回情侣空间' }}</button>
      <div><span>♥</span><b>我们的共同相册</b><small>按共同记录整理 · {{ records.length }} 组回忆 · {{ photoCount }} 张照片</small></div>
      <button type="button" @click="$emit('open-records')">打开共同记录</button>
    </header>

    <main class="album-stage">
      <header class="album-heading"><div><span>每一组照片，都来自一条共同记录</span><h1>共同相册</h1></div><p>中间照片是本组焦点，一次横向展示最多 5 张。</p></header>

      <section v-if="loading" class="album-state"><span>♡</span><b>正在整理共同记录中的照片…</b></section>
      <section v-else-if="loadError" class="album-state error"><span>!</span><b>{{ loadError }}</b><button type="button" @click="loadAlbums">重新加载</button></section>
      <section v-else-if="!orderedRecords.length" class="album-state"><span>♡</span><b>共同记录中还没有照片</b><small>新增一条带照片的共同记录后，会自动出现在这里。</small></section>
      <section v-else class="album-groups">
        <article v-for="record in orderedRecords" :key="record.id" class="album-group" :class="{ focused: String(record.id) === String(initialRecordId) }">
          <div class="record-info"><time>{{ formatDate(record.date) }}</time><h2>{{ record.title }}</h2><span>⌖ {{ record.location }} · {{ record.city }}</span><p>{{ record.summary }}</p><b>{{ record.images.length }} 张照片</b></div>

          <div class="five-photo-stage" :class="`count-${Math.min(record.images.length, 5)}`">
            <button v-for="(image, index) in record.images.slice(0, 5)" :key="image + index" type="button" class="album-photo" :aria-label="`查看 ${record.title} 第 ${index + 1} 张原图`" @click="openLightbox(record, index)">
              <img :src="image" :alt="`${record.title} 第 ${index + 1} 张照片`">
              <span>{{ String(index + 1).padStart(2, '0') }}</span>
            </button>
          </div>

          <button class="view-all" type="button" @click="openGallery(record)"><span>＋{{ Math.max(record.images.length - 5, 0) }}</span><b>查看更多图片</b><small>查看全部 {{ record.images.length }} 张</small></button>
        </article>
      </section>
    </main>

    <Transition name="gallery">
      <div v-if="galleryRecord" class="gallery-backdrop" @click.self="galleryRecord = null">
        <section class="gallery-dialog">
          <header><div><small>{{ formatDate(galleryRecord.date) }} · {{ galleryRecord.location }}</small><h2>{{ galleryRecord.title }}</h2><span>共 {{ galleryRecord.images.length }} 张照片</span></div><button type="button" aria-label="关闭全部图片" @click="galleryRecord = null">×</button></header>
          <div class="gallery-grid"><button v-for="(image, index) in galleryRecord.images" :key="image + index" type="button" @click="openLightbox(galleryRecord, index)"><img :src="image" :alt="`${galleryRecord.title} 第 ${index + 1} 张照片`"><span>{{ index + 1 }}</span></button></div>
        </section>
      </div>
    </Transition>

    <Transition name="lightbox">
      <div v-if="lightbox" class="lightbox" @click="lightbox = null">
        <button class="close-lightbox" type="button" aria-label="关闭原图" @click="lightbox = null">×</button>
        <button class="previous-photo" type="button" aria-label="上一张" @click.stop="moveLightbox(-1)">‹</button>
        <img :src="lightbox.record.images[lightbox.index]" :alt="lightbox.record.title">
        <button class="next-photo" type="button" aria-label="下一张" @click.stop="moveLightbox(1)">›</button>
        <span>{{ lightbox.record.title }} · {{ lightbox.index + 1 }} / {{ lightbox.record.images.length }}</span>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { queryRecords } from '../couple-records/recordApi.js'

const props = defineProps({
  coupleId: { type: [String, Number], required: true },
  initialRecordId: { type: [String, Number], default: null },
})
defineEmits(['back', 'open-records'])

const records = ref([])
const loading = ref(true)
const loadError = ref('')
const galleryRecord = ref(null)
const lightbox = ref(null)
const photoCount = computed(() => records.value.reduce((sum, record) => sum + record.images.length, 0))
const orderedRecords = computed(() => {
  if (!props.initialRecordId) return records.value
  return [...records.value].sort((a, b) => Number(String(b.id) === String(props.initialRecordId)) - Number(String(a.id) === String(props.initialRecordId)))
})

let pageScrollState = null

function lockPageScroll() {
  if (pageScrollState) return

  pageScrollState = {
    scrollY: window.scrollY,
    htmlOverflow: document.documentElement.style.overflow,
    bodyOverflow: document.body.style.overflow,
    bodyPosition: document.body.style.position,
    bodyTop: document.body.style.top,
    bodyWidth: document.body.style.width,
  }

  document.documentElement.style.overflow = 'hidden'
  document.body.style.overflow = 'hidden'
  document.body.style.position = 'fixed'
  document.body.style.top = `-${pageScrollState.scrollY}px`
  document.body.style.width = '100%'
}

function unlockPageScroll() {
  if (!pageScrollState) return

  const state = pageScrollState
  pageScrollState = null
  document.documentElement.style.overflow = state.htmlOverflow
  document.body.style.overflow = state.bodyOverflow
  document.body.style.position = state.bodyPosition
  document.body.style.top = state.bodyTop
  document.body.style.width = state.bodyWidth
  window.scrollTo(0, state.scrollY)
}

watch(() => Boolean(galleryRecord.value || lightbox.value), (isOpen) => {
  if (isOpen) lockPageScroll()
  else unlockPageScroll()
})

onMounted(loadAlbums)
onBeforeUnmount(() => {
  unlockPageScroll()
  releaseImages(records.value)
})

async function loadAlbums() {
  loading.value = true
  loadError.value = ''
  try {
    const rows = await queryRecords(props.coupleId)
    releaseImages(records.value)
    records.value = rows.filter(record => record.images.length)
  } catch (error) {
    loadError.value = error instanceof Error ? error.message : '共同相册加载失败'
  } finally {
    loading.value = false
  }
}

function releaseImages(rows) {
  rows.flatMap(record => [record.thumbnail, ...(record.images || [])]).forEach((url) => {
    if (String(url || '').startsWith('blob:')) URL.revokeObjectURL(url)
  })
}

function formatDate(value) { const [year, month, day] = String(value).split('-'); return `${year}.${month}.${day}` }
function openGallery(record) { galleryRecord.value = record }
function openLightbox(record, index) { lightbox.value = { record, index } }
function moveLightbox(direction) { const count = lightbox.value.record.images.length; lightbox.value.index = (lightbox.value.index + direction + count) % count }
</script>

<style scoped>
.album-app{min-height:100vh;color:#fff;background:#151426;font-family:Inter,"Noto Sans SC",sans-serif}.album-app button{font:inherit}.album-sky{position:fixed;inset:0;overflow:hidden;background:radial-gradient(circle at 50% 14%,rgba(255,166,204,.35),transparent 24%),radial-gradient(circle at 12% 45%,rgba(101,114,255,.4),transparent 30%),radial-gradient(circle at 88% 50%,rgba(76,190,255,.28),transparent 28%),linear-gradient(155deg,#24213d,#48405d 55%,#1c1b34);pointer-events:none}.album-sky:before{content:"";position:absolute;inset:0;opacity:.6;background-image:radial-gradient(circle,#fff 0 1.4px,transparent 1.8px);background-size:54px 54px;mask-image:linear-gradient(#000,transparent 78%)}.album-sky:after{content:"";position:absolute;inset:12% -5% -20%;opacity:.3;background:linear-gradient(130deg,transparent 40%,rgba(255,255,255,.14),transparent 48%),linear-gradient(20deg,transparent 45%,rgba(133,101,255,.25),transparent 54%);filter:blur(2px)}.album-sky i{position:absolute;border-radius:50%;filter:blur(35px)}.album-sky i:nth-child(1){left:20%;top:20%;width:260px;height:260px;background:rgba(119,101,255,.2)}.album-sky i:nth-child(2){right:18%;top:38%;width:310px;height:310px;background:rgba(255,110,188,.17)}.album-sky i:nth-child(3){left:45%;bottom:5%;width:380px;height:180px;background:rgba(69,190,235,.15)}.album-topbar{position:sticky;z-index:20;top:0;height:76px;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:0 3vw;border-bottom:1px solid rgba(255,255,255,.17);background:rgba(20,18,42,.58);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)}.album-topbar>button{width:max-content;height:42px;padding:0 15px;border:1px solid rgba(255,255,255,.25);border-radius:14px;color:#fff;background:rgba(255,255,255,.08);cursor:pointer}.album-topbar>button:last-child{justify-self:end;color:#302652;background:linear-gradient(135deg,#d7c9ff,#f5afd1);font-weight:800}.album-topbar>div{display:grid;grid-template-columns:38px 1fr;align-items:center;column-gap:10px}.album-topbar>div>span{grid-row:1/3;display:grid;place-items:center;width:38px;height:38px;border-radius:50%;background:linear-gradient(145deg,#a88aff,#f18abf)}.album-topbar b{font-size:16px}.album-topbar small{color:rgba(255,255,255,.62);font-size:11px}.album-stage{position:relative;z-index:2;width:min(1540px,96vw);margin:auto;padding:28px 0 55px}.album-heading{display:flex;align-items:flex-end;justify-content:space-between;padding:0 12px 24px}.album-heading span{color:#d9c9ff;font-size:13px;font-weight:800}.album-heading h1{margin:5px 0 0;font:900 clamp(34px,4vw,58px)/1 Georgia,"Noto Serif SC",serif}.album-heading p{color:rgba(255,255,255,.58)}.album-groups{display:grid;gap:18px}.album-group{display:grid;grid-template-columns:230px minmax(0,1fr) 135px;align-items:center;gap:20px;min-height:290px;padding:22px;border:1px solid rgba(255,255,255,.2);border-radius:30px;background:rgba(38,34,62,.62);box-shadow:0 28px 65px rgba(7,5,27,.25),inset 0 0 0 2px rgba(255,255,255,.035);backdrop-filter:blur(15px);-webkit-backdrop-filter:blur(15px)}.album-group.focused{border-color:#f2afd2;box-shadow:0 0 0 3px rgba(242,175,210,.12),0 28px 65px rgba(7,5,27,.25)}.record-info{min-width:0}.record-info time{color:#cbb9ff;font-size:12px;font-weight:800}.record-info h2{margin:8px 0 7px;font:900 27px/1.1 Georgia,"Noto Serif SC",serif}.record-info>span{color:#c6bbd1;font-size:12px}.record-info p{display:-webkit-box;overflow:hidden;margin:16px 0;color:rgba(255,255,255,.6);font-size:13px;line-height:1.65;-webkit-box-orient:vertical;-webkit-line-clamp:3}.record-info>b{padding:6px 9px;border-radius:99px;color:#d9caff;background:rgba(153,126,255,.15);font-size:11px}.five-photo-stage{min-width:0;height:230px;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));align-items:center;gap:9px;perspective:1100px}.album-photo{position:relative;height:180px;overflow:hidden;padding:0;border:4px solid rgba(255,255,255,.78);border-radius:7px;background:#50486d;box-shadow:0 15px 35px rgba(4,3,20,.32),0 0 18px rgba(212,193,255,.16);cursor:pointer;transition:.3s cubic-bezier(.16,1,.3,1)}.album-photo img{width:100%;height:100%;object-fit:cover}.album-photo>span{position:absolute;right:7px;bottom:6px;color:#fff;font:800 10px monospace;text-shadow:0 2px 5px #000}.album-photo:nth-child(1){transform:rotateY(24deg) scale(.83)}.album-photo:nth-child(2){transform:rotateY(13deg) scale(.92)}.album-photo:nth-child(3){z-index:3;height:220px;transform:scale(1.04);box-shadow:0 22px 45px rgba(4,3,20,.42),0 0 25px rgba(225,205,255,.28)}.album-photo:nth-child(4){transform:rotateY(-13deg) scale(.92)}.album-photo:nth-child(5){transform:rotateY(-24deg) scale(.83)}.album-photo:hover{z-index:7;transform:translateY(-8px) scale(1.05)}.five-photo-stage.count-1 .album-photo:first-child{grid-column:3;height:220px;transform:none}.five-photo-stage.count-2 .album-photo:first-child{grid-column:2;transform:rotateY(10deg)}.five-photo-stage.count-2 .album-photo:nth-child(2){grid-column:4;transform:rotateY(-10deg)}.view-all{height:130px;display:grid;place-content:center;justify-items:center;border:1px solid rgba(255,255,255,.22);border-radius:22px;color:#fff;background:linear-gradient(155deg,rgba(140,111,229,.33),rgba(235,123,179,.25));cursor:pointer;transition:.25s}.view-all:hover{border-color:#e8c8ff;transform:translateX(4px)}.view-all>span{display:grid;place-items:center;width:48px;height:48px;margin-bottom:8px;border-radius:50%;background:rgba(255,255,255,.14);font-weight:900}.view-all b{font-size:13px}.view-all small{margin-top:4px;color:rgba(255,255,255,.55);font-size:10px}.gallery-backdrop,.lightbox{position:fixed;z-index:100;inset:0;display:grid;place-items:center;padding:22px;background:rgba(8,6,25,.78);backdrop-filter:blur(15px);-webkit-backdrop-filter:blur(15px)}.gallery-dialog{width:min(1180px,95vw);max-height:92vh;display:flex;flex-direction:column;overflow:hidden;border:1px solid rgba(255,255,255,.24);border-radius:30px;background:#28233e;box-shadow:0 35px 90px rgba(0,0,0,.45)}.gallery-dialog>header{display:flex;justify-content:space-between;padding:24px 27px 18px}.gallery-dialog small{color:#cbb9ff}.gallery-dialog h2{margin:5px 0;font:900 32px Georgia,"Noto Serif SC",serif}.gallery-dialog header span{color:rgba(255,255,255,.56);font-size:12px}.gallery-dialog header button,.close-lightbox{width:39px;height:39px;border:1px solid rgba(255,255,255,.22);border-radius:50%;color:#fff;background:rgba(255,255,255,.08);cursor:pointer}.gallery-grid{min-height:0;display:grid;grid-template-columns:repeat(4,1fr);gap:10px;overflow:auto;padding:0 25px 25px}.gallery-grid button{position:relative;aspect-ratio:1.35;overflow:hidden;padding:0;border:3px solid rgba(255,255,255,.68);border-radius:16px;background:#453e5e;cursor:pointer}.gallery-grid img{width:100%;height:100%;object-fit:cover;transition:.25s}.gallery-grid button:hover img{transform:scale(1.06)}.gallery-grid span{position:absolute;right:7px;bottom:7px;display:grid;place-items:center;width:25px;height:25px;border-radius:50%;color:#fff;background:rgba(19,14,42,.65);font-size:10px}.lightbox{z-index:120;grid-template-columns:70px minmax(0,1fr) 70px;grid-template-rows:1fr auto}.lightbox img{grid-column:2;max-width:100%;max-height:84vh;border:7px solid rgba(255,255,255,.84);border-radius:15px;box-shadow:0 35px 80px rgba(0,0,0,.5)}.lightbox>span{grid-column:1/-1;padding:9px 15px;border-radius:99px;background:rgba(255,255,255,.1)}.close-lightbox{position:absolute;right:24px;top:24px}.previous-photo,.next-photo{width:54px;height:54px;border:1px solid rgba(255,255,255,.22);border-radius:50%;color:#fff;background:rgba(255,255,255,.08);font-size:34px;cursor:pointer}.gallery-enter-active,.gallery-leave-active,.lightbox-enter-active,.lightbox-leave-active{transition:.3s cubic-bezier(.16,1,.3,1)}.gallery-enter-from,.gallery-leave-to,.lightbox-enter-from,.lightbox-leave-to{opacity:0}.gallery-enter-from .gallery-dialog,.gallery-leave-to .gallery-dialog{transform:scale(.94) translateY(12px)}@media(max-width:1100px){.album-group{grid-template-columns:190px 1fr}.view-all{grid-column:1/-1;height:58px;display:flex;align-items:center;gap:10px}.view-all>span{width:34px;height:34px;margin:0}.five-photo-stage{height:210px}.album-photo{height:155px}.album-photo:nth-child(3){height:195px}}@media(max-width:760px){.album-topbar{grid-template-columns:1fr auto;padding:0 14px}.album-topbar>div{display:none}.album-topbar>button{padding:0 11px}.album-heading{align-items:flex-start;flex-direction:column}.album-heading p{margin-bottom:0}.album-group{grid-template-columns:1fr;padding:17px}.record-info p{display:none}.five-photo-stage{height:180px;overflow-x:auto;grid-template-columns:repeat(5,145px);justify-content:start;padding:0 12px}.album-photo,.album-photo:nth-child(3){height:150px;transform:none!important}.view-all{grid-column:auto}.gallery-grid{grid-template-columns:repeat(2,1fr)}.lightbox{grid-template-columns:45px minmax(0,1fr) 45px;padding:10px}.previous-photo,.next-photo{width:38px;height:38px;font-size:25px}}
/* Five photos keep one consistent size; only position changes on hover. */
.five-photo-stage .album-photo,.five-photo-stage .album-photo:nth-child(1),.five-photo-stage .album-photo:nth-child(2),.five-photo-stage .album-photo:nth-child(3),.five-photo-stage .album-photo:nth-child(4),.five-photo-stage .album-photo:nth-child(5){height:190px;transform:none;box-shadow:0 15px 35px rgba(4,3,20,.32),0 0 18px rgba(212,193,255,.16)}
.five-photo-stage .album-photo:hover{z-index:7;transform:translateY(-7px)}
.five-photo-stage.count-1 .album-photo:first-child{height:190px}
@media(max-width:1100px){.five-photo-stage .album-photo,.five-photo-stage .album-photo:nth-child(3){height:165px}}
@media(max-width:760px){.five-photo-stage .album-photo,.five-photo-stage .album-photo:nth-child(3){height:150px}}
.gallery-backdrop,.lightbox,.gallery-dialog,.gallery-grid{overscroll-behavior:contain}
.album-state{min-height:360px;display:grid;place-content:center;justify-items:center;gap:10px;border:1px solid rgba(255,255,255,.18);border-radius:30px;color:rgba(255,255,255,.7);background:rgba(38,34,62,.52);backdrop-filter:blur(14px)}
.album-state>span{font-size:50px;color:#e6b8db}.album-state>b{font-size:17px}.album-state>small{color:rgba(255,255,255,.52)}.album-state>button{margin-top:6px;padding:10px 16px;border:1px solid rgba(255,255,255,.25);border-radius:12px;color:#fff;background:rgba(255,255,255,.1);cursor:pointer}.album-state.error>span{display:grid;place-items:center;width:52px;height:52px;border:1px solid rgba(255,174,201,.45);border-radius:50%;font-size:25px}
</style>
