<template>
  <div class="ledger-app">
    <div class="pink-clouds" aria-hidden="true"><i></i><i></i><i></i></div>

    <header class="topbar">
      <button class="back-button" type="button" @click="$emit('back')">‹ 返回情侣空间</button>
      <div class="brand">
        <span class="kitty" aria-hidden="true"><i></i><b></b></span>
        <div><strong>我们的共同账本</strong><small>每一笔认真记录，都是生活的可爱证据</small></div>
      </div>
      <button class="add-button" type="button" @click="openCreate">＋ 记一笔</button>
    </header>

    <main class="ledger-main">
      <section class="hero-card">
        <div class="hero-copy">
          <span>本月共同消费</span>
          <strong><small>¥</small>{{ money(monthExpense) }}</strong>
          <p>比上月节省 <b>¥ 426.80</b>，继续保持呀 ♡</p>
        </div>
        <div class="budget-box">
          <div><span>十二月预算</span><b>{{ budgetProgress.toFixed(0) }}%</b></div>
          <div class="budget-track"><i :style="{ width: `${Math.min(budgetProgress, 100)}%` }"></i></div>
          <small>已用 ¥{{ money(monthExpense) }} · 剩余 ¥{{ money(Math.max(monthBudget - monthExpense, 0)) }}</small>
        </div>
        <div class="couple-share">
          <div><span class="avatar boy">森</span><p><b>{{ payerPercent('阿森') }}%</b><small>阿森支出</small></p></div>
          <i>♡</i>
          <div><span class="avatar girl">桃</span><p><b>{{ payerPercent('小桃') }}%</b><small>小桃支出</small></p></div>
        </div>
      </section>

      <nav class="view-tabs" aria-label="账本视图">
        <button :class="{ active: view === 'records' }" type="button" @click="view = 'records'">账单明细 <span>{{ bills.length }}</span></button>
        <button :class="{ active: view === 'stats' }" type="button" @click="view = 'stats'">消费统计</button>
        <button type="button" @click="tagPanelOpen = true">标签管理</button>
      </nav>

      <section v-if="view === 'records'" class="records-panel panel">
        <header class="panel-toolbar">
          <div class="search-box"><span>⌕</span><input v-model.trim="filters.keyword" type="search" placeholder="搜索消费名称或备注"></div>
          <select v-model="filters.month" aria-label="选择月份"><option value="all">全部月份</option><option v-for="month in availableMonths" :key="month" :value="month">{{ formatMonth(month) }}</option></select>
          <select v-model="filters.tag" aria-label="选择标签"><option value="all">全部标签</option><option v-for="tag in tags" :key="tag.id" :value="tag.id">{{ tag.icon }} {{ tag.name }}</option></select>
          <select v-model="filters.payer" aria-label="选择付款人"><option value="all">两个人</option><option>阿森</option><option>小桃</option></select>
          <button v-if="selectedIds.length" class="batch-delete" type="button" @click="deleteSelected">删除所选 {{ selectedIds.length }} 项</button>
          <span class="result-count">共 {{ filteredBills.length }} 笔</span>
        </header>

        <div class="sheet-wrap">
          <table>
            <thead><tr><th><input type="checkbox" :checked="allVisibleSelected" aria-label="全选当前账单" @change="toggleAllVisible"></th><th class="sortable" @click="toggleSort('date')">日期 <span>{{ sortMark('date') }}</span></th><th>分类标签</th><th>消费事项</th><th>付款人</th><th>支付方式</th><th class="sortable amount-head" @click="toggleSort('amount')">金额 <span>{{ sortMark('amount') }}</span></th><th>备注</th><th>操作</th></tr></thead>
            <tbody>
              <tr v-for="bill in sortedBills" :key="bill.id" :class="{ selected: selectedIds.includes(bill.id) }">
                <td><input v-model="selectedIds" type="checkbox" :value="bill.id" :aria-label="`选择${bill.title}`"></td>
                <td><time>{{ formatTableDate(bill.date) }}</time></td>
                <td><span class="tag-chip" :style="tagStyle(bill.tagId)"><i>{{ tagById(bill.tagId).icon }}</i>{{ tagById(bill.tagId).name }}</span></td>
                <td><strong>{{ bill.title }}</strong></td>
                <td><span class="payer"><i :class="bill.payer === '阿森' ? 'boy' : 'girl'">{{ bill.payer.slice(-1) }}</i>{{ bill.payer }}</span></td>
                <td><span class="payment">{{ bill.payment }}</span></td>
                <td class="amount">{{ bill.type === 'income' ? '+' : '-' }} ¥{{ money(bill.amount) }}</td>
                <td class="note" :title="bill.note">{{ bill.note || '—' }}</td>
                <td><div class="row-actions"><button type="button" @click="openEdit(bill)">编辑</button><button type="button" @click="removeBill(bill.id)">删除</button></div></td>
              </tr>
              <tr v-if="!sortedBills.length"><td colspan="9" class="empty-row">没有找到符合条件的账单，换个筛选条件试试吧 ♡</td></tr>
            </tbody>
          </table>
        </div>
        <footer class="sheet-footer"><span>当前筛选支出</span><strong>¥ {{ money(filteredExpense) }}</strong><small>表格数据保存在当前浏览器中</small></footer>
      </section>

      <section v-else class="stats-view">
        <header class="stats-toolbar panel">
          <div><span>消费统计</span><h2>两个人的钱都花到哪里了？</h2></div>
          <div class="period-switch"><button v-for="item in periods" :key="item.id" :class="{ active: period === item.id }" type="button" @click="period = item.id">{{ item.name }}</button></div>
          <input v-model="anchorDate" type="date" aria-label="统计基准日期">
        </header>

        <div class="stat-cards">
          <article><span>本{{ periodName }}总支出</span><strong>¥ {{ money(statTotal) }}</strong><small>{{ statBills.length }} 笔消费</small></article>
          <article><span>{{ averageLabel }}</span><strong>¥ {{ money(statAverage) }}</strong><small>精打细算也很浪漫</small></article>
          <article><span>最高单笔</span><strong>¥ {{ money(statMax.amount) }}</strong><small>{{ statMax.title }}</small></article>
          <article><span>最常消费</span><strong>{{ topCategory.icon }} {{ topCategory.name }}</strong><small>占本{{ periodName }} {{ topCategoryPercent }}%</small></article>
        </div>

        <div class="charts-grid">
          <article class="chart-card trend-card panel"><header><div><span>支出趋势</span><h3>{{ periodTrendTitle }}</h3></div><b>¥ {{ money(statTotal) }}</b></header><div ref="trendChartEl" class="chart"></div></article>
          <article class="chart-card category-card panel"><header><div><span>分类占比</span><h3>消费都花在哪里</h3></div></header><div ref="categoryChartEl" class="chart"></div><div class="category-legend"><span v-for="item in categoryStats.slice(0, 4)" :key="item.id"><i :style="{ background: item.color }"></i>{{ item.name }}<b>{{ item.percent }}%</b></span></div></article>
          <article class="insight-card panel">
            <header><span>本期小结</span><h3>甜蜜消费观察</h3></header>
            <div class="insight-main"><span>{{ topCategory.icon }}</span><p>本{{ periodName }}在<b>“{{ topCategory.name }}”</b>上花得最多，共 ¥{{ money(topCategory.value) }}。{{ insightText }}</p></div>
            <div class="rank-list"><div v-for="(item, index) in categoryStats.slice(0, 3)" :key="item.id"><span>{{ index + 1 }}</span><i :style="{ background: item.color }"></i><b>{{ item.name }}</b><em>¥{{ money(item.value) }}</em></div></div>
          </article>
          <article class="payer-card panel">
            <header><span>两人支出</span><h3>共同承担，一起生活</h3></header>
            <div class="payer-bars"><div v-for="person in payerStats" :key="person.name"><span :class="['avatar', person.name === '阿森' ? 'boy' : 'girl']">{{ person.name.slice(-1) }}</span><p><b>{{ person.name }}</b><i><em :style="{ width: `${person.percent}%` }"></em></i><small>¥{{ money(person.value) }} · {{ person.percent }}%</small></p></div></div>
          </article>
        </div>
      </section>
    </main>

    <Transition name="modal">
      <div v-if="editorOpen" class="modal-backdrop" @click.self="closeEditor">
        <form class="bill-editor" @submit.prevent="saveBill">
          <header><div><span>{{ editingId ? '修改这笔账单' : '记录共同生活' }}</span><h2>{{ editingId ? '编辑账单' : '记一笔新消费' }}</h2></div><button type="button" aria-label="关闭" @click="closeEditor">×</button></header>
          <div class="type-switch"><button :class="{ active: draft.type === 'expense' }" type="button" @click="draft.type = 'expense'">支出</button><button :class="{ active: draft.type === 'income' }" type="button" @click="draft.type = 'income'">收入</button></div>
          <label class="amount-input"><span>金额</span><div><b>¥</b><input v-model.number="draft.amount" type="number" min="0.01" step="0.01" placeholder="0.00" required></div></label>
          <fieldset><legend>选择账单标签</legend><div class="tag-options"><button v-for="tag in tags" :key="tag.id" :class="{ active: draft.tagId === tag.id }" :style="{ '--tag-color': tag.color }" type="button" @click="draft.tagId = tag.id"><span>{{ tag.icon }}</span>{{ tag.name }}</button></div></fieldset>
          <div class="form-grid"><label><span>消费事项</span><input v-model.trim="draft.title" maxlength="24" placeholder="例如：周末火锅" required></label><label><span>日期</span><input v-model="draft.date" type="date" required></label><label><span>付款人</span><select v-model="draft.payer"><option>阿森</option><option>小桃</option></select></label><label><span>支付方式</span><select v-model="draft.payment"><option>微信</option><option>支付宝</option><option>银行卡</option><option>现金</option></select></label><label class="full"><span>备注</span><textarea v-model.trim="draft.note" rows="2" maxlength="80" placeholder="写下一点关于这笔消费的记忆（可选）"></textarea></label></div>
          <footer><button type="button" @click="closeEditor">取消</button><button class="save-button" type="submit">{{ editingId ? '保存修改' : '保存账单' }}</button></footer>
        </form>
      </div>
    </Transition>

    <Transition name="modal">
      <div v-if="tagPanelOpen" class="modal-backdrop" @click.self="tagPanelOpen = false">
        <section class="tag-manager">
          <header><div><span>整理消费分类</span><h2>账单标签管理</h2></div><button type="button" aria-label="关闭" @click="tagPanelOpen = false">×</button></header>
          <div class="managed-tags"><div v-for="tag in tags" :key="tag.id"><span :style="{ background: tag.color }">{{ tag.icon }}</span><p><b>{{ tag.name }}</b><small>{{ countByTag(tag.id) }} 笔账单</small></p><button v-if="tag.custom" type="button" @click="removeTag(tag.id)">删除</button><em v-else>默认</em></div></div>
          <form class="new-tag" @submit.prevent="addTag"><input v-model.trim="newTag.icon" maxlength="2" placeholder="图标" required><input v-model.trim="newTag.name" maxlength="6" placeholder="新标签名称" required><input v-model="newTag.color" type="color" aria-label="标签颜色"><button type="submit">添加标签</button></form>
        </section>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'

