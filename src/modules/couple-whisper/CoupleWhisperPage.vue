<template>
  <div class="whisper-app">
    <div class="mail-sky" aria-hidden="true"><i></i><i></i><i></i></div>
    <header class="topbar">
      <button type="button" @click="$emit('back')">‹ 返回情侣空间</button>
      <div class="brand"><span class="kitty">✉</span><div><b>两个人的悄悄话</b><small>有些话，值得在刚刚好的时间被听见</small></div></div>
      <button class="compose-button" type="button" @click="openComposer">＋ 写一封悄悄话</button>
    </header>

    <main>
      <section class="mail-hero panel">
        <div><span>时光信箱</span><h1>把想说的话，<br>寄给未来某一刻的你</h1><p>可以立即送达，也可以选一个特别的日期。到时间前，这封信会被好好保管，不提前泄露半个字。</p><button type="button" @click="openComposer">写下此刻的心意</button></div>
        <div class="envelope-scene"><div class="envelope"><i>♥</i><span>TO：阿森</span></div><div class="floating-note">下一封信将在<br><b>{{ nextDeliveryText }}</b><br>送达</div></div>
      </section>

      <section class="mail-layout">
        <aside class="sidebar panel">
          <button v-for="item in tabs" :key="item.id" :class="{ active: tab === item.id }" type="button" @click="tab = item.id"><span>{{ item.icon }}</span><b>{{ item.name }}</b><em>{{ tabCount(item.id) }}</em></button>
          <div class="delivery-tip"><span>♡</span><b>定时送达说明</b><p>未到设定时间前，伴侣只会看到一只上锁的信封。</p></div>
        </aside>

        <section class="mailbox panel">
          <header><div><span>{{ activeTab.icon }}</span><div><h2>{{ activeTab.name }}</h2><small>{{ tabDescription }}</small></div></div><select v-model="filter"><option value="all">全部信件</option><option value="unread">只看未读</option><option value="scheduled">只看待送达</option></select></header>
          <div class="letters">
            <article v-for="letter in visibleLetters" :key="letter.id" :class="['letter-card', `paper-${letter.theme}`, { unread: !letter.read && letter.folder === 'inbox', locked: isLocked(letter) }]">
              <button class="letter-main" type="button" @click="openLetter(letter)">
                <span class="seal">{{ isLocked(letter) ? '🔒' : themeIcon(letter.theme) }}</span>
                <div class="letter-copy"><div><b>{{ letter.title || '没有标题的悄悄话' }}</b><span :class="statusClass(letter)">{{ statusText(letter) }}</span></div><p>{{ previewText(letter) }}</p><small>{{ letter.folder === 'inbox' ? `来自 ${letter.sender}` : `寄给 ${letter.receiver}` }} · {{ deliveryLabel(letter) }}</small></div>
                <time>{{ cardDate(letter) }}</time>
              </button>
              <footer><div><button v-for="emoji in letter.reactions || []" :key="emoji" type="button">{{ emoji }}</button></div><button type="button" @click="removeLetter(letter.id)">删除</button></footer>
            </article>
            <div v-if="!visibleLetters.length" class="empty"><span>💌</span><h3>这里还没有信</h3><p>{{ tab === 'draft' ? '写下一封悄悄话，稍后再决定何时寄出。' : '等待一封来自喜欢的人的信吧。' }}</p><button type="button" @click="openComposer">写一封信</button></div>
          </div>
        </section>
      </section>
    </main>

    <Transition name="modal">
      <div v-if="composerOpen" class="modal-backdrop" @click.self="closeComposer">
        <form class="composer" @submit.prevent="sendLetter">
          <header><div><span>写给阿森</span><h2>{{ editingDraftId ? '继续写这封信' : '写一封悄悄话' }}</h2></div><button type="button" aria-label="关闭" @click="closeComposer">×</button></header>
          <div class="paper-themes"><span>选择信纸心情</span><div><button v-for="theme in themes" :key="theme.id" :class="[`paper-${theme.id}`, { active: draft.theme === theme.id }]" type="button" @click="draft.theme = theme.id"><i>{{ theme.icon }}</i>{{ theme.name }}</button></div></div>
          <label><span>这封信的标题</span><input v-model.trim="draft.title" maxlength="30" placeholder="例如：等你下班后打开" required></label>
          <label><span>想对他说的话</span><textarea v-model.trim="draft.content" rows="7" maxlength="800" placeholder="慢慢写，不着急……" required></textarea><small>{{ draft.content.length }} / 800</small></label>
          <fieldset><legend>什么时候送达？</legend><div class="send-mode"><button :class="{ active: draft.mode === 'now' }" type="button" @click="draft.mode = 'now'">现在就送达</button><button :class="{ active: draft.mode === 'schedule' }" type="button" @click="draft.mode = 'schedule'">选择未来时间</button></div><input v-if="draft.mode === 'schedule'" v-model="draft.deliverAt" type="datetime-local" :min="minSchedule" required></fieldset>
          <label class="signature"><input v-model="draft.anonymous" type="checkbox">这一次不署名，让他猜猜是谁写的</label>
          <footer><button type="button" @click="saveDraft">保存草稿</button><button class="send" type="submit">{{ draft.mode === 'now' ? '立即寄出' : '封存并定时寄出' }}</button></footer>
        </form>
      </div>
    </Transition>

    <Transition name="modal">
      <div v-if="openedLetter" class="modal-backdrop" @click.self="openedLetter = null">
        <article :class="['reader', `paper-${openedLetter.theme}`]">
          <button class="close" type="button" @click="openedLetter = null">×</button><span class="reader-icon">{{ themeIcon(openedLetter.theme) }}</span><small>{{ openedLetter.folder === 'inbox' ? `来自 ${openedLetter.sender}` : `寄给 ${openedLetter.receiver}` }} · {{ deliveryLabel(openedLetter) }}</small><h2>{{ openedLetter.title }}</h2><p>{{ openedLetter.content }}</p><footer><div><span>给这封信一个回应</span><button v-for="emoji in ['💗','🥰','抱抱','收到啦']" :key="emoji" type="button" @click="react(openedLetter, emoji)">{{ emoji }}</button></div><b>{{ openedLetter.anonymous ? '一位爱你的人' : openedLetter.sender }}</b></footer>
        </article>
      </div>
    </Transition>

    <Transition name="toast"><div v-if="toast" class="toast">{{ toast }}</div></Transition>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue'

