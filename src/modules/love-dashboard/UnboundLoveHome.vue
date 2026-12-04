<template>
  <div class="solo-home">
    <div class="ambient" aria-hidden="true">
      <span class="glow glow-cyan"></span>
      <span class="glow glow-blue"></span>
      <span class="glow glow-violet"></span>
      <span class="scan-line"></span>
    </div>

    <header class="topbar">
      <button class="brand" type="button" aria-label="返回首页" @click="activeFeature = null">
        <span class="brand-mark"><i></i><i></i></span>
        <span>DIARY<span>//</span>LOVE</span>
      </button>

      <div class="topbar-meta">
        <span class="system-state"><i></i> SOLO SPACE</span>
        <span class="today">{{ todayLabel }}</span>
        <button v-if="relationshipBound" class="enter-couple-top" type="button" @click="emit('enter-couple')">进入情侣空间</button>
      </div>
    </header>

    <main class="home-content">
      <section class="hero glass-panel">
        <div class="hero-copy">
          <p class="eyebrow"><span>PERSONAL EMOTION OS</span><b>未绑定</b></p>
          <h1>一个人，也值得<br><em>被认真记录。</em></h1>
          <p class="hero-description">
            这里是只属于你的情感空间。记录日常、感受情绪，等合适的人出现时，再决定与谁共享。
          </p>

          <div class="hero-actions">
            <button class="bind-button" type="button" @click="handlePrimaryAction">
              <span class="button-aura"></span>
              <span class="link-symbol">⌁</span>
              {{ relationshipBound ? '进入情侣空间' : '绑定情侣关系' }}
            </button>
            <button class="ghost-button" type="button" @click="openFeature('journal')">
              先记录今天
            </button>
          </div>

          <p class="privacy-note"><span>◇</span> 所有个人内容默认仅自己可见</p>
        </div>

        <div class="hero-visual" aria-hidden="true">
          <div class="orbit orbit-outer"><i></i></div>
          <div class="orbit orbit-middle"><i></i><i></i></div>
          <div class="orbit orbit-inner"></div>
          <div class="core">
            <span>01</span>
            <small>SELF</small>
          </div>
          <span class="coordinate coordinate-a">34.208°</span>
          <span class="coordinate coordinate-b">MEMORY NODE</span>
        </div>

        <div class="hero-stats">
          <article>
            <span>连续记录</span>
            <strong>{{ streakDays }}<small>天</small></strong>
          </article>
          <article>
            <span>私密片段</span>
            <strong>{{ journalEntries.length + memoryPreviews.length }}<small>条</small></strong>
          </article>
          <article>
            <span>今日心情</span>
            <strong class="mood-stat">{{ latestMood.label }}</strong>
          </article>
        </div>
      </section>

      <section class="features-section">
        <div class="section-heading">
          <div>
            <p>YOUR PRIVATE MODULES</p>
            <h2>先从自己的生活开始</h2>
          </div>
          <span>数据仅在当前设备预览</span>
        </div>

        <div class="feature-grid">
          <button
            v-for="feature in features"
            :key="feature.id"
            class="feature-card glass-panel"
            :class="`feature-${feature.id}`"
            type="button"
            @click="openFeature(feature.id)"
          >
            <span class="feature-index">{{ feature.index }}</span>
            <span class="feature-icon" aria-hidden="true">{{ feature.icon }}</span>
            <span class="feature-copy">
              <small>{{ feature.eyebrow }}</small>
              <strong>{{ feature.title }}</strong>
              <span>{{ feature.description }}</span>
            </span>
            <span class="feature-status">{{ featureStatus(feature.id) }}</span>
          </button>
        </div>
      </section>

      <section class="signal-strip glass-panel">
        <span class="signal-icon">✦</span>
        <div>
          <small>DAILY SIGNAL</small>
          <p>“今天的感受不需要被评判，只需要被看见。”</p>
        </div>
        <span class="signal-time">{{ currentTime }}</span>
      </section>
    </main>

    <footer>
      <span>DIARY LOVE / PERSONAL SPACE</span>
      <span>PRIVATE BY DEFAULT · ENCRYPTED IN TRANSIT</span>
    </footer>

    <dialog ref="bindDialog" class="modal bind-modal" @click="handleDialogBackdrop($event, bindDialog)">
      <div class="modal-shell">
        <button class="modal-close" type="button" aria-label="关闭" @click="bindDialog?.close()">×</button>
        <div class="modal-heading">
          <span class="modal-symbol">⌁</span>
          <p>PAIRING PROTOCOL</p>
          <h2>连接你们的共同空间</h2>
          <span>绑定后仍由你决定哪些内容可以共享。</span>
        </div>

        <div class="mode-tabs" role="tablist" aria-label="绑定方式">
          <button type="button" :class="{ active: bindMode === 'invite' }" @click="bindMode = 'invite'">发起邀请</button>
          <button type="button" :class="{ active: bindMode === 'join' }" @click="bindMode = 'join'">输入邀请码</button>
        </div>

        <div v-if="bindMode === 'invite'" class="bind-content">
          <p>生成一枚 24 小时有效的邀请码，发送给你的另一半。</p>
          <div class="invite-code" :class="{ generated: inviteCode }">
            <span>{{ inviteCode || '••••••' }}</span>
            <button v-if="inviteCode" type="button" @click="copyInviteCode">{{ copied ? '已复制' : '复制' }}</button>
          </div>
          <button class="modal-primary" type="button" @click="generateInviteCode">
            {{ inviteCode ? '重新生成邀请码' : '生成邀请码' }}
          </button>
        </div>

        <form v-else class="bind-content" @submit.prevent="submitJoinCode">
          <label for="join-code">输入对方发来的 6 位邀请码</label>
          <input
            id="join-code"
            v-model="joinCode"
            maxlength="6"
            inputmode="numeric"
            autocomplete="one-time-code"
            placeholder="000000"
          >
          <button class="modal-primary" type="submit" :disabled="joinCode.length !== 6">验证邀请码</button>
        </form>

        <p v-if="bindNotice" class="bind-notice">{{ bindNotice }}</p>
      </div>
    </dialog>

    <dialog ref="featureDialog" class="modal feature-modal" @click="handleDialogBackdrop($event, featureDialog)">
      <div class="modal-shell feature-shell">
        <button class="modal-close" type="button" aria-label="关闭" @click="featureDialog?.close()">×</button>

        <template v-if="activeFeature === 'journal'">
          <FeatureHeading code="01 / JOURNAL" title="记录此刻" description="写下今天最想留住的一件事。" />
          <form class="workspace-form" @submit.prevent="saveJournal">
            <div class="mood-picker">
              <button
                v-for="mood in moods"
                :key="mood.value"
                type="button"
                :class="{ active: journalDraft.mood === mood.value }"
                @click="journalDraft.mood = mood.value"
              >{{ mood.icon }} <span>{{ mood.label }}</span></button>
            </div>
            <input v-model="journalDraft.title" maxlength="40" placeholder="给今天一个标题">
            <textarea v-model="journalDraft.content" rows="6" maxlength="500" placeholder="此刻发生了什么？你有什么感受？"></textarea>
            <div class="form-footer"><span>{{ journalDraft.content.length }}/500</span><button type="submit">保存私密记录</button></div>
          </form>
          <div v-if="journalEntries.length" class="mini-list">
            <article v-for="entry in journalEntries.slice(0, 3)" :key="entry.id">
              <span>{{ moodByValue(entry.mood).icon }}</span><div><strong>{{ entry.title }}</strong><small>{{ entry.date }}</small></div>
            </article>
          </div>
        </template>

        <template v-else-if="activeFeature === 'mood'">
          <FeatureHeading code="02 / MOOD PULSE" title="情绪脉冲" description="不用解释，先标记你此刻的状态。" />
          <div class="pulse-board">
            <div class="pulse-chart" aria-label="最近心情趋势">
              <i v-for="(point, index) in moodPoints" :key="index" :style="{ height: `${point}%` }"></i>
            </div>
            <p>{{ latestMood.icon }} 当前状态：<strong>{{ latestMood.label }}</strong></p>
          </div>
          <div class="mood-picker mood-picker-large">
            <button v-for="mood in moods" :key="mood.value" type="button" @click="saveMood(mood.value)">{{ mood.icon }}<span>{{ mood.label }}</span></button>
          </div>
        </template>

        <template v-else-if="activeFeature === 'memories'">
          <FeatureHeading code="03 / PRIVATE VAULT" title="私密片段" description="照片只在当前页面预览，不会自动共享。" />
          <label class="upload-zone">
            <input type="file" accept="image/*" multiple @change="handleMemoryFiles">
            <span>＋</span><strong>选择照片</strong><small>支持 JPG、PNG、WebP</small>
          </label>
          <div v-if="memoryPreviews.length" class="memory-grid">
            <figure v-for="memory in memoryPreviews" :key="memory.id"><img :src="memory.url" :alt="memory.name"><figcaption>{{ memory.name }}</figcaption></figure>
          </div>
        </template>

        <template v-else-if="activeFeature === 'wishes'">
          <FeatureHeading code="04 / WISH LIST" title="未来清单" description="想做的事，可以先为自己写下。" />
          <form class="inline-form single" @submit.prevent="saveWish">
            <input v-model="wishDraft" maxlength="60" placeholder="下一件想完成的小事" required>
            <button type="submit">加入清单</button>
          </form>
          <div class="wish-list">
            <label v-for="wish in wishes" :key="wish.id" :class="{ done: wish.done }">
              <input v-model="wish.done" type="checkbox" @change="persistData">
              <span></span><strong>{{ wish.text }}</strong>
            </label>
            <p v-if="!wishes.length" class="empty-copy">清单还是空的，写下一个最近想实现的愿望吧。</p>
          </div>
        </template>

        <template v-else-if="activeFeature === 'bills'">
          <FeatureHeading code="05 / PERSONAL LEDGER" title="账单记录" description="记下个人收支，了解自己的消费节奏。" />
          <form class="inline-form" @submit.prevent="saveBill">
            <input v-model="billDraft.title" maxlength="30" placeholder="账单名称" required>
            <input v-model.number="billDraft.amount" min="0.01" step="0.01" type="number" placeholder="金额" required>
            <button type="submit">记一笔</button>
          </form>
          <div class="data-list">
            <article v-for="bill in bills.slice(0, 6)" :key="bill.id"><span>¥</span><div><strong>{{ bill.title }}</strong><small>{{ bill.date }}</small></div><b>¥{{ Number(bill.amount).toFixed(2) }}</b></article>
            <p v-if="!bills.length" class="empty-copy">还没有账单，从记录今天的第一笔消费开始。</p>
          </div>
        </template>

        <template v-else-if="activeFeature === 'exercise'">
          <FeatureHeading code="06 / TRAINING PLAN" title="锻炼计划" description="安排下一次训练，让坚持变得看得见。" />
          <form class="inline-form" @submit.prevent="saveExercise">
            <input v-model="exerciseDraft.name" maxlength="30" placeholder="训练项目" required>
            <input v-model.number="exerciseDraft.minutes" min="5" max="300" step="5" type="number" placeholder="分钟" required>
            <button type="submit">加入计划</button>
          </form>
          <div class="wish-list exercise-list">
            <label v-for="item in exercises" :key="item.id" :class="{ done: item.done }">
              <input v-model="item.done" type="checkbox" @change="persistData">
              <span></span><strong>{{ item.name }}</strong><small>{{ item.minutes }} 分钟</small>
            </label>
            <p v-if="!exercises.length" class="empty-copy">计划还是空的，先安排一次轻量锻炼吧。</p>
          </div>
        </template>
      </div>
    </dialog>

    <Transition name="toast">
      <div v-if="toast" class="toast-message"><span>✓</span>{{ toast }}</div>
    </Transition>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import FeatureHeading from './FeatureHeading.vue'