defineEmits(['back'])

const STORAGE_KEY = 'diary-love-couple-ledger-v1'
const periods = [{ id: 'week', name: '按周' }, { id: 'month', name: '按月' }, { id: 'year', name: '按年' }]
const defaultTags = [
  { id: 'food', name: '饮食', icon: '🍓', color: '#ff7898' }, { id: 'clothes', name: '衣物', icon: '🎀', color: '#c987e8' },
  { id: 'home', name: '居住', icon: '🏠', color: '#ffad6b' }, { id: 'travel', name: '出行', icon: '🚗', color: '#67b9e8' },
  { id: 'fun', name: '娱乐', icon: '🎡', color: '#ff8ebe' }, { id: 'health', name: '医疗', icon: '💊', color: '#65c5a8' },
  { id: 'study', name: '学习', icon: '📚', color: '#8e9aee' }, { id: 'gift', name: '礼物', icon: '🎁', color: '#ef6f83' },
  { id: 'daily', name: '日用', icon: '🧴', color: '#b99178' }, { id: 'other', name: '其他', icon: '✨', color: '#9b91aa' },
]
const seedBills = [
  { id: 'b1', date: '2026-12-05', tagId: 'food', title: '周末火锅食材', payer: '阿森', payment: '微信', amount: 186.50, note: '番茄锅和好多虾滑', type: 'expense' },
  { id: 'b2', date: '2026-12-04', tagId: 'travel', title: '地铁通勤', payer: '小桃', payment: '支付宝', amount: 24, note: '', type: 'expense' },
  { id: 'b3', date: '2026-12-03', tagId: 'gift', title: '冬日惊喜礼物', payer: '阿森', payment: '银行卡', amount: 399, note: '先保密', type: 'expense' },
  { id: 'b4', date: '2026-12-03', tagId: 'daily', title: '家居清洁用品', payer: '小桃', payment: '微信', amount: 86.90, note: '补充囤货', type: 'expense' },
  { id: 'b5', date: '2026-12-02', tagId: 'food', title: '工作日午餐', payer: '小桃', payment: '支付宝', amount: 58, note: '', type: 'expense' },
  { id: 'b6', date: '2026-12-01', tagId: 'home', title: '本月房租', payer: '阿森', payment: '银行卡', amount: 2200, note: '共同生活基金', type: 'expense' },
  { id: 'b7', date: '2026-11-29', tagId: 'fun', title: '双人电影票', payer: '小桃', payment: '微信', amount: 98, note: '动画电影很好看', type: 'expense' },
  { id: 'b8', date: '2026-11-27', tagId: 'food', title: '纪念日甜品', payer: '阿森', payment: '支付宝', amount: 128, note: '草莓奶油蛋糕', type: 'expense' },
  { id: 'b9', date: '2026-11-24', tagId: 'clothes', title: '情侣围巾', payer: '小桃', payment: '银行卡', amount: 268, note: '', type: 'expense' },
  { id: 'b10', date: '2026-10-18', tagId: 'travel', title: '周边自驾加油', payer: '阿森', payment: '支付宝', amount: 320, note: '秋日短途旅行', type: 'expense' },
  { id: 'b11', date: '2026-09-12', tagId: 'health', title: '家庭常备药', payer: '小桃', payment: '微信', amount: 76.30, note: '', type: 'expense' },
  { id: 'b12', date: '2026-08-08', tagId: 'fun', title: '游乐园门票', payer: '阿森', payment: '银行卡', amount: 458, note: '拍了好多照片', type: 'expense' },
]

