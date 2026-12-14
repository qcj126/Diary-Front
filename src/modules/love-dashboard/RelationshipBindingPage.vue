<template>
  <div class="binding-page">
    <div class="binding-bg" aria-hidden="true"><i></i><i></i><i></i></div>
    <header><div class="mini-brand"><span>♥</span><div><b>DIARY//LOVE</b><small>情侣关系连接中心</small></div></div><span class="secure"><i></i>当前账号已登录</span></header>

    <main>
      <section class="message-panel">
        <span class="eyebrow">情侣空间尚未开启</span>
        <h1>请先绑定情侣关系<br><em>再开始共同生活。</em></h1>
        <p>绑定后，你们可以共同使用厨房、相册、足迹、记录、账本和悄悄话。情侣空间中的数据对双方可见。</p>
        <div class="feature-list"><span>共同记录</span><span>情侣厨房</span><span>共同相册</span><span>足迹地图</span><span>共同账本</span><span>悄悄话</span></div>
        <div class="privacy-note"><b>♡</b><span><strong>双向关系</strong><small>绑定对象必须已经注册；关系建立后，两个人都会进入同一个情侣空间。</small></span></div>
      </section>

      <section class="binding-card">
        <div class="kitty" aria-hidden="true"><i></i><b></b><span>🎀</span></div>
        <div class="card-title"><span>建立情侣关系</span><h2>连接我们的空间</h2><p>填写伴侣的登录账号，并确认你们开始相伴的日期。</p></div>

        <form @submit.prevent="submitBinding">
          <label><span>伴侣账号</span><div><i>♡</i><input v-model.trim="partnerName" maxlength="32" autocomplete="off" placeholder="请输入伴侣的用户名" required></div><small>对方需要先完成账号注册</small></label>
          <label><span>开始相伴的日期</span><div><i>✦</i><input v-model="startDate" type="date" :max="today" required></div><small>它会用于计算你们已经相伴的天数</small></label>
          <p v-if="notice" :class="['notice', noticeType]">{{ notice }}</p>
          <button class="bind-submit" type="submit" :disabled="submitting || !canSubmit"><span>{{ submitting ? '正在确认关系…' : '绑定并进入情侣空间' }}</span><i>♥</i></button>
        </form>

        <footer><span>绑定即表示双方同意共享情侣空间数据</span></footer>
      </section>
    </main>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { saveRelationshipApi } from '../love-records/api/loveRecords'

const emit = defineEmits(['bound'])
const today = new Date().toISOString().slice(0, 10)
const partnerName = ref('')
const startDate = ref(today)
const submitting = ref(false)
const notice = ref('')
const noticeType = ref('error')
const canSubmit = computed(() => partnerName.value.length >= 2 && Boolean(startDate.value))