const props = defineProps({ relationshipBound: { type: Boolean, default: false } })
const emit = defineEmits(['enter-couple'])

const STORAGE_KEY = 'diary-love-solo-home'
const bindDialog = ref(null)
const featureDialog = ref(null)
const activeFeature = ref(null)
const bindMode = ref('invite')
const inviteCode = ref('')
const copied = ref(false)
const joinCode = ref('')
const bindNotice = ref('')
const toast = ref('')
const currentTime = ref('')
const journalEntries = ref([])
const moodHistory = ref([])
const memoryPreviews = ref([])
const wishes = ref([])
const bills = ref([])
const exercises = ref([])
const wishDraft = ref('')
let clockTimer = 0
let toastTimer = 0

const journalDraft = reactive({ mood: 'calm', title: '', content: '' })
const billDraft = reactive({ title: '', amount: null })
const exerciseDraft = reactive({ name: '', minutes: 30 })

const moods = [
  { value: 'bright', icon: '◉', label: '明亮', score: 84 },
  { value: 'calm', icon: '◌', label: '平静', score: 68 },
  { value: 'tired', icon: '◐', label: '疲惫', score: 42 },
  { value: 'low', icon: '◍', label: '低落', score: 24 },
]

const features = [
  { id: 'journal', index: '01', icon: '✦', eyebrow: 'PRIVATE JOURNAL', title: '今日记录', description: '写下只属于你的此刻' },
  { id: 'mood', index: '02', icon: '⌁', eyebrow: 'MOOD PULSE', title: '情绪脉冲', description: '观察最近的情绪变化' },
  { id: 'memories', index: '03', icon: '▣', eyebrow: 'PRIVATE VAULT', title: '私密片段', description: '收藏照片与生活碎片' },
  { id: 'wishes', index: '04', icon: '✓', eyebrow: 'WISH LIST', title: '未来清单', description: '先为自己完成一些愿望' },
  { id: 'bills', index: '05', icon: '¥', eyebrow: 'PERSONAL LEDGER', title: '账单记录', description: '记录个人收支与消费' },
  { id: 'exercise', index: '06', icon: '◈', eyebrow: 'TRAINING PLAN', title: '锻炼计划', description: '安排训练并跟踪完成情况' },
]