function loadLedger() {
  try { const data = JSON.parse(localStorage.getItem(STORAGE_KEY)); if (data?.bills?.length) return data } catch {}
  return { bills: seedBills, tags: defaultTags }
}
const stored = loadLedger()
const bills = ref(stored.bills)
const tags = ref(stored.tags)
const view = ref('records')
const period = ref('month')
const anchorDate = ref('2026-12-05')
const selectedIds = ref([])
const editorOpen = ref(false)
const editingId = ref(null)
const tagPanelOpen = ref(false)
const monthBudget = 4500
const filters = reactive({ keyword: '', month: 'all', tag: 'all', payer: 'all' })
const sort = reactive({ key: 'date', direction: 'desc' })
const draft = reactive(emptyDraft())
const newTag = reactive({ name: '', icon: '💗', color: '#ff7898' })
const trendChartEl = ref(null)
const categoryChartEl = ref(null)
let trendChart = null
let categoryChart = null

const expenseBills = computed(() => bills.value.filter(item => item.type !== 'income'))
const monthExpense = computed(() => expenseBills.value.filter(item => item.date.startsWith('2026-12')).reduce((sum, item) => sum + item.amount, 0))
const budgetProgress = computed(() => monthExpense.value / monthBudget * 100)
const availableMonths = computed(() => [...new Set(bills.value.map(item => item.date.slice(0, 7)))].sort().reverse())
const filteredBills = computed(() => bills.value.filter(item => {
  const keyword = filters.keyword.toLowerCase()
  return (filters.month === 'all' || item.date.startsWith(filters.month)) && (filters.tag === 'all' || item.tagId === filters.tag) && (filters.payer === 'all' || item.payer === filters.payer) && (!keyword || `${item.title} ${item.note}`.toLowerCase().includes(keyword))
}))
const sortedBills = computed(() => [...filteredBills.value].sort((a, b) => {
  const result = sort.key === 'amount' ? a.amount - b.amount : a.date.localeCompare(b.date)
  return sort.direction === 'asc' ? result : -result
}))
const filteredExpense = computed(() => filteredBills.value.filter(item => item.type !== 'income').reduce((sum, item) => sum + item.amount, 0))
const allVisibleSelected = computed(() => filteredBills.value.length > 0 && filteredBills.value.every(item => selectedIds.value.includes(item.id)))
const periodName = computed(() => ({ week: '周', month: '月', year: '年' })[period.value])
const statBills = computed(() => expenseBills.value.filter(item => isInPeriod(item.date)))
const statTotal = computed(() => statBills.value.reduce((sum, item) => sum + item.amount, 0))
const statAverage = computed(() => statTotal.value / ({ week: 7, month: daysInMonth(anchorDate.value), year: 12 }[period.value] || 1))
const averageLabel = computed(() => period.value === 'year' ? '月均支出' : '日均支出')
const statMax = computed(() => [...statBills.value].sort((a, b) => b.amount - a.amount)[0] || { amount: 0, title: '暂无消费' })
const categoryStats = computed(() => tags.value.map(tag => {
  const value = statBills.value.filter(item => item.tagId === tag.id).reduce((sum, item) => sum + item.amount, 0)
  return { ...tag, value, percent: statTotal.value ? Math.round(value / statTotal.value * 100) : 0 }
}).filter(item => item.value).sort((a, b) => b.value - a.value))
const topCategory = computed(() => categoryStats.value[0] || { name: '暂无', icon: '♡', value: 0, color: '#ff7898' })
const topCategoryPercent = computed(() => statTotal.value ? Math.round(topCategory.value.value / statTotal.value * 100) : 0)
const payerStats = computed(() => ['阿森', '小桃'].map(name => { const value = statBills.value.filter(item => item.payer === name).reduce((sum, item) => sum + item.amount, 0); return { name, value, percent: statTotal.value ? Math.round(value / statTotal.value * 100) : 0 } }))
const periodTrendTitle = computed(() => ({ week: '本周每日消费变化', month: '本月每日消费变化', year: '全年每月消费变化' })[period.value])
const insightText = computed(() => topCategoryPercent.value >= 50 ? '这类消费占比较高，下期可以一起定个小目标。' : '各类消费比较均衡，你们很会安排共同生活。')

