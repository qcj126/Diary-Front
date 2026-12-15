<template>
  <div class="dashboard-shell">
    <section v-if="relationshipState === 'checking'" class="relationship-gate" aria-live="polite">
      <div class="gate-mark"><i></i><b>♥</b></div>
      <h1>正在连接情侣空间</h1>
      <p>正在确认你的情侣关系，请稍候……</p>
      <span class="loading-line"><i></i></span>
    </section>

    <section v-else-if="relationshipState === 'error'" class="relationship-gate error-gate">
      <div class="gate-mark">!</div>
      <h1>暂时无法确认情侣关系</h1>
      <p>{{ relationshipError }}</p>
      <button type="button" @click="checkRelationship">重新检查</button>
    </section>

    <RelationshipBindingPage v-else-if="relationshipState === 'unbound'" @bound="handleRelationshipBound" />
    <CoupleKitchenPage v-else-if="coupleView === 'kitchen'" @back="returnHome" />
    <CoupleFootprintsPage v-else-if="coupleView === 'footprints'" :couple-id="relationship?.id" @back="returnHome" />
    <CoupleRecordsPage v-else-if="coupleView === 'records'" :couple-id="relationship?.id" @back="returnHome" @open-album="openAlbum" />
    <CoupleAlbumPage v-else-if="coupleView === 'album'" :couple-id="relationship?.id" :initial-record-id="albumRecordId" @back="closeAlbum" @open-records="coupleView = 'records'" />
    <CoupleLedgerPage v-else-if="coupleView === 'ledger'" @back="returnHome" />
    <CoupleAnnualReviewPage v-else-if="coupleView === 'review'" @back="returnHome" />
    <CoupleWhisperPage v-else-if="coupleView === 'whisper'" @back="returnHome" />
    <CoupleSpaceHome v-else @open-module="openCoupleModule" />
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import CoupleSpaceHome from './CoupleSpaceHome.vue'
import RelationshipBindingPage from './RelationshipBindingPage.vue'
import CoupleKitchenPage from '../couple-kitchen/CoupleKitchenPage.vue'
import CoupleFootprintsPage from '../couple-footprints/CoupleFootprintsPage.vue'
import CoupleRecordsPage from '../couple-records/CoupleRecordsPage.vue'
import CoupleAlbumPage from '../couple-album/CoupleAlbumPage.vue'
import CoupleLedgerPage from '../couple-ledger/CoupleLedgerPage.vue'
import CoupleAnnualReviewPage from '../couple-review/CoupleAnnualReviewPage.vue'
import CoupleWhisperPage from '../couple-whisper/CoupleWhisperPage.vue'
import { queryRelationshipApi } from '../love-records/api/loveRecords'

const previewMode = new URLSearchParams(window.location.search).get('preview')
const couplePreviewViews = ['couple', 'kitchen', 'footprints', 'records', 'album', 'ledger', 'review', 'whisper']
const isCouplePreview = import.meta.env.DEV && couplePreviewViews.includes(previewMode)
const isBindingPreview = import.meta.env.DEV && previewMode === 'bind'
const relationshipState = ref(isCouplePreview ? 'bound' : isBindingPreview ? 'unbound' : 'checking')
const relationship = ref(null)
const relationshipError = ref('')
const coupleView = ref(['kitchen', 'footprints', 'records', 'album', 'ledger', 'review', 'whisper'].includes(previewMode) ? previewMode : 'home')
const albumRecordId = ref(null)
const albumBackView = ref('home')

async function checkRelationship() {
  relationshipState.value = 'checking'
  relationshipError.value = ''
  try {
    relationship.value = await queryRelationshipApi()
    relationshipState.value = relationship.value ? 'bound' : 'unbound'
    if (!relationship.value) coupleView.value = 'home'
  } catch (error) {
    relationshipState.value = 'error'
    relationshipError.value = error instanceof Error ? error.message : '网络异常，请稍后重试'
  }
}

function handleRelationshipBound(value) {
  relationship.value = value
  relationshipState.value = 'bound'
  coupleView.value = 'home'
}

function openCoupleModule(moduleId) {
  if (moduleId === 'album') {
    albumRecordId.value = null
    albumBackView.value = 'home'
    coupleView.value = 'album'
    return
  }
  if (['footprints', 'records', 'ledger', 'kitchen', 'review', 'whisper'].includes(moduleId)) coupleView.value = moduleId
}

function returnHome() {
  coupleView.value = 'home'
}

function openAlbum(recordId) {
  albumRecordId.value = recordId
  albumBackView.value = 'records'
  coupleView.value = 'album'
}

function closeAlbum() { coupleView.value = albumBackView.value }

onMounted(() => {
  if (!isCouplePreview && !isBindingPreview) void checkRelationship()
})
</script>

<style scoped>
.dashboard-shell{min-height:100vh}.relationship-gate{min-height:100vh;display:grid;place-content:center;justify-items:center;padding:28px;color:#6b4051;background:radial-gradient(circle at 50% 30%,#ffe0ea,transparent 34%),#fff7f9;text-align:center}.gate-mark{position:relative;display:grid;place-items:center;width:78px;height:68px;border:3px solid #ed83a1;border-radius:48%;color:#ed668d;background:#fff;font-size:26px;box-shadow:0 18px 40px rgba(202,88,123,.14)}.gate-mark i:before,.gate-mark i:after{content:"";position:absolute;z-index:-1;top:-17px;width:25px;height:29px;border:3px solid #ed83a1;background:#fff}.gate-mark i:before{left:5px;border-radius:16px 3px;transform:rotate(24deg)}.gate-mark i:after{right:5px;border-radius:3px 16px;transform:rotate(-24deg)}.relationship-gate h1{margin:24px 0 7px;font-size:24px}.relationship-gate p{margin:0;color:#a37c89}.loading-line{width:220px;height:5px;margin-top:24px;overflow:hidden;border-radius:99px;background:#f5dce4}.loading-line i{display:block;width:42%;height:100%;border-radius:inherit;background:linear-gradient(90deg,#ff9db5,#ec668c);animation:loading 1.1s ease-in-out infinite}.error-gate button{margin-top:20px;padding:10px 16px;border:0;border-radius:12px;color:#fff;background:#ec6c8f;cursor:pointer}@keyframes loading{from{transform:translateX(-110%)}to{transform:translateX(340%)}}
</style>