defineEmits(['back'])
const STORAGE_KEY='diary-love-couple-whispers-v1'
const tabs=[{id:'inbox',name:'收到的信',icon:'💌'},{id:'sent',name:'寄出的信',icon:'✉️'},{id:'scheduled',name:'待送达',icon:'⏳'},{id:'draft',name:'草稿箱',icon:'📝'}]
const themes=[{id:'pink',name:'心动粉',icon:'💗'},{id:'cream',name:'奶油黄',icon:'🌙'},{id:'blue',name:'晴空蓝',icon:'☁️'},{id:'berry',name:'莓果紫',icon:'🪻'}]
const now=ref(Date.now())
const letters=ref(loadLetters())
const tab=ref('inbox')
const filter=ref('all')
const composerOpen=ref(false)
const openedLetter=ref(null)
const editingDraftId=ref(null)
const toast=ref('')
const draft=reactive(emptyDraft())
let clockTimer=window.setInterval(()=>now.value=Date.now(),30000)
let toastTimer=0

const activeTab=computed(()=>tabs.find(item=>item.id===tab.value))
const tabDescription=computed(()=>({inbox:'伴侣寄给你的每一份心意',sent:'已经寄出和正在路上的信',scheduled:'到了约定时间才会打开',draft:'还没有写完的心里话'})[tab.value])
const minSchedule=computed(()=>toInputDate(new Date(now.value+5*60*1000)))
const visibleLetters=computed(()=>letters.value.filter(letter=>{const inTab=tab.value==='scheduled'?letter.folder==='sent'&&Number(letter.deliverAt)>now.value:letter.folder===tab.value;if(!inTab)return false;if(filter.value==='unread')return !letter.read;if(filter.value==='scheduled')return Number(letter.deliverAt)>now.value;return true}).sort((a,b)=>Number(b.deliverAt)-Number(a.deliverAt)))
const nextDelivery=computed(()=>letters.value.filter(item=>item.folder==='sent'&&Number(item.deliverAt)>now.value).sort((a,b)=>Number(a.deliverAt)-Number(b.deliverAt))[0])
const nextDeliveryText=computed(()=>nextDelivery.value?relativeTime(nextDelivery.value.deliverAt):'等待你的下一封信')

