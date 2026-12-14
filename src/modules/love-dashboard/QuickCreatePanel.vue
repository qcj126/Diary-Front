<template>
  <Teleport to="body">
    <Transition name="quick-panel">
      <div v-if="open" class="quick-panel-backdrop" :data-theme="theme" @click.self="emit('close')">
        <section class="quick-panel" role="dialog" aria-modal="true" aria-labelledby="quick-panel-title">
          <header>
            <div>
              <span>CREATE TOGETHER</span>
              <h2 id="quick-panel-title">新增共同生活记录</h2>
              <p>一次填写足迹、共同记录和账单，保存后将作为一个组合请求提交。</p>
            </div>
          </header>

          <form class="quick-create-form" @submit.prevent="submitDraft">
            <div class="quick-form-grid">
            <section class="quick-form footprint-form">
              <div class="form-heading"><span>⌖</span><div><small>足迹地图</small><strong>新增足迹</strong></div></div>
              <label><span>地点名称</span><input v-model.trim="footprint.name" required placeholder="例如：洪崖洞夜景"></label>
              <div class="field-row">
                <label><span>省份</span><input v-model.trim="footprint.province" required placeholder="重庆市"></label>
                <label><span>城市</span><input v-model.trim="footprint.city" required placeholder="重庆市"></label>
              </div>
              <label><span>详细地址</span><input v-model.trim="footprint.address" required placeholder="街道、门牌号或景区名称"></label>
              <div class="field-row">
                <label><span>日期</span><input v-model="footprint.date" type="date" required></label>
                <label><span>经纬度（可选）</span><input v-model.trim="footprint.coordinate" placeholder="29.56, 106.55"></label>
              </div>
              <label class="upload-field"><span>意义照片（1 张）</span><input type="file" accept="image/*" @change="handleFootprintPhoto"><i>{{ footprint.photo ? '已选择照片' : '点击上传照片' }}</i></label>
            </section>

            <section class="quick-form record-form">
              <div class="form-heading"><span>✦</span><div><small>共同记录</small><strong>新增记录</strong></div></div>
              <label><span>记录标题</span><input v-model.trim="record.title" required placeholder="今天发生了什么"></label>
              <div class="field-row">
                <label><span>地点</span><input v-model.trim="record.location" required placeholder="我们的家"></label>
                <label><span>日期</span><input v-model="record.date" type="date" required></label>
              </div>
              <label><span>记录内容</span><textarea v-model.trim="record.summary" required rows="4" placeholder="写下值得一起记住的片段……"></textarea></label>
              <label class="mood-field"><span>心情指数</span><span class="mood-stars"><label v-for="star in 5" :key="star"><input v-model.number="record.mood" type="radio" :value="star"><i :class="{ active: star <= record.mood }">♥</i></label></span></label>
              <label class="upload-field"><span>记录照片（可多选）</span><input type="file" accept="image/*" multiple @change="handleRecordPhotos"><i>{{ record.images.length ? `已选择 ${record.images.length} 张` : '点击上传照片' }}</i></label>
            </section>

            <section class="quick-form bill-form">
              <div class="form-heading"><span>¥</span><div><small>共同账本</small><strong>新增账单</strong></div></div>
              <label><span>消费名称</span><input v-model.trim="bill.title" required placeholder="例如：周末晚餐"></label>
              <div class="field-row">
                <label><span>金额</span><input v-model.number="bill.amount" type="number" min="0.01" step="0.01" required placeholder="0.00"></label>
                <label><span>日期</span><input v-model="bill.date" type="date" required></label>
              </div>
              <label><span>账单标签</span><select v-model="bill.tagId"><option v-for="tag in billTags" :key="tag.id" :value="tag.id">{{ tag.icon }} {{ tag.name }}</option></select></label>
              <div class="field-row">
                <label><span>付款人</span><select v-model="bill.payer"><option>阿森</option><option>小桃</option></select></label>
                <label><span>支付方式</span><select v-model="bill.payment"><option>微信</option><option>支付宝</option><option>银行卡</option><option>现金</option></select></label>
              </div>
              <label><span>备注</span><textarea v-model.trim="bill.note" rows="4" placeholder="补充这笔消费的用途……"></textarea></label>
            </section>
            </div>

            <footer class="form-actions">
              <span>保存后由 diary-record 统一协调三个业务模块</span>
              <button class="cancel-button" type="button" @click="emit('close')">取消</button>
              <button class="save-button" type="submit">保存</button>
            </footer>
          </form>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { reactive, watch } from 'vue'