const todayLabel = new Intl.DateTimeFormat('zh-CN', { month: '2-digit', day: '2-digit', weekday: 'short' }).format(new Date())
const latestMood = computed(() => moodByValue(moodHistory.value.at(-1)?.mood || journalEntries.value.at(0)?.mood || 'calm'))
const streakDays = computed(() => Math.min(new Set(journalEntries.value.map((entry) => entry.date)).size, 99))
const moodPoints = computed(() => {
  const points = moodHistory.value.slice(-12).map((item) => moodByValue(item.mood).score)
  return points.length ? points : [48, 62, 56, 73, 67, 82, 68]
})

function moodByValue(value) {
  return moods.find((mood) => mood.value === value) || moods[1]
}

function updateClock() {
  currentTime.value = new Intl.DateTimeFormat('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date())
}

function openBindDialog() {
  bindNotice.value = ''
  bindDialog.value?.showModal()
}

function handlePrimaryAction() {
  if (props.relationshipBound) emit('enter-couple')
  else openBindDialog()
}

function openFeature(id) {
  activeFeature.value = id
  featureDialog.value?.showModal()
}

function handleDialogBackdrop(event, dialog) {
  if (event.target === dialog) dialog?.close()
}

function generateInviteCode() {
  inviteCode.value = String(Math.floor(100000 + Math.random() * 900000))
  copied.value = false
  bindNotice.value = '演示邀请码已生成，正式版本将由服务端签发。'
}

async function copyInviteCode() {
  try {
    await navigator.clipboard.writeText(inviteCode.value)
    copied.value = true
  } catch {
    bindNotice.value = `邀请码：${inviteCode.value}`
  }
}

function submitJoinCode() {
  bindNotice.value = '当前为界面预览，关系验证将在后端接口接入后生效。'
}

function saveJournal() {
  if (!journalDraft.title.trim() || !journalDraft.content.trim()) {
    showToast('请先写下标题和内容')
    return
  }
  journalEntries.value.unshift({
    id: Date.now(),
    mood: journalDraft.mood,
    title: journalDraft.title.trim(),
    content: journalDraft.content.trim(),
    date: new Date().toLocaleDateString('zh-CN'),
  })
  journalDraft.title = ''
  journalDraft.content = ''
  persistData()
  showToast('已保存为私密记录')
}

function saveMood(mood) {
  moodHistory.value.push({ mood, time: Date.now() })
  persistData()
  showToast(`已记录：${moodByValue(mood).label}`)
}

function handleMemoryFiles(event) {
  const files = [...(event.target.files || [])].slice(0, 8)
  files.forEach((file) => memoryPreviews.value.push({ id: `${file.name}-${file.lastModified}`, name: file.name, url: URL.createObjectURL(file) }))
  showToast(`已加入 ${files.length} 张本地预览`)
  event.target.value = ''
}

function saveWish() {
  wishes.value.unshift({ id: Date.now(), text: wishDraft.value.trim(), done: false })
  wishDraft.value = ''
  persistData()
  showToast('已加入未来清单')
}

function saveBill() {
  bills.value.unshift({ id: Date.now(), title: billDraft.title.trim(), amount: Number(billDraft.amount), date: new Date().toLocaleDateString('zh-CN') })
  billDraft.title = ''
  billDraft.amount = null
  persistData()
  showToast('账单已记录')
}

function saveExercise() {
  exercises.value.unshift({ id: Date.now(), name: exerciseDraft.name.trim(), minutes: Number(exerciseDraft.minutes), done: false })
  exerciseDraft.name = ''
  exerciseDraft.minutes = 30
  persistData()
  showToast('锻炼计划已添加')
}

function featureStatus(id) {
  if (id === 'journal') return `${journalEntries.value.length} 条`
  if (id === 'mood') return latestMood.value.label
  if (id === 'memories') return `${memoryPreviews.value.length} 张`
  if (id === 'wishes') return `${wishes.value.filter((wish) => !wish.done).length} 项`
  if (id === 'bills') return `¥${bills.value.reduce((sum, bill) => sum + Number(bill.amount || 0), 0).toFixed(0)}`
  return `${exercises.value.filter((item) => !item.done).length} 项`
}

function persistData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({
    journalEntries: journalEntries.value,
    moodHistory: moodHistory.value,
    wishes: wishes.value,
    bills: bills.value,
    exercises: exercises.value,
  }))
}