function seedLetters(){const base=Date.now();return[
  {id:'w1',folder:'inbox',sender:'阿森',receiver:'小桃',title:'今天也想认真夸夸你',content:'谢谢你把普通的一天也过得很可爱。晚饭很好吃，散步时牵着你的手也很安心。希望你知道，你已经做得很好了。',theme:'pink',deliverAt:base-86400000*2,read:false,reactions:[],anonymous:false},
  {id:'w2',folder:'inbox',sender:'阿森',receiver:'小桃',title:'周末拆开的秘密',content:'周末带你去一个一直想和你一起去的地方。天气好的话，我们再拍一张新的合照。',theme:'blue',deliverAt:base+86400000*2,read:false,reactions:[],anonymous:false},
  {id:'w3',folder:'sent',sender:'小桃',receiver:'阿森',title:'下班回家记得看',content:'冰箱里有你喜欢的甜品，今天辛苦啦。回家之后什么都不用想，先好好吃饭。',theme:'cream',deliverAt:base-3600000*5,read:true,reactions:['💗'],anonymous:false},
  {id:'w4',folder:'sent',sender:'小桃',receiver:'阿森',title:'跨年零点见',content:'想把新年的第一句喜欢留给你。谢谢你陪我走完这一年，新的一年也请继续在我身边。',theme:'berry',deliverAt:base+86400000*6,read:false,reactions:[],anonymous:false},
  {id:'w5',folder:'draft',sender:'小桃',receiver:'阿森',title:'还没想好标题',content:'有件小事想慢慢告诉你……',theme:'pink',deliverAt:base,read:false,reactions:[],anonymous:false},
]}
function loadLetters(){try{const value=JSON.parse(localStorage.getItem(STORAGE_KEY));return Array.isArray(value)&&value.length?value:seedLetters()}catch{return seedLetters()}}
function emptyDraft(){return{title:'',content:'',theme:'pink',mode:'schedule',deliverAt:toInputDate(new Date(Date.now()+86400000)),anonymous:false}}
function toInputDate(date){const pad=value=>String(value).padStart(2,'0');return `${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`}
function themeIcon(id){return themes.find(item=>item.id===id)?.icon||'💗'}
function isLocked(letter){return letter.folder==='inbox'&&Number(letter.deliverAt)>now.value}
function statusText(letter){if(letter.folder==='draft')return'草稿';if(Number(letter.deliverAt)>now.value)return'等待送达';if(letter.folder==='sent')return letter.read?'对方已读':'已送达';return letter.read?'已读':'新信件'}
function statusClass(letter){return Number(letter.deliverAt)>now.value?'scheduled':letter.read?'read':'new'}
function previewText(letter){if(isLocked(letter))return'这封信还在时光信箱中，到了约定时间才能打开。';return letter.content}
function cardDate(letter){const date=new Date(Number(letter.deliverAt));return `${date.getMonth()+1}.${date.getDate()}`}
function deliveryLabel(letter){const date=new Date(Number(letter.deliverAt));return date.toLocaleString('zh-CN',{month:'long',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false})}
function relativeTime(timestamp){const diff=Number(timestamp)-now.value;if(diff<=0)return'已经送达';const days=Math.floor(diff/86400000);const hours=Math.floor(diff%86400000/3600000);return days?`${days} 天 ${hours} 小时后`:`${Math.max(1,hours)} 小时后`}
function tabCount(id){if(id==='scheduled')return letters.value.filter(item=>item.folder==='sent'&&Number(item.deliverAt)>now.value).length;return letters.value.filter(item=>item.folder===id).length}
function openComposer(){editingDraftId.value=null;Object.assign(draft,emptyDraft());composerOpen.value=true}
function closeComposer(){composerOpen.value=false}
function sendLetter(){const deliverAt=draft.mode==='now'?Date.now():new Date(draft.deliverAt).getTime();if(draft.mode==='schedule'&&deliverAt<=Date.now()){showToast('送达时间需要晚于现在');return}const letter={id:editingDraftId.value||`whisper-${Date.now()}`,folder:'sent',sender:'小桃',receiver:'阿森',title:draft.title,content:draft.content,theme:draft.theme,deliverAt,read:false,reactions:[],anonymous:draft.anonymous};letters.value=editingDraftId.value?letters.value.map(item=>item.id===editingDraftId.value?letter:item):[letter,...letters.value];composerOpen.value=false;tab.value=deliverAt>Date.now()?'scheduled':'sent';showToast(deliverAt>Date.now()?'悄悄话已封存，将按时送达 ♡':'悄悄话已经送达 ♡')}
function saveDraft(){if(!draft.title&&!draft.content){closeComposer();return}const item={id:editingDraftId.value||`draft-${Date.now()}`,folder:'draft',sender:'小桃',receiver:'阿森',title:draft.title||'未命名草稿',content:draft.content,theme:draft.theme,deliverAt:Date.now(),read:false,reactions:[],anonymous:draft.anonymous};letters.value=editingDraftId.value?letters.value.map(letter=>letter.id===editingDraftId.value?item:letter):[item,...letters.value];composerOpen.value=false;tab.value='draft';showToast('草稿已保存')}
function openLetter(letter){if(isLocked(letter)){showToast(`还要等待 ${relativeTime(letter.deliverAt)}`);return}if(letter.folder==='draft'){editingDraftId.value=letter.id;Object.assign(draft,{...letter,mode:'schedule',deliverAt:toInputDate(new Date(Date.now()+86400000))});composerOpen.value=true;return}letter.read=true;openedLetter.value=letter}
function react(letter,emoji){letter.reactions??=[];if(!letter.reactions.includes(emoji))letter.reactions.push(emoji);showToast('回应已经送出 ♡')}
function removeLetter(id){if(window.confirm('确定删除这封信吗？')){letters.value=letters.value.filter(item=>item.id!==id);if(openedLetter.value?.id===id)openedLetter.value=null}}
function showToast(message){toast.value=message;clearTimeout(toastTimer);toastTimer=window.setTimeout(()=>toast.value='',1900)}
watch(letters,value=>localStorage.setItem(STORAGE_KEY,JSON.stringify(value)),{deep:true})
watch(()=>composerOpen.value||openedLetter.value,open=>document.body.style.overflow=open?'hidden':'')
onBeforeUnmount(()=>{clearInterval(clockTimer);clearTimeout(toastTimer);document.body.style.overflow=''})
</script>