const props = defineProps({
  open: { type: Boolean, default: false },
  theme: { type: String, default: 'neon' },
})
const emit = defineEmits(['close', 'saved', 'submit'])

const today = () => new Date().toISOString().slice(0, 10)
const footprint = reactive(emptyFootprint())
const record = reactive(emptyRecord())
const bill = reactive(emptyBill())
const billTags = [
  { id: 'food', name: '饮食', icon: '🍓', color: '#ff7898' },
  { id: 'clothes', name: '衣物', icon: '🎀', color: '#c987e8' },
  { id: 'home', name: '居住', icon: '🏠', color: '#ffad6b' },
  { id: 'travel', name: '出行', icon: '🚗', color: '#67b9e8' },
  { id: 'fun', name: '娱乐', icon: '🎡', color: '#ff8ebe' },
  { id: 'health', name: '医疗', icon: '💊', color: '#65c5a8' },
  { id: 'study', name: '学习', icon: '📚', color: '#8e9aee' },
  { id: 'gift', name: '礼物', icon: '🎁', color: '#ef6f83' },
  { id: 'daily', name: '日用', icon: '🧴', color: '#b99178' },
  { id: 'other', name: '其他', icon: '✨', color: '#9b91aa' },
]

function emptyFootprint() { return { name: '', province: '', city: '', address: '', date: today(), coordinate: '', photo: '' } }
function emptyRecord() { return { title: '', location: '', date: today(), summary: '', mood: 5, images: [] } }
function emptyBill() { return { title: '', amount: null, date: today(), tagId: 'food', payer: '阿森', payment: '微信', note: '' } }
function readFile(file) { return new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result || '')); reader.onerror = reject; reader.readAsDataURL(file) }) }

async function handleFootprintPhoto(event) {
  const file = event.target.files?.[0]
  footprint.photo = file ? await readFile(file) : ''
}

async function handleRecordPhotos(event) {
  const files = [...(event.target.files || [])].slice(0, 12)
  record.images = await Promise.all(files.map(readFile))
}

function submitDraft() {
  const [latitude, longitude] = footprint.coordinate.split(',').map(value => Number(value.trim()))
  const payload = {
    footprint: {
      name: footprint.name,
      province: footprint.province,
      city: footprint.city,
      address: footprint.address,
      visitDate: footprint.date,
      latitude: Number.isFinite(latitude) ? latitude : null,
      longitude: Number.isFinite(longitude) ? longitude : null,
      photo: footprint.photo || null,
    },
    record: {
      title: record.title,
      location: record.location,
      recordDate: record.date,
      content: record.summary,
      moodScore: record.mood,
      images: [...record.images],
    },
    bill: {
      title: bill.title,
      amount: Number(bill.amount),
      billDate: bill.date,
      tagId: bill.tagId,
      payer: bill.payer,
      payment: bill.payment,
      note: bill.note,
      type: 'EXPENSE',
    },
  }
  emit('submit', payload)
  emit('saved', '表单已整理完成，等待接入 diary-record 接口')
  Object.assign(footprint, emptyFootprint())
  Object.assign(record, emptyRecord())
  Object.assign(bill, emptyBill())
  emit('close')
}

watch(() => props.open, value => { document.body.style.overflow = value ? 'hidden' : '' }, { immediate: true })
</script>

