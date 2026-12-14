<template>
  <div class="couple-space" :data-theme="theme">
    <div class="theme-background" aria-hidden="true">
      <span class="ambient-orb orb-one"></span>
      <span class="ambient-orb orb-two"></span>
      <span class="cute-cloud cloud-one"></span>
      <span class="cute-cloud cloud-two"></span>
    </div>

    <header class="couple-topbar">
      <button class="couple-brand" type="button" aria-label="情侣空间首页">
        <span class="couple-mark"><i></i><b>♥</b></span>
        <span><strong>DIARY<span>//</span>LOVE</strong><small>COUPLE SPACE</small></span>
      </button>

      <div class="relationship-chip">
        <span class="mini-avatar avatar-me">Q</span>
        <span class="heart-link">♥</span>
        <span class="mini-avatar avatar-partner">C</span>
        <span class="relationship-copy"><small>我们已经相伴</small><strong>1,314 天</strong></span>
      </div>

      <div class="topbar-actions">
        <div class="quick-add-wrap">
          <button class="quick-add-button" type="button" @click="quickPanelOpen = true">
            <span>＋</span><b>新增记录</b>
          </button>
        </div>

        <div class="theme-switch" aria-label="主题风格">
          <button type="button" :class="{ active: theme === 'neon' }" @click="setTheme('neon')"><i></i>霓虹</button>
          <button type="button" :class="{ active: theme === 'cute' }" @click="setTheme('cute')"><i></i>甜心</button>
        </div>
      </div>
    </header>

    <main class="couple-content">
      <section class="couple-hero surface">
        <div class="hero-text">
          <p><span>CONNECTED</span> 双人频道已同步</p>
          <h1>欢迎回到，<em>我们的宇宙。</em></h1>
          <span>今天也一起留下一点值得回看的东西。</span>
        </div>

        <div class="hero-pulse" aria-hidden="true">
          <span class="pulse-ring ring-a"></span>
          <span class="pulse-ring ring-b"></span>
          <span class="pulse-core">♥</span>
        </div>

        <div class="hero-insight">
          <small>TODAY'S SIGNAL</small>
          <strong>今天适合一起做饭</strong>
          <span>最近共同记录中的温暖情绪正在上升</span>
        </div>

        <div class="hero-metrics">
          <span><small>共同记录</small><strong>128</strong></span>
          <span><small>照片回忆</small><strong>356</strong></span>
          <span><small>共同足迹</small><strong>24</strong></span>
          <span><small>本月共同支出</small><strong>¥ 3,280</strong></span>
        </div>
      </section>

      <section class="module-section">
        <div class="module-heading">
          <div><p>OUR SHARED MODULES</p><h2>一起生活的七种方式</h2></div>
          <span>{{ theme === 'neon' ? 'NEON LINK ONLINE' : 'SWEET MODE ON' }}</span>
        </div>

        <div class="couple-grid">
          <button
            v-for="module in modules"
            :key="module.id"
            type="button"
            class="module-card surface"
            :class="[`module-${module.id}`, { featured: module.featured }]"
            @click="openModule(module)"
          >
            <span class="module-number">{{ module.number }}</span>
            <span v-if="module.badge" class="module-badge">{{ module.badge }}</span>
            <span class="module-icon" aria-hidden="true">{{ module.icon }}</span>
            <span class="module-copy">
              <small>{{ module.eyebrow }}</small>
              <strong>{{ module.title }}</strong>
              <span>{{ module.description }}</span>
            </span>
            <span class="module-meta">{{ module.meta }}</span>
            <span class="card-decoration" aria-hidden="true"></span>
          </button>
        </div>
      </section>
    </main>

    <Transition name="space-toast">
      <div v-if="toast" class="space-toast"><span>♥</span>{{ toast }}</div>
    </Transition>

    <QuickCreatePanel :open="quickPanelOpen" :theme="theme" @close="quickPanelOpen = false" @saved="handleQuickSaved" />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import QuickCreatePanel from './QuickCreatePanel.vue'

const emit = defineEmits(['open-module'])