async function submitBinding() {
  if (!canSubmit.value || submitting.value) return
  submitting.value = true
  notice.value = ''
  try {
    const relationship = await saveRelationshipApi(
      { startDate: startDate.value, partnerName: partnerName.value, anniversaries: [] },
      startDate.value,
      partnerName.value,
    )
    noticeType.value = 'success'
    notice.value = '情侣关系绑定成功，正在进入你们的空间……'
    window.setTimeout(() => emit('bound', relationship), 450)
  } catch (error) {
    noticeType.value = 'error'
    notice.value = error instanceof Error ? error.message : '绑定失败，请稍后重试'
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
:global(*){box-sizing:border-box}.binding-page{--pink:#ed6e91;--ink:#65404e;--muted:#9f7b86;min-height:100vh;overflow:hidden;color:var(--ink);background:#fff7f9;font-family:"Microsoft YaHei","PingFang SC",sans-serif}.binding-page button,.binding-page input{font:inherit}.binding-bg{position:fixed;inset:0;pointer-events:none;background:radial-gradient(circle at 20% 28%,rgba(255,182,204,.5),transparent 27%),radial-gradient(circle at 82% 70%,rgba(255,211,225,.65),transparent 25%)}.binding-bg:after{content:"";position:absolute;inset:0;opacity:.3;background-image:radial-gradient(#ed91ab 1.2px,transparent 1.2px);background-size:30px 30px;mask-image:linear-gradient(#000,transparent 78%)}.binding-bg i{position:absolute;border-radius:50%;background:rgba(255,255,255,.65);filter:blur(2px)}.binding-bg i:nth-child(1){left:5%;top:20%;width:100px;height:55px}.binding-bg i:nth-child(2){right:8%;top:15%;width:130px;height:65px}.binding-bg i:nth-child(3){left:42%;bottom:4%;width:160px;height:75px}.binding-page>header{position:relative;z-index:2;height:70px;display:flex;align-items:center;justify-content:space-between;padding:0 4vw;border-bottom:1px solid #f0d6dd;background:rgba(255,251,252,.78);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px)}.mini-brand{display:flex;align-items:center;gap:10px}.mini-brand>span{display:grid;place-items:center;width:38px;height:38px;border-radius:14px;color:#fff;background:linear-gradient(135deg,#ff92ae,#e96187);box-shadow:0 8px 20px rgba(220,82,123,.2)}.mini-brand>div{display:grid}.mini-brand b{font-size:14px}.mini-brand small{color:var(--muted);font-size:10px}.secure{display:flex;align-items:center;gap:7px;color:#a27b86;font-size:11px}.secure i{width:7px;height:7px;border-radius:50%;background:#62c59a;box-shadow:0 0 0 4px rgba(98,197,154,.13)}main{position:relative;z-index:2;min-height:calc(100vh - 70px);display:grid;grid-template-columns:minmax(0,1.05fr) minmax(440px,.72fr);align-items:center;gap:clamp(35px,6vw,100px);width:min(1200px,92vw);margin:auto;padding:35px 0}.message-panel{padding-left:2vw}.eyebrow{color:var(--pink);font-size:12px;font-weight:800;letter-spacing:.16em}.message-panel h1{margin:14px 0 18px;color:#5c3945;font:900 clamp(43px,5.5vw,76px)/1.08 Georgia,"Noto Serif SC",serif;letter-spacing:-.04em}.message-panel h1 em{color:var(--pink);font-style:normal}.message-panel>p{max-width:650px;color:#96707b;font-size:15px;line-height:1.9}.feature-list{display:flex;flex-wrap:wrap;gap:8px;margin:24px 0}.feature-list span{padding:7px 11px;border:1px solid #edc8d2;border-radius:99px;color:#9a6273;background:rgba(255,255,255,.7);font-size:11px}.privacy-note{max-width:570px;display:flex;align-items:center;gap:11px;padding:13px 15px;border:1px solid #efdae0;border-radius:17px;background:rgba(255,255,255,.67)}.privacy-note>b{display:grid;place-items:center;flex:0 0 40px;height:40px;border-radius:13px;color:#e76488;background:#ffe8ee}.privacy-note>span{display:grid}.privacy-note small{margin-top:3px;color:#a8848d;font-size:11px;line-height:1.5}.binding-card{position:relative;padding:37px 34px 25px;border:1px solid #efcbd5;border-radius:30px;background:rgba(255,255,255,.92);box-shadow:0 28px 70px rgba(139,66,88,.13),inset 0 0 0 4px rgba(255,255,255,.7);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)}.kitty{position:absolute;right:28px;top:-28px;width:72px;height:59px;border:3px solid #ed83a0;border-radius:48%;background:#fff;box-shadow:0 12px 25px rgba(196,83,116,.13)}.kitty:before,.kitty:after{content:"";position:absolute;z-index:-1;top:-15px;width:23px;height:28px;border:3px solid #ed83a0;background:#fff}.kitty:before{left:5px;border-radius:15px 2px;transform:rotate(24deg)}.kitty:after{right:5px;border-radius:2px 15px;transform:rotate(-24deg)}.kitty i:before,.kitty i:after{content:"";position:absolute;top:24px;width:5px;height:6px;border-radius:50%;background:#64424d}.kitty i:before{left:18px}.kitty i:after{right:18px}.kitty b{position:absolute;left:33px;top:35px;width:6px;height:4px;border-radius:50%;background:#f0a36e}.kitty>span{position:absolute;right:-9px;top:-8px;font-size:24px}.card-title>span{color:var(--pink);font-size:11px;font-weight:800}.card-title h2{margin:5px 0;color:#603b48;font-size:27px}.card-title p{margin:0;color:#a17d87;font-size:12px}.binding-card form{display:grid;gap:16px;margin-top:25px}.binding-card label>span{display:block;margin-bottom:7px;color:#815966;font-size:12px;font-weight:700}.binding-card label>div{height:48px;display:flex;align-items:center;border:1px solid #efd5dc;border-radius:12px;background:#fff}.binding-card label>div:focus-within{border-color:#ed87a1;box-shadow:0 0 0 3px rgba(237,110,145,.1)}.binding-card label i{display:grid;place-items:center;width:43px;color:#e86b8b;font-style:normal}.binding-card input{min-width:0;flex:1;height:100%;padding:0 12px 0 0;border:0;outline:0;color:#67434f;background:transparent}.binding-card label>small{display:block;margin-top:5px;color:#b08e97;font-size:10px}.notice{margin:0;padding:9px 11px;border-radius:10px;font-size:11px}.notice.error{color:#bc5269;background:#fff0f2}.notice.success{color:#438b6c;background:#edf9f3}.bind-submit{height:50px;display:flex;align-items:center;justify-content:center;gap:8px;border:0;border-radius:14px;color:#fff;background:linear-gradient(135deg,#ff8eab,#e85f86);box-shadow:0 10px 24px rgba(226,88,128,.23);cursor:pointer;font-weight:800}.bind-submit:disabled{opacity:.48;cursor:not-allowed}.bind-submit i{font-style:normal}.binding-card>footer{margin-top:17px;padding-top:15px;border-top:1px dashed #edd3da;color:#ad8992;text-align:center;font-size:10px}
@media(max-width:900px){.binding-page{overflow:auto}main{grid-template-columns:1fr;width:min(680px,92vw);padding:45px 0}.message-panel{padding:0;text-align:center}.message-panel>p,.privacy-note{margin-left:auto;margin-right:auto}.feature-list{justify-content:center}.binding-card{margin-top:8px}}
@media(max-width:520px){.binding-page>header{height:60px}.secure{display:none}main{min-height:calc(100vh - 60px);padding:25px 0}.message-panel h1{font-size:37px}.message-panel>p{font-size:13px}.privacy-note{display:none}.binding-card{padding:30px 20px 22px}.kitty{right:18px;transform:scale(.85)}.card-title h2{font-size:23px}}
</style>