<style scoped>
.quick-panel-backdrop{--primary:#66f6ff;--secondary:#4b8cff;--text:#effeff;--muted:#8ba1ac;--line:rgba(120,240,255,.22);--surface:rgba(8,18,27,.96);position:fixed;z-index:99999;inset:0;display:grid;place-items:center;padding:24px;background:rgba(1,5,10,.72);backdrop-filter:blur(13px);-webkit-backdrop-filter:blur(13px)}
.quick-panel-backdrop[data-theme='cute']{--primary:#ef6597;--secondary:#c489e8;--text:#65404f;--muted:#a37284;--line:rgba(239,101,151,.24);--surface:rgba(255,250,252,.98);background:rgba(111,61,80,.28)}
.quick-panel{width:min(1180px,96vw);max-height:92vh;overflow:auto;padding:26px;border:1px solid var(--line);border-radius:28px;color:var(--text);background:var(--surface);box-shadow:0 35px 100px rgba(0,0,0,.42)}
.quick-panel>header{display:flex;justify-content:space-between;gap:24px;margin-bottom:20px}.quick-panel>header span{color:var(--primary);font:800 11px/1 ui-monospace,monospace;letter-spacing:.16em}.quick-panel h2{margin:7px 0 4px;font-size:26px}.quick-panel header p{margin:0;color:var(--muted);font-size:14px}.quick-form-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.quick-form{display:flex;flex-direction:column;gap:12px;padding:18px;border:1px solid var(--line);border-radius:21px;background:color-mix(in srgb,var(--primary) 5%,transparent)}.form-heading{display:flex;align-items:center;gap:10px;padding-bottom:12px;border-bottom:1px solid var(--line)}.form-heading>span{display:grid;place-items:center;width:42px;height:42px;border-radius:13px;color:var(--primary);background:color-mix(in srgb,var(--primary) 12%,transparent);font-size:20px}.form-heading>div{display:grid;gap:3px}.form-heading small{color:var(--muted);font-size:12px}.form-heading strong{font-size:18px}.quick-form label{display:grid;gap:6px}.quick-form label>span:first-child{color:var(--muted);font-size:13px}.quick-form input,.quick-form select,.quick-form textarea{width:100%;min-width:0;padding:10px 11px;border:1px solid var(--line);border-radius:10px;outline:0;color:var(--text);background:color-mix(in srgb,var(--surface) 82%,white 6%);font:inherit;font-size:14px}.quick-form textarea{resize:vertical}.quick-form input:focus,.quick-form select:focus,.quick-form textarea:focus{border-color:var(--primary);box-shadow:0 0 0 3px color-mix(in srgb,var(--primary) 12%,transparent)}.field-row{display:grid;grid-template-columns:1fr 1fr;gap:9px}.upload-field{position:relative}.upload-field input{position:absolute;width:1px;height:1px;opacity:0}.upload-field i{display:grid;place-items:center;min-height:41px;border:1px dashed var(--line);border-radius:10px;color:var(--primary);background:color-mix(in srgb,var(--primary) 5%,transparent);cursor:pointer;font-size:13px;font-style:normal}.mood-field{display:flex!important;align-items:center;justify-content:space-between}.mood-stars{display:flex}.mood-stars label{position:relative;display:block}.mood-stars input{position:absolute;width:1px;height:1px;opacity:0}.mood-stars i{display:block;padding:2px;color:color-mix(in srgb,var(--muted) 42%,transparent);cursor:pointer;font-size:17px;font-style:normal}.mood-stars i.active{color:var(--primary)}.form-actions{position:sticky;bottom:-26px;display:flex;align-items:center;justify-content:flex-end;gap:10px;margin:18px -26px -26px;padding:15px 26px;border-top:1px solid var(--line);background:var(--surface);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px)}.form-actions>span{margin-right:auto;color:var(--muted);font-size:12px}.form-actions button{min-width:104px;min-height:43px;border-radius:12px;cursor:pointer;font-weight:800}.cancel-button{border:1px solid var(--line);color:var(--text);background:transparent}.save-button{border:0;color:#fff;background:linear-gradient(135deg,var(--primary),var(--secondary));box-shadow:0 8px 20px color-mix(in srgb,var(--primary) 18%,transparent)}.quick-panel-backdrop:not([data-theme='cute']) .save-button{color:#031015}.quick-panel-enter-active,.quick-panel-leave-active{transition:opacity .28s ease}.quick-panel-enter-active .quick-panel,.quick-panel-leave-active .quick-panel{transition:transform .3s cubic-bezier(.16,1,.3,1),opacity .25s ease}.quick-panel-enter-from,.quick-panel-leave-to{opacity:0}.quick-panel-enter-from .quick-panel,.quick-panel-leave-to .quick-panel{opacity:0;transform:translateY(15px) scale(.96)}
@media(max-width:900px){.quick-panel{padding:20px}.quick-form-grid{grid-template-columns:1fr}.quick-panel{max-height:94vh}.quick-form{min-height:auto}}
@media(max-width:560px){.quick-panel-backdrop{padding:8px}.quick-panel{width:100%;padding:16px;border-radius:20px}.quick-panel h2{font-size:21px}.quick-panel header p{font-size:12px}.field-row{grid-template-columns:1fr}.form-actions{bottom:-16px;margin:14px -16px -16px;padding:12px 16px}.form-actions>span{display:none}.form-actions button{flex:1;min-width:0}}
@media(prefers-reduced-motion:reduce){.quick-panel-enter-active,.quick-panel-leave-active,.quick-panel-enter-active .quick-panel,.quick-panel-leave-active .quick-panel{transition-duration:.01ms}}
</style>