function restoreData() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
    journalEntries.value = Array.isArray(data.journalEntries) ? data.journalEntries : []
    moodHistory.value = Array.isArray(data.moodHistory) ? data.moodHistory : []
    wishes.value = Array.isArray(data.wishes) ? data.wishes : []
    bills.value = Array.isArray(data.bills) ? data.bills : []
    exercises.value = Array.isArray(data.exercises) ? data.exercises : []
  } catch {
    localStorage.removeItem(STORAGE_KEY)
  }
}

function showToast(message) {
  toast.value = message
  window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => { toast.value = '' }, 2400)
}

onMounted(() => {
  restoreData()
  updateClock()
  clockTimer = window.setInterval(updateClock, 30000)
})

onBeforeUnmount(() => {
  window.clearInterval(clockTimer)
  window.clearTimeout(toastTimer)
  memoryPreviews.value.forEach((memory) => URL.revokeObjectURL(memory.url))
})
</script>

<style scoped>
.solo-home {
  --bg: #06080d;
  --panel: rgba(12, 18, 27, 0.64);
  --line: rgba(153, 246, 255, 0.15);
  --cyan: #66f6ff;
  --blue: #4e8fff;
  --muted: #84919f;
  position: relative;
  width: 100%;
  height: 100vh;
  height: 100dvh;
  overflow: hidden;
  color: #eefcff;
  background: var(--bg);
  font-family: Inter, 'DM Sans', system-ui, sans-serif;
}

button, input, textarea { font: inherit; }
button { color: inherit; }