function emptyDraft() { return { type: 'expense', amount: null, tagId: 'food', title: '', date: '2026-12-05', payer: '阿森', payment: '微信', note: '' } }
function money(value) { return Number(value || 0).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }
function tagById(id) { return tags.value.find(tag => tag.id === id) || tags.value[tags.value.length - 1] }
function tagStyle(id) { const color = tagById(id)?.color || '#999'; return { color, background: `${color}18`, borderColor: `${color}35` } }
function formatMonth(value) { const [year, month] = value.split('-'); return `${year} 年 ${Number(month)} 月` }
function formatTableDate(value) { const [year, month, day] = value.split('-'); return `${year}.${month}.${day}` }
function countByTag(id) { return bills.value.filter(item => item.tagId === id).length }
function payerPercent(name) { const total = monthExpense.value; const value = expenseBills.value.filter(item => item.date.startsWith('2026-12') && item.payer === name).reduce((sum, item) => sum + item.amount, 0); return total ? Math.round(value / total * 100) : 0 }
function sortMark(key) { return sort.key === key ? (sort.direction === 'asc' ? '↑' : '↓') : '↕' }
function toggleSort(key) { if (sort.key === key) sort.direction = sort.direction === 'asc' ? 'desc' : 'asc'; else { sort.key = key; sort.direction = 'desc' } }
function toggleAllVisible(event) { const visible = filteredBills.value.map(item => item.id); selectedIds.value = event.target.checked ? [...new Set([...selectedIds.value, ...visible])] : selectedIds.value.filter(id => !visible.includes(id)) }
function deleteSelected() { if (!window.confirm(`确定删除选中的 ${selectedIds.value.length} 笔账单吗？`)) return; bills.value = bills.value.filter(item => !selectedIds.value.includes(item.id)); selectedIds.value = [] }
function removeBill(id) { if (window.confirm('确定删除这笔账单吗？')) bills.value = bills.value.filter(item => item.id !== id) }
function openCreate() { editingId.value = null; Object.assign(draft, emptyDraft()); editorOpen.value = true }
function openEdit(bill) { editingId.value = bill.id; Object.assign(draft, bill); editorOpen.value = true }
function closeEditor() { editorOpen.value = false }
function saveBill() { const item = { ...draft, amount: Number(draft.amount), id: editingId.value || `bill-${Date.now()}` }; if (editingId.value) bills.value = bills.value.map(bill => bill.id === editingId.value ? item : bill); else bills.value.unshift(item); closeEditor() }
function addTag() { if (tags.value.some(tag => tag.name === newTag.name)) return; tags.value.push({ id: `tag-${Date.now()}`, name: newTag.name, icon: newTag.icon, color: newTag.color, custom: true }); Object.assign(newTag, { name: '', icon: '💗', color: '#ff7898' }) }
function removeTag(id) { if (countByTag(id)) { window.alert('该标签仍有关联账单，请先修改对应账单标签。'); return } tags.value = tags.value.filter(tag => tag.id !== id) }
function daysInMonth(date) { const [year, month] = date.split('-').map(Number); return new Date(year, month, 0).getDate() }
function localDateKey(date) { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}` }
function isInPeriod(date) {
  const anchor = new Date(`${anchorDate.value}T00:00:00`); const target = new Date(`${date}T00:00:00`)
  if (period.value === 'year') return target.getFullYear() === anchor.getFullYear()
  if (period.value === 'month') return target.getFullYear() === anchor.getFullYear() && target.getMonth() === anchor.getMonth()
  const day = (anchor.getDay() + 6) % 7; const start = new Date(anchor); start.setDate(anchor.getDate() - day); const end = new Date(start); end.setDate(start.getDate() + 7)
  return target >= start && target < end
}
function trendData() {
  const anchor = new Date(`${anchorDate.value}T00:00:00`)
  if (period.value === 'year') return Array.from({ length: 12 }, (_, i) => ({ label: `${i + 1}月`, value: expenseBills.value.filter(item => item.date.startsWith(`${anchor.getFullYear()}-${String(i + 1).padStart(2, '0')}`)).reduce((sum, item) => sum + item.amount, 0) }))
  if (period.value === 'month') { const days = daysInMonth(anchorDate.value); return Array.from({ length: days }, (_, i) => ({ label: `${i + 1}日`, value: statBills.value.filter(item => Number(item.date.slice(8, 10)) === i + 1).reduce((sum, item) => sum + item.amount, 0) })) }
  const day = (anchor.getDay() + 6) % 7; const start = new Date(anchor); start.setDate(anchor.getDate() - day); return ['周一','周二','周三','周四','周五','周六','周日'].map((label, i) => { const date = new Date(start); date.setDate(start.getDate() + i); const key = localDateKey(date); return { label, value: expenseBills.value.filter(item => item.date === key).reduce((sum, item) => sum + item.amount, 0) } })
}

async function renderCharts() {
  if (view.value !== 'stats') return
  await nextTick()
  const [{ use, init }, { BarChart, LineChart, PieChart }, { GridComponent, TooltipComponent, LegendComponent }, { CanvasRenderer }] = await Promise.all([import('echarts/core'), import('echarts/charts'), import('echarts/components'), import('echarts/renderers')])
  use([BarChart, LineChart, PieChart, GridComponent, TooltipComponent, LegendComponent, CanvasRenderer])
  if (trendChartEl.value) {
    trendChart ??= init(trendChartEl.value)
    const trend = trendData()
    trendChart.setOption({ animationDuration: 700, grid: { left: 45, right: 18, top: 28, bottom: 35 }, tooltip: { trigger: 'axis', valueFormatter: value => `¥ ${money(value)}` }, xAxis: { type: 'category', data: trend.map(item => item.label), boundaryGap: period.value === 'year', axisLine: { lineStyle: { color: '#f2d6dc' } }, axisTick: { show: false }, axisLabel: { color: '#a8858c', interval: period.value === 'month' ? 4 : 0 } }, yAxis: { type: 'value', splitLine: { lineStyle: { color: '#f9e9ed', type: 'dashed' } }, axisLabel: { color: '#b4969d', formatter: value => value >= 1000 ? `${value / 1000}k` : value } }, series: [{ type: period.value === 'year' ? 'bar' : 'line', smooth: true, symbolSize: 7, barWidth: 22, data: trend.map(item => item.value), lineStyle: { width: 3, color: '#f36f91' }, itemStyle: { color: '#f36f91', borderRadius: [8, 8, 2, 2] }, areaStyle: period.value === 'year' ? undefined : { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: 'rgba(243,111,145,.32)' }, { offset: 1, color: 'rgba(243,111,145,.02)' }] } } }] }, true)
  }
  if (categoryChartEl.value) {
    categoryChart ??= init(categoryChartEl.value)
    categoryChart.setOption({ animationDuration: 700, tooltip: { trigger: 'item', formatter: params => `${params.name}<br>¥ ${money(params.value)} · ${params.percent}%` }, series: [{ type: 'pie', radius: ['52%', '76%'], center: ['50%', '48%'], padAngle: 3, itemStyle: { borderRadius: 8 }, label: { show: false }, data: categoryStats.value.map(item => ({ name: item.name, value: item.value, itemStyle: { color: item.color } })) }] }, true)
  }
}
function resizeCharts() { trendChart?.resize(); categoryChart?.resize() }

watch([bills, tags], () => localStorage.setItem(STORAGE_KEY, JSON.stringify({ bills: bills.value, tags: tags.value })), { deep: true })
watch([view, period, anchorDate, statBills], () => void renderCharts(), { deep: true })
watch(() => editorOpen.value || tagPanelOpen.value, open => { document.body.style.overflow = open ? 'hidden' : '' })
onMounted(() => {
  window.addEventListener('resize', resizeCharts)
})
onBeforeUnmount(() => { window.removeEventListener('resize', resizeCharts); trendChart?.dispose(); categoryChart?.dispose(); document.body.style.overflow = '' })
</script>

<style scoped>
:global(*){box-sizing:border-box}.ledger-app{--pink:#f36f91;--deep:#633c49;--muted:#a9848d;--line:#f1d9df;min-height:100vh;color:var(--deep);background:#fff6f8;font-family:"Microsoft YaHei","PingFang SC",sans-serif}.ledger-app button,.ledger-app input,.ledger-app select,.ledger-app textarea{font:inherit}.pink-clouds{position:fixed;inset:0;overflow:hidden;pointer-events:none}.pink-clouds:before{content:"";position:absolute;inset:0;opacity:.32;background-image:radial-gradient(#f8a8bb 1.2px,transparent 1.2px);background-size:28px 28px;mask-image:linear-gradient(#000,transparent 65%)}.pink-clouds i{position:absolute;border-radius:50%;filter:blur(4px);opacity:.5}.pink-clouds i:nth-child(1){width:360px;height:260px;right:-80px;top:80px;background:#ffd1de}.pink-clouds i:nth-child(2){width:300px;height:220px;left:-100px;top:420px;background:#ffe0e7}.pink-clouds i:nth-child(3){width:240px;height:180px;right:20%;bottom:-100px;background:#ffd7e5}.topbar{position:sticky;z-index:30;top:0;height:72px;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:0 clamp(18px,3vw,48px);border-bottom:1px solid rgba(241,217,223,.9);background:rgba(255,250,251,.88);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)}.back-button,.add-button{width:max-content;height:40px;padding:0 16px;border:1px solid var(--line);border-radius:14px;color:#895968;background:#fff;cursor:pointer}.add-button{justify-self:end;border-color:#f36f91;color:#fff;background:linear-gradient(135deg,#ff91ad,#ed6689);box-shadow:0 8px 22px rgba(243,111,145,.25);font-weight:700}.brand{display:flex;align-items:center;gap:11px}.brand>div{display:grid}.brand strong{font-size:16px}.brand small{color:var(--muted);font-size:11px}.kitty{position:relative;width:42px;height:34px;border:2px solid #ef86a0;border-radius:48% 48% 45% 45%;background:#fff}.kitty:before,.kitty:after{content:"";position:absolute;z-index:-1;top:-9px;width:13px;height:15px;border:2px solid #ef86a0;background:#fff;transform:rotate(25deg)}.kitty:before{left:2px;border-radius:7px 1px}.kitty:after{right:2px;border-radius:1px 7px;transform:rotate(-25deg)}.kitty i:before,.kitty i:after{content:"";position:absolute;top:15px;width:3px;height:4px;border-radius:50%;background:#6b4b55}.kitty i:before{left:10px}.kitty i:after{right:10px}.kitty b{position:absolute;left:19px;top:20px;width:4px;height:3px;border-radius:50%;background:#f4a76f}.kitty b:before{content:"🎀";position:absolute;left:13px;top:-17px;font-size:15px}.ledger-main{position:relative;z-index:2;width:min(1480px,95vw);margin:auto;padding:24px 0 50px}.hero-card{display:grid;grid-template-columns:1.1fr 1fr .9fr;align-items:center;gap:32px;padding:24px 30px;border:1px solid #f1d5dc;border-radius:26px;background:linear-gradient(120deg,rgba(255,255,255,.94),rgba(255,235,241,.92));box-shadow:0 18px 45px rgba(173,88,111,.1)}.hero-copy>span,.budget-box span{color:var(--muted);font-size:13px}.hero-copy>strong{display:block;margin:4px 0;color:#573541;font:800 34px/1.2 Manrope,sans-serif}.hero-copy>strong small{margin-right:5px;font-size:17px}.hero-copy p{margin:0;color:#b08a94;font-size:12px}.hero-copy p b{color:#e76788}.budget-box>div:first-child{display:flex;justify-content:space-between}.budget-box>div>b{color:#e96688}.budget-track{height:10px;margin:12px 0 8px;overflow:hidden;border-radius:99px;background:#f5dce2}.budget-track i{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,#ff9eb4,#ef6b8e)}.budget-box small{color:#aa858e;font-size:11px}.couple-share{display:flex;align-items:center;justify-content:center;gap:15px;border-left:1px dashed #eccbd3}.couple-share>div{display:flex;align-items:center;gap:8px}.couple-share>i{color:#f07795;font-size:20px}.couple-share p{display:grid;margin:0}.couple-share p b{font-size:15px}.couple-share p small{color:var(--muted);font-size:10px}.avatar,.payer>i{display:grid;place-items:center;width:40px;height:40px;border-radius:50%;font-style:normal;font-weight:800}.boy{color:#327d9f;background:#d8f2ff}.girl{color:#c15077;background:#ffe0e9}.view-tabs{display:flex;gap:6px;margin:20px 0 12px;padding:5px;width:max-content;border:1px solid var(--line);border-radius:15px;background:rgba(255,255,255,.75)}.view-tabs button{padding:9px 16px;border:0;border-radius:11px;color:#9b7780;background:transparent;cursor:pointer}.view-tabs button.active{color:#fff;background:#ef7292;box-shadow:0 5px 12px rgba(239,114,146,.22)}.view-tabs button span{margin-left:3px;padding:1px 6px;border-radius:99px;background:rgba(255,255,255,.2);font-size:10px}.panel{border:1px solid var(--line);border-radius:20px;background:rgba(255,255,255,.92);box-shadow:0 12px 35px rgba(125,68,83,.07)}.records-panel{overflow:hidden}.panel-toolbar{display:flex;align-items:center;gap:9px;padding:14px 16px;border-bottom:1px solid #f4e3e7}.search-box{height:38px;display:flex;align-items:center;gap:7px;min-width:260px;padding:0 11px;border:1px solid var(--line);border-radius:10px;background:#fff}.search-box span{color:#e76a8a;font-size:20px}.search-box input{min-width:0;border:0;outline:0;color:#67434d}.panel-toolbar select,.stats-toolbar input{height:38px;padding:0 30px 0 11px;border:1px solid var(--line);border-radius:10px;outline:0;color:#7e5964;background:#fff}.batch-delete{height:38px;padding:0 12px;border:1px solid #ef9aab;border-radius:10px;color:#d84e6f;background:#fff3f6;cursor:pointer}.result-count{margin-left:auto;color:#aa858e;font-size:12px}.sheet-wrap{overflow:auto}.sheet-wrap table{width:100%;min-width:1120px;border-collapse:collapse}.sheet-wrap th{height:44px;padding:0 12px;text-align:left;color:#9e7b84;background:#fff8fa;font-size:12px;font-weight:600;white-space:nowrap}.sheet-wrap td{height:58px;padding:0 12px;border-top:1px solid #f6e7eb;color:#73515b;font-size:13px}.sheet-wrap tbody tr:hover,.sheet-wrap tbody tr.selected{background:#fff8fa}.sheet-wrap input[type=checkbox]{accent-color:#ee6f90}.sortable{cursor:pointer}.sortable span{color:#e8879f}.amount-head,.amount{text-align:right!important}.amount{color:#df5e7f!important;font-weight:800;white-space:nowrap}.tag-chip{display:inline-flex;align-items:center;gap:5px;padding:5px 9px;border:1px solid;border-radius:99px;font-size:12px;font-weight:700;white-space:nowrap}.tag-chip i{font-style:normal}.payer{display:flex;align-items:center;gap:6px;white-space:nowrap}.payer>i{width:26px;height:26px;font-size:11px}.payment{padding:4px 7px;border-radius:6px;color:#8d6b73;background:#f7eff1;font-size:11px}.note{max-width:170px;overflow:hidden;color:#a78890!important;text-overflow:ellipsis;white-space:nowrap}.row-actions{display:flex;gap:5px}.row-actions button{padding:5px 8px;border:0;border-radius:7px;color:#ad6f80;background:#fff0f4;cursor:pointer}.row-actions button:last-child{color:#c66d7a;background:#fff5f5}.empty-row{height:130px!important;text-align:center;color:#b18c95!important}.sheet-footer{display:flex;align-items:center;gap:12px;padding:13px 18px;border-top:1px solid var(--line);background:#fff9fa}.sheet-footer span{color:#9f7a84;font-size:12px}.sheet-footer strong{color:#e66082;font-size:18px}.sheet-footer small{margin-left:auto;color:#b3949b}.stats-view{display:grid;gap:13px}.stats-toolbar{display:flex;align-items:center;padding:17px 20px}.stats-toolbar>div:first-child span,.chart-card header span,.insight-card header span,.payer-card header span{color:#e96c8c;font-size:11px;font-weight:700}.stats-toolbar h2,.chart-card h3,.insight-card h3,.payer-card h3{margin:3px 0 0;color:#694550}.period-switch{display:flex;margin-left:auto;margin-right:12px;padding:4px;border-radius:11px;background:#fff1f5}.period-switch button{padding:7px 14px;border:0;border-radius:8px;color:#a87b87;background:transparent;cursor:pointer}.period-switch button.active{color:#fff;background:#ed7594}.stat-cards{display:grid;grid-template-columns:repeat(4,1fr);gap:13px}.stat-cards article{display:grid;padding:17px 19px;border:1px solid var(--line);border-radius:17px;background:rgba(255,255,255,.92);box-shadow:0 9px 28px rgba(125,68,83,.06)}.stat-cards span{color:#9e7882;font-size:12px}.stat-cards strong{margin:7px 0 2px;color:#633c49;font-size:23px}.stat-cards small{color:#b18e97}.charts-grid{display:grid;grid-template-columns:1.45fr .8fr;gap:13px}.chart-card,.insight-card,.payer-card{padding:18px}.chart-card header,.insight-card header,.payer-card header{display:flex;justify-content:space-between}.chart-card header b{color:#e05d7e}.chart{height:265px}.category-card{position:relative}.category-legend{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:-15px}.category-legend span{display:grid;grid-template-columns:8px 1fr auto;align-items:center;gap:5px;color:#8e6873;font-size:11px}.category-legend i{width:8px;height:8px;border-radius:3px}.category-legend b{color:#6d4a54}.insight-main{display:flex;align-items:center;gap:12px;margin:16px 0;padding:13px;border-radius:14px;background:#fff3f6}.insight-main>span{display:grid;place-items:center;flex:0 0 44px;height:44px;border-radius:14px;background:#fff;font-size:22px}.insight-main p{margin:0;color:#966f79;font-size:12px;line-height:1.7}.insight-main b{color:#db5e7e}.rank-list{display:grid;gap:7px}.rank-list>div{display:grid;grid-template-columns:22px 9px 1fr auto;align-items:center;gap:8px;padding:7px 8px;border-radius:9px;background:#fff9fa}.rank-list span{display:grid;place-items:center;width:22px;height:22px;border-radius:7px;color:#e06786;background:#ffe6ec;font-size:10px}.rank-list i{width:9px;height:9px;border-radius:3px}.rank-list b{font-size:12px}.rank-list em{color:#8e6873;font-size:11px;font-style:normal}.payer-bars{display:grid;gap:19px;margin-top:24px}.payer-bars>div{display:flex;align-items:center;gap:11px}.payer-bars p{flex:1;display:grid;grid-template-columns:1fr auto;margin:0}.payer-bars p>b{font-size:13px}.payer-bars p>small{color:#a17c86;font-size:10px}.payer-bars p>i{grid-column:1/-1;height:8px;margin:7px 0 5px;overflow:hidden;border-radius:99px;background:#f5e3e7}.payer-bars p>i em{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,#ff9db4,#ed6a8c)}.modal-backdrop{position:fixed;z-index:100;inset:0;display:grid;place-items:center;padding:20px;background:rgba(92,53,65,.3);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}.bill-editor,.tag-manager{width:min(650px,96vw);max-height:92vh;overflow:auto;padding:24px;border:1px solid #f0ced7;border-radius:25px;background:#fffafb;box-shadow:0 30px 90px rgba(87,46,59,.22)}.bill-editor>header,.tag-manager>header{display:flex;justify-content:space-between}.bill-editor header span,.tag-manager header span{color:#e86a8a;font-size:11px}.bill-editor h2,.tag-manager h2{margin:3px 0 0}.bill-editor header button,.tag-manager header button{width:36px;height:36px;border:1px solid var(--line);border-radius:50%;color:#b07082;background:#fff;cursor:pointer}.type-switch{display:flex;margin:18px 0 12px;padding:4px;border-radius:12px;background:#fff0f4}.type-switch button{flex:1;padding:8px;border:0;border-radius:9px;color:#a47783;background:transparent;cursor:pointer}.type-switch button.active{color:#fff;background:#ee7695}.amount-input>span,.form-grid label>span{display:block;margin-bottom:6px;color:#8b6470;font-size:12px}.amount-input>div{display:flex;align-items:center;border-bottom:2px solid #f0c4cf}.amount-input b{color:#ef6d8d;font-size:22px}.amount-input input{width:100%;padding:7px 10px;border:0;outline:0;color:#57343f;background:transparent;font:800 32px Manrope,sans-serif}.bill-editor fieldset{margin:17px 0;padding:0;border:0}.bill-editor legend{margin-bottom:8px;color:#8b6470;font-size:12px}.tag-options{display:flex;flex-wrap:wrap;gap:7px}.tag-options button{display:flex;align-items:center;gap:5px;padding:7px 10px;border:1px solid #f0dde2;border-radius:10px;color:#8b6670;background:#fff;cursor:pointer}.tag-options button.active{border-color:var(--tag-color);color:var(--tag-color);background:color-mix(in srgb,var(--tag-color) 9%,white)}.form-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}.form-grid label.full{grid-column:1/-1}.form-grid input,.form-grid select,.form-grid textarea{width:100%;padding:10px 11px;border:1px solid var(--line);border-radius:10px;outline:0;color:#6e4b55;background:#fff}.form-grid textarea{resize:vertical}.bill-editor footer{display:flex;justify-content:flex-end;gap:8px;margin-top:18px}.bill-editor footer button{padding:10px 17px;border:1px solid var(--line);border-radius:11px;color:#996f7a;background:#fff;cursor:pointer}.bill-editor footer .save-button{border-color:#ed6e8e;color:#fff;background:#ed6e8e}.managed-tags{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:20px 0}.managed-tags>div{display:grid;grid-template-columns:38px 1fr auto;align-items:center;gap:9px;padding:9px;border:1px solid #f1dee3;border-radius:12px}.managed-tags>div>span{display:grid;place-items:center;width:38px;height:38px;border-radius:12px}.managed-tags p{display:grid;margin:0}.managed-tags p small{color:#af8a94}.managed-tags button{border:0;color:#d3627d;background:transparent;cursor:pointer}.managed-tags em{color:#b8979f;font-size:10px;font-style:normal}.new-tag{display:grid;grid-template-columns:70px 1fr 45px auto;gap:7px;padding-top:15px;border-top:1px solid var(--line)}.new-tag input{min-width:0;padding:9px;border:1px solid var(--line);border-radius:9px}.new-tag input[type=color]{padding:3px}.new-tag button{border:0;border-radius:9px;color:#fff;background:#ed7292;cursor:pointer}.modal-enter-active,.modal-leave-active{transition:.28s cubic-bezier(.16,1,.3,1)}.modal-enter-from,.modal-leave-to{opacity:0}.modal-enter-from>*,.modal-leave-to>*{transform:translateY(14px) scale(.96)}
@media(max-width:1000px){.hero-card{grid-template-columns:1fr 1fr}.couple-share{grid-column:1/-1;border-left:0;border-top:1px dashed #eccbd3;padding-top:15px}.stat-cards{grid-template-columns:1fr 1fr}.charts-grid{grid-template-columns:1fr}.panel-toolbar{flex-wrap:wrap}.result-count{margin-left:0}.search-box{flex:1}.brand small{display:none}}
@media(max-width:650px){.topbar{grid-template-columns:auto 1fr auto;padding:0 10px}.brand{justify-self:center}.brand>div{display:none}.back-button{width:42px;overflow:hidden;padding:0;font-size:0}.back-button:first-letter{font-size:24px}.add-button{padding:0 10px}.ledger-main{width:94vw;padding-top:14px}.hero-card{grid-template-columns:1fr;padding:20px}.budget-box,.couple-share{grid-column:auto}.couple-share{justify-content:flex-start}.view-tabs{width:100%}.view-tabs button{flex:1;padding:8px 5px}.panel-toolbar{align-items:stretch}.search-box{flex-basis:100%}.panel-toolbar select{flex:1}.stat-cards{grid-template-columns:1fr 1fr;gap:8px}.stat-cards article{padding:13px}.stat-cards strong{font-size:17px}.stats-toolbar{flex-wrap:wrap;gap:10px}.stats-toolbar>div:first-child{width:100%}.period-switch{margin-left:0}.charts-grid{grid-template-columns:1fr}.form-grid,.managed-tags{grid-template-columns:1fr}.new-tag{grid-template-columns:60px 1fr 42px}.new-tag button{grid-column:1/-1;padding:9px}.bill-editor,.tag-manager{padding:18px}.category-legend{grid-template-columns:1fr}.chart{height:240px}}
</style>