const THEME_KEY = 'diary-love-couple-theme'
const storedTheme = localStorage.getItem(THEME_KEY)
const theme = ref(storedTheme === 'cute' ? 'cute' : 'neon')
const toast = ref('')
const quickPanelOpen = ref(false)
let toastTimer = 0

const modules = [
  { id: 'kitchen', number: '01', icon: '♨', eyebrow: 'COUPLE KITCHEN', title: '情侣厨房', description: '创建食谱，并让 AI 分析营养搭配', meta: '12 道私房菜', badge: 'AI 营养分析', featured: true },
  { id: 'footprints', number: '02', icon: '⌖', eyebrow: 'OUR FOOTPRINTS', title: '足迹地图', description: '看看我们一起去过哪些地方', meta: '24 个地点' },
  { id: 'album', number: '03', icon: '▣', eyebrow: 'PHOTO VAULT', title: '共同相册', description: '把散落的照片收进两个人的回忆墙', meta: '356 张照片' },
  { id: 'records', number: '04', icon: '✦', eyebrow: 'SHARED JOURNAL', title: '共同记录', description: '写下约会、日常和旅行中的心动片段', meta: '128 条记录' },
  { id: 'ledger', number: '05', icon: '¥', eyebrow: 'SHARED LEDGER', title: '共同账本', description: '记录日常开销，看懂两个人的消费节奏', meta: '本月 ¥3,280', badge: 'NEW' },
  { id: 'review', number: '06', icon: '◫', eyebrow: 'YEAR IN LOVE', title: '年度回顾', description: '从记录、照片和足迹中生成年度故事', meta: '2026 回顾' },
  { id: 'whisper', number: '07', icon: '✉', eyebrow: 'TIME CAPSULE', title: '悄悄话', description: '设定时间，把想说的话送到伴侣身边', meta: '2 封待送达', badge: '定时发送' },
]

function setTheme(value) {
  theme.value = value
  localStorage.setItem(THEME_KEY, value)
}

function handleQuickSaved(message) {
  toast.value = message
  window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => { toast.value = '' }, 2200)
}

function openModule(module) {
  if (module.id === 'kitchen' || module.id === 'footprints' || module.id === 'records' || module.id === 'album' || module.id === 'ledger' || module.id === 'review' || module.id === 'whisper') {
    emit('open-module', module.id)
    return
  }
  toast.value = `${module.title}主页卡片已就绪，二级页面将在下一步接入`
  window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => { toast.value = '' }, 2200)
}
</script>

<style scoped>
.couple-space {
  --bg: #05080d;
  --bg-soft: #09111a;
  --surface: rgba(10, 19, 28, .72);
  --surface-strong: rgba(12, 24, 34, .92);
  --line: rgba(146, 246, 255, .16);
  --line-strong: rgba(102, 246, 255, .44);
  --primary: #66f6ff;
  --secondary: #4b8cff;
  --text: #effeff;
  --muted: #7d919d;
  --soft: #536872;
  --shadow: 0 18px 48px rgba(0, 0, 0, .28);
  position: relative;
  width: 100%;
  height: 100vh;
  height: 100dvh;
  overflow: hidden;
  color: var(--text);
  background: var(--bg);
  font-family: Inter, 'DM Sans', system-ui, sans-serif;
  transition: color .35s ease, background .35s ease;
}

.couple-space[data-theme='cute'] {
  --bg: #fff3f8;
  --bg-soft: #fff8fb;
  --surface: rgba(255, 255, 255, .78);
  --surface-strong: rgba(255, 255, 255, .94);
  --line: rgba(244, 141, 177, .24);
  --line-strong: rgba(239, 101, 151, .48);
  --primary: #ef6597;
  --secondary: #c489e8;
  --text: #65404f;
  --muted: #a37284;
  --soft: #bf91a2;
  --shadow: 0 14px 35px rgba(211, 105, 146, .12);
}