.ambient { position: fixed; inset: 0; overflow: hidden; pointer-events: none; background: linear-gradient(180deg, #070a10 0%, #05070b 100%); }
.ambient::before { content: ''; position: absolute; inset: 0; opacity: .36; background-image: linear-gradient(rgba(87, 227, 255, .055) 1px, transparent 1px), linear-gradient(90deg, rgba(87, 227, 255, .055) 1px, transparent 1px); background-size: 52px 52px; mask-image: linear-gradient(to bottom, black 0%, transparent 84%); }
.ambient::after { content: ''; position: absolute; inset: 0; background: radial-gradient(circle at 50% 0%, transparent, rgba(1, 3, 7, .78) 78%); }
.glow { position: absolute; border-radius: 50%; filter: blur(100px); opacity: .18; animation: drift 16s ease-in-out infinite alternate; }
.glow-cyan { width: 42rem; height: 28rem; left: 18%; top: -15rem; background: #00eaff; }
.glow-blue { width: 34rem; height: 34rem; right: -12rem; top: 22%; background: #185cff; animation-delay: -6s; }
.glow-violet { width: 28rem; height: 28rem; left: -12rem; bottom: -10rem; background: #6028ff; animation-delay: -10s; }
.scan-line { position: absolute; left: 0; right: 0; top: -20%; height: 18rem; opacity: .05; background: linear-gradient(transparent, var(--cyan), transparent); animation: scan 12s linear infinite; }

.topbar, .home-content, footer { position: relative; z-index: 1; }
.topbar { width: min(1180px, calc(100% - 48px)); height: 58px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid rgba(255,255,255,.07); }
.brand { display: flex; align-items: center; gap: 12px; border: 0; background: none; cursor: pointer; font-weight: 800; font-size: 15px; letter-spacing: .16em; }
.brand > span:last-child span { color: var(--cyan); }
.brand-mark { position: relative; width: 31px; height: 31px; display: grid; place-items: center; transform: rotate(45deg); border: 1px solid rgba(102,246,255,.65); box-shadow: inset 0 0 14px rgba(102,246,255,.16), 0 0 18px rgba(102,246,255,.12); }
.brand-mark i { position: absolute; width: 12px; height: 1px; background: var(--cyan); }
.brand-mark i:last-child { transform: rotate(90deg); }
.topbar-meta { display: flex; align-items: center; gap: 20px; color: #75838f; font: 600 12px/1 ui-monospace, monospace; letter-spacing: .12em; }
.enter-couple-top { height: 30px; padding: 0 10px; color: var(--cyan); border: 1px solid rgba(102,246,255,.26); border-radius: 4px; background: rgba(102,246,255,.05); cursor: pointer; font: 700 10px/1 inherit; letter-spacing: .06em; }
.enter-couple-top:hover { border-color: rgba(102,246,255,.55); background: rgba(102,246,255,.1); }
.system-state { display: flex; align-items: center; gap: 8px; color: #9fb0ba; }
.system-state i { width: 6px; height: 6px; border-radius: 50%; background: var(--cyan); box-shadow: 0 0 10px var(--cyan); animation: pulse 2s infinite; }

.home-content { width: min(1180px, calc(100% - 48px)); height: calc(100dvh - 90px); margin: 0 auto; padding: 12px 0; display: grid; grid-template-rows: minmax(300px, 1.08fr) minmax(240px, .92fr) 50px; gap: 12px; }
.glass-panel { background: rgba(10, 16, 24, .68); border: 1px solid rgba(203, 251, 255, .12); box-shadow: inset 0 1px 0 rgba(255,255,255,.06), 0 24px 70px rgba(0,0,0,.32); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); }
@supports not (backdrop-filter: blur(1px)) { .glass-panel, .modal-shell { background: #0c121b; } }

.hero { position: relative; min-height: 0; display: grid; grid-template-columns: 1.18fr .82fr; padding: 24px 34px 58px; overflow: hidden; border-radius: 4px 28px 4px 28px; }
.hero::before { content: ''; position: absolute; inset: 0; pointer-events: none; background: linear-gradient(120deg, rgba(102,246,255,.06), transparent 34%, transparent 70%, rgba(78,143,255,.06)); }
.hero-copy { position: relative; z-index: 2; align-self: center; max-width: 620px; }
.eyebrow { display: flex; align-items: center; gap: 12px; margin: 0 0 10px; color: var(--cyan); font: 700 10px/1 ui-monospace, monospace; letter-spacing: .18em; }
.eyebrow b { padding: 5px 8px; color: #8d9ba7; font-weight: 600; letter-spacing: .08em; border: 1px solid rgba(255,255,255,.1); background: rgba(255,255,255,.03); }
.hero h1 { margin: 0; font-size: clamp(34px, 4vw, 52px); line-height: 1.04; letter-spacing: -.05em; font-weight: 620; }
.hero h1 em { color: transparent; font-style: normal; background: linear-gradient(90deg, #f7ffff, var(--cyan) 75%); background-clip: text; -webkit-background-clip: text; text-shadow: 0 0 34px rgba(102,246,255,.11); }
.hero-description { max-width: 550px; margin: 12px 0 15px; color: #99a8b3; font-size: 14px; line-height: 1.55; }
.hero-actions { display: flex; flex-wrap: wrap; gap: 10px; }
.bind-button, .ghost-button { min-height: 40px; padding: 0 18px; border-radius: 3px; cursor: pointer; font-weight: 700; font-size: 13px; transition: .25s ease; }
.bind-button { position: relative; isolation: isolate; overflow: hidden; display: inline-flex; align-items: center; gap: 10px; color: #001316; border: 1px solid #a6fbff; background: linear-gradient(120deg, #86f8ff, #4cdbef); box-shadow: 0 0 30px rgba(72,229,244,.2); }
.bind-button:hover { transform: translateY(-2px); box-shadow: 0 0 42px rgba(72,229,244,.35); }
.button-aura { position: absolute; z-index: -1; width: 45px; height: 120px; left: -70px; top: -35px; transform: rotate(25deg); background: rgba(255,255,255,.7); filter: blur(10px); transition: left .5s ease; }
.bind-button:hover .button-aura { left: 120%; }
.link-symbol { font-size: 23px; }
.ghost-button { border: 1px solid rgba(255,255,255,.15); background: rgba(255,255,255,.035); }
.ghost-button:hover { border-color: rgba(102,246,255,.42); color: var(--cyan); background: rgba(102,246,255,.06); }
.privacy-note { display: flex; align-items: center; gap: 7px; margin: 9px 0 0; color: #64727d; font-size: 11px; }
.privacy-note span { color: var(--cyan); }

.hero-visual { position: relative; z-index: 1; min-height: 220px; align-self: center; display: grid; place-items: center; }
.orbit { position: absolute; border: 1px solid rgba(102,246,255,.17); border-radius: 50%; animation: spin 24s linear infinite; }
.orbit::before, .orbit::after { content: ''; position: absolute; left: 50%; top: 50%; background: rgba(102,246,255,.25); }
.orbit::before { width: 100%; height: 1px; transform: translate(-50%,-50%); }
.orbit::after { width: 1px; height: 100%; transform: translate(-50%,-50%); }
.orbit i { position: absolute; width: 7px; height: 7px; border-radius: 50%; background: var(--cyan); box-shadow: 0 0 13px var(--cyan); }
.orbit-outer { width: 230px; height: 230px; border-style: dashed; opacity: .55; }
.orbit-outer i { left: 29px; top: 30px; }
.orbit-middle { width: 172px; height: 172px; animation-direction: reverse; animation-duration: 18s; }
.orbit-middle i:first-child { right: -3px; top: 50%; }
.orbit-middle i:last-child { left: 30px; bottom: 27px; background: var(--blue); box-shadow: 0 0 13px var(--blue); }
.orbit-inner { width: 112px; height: 112px; opacity: .8; }
.core { position: relative; z-index: 2; width: 72px; height: 72px; display: grid; place-content: center; text-align: center; border-radius: 50%; color: var(--cyan); border: 1px solid rgba(102,246,255,.46); background: radial-gradient(circle, rgba(102,246,255,.16), rgba(5,11,16,.9) 70%); box-shadow: 0 0 55px rgba(102,246,255,.2), inset 0 0 28px rgba(102,246,255,.12); }
.core span { font: 300 21px/1 ui-monospace, monospace; }
.core small { margin-top: 7px; font: 700 9px/1 ui-monospace, monospace; letter-spacing: .24em; }
.coordinate { position: absolute; color: #556873; font: 9px/1 ui-monospace, monospace; letter-spacing: .15em; }
.coordinate-a { top: 17px; right: 4px; }
.coordinate-b { bottom: 18px; left: 5px; }

.hero-stats { position: absolute; z-index: 3; left: 34px; right: 34px; bottom: 0; height: 52px; display: flex; border-top: 1px solid rgba(255,255,255,.08); }
.hero-stats article { min-width: 135px; padding: 9px 24px 8px 0; margin-right: 24px; border-right: 1px solid rgba(255,255,255,.08); }
.hero-stats article:last-child { border: 0; }
.hero-stats span { display: block; margin-bottom: 3px; color: #65737e; font-size: 10px; }
.hero-stats strong { color: #dffcff; font: 500 17px/1 ui-monospace, monospace; }
.hero-stats strong small { margin-left: 4px; color: #70808a; font-size: 10px; }
.hero-stats .mood-stat { font-family: inherit; font-size: 15px; }

.features-section { min-height: 0; display: flex; flex-direction: column; padding: 0; }
.section-heading { display: flex; flex: 0 0 auto; align-items: end; justify-content: space-between; margin-bottom: 8px; }
.section-heading p { margin: 0 0 4px; color: var(--cyan); font: 700 9px/1 ui-monospace, monospace; letter-spacing: .2em; }
.section-heading h2 { margin: 0; font-size: clamp(20px, 2vw, 26px); letter-spacing: -.035em; }
.section-heading > span { color: #596872; font-size: 12px; }
.feature-grid { flex: 1; min-height: 0; display: grid; grid-template-columns: repeat(3, 1fr); grid-template-rows: repeat(2, minmax(0, 1fr)); gap: 8px; }
.feature-card { position: relative; min-height: 0; display: grid; grid-template-columns: 38px 1fr; grid-template-rows: 18px 1fr; column-gap: 13px; align-items: center; padding: 12px 16px; text-align: left; border-radius: 3px 16px 3px 16px; cursor: pointer; overflow: hidden; transition: transform .3s cubic-bezier(.16,1,.3,1), border-color .3s, background .3s; }
.feature-card::after { content: ''; position: absolute; width: 140px; height: 140px; right: -70px; bottom: -75px; border: 1px solid rgba(102,246,255,.1); border-radius: 50%; box-shadow: 0 0 0 25px rgba(102,246,255,.025), 0 0 0 52px rgba(102,246,255,.018); transition: .35s ease; }
.feature-card:hover { transform: translateY(-6px); border-color: rgba(102,246,255,.38); background: rgba(14,28,38,.78); }
.feature-card:hover::after { transform: scale(1.16); border-color: rgba(102,246,255,.25); }
.feature-index { grid-column: 1; grid-row: 1; color: #53616b; font: 9px/1 ui-monospace, monospace; }
.feature-icon { grid-column: 1; grid-row: 2; display: grid; place-items: center; width: 36px; height: 36px; margin: 0; color: var(--cyan); font-size: 18px; border: 1px solid rgba(102,246,255,.2); background: rgba(102,246,255,.05); }
.feature-copy { grid-column: 2; grid-row: 2; display: flex; flex-direction: column; }
.feature-copy small { color: #59717d; font: 700 9px/1 ui-monospace, monospace; letter-spacing: .14em; }
.feature-copy strong { margin: 4px 0 2px; font-size: 16px; }
.feature-copy > span { color: #71818c; font-size: 12px; }
.feature-status { position: absolute; right: 14px; top: 12px; color: #60717c; font: 9px/1 ui-monospace, monospace; }

.signal-strip { min-height: 0; display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 13px; margin: 0; padding: 7px 14px; border-radius: 3px 14px 3px 14px; }
.signal-icon { display: grid; place-items: center; width: 34px; height: 34px; color: var(--cyan); border: 1px solid rgba(102,246,255,.2); }
.signal-strip small { color: #56717b; font: 700 9px/1 ui-monospace, monospace; letter-spacing: .18em; }
.signal-strip p { margin: 2px 0 0; color: #acb9c1; font-size: 12px; }
.signal-time { color: #53636e; font: 12px/1 ui-monospace, monospace; }

footer { width: min(1180px, calc(100% - 48px)); height: 32px; margin: 0 auto; display: flex; justify-content: space-between; align-items: center; color: #3f4c55; border-top: 1px solid rgba(255,255,255,.06); font: 8px/1 ui-monospace, monospace; letter-spacing: .12em; }

.modal { width: min(540px, calc(100% - 30px)); max-height: min(86vh, 760px); padding: 0; color: #eaffff; border: 1px solid rgba(164,247,255,.22); border-radius: 4px 28px 4px 28px; background: transparent; box-shadow: 0 30px 100px rgba(0,0,0,.72), 0 0 70px rgba(58,216,236,.08); opacity: 0; transform: scale(.92) translateY(12px); transition: opacity 300ms ease-out, transform 300ms cubic-bezier(.16,1,.3,1), overlay 300ms allow-discrete, display 300ms allow-discrete; }
.modal[open] { opacity: 1; transform: scale(1) translateY(0); }
.modal::backdrop { background: rgba(0,4,8,0); backdrop-filter: blur(0); -webkit-backdrop-filter: blur(0); transition: background 300ms ease-out, backdrop-filter 300ms ease-out, overlay 300ms allow-discrete, display 300ms allow-discrete; }
.modal[open]::backdrop { background: rgba(0,4,8,.78); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); }
@starting-style { .modal[open] { opacity: 0; transform: scale(.92) translateY(12px); } .modal[open]::backdrop { background: rgba(0,4,8,0); backdrop-filter: blur(0); -webkit-backdrop-filter: blur(0); } }
.modal-shell { position: relative; max-height: inherit; overflow-y: auto; padding: 38px; background: rgba(8,15,23,.9); backdrop-filter: blur(22px); -webkit-backdrop-filter: blur(22px); }
.modal-shell::before { content: ''; position: absolute; inset: 0; pointer-events: none; background-image: linear-gradient(rgba(102,246,255,.035) 1px, transparent 1px), linear-gradient(90deg, rgba(102,246,255,.035) 1px, transparent 1px); background-size: 34px 34px; mask-image: linear-gradient(black, transparent); }
.modal-close { position: absolute; z-index: 2; top: 17px; right: 17px; width: 34px; height: 34px; border: 1px solid rgba(255,255,255,.1); background: rgba(255,255,255,.035); cursor: pointer; font-size: 22px; color: #8fa1ab; }
.modal-close:hover { color: var(--cyan); border-color: rgba(102,246,255,.3); }
.modal-heading, .bind-content, .mode-tabs, .feature-heading, .workspace-form, .pulse-board, .mood-picker, .upload-zone, .memory-grid, .inline-form, .wish-list, .mini-list { position: relative; z-index: 1; }
.modal-heading { text-align: center; }
.modal-symbol { display: grid; place-items: center; width: 58px; height: 58px; margin: 0 auto 18px; color: var(--cyan); font-size: 30px; border: 1px solid rgba(102,246,255,.32); box-shadow: inset 0 0 22px rgba(102,246,255,.09), 0 0 30px rgba(102,246,255,.08); }
.modal-heading p, .feature-heading p { margin: 0 0 8px; color: var(--cyan); font: 700 9px/1 ui-monospace, monospace; letter-spacing: .22em; }
.modal-heading h2, .feature-heading h2 { margin: 0; font-size: 27px; letter-spacing: -.035em; }
.modal-heading > span:last-child, .feature-heading > span { display: block; margin-top: 10px; color: #84949f; font-size: 14px; }
.mode-tabs { display: grid; grid-template-columns: 1fr 1fr; margin: 28px 0 24px; padding: 4px; background: rgba(255,255,255,.035); border: 1px solid rgba(255,255,255,.07); }
.mode-tabs button { height: 42px; border: 0; background: transparent; color: #71808a; cursor: pointer; font-size: 13px; }
.mode-tabs button.active { color: #dfffff; background: rgba(102,246,255,.09); box-shadow: inset 0 -1px var(--cyan); }
.bind-content > p { color: #84949f; font-size: 14px; line-height: 1.7; }
.invite-code { height: 70px; display: flex; align-items: center; justify-content: center; gap: 18px; margin: 18px 0; border: 1px dashed rgba(102,246,255,.2); background: rgba(0,0,0,.18); }
.invite-code span { color: #50626e; font: 500 27px/1 ui-monospace, monospace; letter-spacing: .28em; }
.invite-code.generated span { color: var(--cyan); text-shadow: 0 0 18px rgba(102,246,255,.25); }
.invite-code button { border: 0; color: var(--cyan); background: none; cursor: pointer; }
.modal-primary, .form-footer button, .inline-form button { width: 100%; height: 48px; border: 1px solid #8cf8ff; color: #001316; background: linear-gradient(110deg, #8cf8ff, #52d9e8); cursor: pointer; font-weight: 750; }
.modal-primary:disabled { opacity: .35; cursor: not-allowed; }
.bind-content label { display: block; margin-bottom: 10px; color: #84949f; font-size: 13px; }
.bind-content input, .workspace-form input, .workspace-form textarea, .inline-form input { width: 100%; color: #efffff; border: 1px solid rgba(255,255,255,.1); outline: 0; background: rgba(255,255,255,.035); transition: border-color .2s; }
.bind-content input:focus, .workspace-form input:focus, .workspace-form textarea:focus, .inline-form input:focus { border-color: rgba(102,246,255,.5); }
.bind-content input { height: 64px; margin-bottom: 16px; padding: 0 16px; text-align: center; font: 500 24px/1 ui-monospace, monospace; letter-spacing: .3em; }
.bind-notice { position: relative; z-index: 1; margin: 15px 0 0; text-align: center; color: #7feaf1; font-size: 12px; }

.feature-modal { width: min(720px, calc(100% - 30px)); }
.feature-shell { min-height: 470px; }
.feature-heading { margin-bottom: 28px; padding-right: 44px; }
.workspace-form { display: grid; gap: 13px; }
.workspace-form input, .workspace-form textarea { padding: 14px; resize: vertical; }
.mood-picker { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
.mood-picker button { min-height: 48px; border: 1px solid rgba(255,255,255,.09); background: rgba(255,255,255,.03); color: #91a0aa; cursor: pointer; }
.mood-picker button span { margin-left: 5px; font-size: 12px; }
.mood-picker button:hover, .mood-picker button.active { color: var(--cyan); border-color: rgba(102,246,255,.42); background: rgba(102,246,255,.07); }
.form-footer { display: flex; justify-content: space-between; align-items: center; color: #64747e; font-size: 11px; }
.form-footer button { width: auto; min-width: 154px; padding: 0 20px; }
.mini-list { margin-top: 20px; border-top: 1px solid rgba(255,255,255,.07); }
.mini-list article { display: flex; align-items: center; gap: 12px; padding: 13px 0; border-bottom: 1px solid rgba(255,255,255,.06); }
.mini-list article > span { color: var(--cyan); }
.mini-list div { display: flex; flex-direction: column; gap: 2px; }
.mini-list small { color: #63727c; }
.pulse-board { padding: 22px; margin-bottom: 18px; border: 1px solid rgba(255,255,255,.08); background: rgba(0,0,0,.15); }
.pulse-chart { height: 150px; display: flex; align-items: end; gap: 8px; border-bottom: 1px solid rgba(102,246,255,.16); background-image: linear-gradient(rgba(102,246,255,.05) 1px, transparent 1px); background-size: 100% 30px; }
.pulse-chart i { flex: 1; min-height: 12%; background: linear-gradient(to top, rgba(78,143,255,.25), var(--cyan)); box-shadow: 0 0 12px rgba(102,246,255,.12); transition: height .4s ease; }
.pulse-board p { margin: 16px 0 0; color: #84949e; }
.pulse-board strong { color: var(--cyan); }
.mood-picker-large button { min-height: 68px; display: flex; flex-direction: column; justify-content: center; gap: 5px; }
.upload-zone { min-height: 148px; display: flex; flex-direction: column; align-items: center; justify-content: center; border: 1px dashed rgba(102,246,255,.26); background: rgba(102,246,255,.025); cursor: pointer; }
.upload-zone input { display: none; }
.upload-zone > span { color: var(--cyan); font-size: 30px; }
.upload-zone strong { margin: 5px 0; }
.upload-zone small { color: #667680; }
.memory-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-top: 16px; }
.memory-grid figure { min-width: 0; margin: 0; }
.memory-grid img { width: 100%; aspect-ratio: 1; display: block; object-fit: cover; border: 1px solid rgba(255,255,255,.1); }
.memory-grid figcaption { overflow: hidden; margin-top: 5px; color: #667680; font-size: 10px; text-overflow: ellipsis; white-space: nowrap; }
.inline-form { display: grid; grid-template-columns: 1.2fr .8fr auto; gap: 8px; }
.inline-form.single { grid-template-columns: 1fr auto; }
.inline-form input { min-width: 0; height: 47px; padding: 0 13px; }
.inline-form button { width: auto; padding: 0 18px; }
.wish-list { margin-top: 22px; }
.wish-list label { display: flex; align-items: center; gap: 12px; padding: 15px 0; border-bottom: 1px solid rgba(255,255,255,.07); cursor: pointer; }
.wish-list input { display: none; }
.wish-list label > span { width: 18px; height: 18px; border: 1px solid #50616c; }
.wish-list label.done > span { border-color: var(--cyan); background: var(--cyan); box-shadow: inset 0 0 0 4px #0c151d; }
.wish-list label.done strong { color: #53616a; text-decoration: line-through; }
.exercise-list label small { margin-left: auto; color: #667680; font-size: 11px; }
.data-list { margin-top: 18px; }
.data-list article { display: grid; grid-template-columns: 34px 1fr auto; align-items: center; gap: 11px; padding: 12px 0; border-bottom: 1px solid rgba(255,255,255,.07); }
.data-list article > span { display: grid; place-items: center; width: 30px; height: 30px; color: var(--cyan); border: 1px solid rgba(102,246,255,.2); }
.data-list article div { display: grid; gap: 3px; }
.data-list article small { color: #667680; font-size: 10px; }
.data-list article b { color: #dffcff; font: 600 12px/1 ui-monospace, monospace; }
.empty-copy { padding: 34px 0; text-align: center; color: #5d6c75; font-size: 13px; }

.toast-message { position: fixed; z-index: 20; left: 50%; bottom: 32px; display: flex; align-items: center; gap: 9px; padding: 12px 18px; color: #dfffff; border: 1px solid rgba(102,246,255,.25); background: rgba(7,17,24,.9); box-shadow: 0 15px 40px rgba(0,0,0,.4); backdrop-filter: blur(14px); transform: translateX(-50%); font-size: 13px; }
.toast-message span { color: var(--cyan); }
.toast-enter-active, .toast-leave-active { transition: .25s ease; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translate(-50%, 12px); }

@keyframes spin { to { transform: rotate(360deg); } }
@keyframes drift { to { transform: translate3d(70px, 40px, 0) scale(1.1); } }
@keyframes scan { to { transform: translateY(150vh); } }
@keyframes pulse { 50% { opacity: .35; box-shadow: 0 0 3px var(--cyan); } }

@media (max-width: 900px) {
  .hero { grid-template-columns: 1fr; }
  .hero-visual { position: absolute; width: 280px; height: 280px; right: -70px; top: 12px; opacity: .32; }
  .hero-copy { max-width: 650px; }
  .feature-grid { grid-template-columns: repeat(3, 1fr); }
}

@media (max-width: 620px) {
  .topbar, .home-content, footer { width: min(100% - 28px, 1180px); }
  .topbar { height: 54px; }
  .brand { font-size: 12px; }
  .brand-mark { width: 27px; height: 27px; }
  .today { display: none; }
  .home-content { height: calc(100dvh - 54px); padding: 8px 0; grid-template-rows: minmax(250px, .95fr) minmax(240px, 1.05fr) 42px; gap: 8px; }
  .hero { padding: 18px 18px 50px; border-radius: 3px 20px 3px 20px; }
  .hero h1 { font-size: clamp(29px, 10vw, 36px); }
  .hero-description { margin: 8px 0 10px; font-size: 12px; line-height: 1.4; }
  .hero-actions { gap: 7px; }
  .hero-actions button { flex: 1; min-width: 0; padding: 0 9px; justify-content: center; }
  .privacy-note { margin-top: 7px; }
  .hero-visual { display: none; }
  .hero-stats { left: 18px; right: 18px; height: 44px; }
  .hero-stats article { min-width: 0; flex: 1; margin-right: 10px; padding: 7px 10px 6px 0; }
  .hero-stats strong { font-size: 15px; }
  .section-heading > span { display: none; }
  .section-heading p { display: none; }
  .section-heading h2 { font-size: 18px; }
  .feature-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .feature-grid { grid-template-rows: repeat(3, minmax(0, 1fr)); }
  .feature-card { grid-template-columns: 30px 1fr; column-gap: 8px; padding: 9px; }
  .feature-icon { width: 28px; height: 28px; font-size: 15px; }
  .feature-copy small, .feature-copy > span { display: none; }
  .feature-copy strong { font-size: 14px; }
  .feature-status { right: 9px; top: 9px; }
  .signal-strip { grid-template-columns: auto 1fr; }
  .signal-time { display: none; }
  footer { display: none; }
  .modal-shell { padding: 38px 22px 24px; }
  .mood-picker { grid-template-columns: repeat(2, 1fr); }
  .memory-grid { grid-template-columns: repeat(2, 1fr); }
  .inline-form, .inline-form.single { grid-template-columns: 1fr; }
}

@media (max-height: 760px) and (min-width: 621px) {
  footer { display: none; }
  .home-content { height: calc(100dvh - 58px); grid-template-rows: minmax(270px, 1fr) minmax(220px, .9fr) 44px; gap: 8px; padding: 8px 0; }
  .hero { padding-top: 18px; padding-bottom: 52px; }
  .hero h1 { font-size: clamp(32px, 3.5vw, 44px); }
  .hero-description { margin: 8px 0 10px; }
  .features-section .section-heading { margin-bottom: 6px; }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { scroll-behavior: auto !important; animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
}
</style>