<style scoped>
:global(*){box-sizing:border-box}.whisper-app{--pink:#ef6f91;--ink:#633e4b;--muted:#a27b85;--line:#f0d5dc;min-height:100vh;color:var(--ink);background:#fff6f8;font-family:"Microsoft YaHei","PingFang SC",sans-serif}.whisper-app button,.whisper-app input,.whisper-app textarea,.whisper-app select{font:inherit}.mail-sky{position:fixed;inset:0;overflow:hidden;pointer-events:none}.mail-sky:after{content:"";position:absolute;inset:0;opacity:.28;background-image:radial-gradient(#ed8da9 1.2px,transparent 1.2px);background-size:30px 30px;mask-image:linear-gradient(#000,transparent 72%)}.mail-sky i{position:absolute;border-radius:50%;filter:blur(3px);opacity:.45;background:#ffd3df}.mail-sky i:nth-child(1){width:360px;height:260px;left:-100px;top:100px}.mail-sky i:nth-child(2){width:300px;height:230px;right:-50px;top:370px}.mail-sky i:nth-child(3){width:230px;height:180px;left:45%;bottom:-80px}.topbar{position:sticky;z-index:30;top:0;height:72px;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:0 3vw;border-bottom:1px solid var(--line);background:rgba(255,250,251,.9);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)}.topbar>button{width:max-content;height:40px;padding:0 14px;border:1px solid var(--line);border-radius:13px;color:#895766;background:#fff;cursor:pointer}.topbar .compose-button{justify-self:end;color:#fff;border-color:var(--pink);background:linear-gradient(135deg,#ff91ad,#ed6689);box-shadow:0 8px 20px rgba(239,111,145,.2)}.brand{display:flex;align-items:center;gap:10px}.brand>div{display:grid}.brand b{font-size:16px}.brand small{color:var(--muted);font-size:10px}.kitty{position:relative;display:grid;place-items:center;width:42px;height:35px;border:2px solid #ec87a0;border-radius:48%;color:#e96687;background:#fff}.kitty:before,.kitty:after{content:"";position:absolute;z-index:-1;top:-9px;width:13px;height:15px;border:2px solid #ec87a0;background:#fff}.kitty:before{left:2px;border-radius:8px 1px;transform:rotate(24deg)}.kitty:after{right:2px;border-radius:1px 8px;transform:rotate(-24deg)}main{position:relative;z-index:2;width:min(1420px,94vw);margin:auto;padding:24px 0 55px}.panel{border:1px solid var(--line);border-radius:24px;background:rgba(255,255,255,.93);box-shadow:0 14px 40px rgba(129,64,84,.08)}.mail-hero{min-height:330px;display:grid;grid-template-columns:1.15fr .85fr;align-items:center;overflow:hidden;padding:34px 45px;background:linear-gradient(125deg,#fff 0 59%,#ffe7ef 59%)}.mail-hero>div:first-child>span,.composer header span{color:var(--pink);font-size:12px;font-weight:800}.mail-hero h1{margin:10px 0;color:#593640;font:900 clamp(38px,4.5vw,64px)/1.08 Georgia,"Noto Serif SC",serif}.mail-hero p{max-width:650px;color:#99727d;line-height:1.8}.mail-hero>div:first-child>button{padding:11px 17px;border:0;border-radius:13px;color:#fff;background:#ef7191;cursor:pointer}.envelope-scene{position:relative;height:260px}.envelope{position:absolute;left:12%;top:42px;width:270px;height:175px;border:1px solid #e7a8ba;border-radius:12px;background:#fff;box-shadow:0 25px 45px rgba(155,70,97,.15);transform:rotate(-5deg)}.envelope:before{content:"";position:absolute;inset:0;clip-path:polygon(0 0,50% 58%,100% 0);background:#ffe2eb}.envelope:after{content:"";position:absolute;inset:0;clip-path:polygon(0 100%,50% 46%,100% 100%);background:#fff4f7}.envelope i{position:absolute;z-index:3;left:50%;top:47%;display:grid;place-items:center;width:42px;height:42px;border-radius:50%;color:#fff;background:#e96587;transform:translate(-50%,-50%);font-style:normal}.envelope span{position:absolute;z-index:3;right:14px;bottom:10px;color:#b47788;font:700 11px cursive}.floating-note{position:absolute;right:2%;bottom:20px;padding:15px 18px;border:1px solid #efc0ce;border-radius:4px 17px 4px 17px;color:#9a6b79;background:#fff7c7;box-shadow:0 12px 25px rgba(141,77,92,.12);transform:rotate(4deg);font-size:12px;line-height:1.7}.floating-note b{color:#e75f82}.mail-layout{display:grid;grid-template-columns:220px 1fr;gap:14px;margin-top:14px}.sidebar{align-self:start;padding:12px}.sidebar>button{width:100%;display:grid;grid-template-columns:30px 1fr auto;align-items:center;padding:11px;border:0;border-radius:12px;color:#936c77;background:transparent;text-align:left;cursor:pointer}.sidebar>button.active{color:#df5f80;background:#ffe9ef}.sidebar>button span{font-size:18px}.sidebar>button em{display:grid;place-items:center;min-width:22px;height:22px;padding:0 5px;border-radius:99px;color:#ad7c89;background:#fff;font-size:10px;font-style:normal}.delivery-tip{margin-top:15px;padding:14px;border-radius:16px;background:#fff3f6}.delivery-tip>span{color:#e86587;font-size:21px}.delivery-tip b{display:block;margin:5px 0}.delivery-tip p{margin:0;color:#a47e88;font-size:11px;line-height:1.7}.mailbox{overflow:hidden}.mailbox>header{height:70px;display:flex;align-items:center;justify-content:space-between;padding:0 20px;border-bottom:1px solid var(--line)}.mailbox>header>div{display:flex;align-items:center;gap:10px}.mailbox>header>div>span{font-size:23px}.mailbox h2{margin:0}.mailbox header small{color:var(--muted)}.mailbox select{padding:8px 26px 8px 10px;border:1px solid var(--line);border-radius:10px;color:#8e6873;background:#fff}.letters{display:grid;gap:9px;padding:14px}.letter-card{overflow:hidden;border:1px solid #f0dce1;border-radius:17px;background:#fff}.letter-card.unread{border-color:#eea3b7;box-shadow:inset 4px 0 #ef7191}.letter-card.locked{background:#fff9fb}.letter-main{width:100%;display:grid;grid-template-columns:48px 1fr auto;align-items:center;gap:12px;padding:14px;border:0;color:inherit;background:transparent;text-align:left;cursor:pointer}.seal{display:grid;place-items:center;width:46px;height:46px;border-radius:14px;background:#ffe7ee;font-size:20px}.paper-cream .seal{background:#fff2cb}.paper-blue .seal{background:#e5f4ff}.paper-berry .seal{background:#f0e6ff}.letter-copy{min-width:0}.letter-copy>div{display:flex;align-items:center;gap:8px}.letter-copy>div>b{font-size:14px}.letter-copy>div>span{padding:3px 7px;border-radius:99px;color:#9c7580;background:#f5ecef;font-size:9px}.letter-copy>div>span.new{color:#fff;background:#ed6c8d}.letter-copy>div>span.scheduled{color:#bb7a2d;background:#fff0c9}.letter-copy p{overflow:hidden;margin:5px 0;color:#98727d;font-size:12px;text-overflow:ellipsis;white-space:nowrap}.letter-copy small{color:#b18d96}.letter-main>time{color:#d76c87;font:800 15px Georgia,serif}.letter-card>footer{display:flex;justify-content:space-between;padding:7px 14px;border-top:1px dashed #f1dde2}.letter-card>footer button{border:0;color:#bd8493;background:transparent;cursor:pointer}.letter-card>footer>div button{margin-right:5px;padding:3px 6px;border-radius:99px;background:#fff0f4}.empty{display:grid;justify-items:center;padding:55px 20px;text-align:center}.empty>span{font-size:48px}.empty h3{margin:12px 0 3px}.empty p{color:var(--muted)}.empty button{padding:9px 14px;border:0;border-radius:11px;color:#fff;background:#ed7191;cursor:pointer}.modal-backdrop{position:fixed;z-index:100;inset:0;display:grid;place-items:center;padding:20px;background:rgba(91,50,63,.32);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}.composer,.reader{width:min(650px,96vw);max-height:92vh;overflow:auto;padding:24px;border:1px solid #efcbd5;border-radius:25px;background:#fffafb;box-shadow:0 35px 90px rgba(91,47,62,.24)}.composer>header{display:flex;justify-content:space-between}.composer h2{margin:4px 0 0}.composer>header>button,.reader>.close{width:36px;height:36px;border:1px solid var(--line);border-radius:50%;color:#ad7282;background:#fff;cursor:pointer}.paper-themes{margin:18px 0}.paper-themes>span,.composer label>span{display:block;margin-bottom:7px;color:#8c6570;font-size:12px}.paper-themes>div{display:grid;grid-template-columns:repeat(4,1fr);gap:7px}.paper-themes button{display:grid;justify-items:center;gap:4px;padding:9px;border:1px solid #efdce1;border-radius:11px;color:#936e78;background:#fff;cursor:pointer}.paper-themes button i{font-style:normal}.paper-themes button.active{border-color:#e86b8a;box-shadow:0 0 0 2px rgba(232,107,138,.12)}.paper-themes .paper-cream{background:#fff9e9}.paper-themes .paper-blue{background:#eff9ff}.paper-themes .paper-berry{background:#f8f2ff}.composer>label{position:relative;display:block;margin-top:13px}.composer input[type=text],.composer label>input:not([type=checkbox]),.composer textarea,.composer fieldset>input{width:100%;padding:11px;border:1px solid var(--line);border-radius:11px;outline:0;color:#694550;background:#fff;resize:vertical}.composer label>small{position:absolute;right:9px;bottom:8px;color:#b18e97}.composer fieldset{margin:15px 0;padding:0;border:0}.composer legend{margin-bottom:7px;color:#8c6570;font-size:12px}.send-mode{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-bottom:8px}.send-mode button{padding:9px;border:1px solid var(--line);border-radius:10px;color:#9a717c;background:#fff;cursor:pointer}.send-mode button.active{color:#fff;border-color:#ec708f;background:#ec708f}.signature{display:flex!important;align-items:center;gap:7px;color:#98717c;font-size:12px}.signature input{accent-color:#ed6f90}.composer>footer{display:flex;justify-content:flex-end;gap:8px;margin-top:18px}.composer>footer button{padding:10px 15px;border:1px solid var(--line);border-radius:11px;color:#996f7a;background:#fff;cursor:pointer}.composer>footer .send{color:#fff;border-color:#ed6e8e;background:#ed6e8e}.reader{position:relative;overflow:visible;padding:45px 48px;background:#fff8fb}.reader.paper-cream{background:#fff9e8}.reader.paper-blue{background:#f1f9ff}.reader.paper-berry{background:#f8f2ff}.reader>.close{position:absolute;right:16px;top:16px}.reader-icon{display:block;font-size:34px}.reader>small{display:block;margin-top:9px;color:#b27d8c}.reader h2{margin:16px 0;color:#5f3a46;font:900 30px Georgia,"Noto Serif SC",serif}.reader>p{min-height:150px;color:#815c67;font-size:15px;line-height:2;white-space:pre-wrap}.reader>footer{display:flex;align-items:flex-end;justify-content:space-between;margin-top:25px;padding-top:16px;border-top:1px dashed #ddb9c3}.reader footer>div>span{display:block;margin-bottom:7px;color:#9c7480;font-size:11px}.reader footer button{margin-right:5px;padding:5px 8px;border:1px solid #ebcbd4;border-radius:99px;background:rgba(255,255,255,.65);cursor:pointer}.reader footer>b{font-family:cursive}.toast{position:fixed;z-index:150;left:50%;bottom:28px;padding:11px 17px;border-radius:99px;color:#fff;background:#724654;transform:translateX(-50%);box-shadow:0 12px 30px rgba(93,48,64,.2)}.modal-enter-active,.modal-leave-active,.toast-enter-active,.toast-leave-active{transition:.28s cubic-bezier(.16,1,.3,1)}.modal-enter-from,.modal-leave-to,.toast-enter-from,.toast-leave-to{opacity:0}.modal-enter-from>*,.modal-leave-to>*{transform:translateY(12px) scale(.96)}.toast-enter-from,.toast-leave-to{transform:translate(-50%,10px)}
@media(max-width:900px){.mail-hero{grid-template-columns:1fr;padding:30px}.envelope-scene{display:none}.mail-layout{grid-template-columns:1fr}.sidebar{display:flex;gap:5px;overflow:auto}.sidebar>button{min-width:130px}.delivery-tip{display:none}.brand small{display:none}}
@media(max-width:600px){.topbar{grid-template-columns:auto 1fr auto;padding:0 10px}.topbar>button:first-child{width:42px;overflow:hidden;padding:0;font-size:0}.topbar>button:first-child:first-letter{font-size:22px}.brand{justify-self:center}.brand>div{display:none}.compose-button{width:42px!important;overflow:hidden;padding:0!important;font-size:0}.compose-button:first-letter{font-size:20px}.mail-hero{min-height:auto;padding:24px}.mail-hero h1{font-size:36px}.mail-layout{margin-top:9px}.sidebar{padding:7px}.sidebar>button{min-width:105px;grid-template-columns:25px 1fr;padding:8px}.sidebar>button em{display:none}.letter-main{grid-template-columns:40px 1fr}.seal{width:40px;height:40px}.letter-main>time{display:none}.letter-copy p{max-width:70vw}.mailbox>header{padding:0 13px}.mailbox header small{display:none}.paper-themes>div{grid-template-columns:1fr 1fr}.composer,.reader{padding:20px}.reader{padding-top:42px}.reader>footer{align-items:flex-start;flex-direction:column}.reader footer>b{align-self:flex-end}}
</style>