button { color: inherit; font: inherit; }
.theme-background { position: fixed; inset: 0; overflow: hidden; pointer-events: none; background: linear-gradient(155deg, var(--bg), var(--bg-soft)); }
.theme-background::before { content: ''; position: absolute; inset: 0; opacity: .28; background-image: linear-gradient(rgba(102,246,255,.055) 1px, transparent 1px), linear-gradient(90deg, rgba(102,246,255,.055) 1px, transparent 1px); background-size: 48px 48px; mask-image: linear-gradient(black, transparent 90%); }
.ambient-orb { position: absolute; border-radius: 50%; filter: blur(90px); opacity: .18; }
.orb-one { width: 35rem; height: 24rem; left: 12%; top: -14rem; background: var(--primary); }
.orb-two { width: 30rem; height: 30rem; right: -12rem; bottom: -12rem; background: var(--secondary); }
.cute-cloud { display: none; }
.couple-space[data-theme='cute'] .theme-background::before { opacity: .7; background-image: radial-gradient(circle, rgba(239,101,151,.12) 2px, transparent 2px); background-size: 28px 28px; mask-image: none; }
.couple-space[data-theme='cute'] .ambient-orb { opacity: .13; filter: blur(70px); }
.couple-space[data-theme='cute'] .cute-cloud { position: absolute; display: block; width: 140px; height: 42px; border-radius: 50px; background: rgba(255,255,255,.72); box-shadow: 35px -18px 0 8px rgba(255,255,255,.72), 75px -4px 0 2px rgba(255,255,255,.72); }
.cloud-one { left: 3%; top: 20%; }
.cloud-two { right: 7%; top: 52%; transform: scale(.72); }

.couple-topbar, .couple-content { position: relative; z-index: 1; width: min(1240px, calc(100% - 42px)); margin: 0 auto; }
.couple-topbar { height: 64px; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; border-bottom: 1px solid var(--line); }
.couple-brand { display: flex; align-items: center; justify-self: start; gap: 11px; padding: 0; border: 0; background: none; cursor: pointer; }
.couple-brand > span:last-child { display: grid; gap: 2px; text-align: left; }
.couple-brand strong { font-size: 14px; letter-spacing: .15em; }
.couple-brand strong span { color: var(--primary); }
.couple-brand small { color: var(--soft); font: 700 8px/1 ui-monospace, monospace; letter-spacing: .19em; }
.couple-mark { position: relative; width: 35px; height: 32px; display: grid; place-items: center; color: var(--primary); border: 1px solid var(--line-strong); border-radius: 4px 14px 4px 14px; background: color-mix(in srgb, var(--primary) 7%, transparent); }
.couple-mark i { display: none; }
.couple-mark b { font-size: 14px; }
.couple-space[data-theme='cute'] .couple-mark { width: 38px; height: 33px; border-radius: 50% 50% 46% 46%; }
.couple-space[data-theme='cute'] .couple-mark::before, .couple-space[data-theme='cute'] .couple-mark::after { content: ''; position: absolute; z-index: -1; top: -7px; width: 15px; height: 17px; background: #fff; border: 1px solid var(--line-strong); transform: rotate(35deg); }
.couple-space[data-theme='cute'] .couple-mark::before { left: 1px; }
.couple-space[data-theme='cute'] .couple-mark::after { right: 1px; transform: rotate(-35deg); }

.relationship-chip { display: flex; align-items: center; gap: 7px; padding: 5px 11px; border: 1px solid var(--line); border-radius: 999px; background: var(--surface); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); }
.mini-avatar { display: grid; place-items: center; width: 27px; height: 27px; border-radius: 50%; color: #fff; font-size: 10px; font-weight: 800; background: linear-gradient(135deg, var(--primary), var(--secondary)); box-shadow: 0 0 18px color-mix(in srgb, var(--primary) 22%, transparent); }
.avatar-partner { margin-left: -4px; }
.heart-link { z-index: 1; margin: 0 -8px; color: var(--primary); font-size: 11px; }
.relationship-copy { display: grid; margin-left: 5px; }
.relationship-copy small { color: var(--muted); font-size: 8px; }
.relationship-copy strong { color: var(--text); font-size: 11px; }

.topbar-actions { justify-self: end; display: flex; align-items: center; gap: 9px; }
.quick-add-wrap { position: relative; }
.quick-add-button { height: 34px; display: flex; align-items: center; gap: 5px; padding: 0 12px; border: 1px solid color-mix(in srgb, var(--primary) 72%, white); border-radius: 9px; color: var(--bg); background: var(--primary); box-shadow: 0 8px 22px color-mix(in srgb, var(--primary) 20%, transparent); cursor: pointer; font-size: 10px; font-weight: 800; transition: transform .2s ease, box-shadow .2s ease; }
.quick-add-button:hover { transform: translateY(-1px); box-shadow: 0 11px 26px color-mix(in srgb, var(--primary) 28%, transparent); }
.quick-add-button > span { font-size: 16px; font-weight: 400; line-height: 1; }
.quick-add-button > b { font: inherit; white-space: nowrap; }
.couple-space[data-theme='cute'] .quick-add-button { color: #fff; }
.theme-switch { display: flex; gap: 3px; padding: 3px; border: 1px solid var(--line); border-radius: 8px; background: var(--surface); }
.theme-switch button { display: flex; align-items: center; gap: 5px; height: 27px; padding: 0 9px; border: 0; border-radius: 5px; color: var(--muted); background: transparent; cursor: pointer; font-size: 10px; }
.theme-switch button.active { color: var(--text); background: color-mix(in srgb, var(--primary) 14%, transparent); box-shadow: inset 0 -1px var(--primary); }
.theme-switch i { width: 7px; height: 7px; border-radius: 50%; background: currentColor; }
.theme-switch button:last-child i { color: #ef6597; }

.couple-content { height: calc(100dvh - 64px); padding: 13px 0 16px; display: grid; grid-template-rows: minmax(150px, .58fr) minmax(430px, 1.42fr); gap: 12px; }
.surface { border: 1px solid var(--line); background: var(--surface); box-shadow: var(--shadow), inset 0 1px rgba(255,255,255,.05); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); }
.couple-space[data-theme='cute'] .surface { box-shadow: var(--shadow), inset 0 1px rgba(255,255,255,.9); }

.couple-hero { position: relative; min-height: 0; display: grid; grid-template-columns: 1.2fr .55fr .95fr; grid-template-rows: 1fr 44px; align-items: center; padding: 18px 24px 0; overflow: hidden; border-radius: 4px 26px 4px 26px; }
.couple-space[data-theme='cute'] .couple-hero { border-radius: 28px; }
.hero-text { align-self: center; }
.hero-text p { margin: 0 0 6px; color: var(--primary); font: 700 9px/1 ui-monospace, monospace; letter-spacing: .16em; }
.hero-text p span { display: inline-block; margin-right: 7px; padding: 4px 6px; color: var(--bg); background: var(--primary); }
.hero-text h1 { margin: 0; font-size: clamp(27px, 3vw, 42px); line-height: 1.05; letter-spacing: -.05em; }
.hero-text h1 em { color: var(--primary); font-style: normal; }
.hero-text > span { display: block; margin-top: 8px; color: var(--muted); font-size: 12px; }
.hero-pulse { position: relative; display: grid; place-items: center; width: 112px; height: 112px; justify-self: center; }
.pulse-ring { position: absolute; border: 1px solid var(--line-strong); border-radius: 50%; animation: breathe 2.8s ease-in-out infinite; }
.ring-a { width: 92px; height: 92px; }
.ring-b { width: 62px; height: 62px; animation-delay: -.8s; }
.pulse-core { display: grid; place-items: center; width: 38px; height: 38px; color: var(--primary); border-radius: 50%; background: color-mix(in srgb, var(--primary) 12%, var(--surface-strong)); box-shadow: 0 0 30px color-mix(in srgb, var(--primary) 26%, transparent); }
.couple-space[data-theme='cute'] .pulse-core { color: #fff; background: var(--primary); }
.hero-insight { padding: 13px 15px; border-left: 1px solid var(--line); }
.hero-insight small { color: var(--primary); font: 700 8px/1 ui-monospace, monospace; letter-spacing: .17em; }
.hero-insight strong, .hero-insight span { display: block; }
.hero-insight strong { margin-top: 6px; font-size: 15px; }
.hero-insight span { margin-top: 5px; color: var(--muted); font-size: 10px; line-height: 1.5; }
.hero-metrics { grid-column: 1 / -1; align-self: stretch; display: grid; grid-template-columns: repeat(4, 1fr); border-top: 1px solid var(--line); }
.hero-metrics > span { display: flex; align-items: center; justify-content: space-between; padding: 0 18px; border-right: 1px solid var(--line); }
.hero-metrics > span:last-child { border-right: 0; }
.hero-metrics small { color: var(--muted); font-size: 9px; }
.hero-metrics strong { color: var(--text); font: 600 14px/1 ui-monospace, monospace; }

.module-section { min-height: 0; display: flex; flex-direction: column; }
.module-heading { flex: 0 0 38px; display: flex; align-items: center; justify-content: space-between; }
.module-heading p { margin: 0 0 2px; color: var(--primary); font: 700 8px/1 ui-monospace, monospace; letter-spacing: .17em; }
.module-heading h2 { margin: 0; font-size: 18px; letter-spacing: -.02em; }
.module-heading > span { color: var(--soft); font: 700 8px/1 ui-monospace, monospace; letter-spacing: .14em; }
.couple-grid { flex: 1; min-height: 0; display: grid; grid-template-columns: repeat(12, 1fr); grid-template-rows: repeat(2, minmax(0, 1fr)); gap: 9px; }
.module-card { position: relative; min-width: 0; min-height: 0; grid-column: span 3; display: grid; grid-template-columns: 44px 1fr; grid-template-rows: 22px 1fr 20px; gap: 0 13px; align-items: center; padding: 13px 15px; text-align: left; border-radius: 3px 19px 3px 19px; overflow: hidden; cursor: pointer; transition: transform .28s cubic-bezier(.16,1,.3,1), border-color .28s, background .28s; }
.couple-space[data-theme='cute'] .module-card { border-radius: 22px; }
.module-card:hover { z-index: 2; transform: translateY(-4px); border-color: var(--line-strong); background: var(--surface-strong); }
.module-card.featured, .module-card:nth-child(-n + 3) { grid-column: span 4; }
.module-number { grid-column: 1; grid-row: 1; color: var(--soft); font: 700 8px/1 ui-monospace, monospace; }
.module-badge { position: absolute; right: 12px; top: 10px; padding: 3px 6px; color: var(--primary); border: 1px solid var(--line-strong); border-radius: 99px; background: color-mix(in srgb, var(--primary) 7%, transparent); font-size: 8px; font-weight: 700; }
.module-icon { grid-column: 1; grid-row: 2; display: grid; place-items: center; width: 42px; height: 42px; color: var(--primary); border: 1px solid var(--line-strong); border-radius: 3px 12px 3px 12px; background: color-mix(in srgb, var(--primary) 7%, transparent); font-size: 20px; }
.couple-space[data-theme='cute'] .module-icon { border-radius: 14px; }
.module-copy { grid-column: 2; grid-row: 2; min-width: 0; display: flex; flex-direction: column; }
.module-copy small { color: var(--soft); font: 700 8px/1 ui-monospace, monospace; letter-spacing: .11em; }
.module-copy strong { margin: 5px 0 3px; font-size: 16px; }
.module-copy > span { overflow: hidden; color: var(--muted); font-size: 10px; line-height: 1.4; text-overflow: ellipsis; white-space: nowrap; }
.module-meta { grid-column: 1 / -1; grid-row: 3; align-self: end; color: var(--muted); font: 9px/1 ui-monospace, monospace; }
.card-decoration { position: absolute; right: -32px; bottom: -45px; width: 100px; height: 100px; border: 1px solid var(--line); border-radius: 50%; box-shadow: 0 0 0 18px color-mix(in srgb, var(--primary) 3%, transparent), 0 0 0 38px color-mix(in srgb, var(--primary) 2%, transparent); }
.couple-space[data-theme='cute'] .card-decoration { right: -18px; bottom: -30px; width: 76px; height: 76px; border: 0; border-radius: 45% 55% 50% 50%; background: color-mix(in srgb, var(--primary) 8%, transparent); box-shadow: -28px -10px 0 -12px color-mix(in srgb, var(--secondary) 10%, transparent); transform: rotate(20deg); }

.space-toast { position: fixed; z-index: 20; left: 50%; bottom: 24px; display: flex; align-items: center; gap: 8px; padding: 11px 16px; color: var(--text); border: 1px solid var(--line-strong); border-radius: 10px; background: var(--surface-strong); box-shadow: var(--shadow); backdrop-filter: blur(16px); transform: translateX(-50%); font-size: 11px; }
.space-toast span { color: var(--primary); }
.space-toast-enter-active, .space-toast-leave-active { transition: .25s ease; }
.space-toast-enter-from, .space-toast-leave-to { opacity: 0; transform: translate(-50%, 10px); }
@keyframes breathe { 50% { transform: scale(1.08); opacity: .45; } }

@media (max-width: 900px) {
  .couple-topbar { grid-template-columns: 1fr auto; }
  .relationship-chip { display: none; }
  .couple-content { grid-template-rows: minmax(150px, .55fr) minmax(430px, 1.45fr); }
  .hero-insight { display: none; }
  .couple-hero { grid-template-columns: 1fr .6fr; }
  .couple-grid { grid-template-columns: repeat(3, 1fr); }
  .module-card, .module-card.featured, .module-card:nth-child(-n + 3) { grid-column: span 1; }
  .module-card.featured { grid-column: span 1; }
}

@media (max-width: 650px) {
  .couple-topbar, .couple-content { width: calc(100% - 24px); }
  .couple-topbar { height: 56px; }
  .couple-brand small, .theme-switch i { display: none; }
  .topbar-actions { gap: 5px; }
  .quick-add-button { width: 34px; justify-content: center; padding: 0; }
  .quick-add-button > b { display: none; }
  .theme-switch button { padding: 0 7px; }
  .couple-content { height: calc(100dvh - 56px); padding: 8px 0; grid-template-rows: minmax(150px, .58fr) minmax(390px, 1.42fr); gap: 8px; }
  .couple-hero { grid-template-columns: 1fr; padding: 14px 16px 0; border-radius: 18px; }
  .hero-text h1 { font-size: 26px; }
  .hero-text > span { font-size: 10px; }
  .hero-pulse { display: none; }
  .hero-metrics > span { padding: 0 5px; flex-direction: column; justify-content: center; gap: 2px; }
  .hero-metrics small { font-size: 7px; }
  .hero-metrics strong { font-size: 10px; }
  .module-heading { flex-basis: 32px; }
  .module-heading h2 { font-size: 15px; }
  .module-heading > span, .module-heading p { display: none; }
  .couple-grid { grid-template-columns: repeat(2, 1fr); grid-template-rows: repeat(4, minmax(0, 1fr)); gap: 6px; }
  .module-card { grid-template-columns: 30px 1fr; grid-template-rows: 15px 1fr; padding: 7px 9px; gap: 0 7px; border-radius: 14px; }
  .module-card.featured { grid-column: span 2; }
  .module-icon { width: 28px; height: 28px; border-radius: 9px; font-size: 14px; }
  .module-copy small, .module-copy > span, .module-meta { display: none; }
  .module-copy strong { margin: 0; font-size: 13px; }
  .module-badge { right: 7px; top: 6px; font-size: 6px; }
}

@media (max-height: 720px) and (min-width: 651px) {
  .couple-content { padding: 8px 0; grid-template-rows: minmax(135px, .5fr) minmax(390px, 1.5fr); gap: 8px; }
  .couple-hero { padding-top: 12px; }
  .hero-text h1 { font-size: 30px; }
  .module-heading { flex-basis: 32px; }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
}
</style>
