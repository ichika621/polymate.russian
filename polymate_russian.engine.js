/* ===== PolyMate Russian L4 — engine ===== */
var stats={total:0,correct:0,bySec:{}};
var cur=null, idx=0, answered=false, order=null, genCount=0;

function buildSecBtns(){
  var wrap=document.getElementById('secbtns'); wrap.innerHTML='';
  SEC_KEYS.forEach(function(k){
    var b=document.createElement('button'); b.className='secbtn'; b.dataset.k=k; b.textContent=Lx(S[k].label);
    b.onclick=function(){document.querySelectorAll('.secbtn').forEach(function(x){x.classList.remove('active');});b.classList.add('active');startSec(k);};
    wrap.appendChild(b);
  });
}
function startSec(k){cur=k; idx=0; order=null; renderItem();}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t;}return a;}
function genSet(){
  if(!cur){var f=document.querySelector('.secbtn'); if(f)f.click();}
  var sec=S[cur];
  if(sec.type==='mc'||sec.type==='jru'){ order=shuffle(sec.q.map(function(_,i){return i;})); }
  idx=0; genCount++; renderItem();
  var t=document.getElementById('toast'); t.textContent='♾️ '+tr('gen_done')+' (#'+genCount+')'; t.classList.add('show');
  setTimeout(function(){t.classList.remove('show');},1700);
  document.getElementById('genInf').textContent=tr('gen_inf')+': '+genCount;
}
function qAt(sec,i){ if(order) return sec.q[order[i]]; return sec.q[i]; }
function speak(t){try{var u=new SpeechSynthesisUtterance(t.replace(/́/g,''));u.lang='ru-RU';u.rate=.85;speechSynthesis.cancel();speechSynthesis.speak(u);}catch(e){alert(tr('noaudio'));}}
function marks(t){return t.replace(/([Ѐ-ӿ]́)/g,'<span style="color:var(--accent)">$1</span>');}

function renderItem(){
  var sec=S[cur], area=document.getElementById('examArea');
  if(sec.type==='mc'){
    var item=qAt(sec,idx); answered=false;
    var head=(item.q&&item.q!=='—')?'<span class="ru">'+item.q+'</span>　':'';
    area.innerHTML='<div class="examcard">'+
      '<div class="qmeta"><span>'+Lx(sec.label)+'　'+(idx+1)+' / '+sec.q.length+'</span><span class="muted">'+Lx(sec.intro)+'</span></div>'+
      '<div class="qtext">'+head+'</div><div class="opts" id="opts"></div><div class="exp" id="exp"></div>'+
      '<div class="examnav"><div class="progress"><i style="width:'+(idx/sec.q.length*100)+'%"></i></div>'+
      '<button class="btn ghost" id="nextBtn" onclick="nextItem()" disabled>'+tr('next')+'</button></div></div>';
    var opts=document.getElementById('opts');
    var ordr=shuffle(item.o.map(function(_,i){return i;}));
    ordr.forEach(function(oi,pos){
      var d=document.createElement('div'); d.className='opt';
      d.innerHTML='<span class="k">'+String.fromCharCode(65+pos)+'</span><span>'+item.o[oi]+'</span>';
      d.onclick=function(){pick(oi,d,item);};
      opts.appendChild(d);
    });
    area._ord=ordr;
  } else if(sec.type==='translate'){
    area.innerHTML='<div class="examcard">'+
      '<div class="qmeta"><span>'+Lx(sec.label)+'</span><span class="muted">'+Lx(sec.intro)+'</span></div>'+
      '<div class="reciter" style="font-size:19px">'+marks(sec.text)+'</div>'+
      '<div style="margin:12px 0"><button class="btn ghost" onclick="speak(SPK)">'+tr('listen_ru')+'</button></div>'+
      '<textarea rows="5" placeholder="'+tr('rja_ph')+'"></textarea>'+
      '<div style="margin-top:10px"><button class="btn" onclick="document.getElementById(\'rjaModel\').classList.add(\'show\')">'+tr('model_show_t')+'</button></div>'+
      '<div class="model" id="rjaModel"><b>'+tr('model_t')+'</b><br>'+Lx(sec.model)+'<br><span class="muted" style="font-size:13px">'+tr('rja_note')+'</span></div></div>';
    window.SPK=sec.text;
  } else if(sec.type==='jru'){
    var it=qAt(sec,idx);
    area.innerHTML='<div class="examcard">'+
      '<div class="qmeta"><span>'+Lx(sec.label)+'　'+(idx+1)+' / '+sec.q.length+'</span><span class="muted">'+Lx(sec.intro)+'</span></div>'+
      '<div class="qtext">'+Lx(it.j)+'</div>'+
      '<textarea rows="2" placeholder="'+tr('jru_ph')+'"></textarea>'+
      '<div style="margin-top:10px"><button class="btn" onclick="document.getElementById(\'jm\').classList.add(\'show\')">'+tr('model_show')+'</button> '+
      '<button class="btn ghost" onclick="speak(SPK)">'+tr('listen')+'</button></div>'+
      '<div class="model" id="jm"><b>'+tr('model_a')+'</b><br><span class="ru">'+marks(it.m)+'</span></div>'+
      '<div class="examnav"><div class="progress"><i style="width:'+(idx/sec.q.length*100)+'%"></i></div>'+
      '<button class="btn ghost" onclick="nextItem()">'+tr('next')+'</button></div></div>';
    window.SPK=it.m;
  } else if(sec.type==='read'){
    area.innerHTML='<div class="examcard">'+
      '<div class="qmeta"><span>'+Lx(sec.label)+'</span><span class="muted">'+Lx(sec.intro)+'</span></div>'+
      '<div class="reciter">'+marks(sec.text)+'</div>'+
      '<div style="margin-top:14px" class="row"><button class="btn" onclick="speak(SPK)">'+tr('play_model')+'</button>'+
      '<button class="btn ghost" onclick="alert(tr(\'rec_msg\'))">'+tr('rec')+'</button></div></div>';
    window.SPK=sec.text;
  }
}
function pick(i,el,item){
  if(answered)return; answered=true;
  var opts=document.querySelectorAll('#opts .opt');
  var area=document.getElementById('examArea'); var ordr=area._ord;
  var correctPos=ordr.indexOf(item.a);
  opts[correctPos].classList.add('correct');
  if(i!==item.a) el.classList.add('wrong');
  var exp=document.getElementById('exp'); exp.classList.add('show');
  exp.innerHTML=(i===item.a?'✅ '+tr('correct')+' ':'❌ '+tr('incorrect')+' ')+Lx(item.e);
  document.getElementById('nextBtn').disabled=false;
  stats.total++; if(i===item.a)stats.correct++;
  stats.bySec[cur]=stats.bySec[cur]||{t:0,c:0}; stats.bySec[cur].t++; if(i===item.a)stats.bySec[cur].c++;
  updateDash();
}
function nextItem(){
  var sec=S[cur]; var len=sec.q?sec.q.length:1;
  if(idx<len-1){idx++; renderItem();}
  else{
    var area=document.getElementById('examArea');
    if(sec.type==='mc'){
      var sc=stats.bySec[cur]; var pct=Math.round(sc.c/sc.t*100);
      area.innerHTML='<div class="examcard" style="text-align:center">'+
        '<h3 style="font-size:22px">'+Lx(sec.label)+' '+tr('finished')+'</h3>'+
        '<p class="score" style="font-size:30px;color:'+(pct>=60?'var(--green)':'var(--accent)')+'">'+sc.c+' / '+sc.t+'（'+pct+'%）</p>'+
        '<p class="muted">'+(pct>=60?tr('pass60'):tr('fail60'))+'</p>'+
        '<button class="btn" onclick="startSec(\''+cur+'\')">'+tr('again')+'</button> '+
        '<button class="btn ghost" onclick="go(\'dash\')">'+tr('toDash')+'</button></div>';
    } else {
      area.innerHTML='<div class="examcard" style="text-align:center"><h3>'+Lx(sec.label)+' '+tr('finished')+'</h3>'+
        '<button class="btn" onclick="startSec(\''+cur+'\')">'+tr('again')+'</button></div>';
    }
  }
}

var ML={pron:{ja:'発音',en:'Pronunciation'},accent:{ja:'アクセント',en:'Stress'},pron2:{ja:'性・数',en:'Gender/number'},plural:{ja:'複数主格',en:'Plurals'},case:{ja:'格変化',en:'Cases'},verb:{ja:'人称変化',en:'Conjugation'},past:{ja:'過去形',en:'Past'},future:{ja:'未来形',en:'Future'}};
function updateDash(){
  document.getElementById('kTotal').textContent=stats.total;
  var acc=stats.total?Math.round(stats.correct/stats.total*100):0;
  document.getElementById('kAcc').textContent=stats.total?acc+'%':'—';
  document.getElementById('kPred').textContent=stats.total?acc+'/100':'—';
  var m=document.getElementById('mastery'); m.innerHTML='';
  Object.keys(ML).forEach(function(k){
    var s=stats.bySec[k]; var pct=s?Math.round(s.c/s.t*100):0;
    m.innerHTML+='<div style="margin:10px 0"><div style="display:flex;justify-content:space-between;font-size:14px">'+
      '<span>'+Lx(ML[k])+'</span><span class="muted">'+(s?pct+'%':tr('notstarted'))+'</span></div>'+
      '<div class="bar"><i style="width:'+pct+'%;background:'+(pct>=60?'var(--green)':'var(--accent2)')+'"></i></div></div>';
  });
}

function grammarCheck(){
  var o=document.getElementById('gcOut'); o.classList.add('show');
  var fix={ja:'<b>訂正案：</b><br><span class="ru" style="font-size:18px">Вчера́ я чита́л кни́гу в па́рке.</span>'+
   '<hr style="border-color:var(--line)"><span class="muted" style="font-size:13.5px">'+
   '・<b>читать → читал</b>：過去の出来事は過去形（男性 -л）。<br>・<b>книга → книгу</b>：目的語＝対格。<br>'+
   '・<b>в парк → в парке</b>：場所は в＋前置格。<br>・語順：時の副詞 вчера́ は文頭が自然。</span>',
   en:'<b>Suggested fix:</b><br><span class="ru" style="font-size:18px">Вчера́ я чита́л кни́гу в па́рке.</span>'+
   '<hr style="border-color:var(--line)"><span class="muted" style="font-size:13.5px">'+
   '・<b>читать → читал</b>: past event → past tense (masc. -л).<br>・<b>книга → книгу</b>: direct object → accusative.<br>'+
   '・<b>в парк → в парке</b>: location → в + prepositional.<br>・Word order: вчера́ reads better at the front.</span>'};
  o.innerHTML=Lx(fix);
}
function explainSent(){
  var o=document.getElementById('exOut'); o.classList.add('show');
  var ex={ja:'<span class="ru" style="font-size:18px">Она́ интересу́ется ру́сской му́зыкой.</span>'+
   '<hr style="border-color:var(--line)"><span class="muted" style="font-size:13.5px">「彼女はロシア音楽に興味がある」。<br>'+
   '・<b>интересова́ться</b> は -ся 動詞で対象を<b>造格</b>でとる（日本語の「〜に」と形が違う）。<br>'+
   '・<b>ру́сской му́зыкой</b>：女性名詞 му́зыка の造格、形容詞も一致。</span>',
   en:'<span class="ru" style="font-size:18px">Она́ интересу́ется ру́сской му́зыкой.</span>'+
   '<hr style="border-color:var(--line)"><span class="muted" style="font-size:13.5px">"She is interested in Russian music."<br>'+
   '・<b>интересова́ться</b> is a -ся verb whose object takes the <b>instrumental</b>.<br>'+
   '・<b>ру́сской му́зыкой</b>: instrumental of fem. му́зыка, with the adjective agreeing.</span>'};
  o.innerHTML=Lx(ex);
}
var KB=[
 {k:['格変化','падеж','格','case','genitive','accusative'],a:{ja:'ロシア語の名詞・形容詞は文中の働きで6つの格に変化します：主格(〜は)・生格(〜の/否定)・与格(〜に)・対格(〜を)・造格(〜で/と)・前置格(о/в の後)。まず「〜を=対格」「〜の=生格」から。',en:'Russian nouns/adjectives take 6 cases by role: nominative (subject), genitive (of/negation), dative (to), accusative (object), instrumental (with/by), prepositional (after о/в). Start with object=accusative, "of"=genitive.'}},
 {k:['интересоваться','興味','interested'],a:{ja:'интересова́ться は造格をとります：Я интересу́юсь му́зыкой。日本語の「〜に」につられて対格にしない点が頻出です。',en:'интересова́ться takes the instrumental: Я интересу́юсь му́зыкой. Don’t use the accusative.'}},
 {k:['быть','過去','были','past'],a:{ja:'быть の過去は性・数で был / была́ / бы́ло / бы́ли。現在形は通常省略します。',en:'Past of быть: был / была́ / бы́ло / бы́ли by gender/number. The present is normally omitted.'}},
 {k:['複数','друзья','друг','plural'],a:{ja:'複数主格には例外が多い：друг→друзья́, брат→бра́тья, сын→сыновья́, дом→дома́, го́род→города́。',en:'Many plural exceptions: друг→друзья́, брат→бра́тья, сын→сыновья́, дом→дома́, го́род→города́.'}},
 {k:['アクセント','力点','強勢','stress','accent'],a:{ja:'力点は語ごとに覚えるしかなく、母音の弱化(о→[a])にも影響します。単語帳に力点記号つきで覚えましょう。',en:'Stress is word-specific and drives vowel reduction (о→[a]). Always learn words with the stress marked.'}}
];
function sendChat(){
  var inp=document.getElementById('chatIn'); var t=inp.value.trim(); if(!t)return;
  var c=document.getElementById('chat');
  c.innerHTML+='<div class="msg"><b>'+(lang==='ja'?'あなた':'You')+':</b> '+t+'</div>';
  var ans=lang==='ja'?'いい質問ですね。具体的な単語や文法項目（格変化、人称変化、интересоваться など）を含めて聞くと、例文つきで説明できます。':'Good question. Include a specific word or topic (cases, conjugation, интересоваться, plurals) and I’ll explain with examples.';
  for(var n=0;n<KB.length;n++){ var hit=false; for(var m=0;m<KB[n].k.length;m++){ if(t.indexOf(KB[n].k[m])>=0){hit=true;break;} } if(hit){ans=Lx(KB[n].a);break;} }
  c.innerHTML+='<div class="msg"><b>AI:</b> '+ans+'</div>';
  inp.value=''; c.scrollTop=c.scrollHeight;
}

var COM={
 ja:[['Mika 14:02','対格（〜を）と生格（〜の/否定）の使い分けがいつも混乱する😵'],
     ['Lukas 14:05','「〜を」=対格(читаю книг<u>у</u>)、「〜の/〜がない」=生格(нет книг<u>и</u>)でまず覚えるといいよ。'],
     ['Anya 14:07','друг→друзья、брат→братья の複数、毎回テストに出るらしい📌'],
     ['Sven 14:11','朗読の力点どこに置くか自信ない…'],
     ['Yuki 14:15','黙読時間に全部書き込んでOK！хорошо́ みたいに最後に来る語が多いよ。']],
 en:[['Mika 14:02','I always mix up accusative (object) and genitive (of/negation) 😵'],
     ['Lukas 14:05','Rule of thumb: object=accusative (читаю книг<u>у</u>), "of/none"=genitive (нет книг<u>и</u>).'],
     ['Anya 14:07','Plurals like друг→друзья, брат→братья show up every time 📌'],
     ['Sven 14:11','Not sure where the stress goes when reading aloud…'],
     ['Yuki 14:15','You can mark everything during silent reading! Many words stress the last syllable, e.g. хорошо́.']]
};
var ranks=[['Анна',1820,96],['Yuki',1640,91],['Дми́трий',1590,89],['Mika',1410,85],['なす',1300,90]];
function renderCommunity(){
  document.getElementById('comchat').innerHTML=COM[lang].map(function(m){return '<div class="msg"><b>'+m[0]+'</b><br>'+m[1]+'</div>';}).join('');
  var medals=['🥇','🥈','🥉','4','5'];
  document.getElementById('rank').innerHTML='<div style="margin-top:10px">'+ranks.map(function(r,i){
   return '<div style="display:flex;gap:12px;padding:8px 0;border-bottom:1px solid var(--line);font-size:14px">'+
    '<span style="width:24px">'+medals[i]+'</span><span style="flex:1">'+r[0]+'</span>'+
    '<span class="muted">'+r[1]+' XP</span><span style="color:var(--green)">'+r[2]+'%</span></div>';}).join('')+'</div>';
}

var PLANS={
 ja:[
  {n:'Free',p:'¥0',who:'まず試したい人',f:['AI問題生成（1日20問）','AIチャット（1日10回）','基本的な解説','模試3種類','学習履歴7日','広告あり'],v:'教材が少ない言語でも学習を始められる',pop:false},
  {n:'Standard',p:'¥1,980 <span class="muted" style="font-size:14px">/ 月</span>',who:'継続的に学習したい人',f:['AI問題生成 無制限','弱点分析','学習履歴 無制限','単語帳 無限','模試 無制限','広告なし','チャットコミュニティ'],v:'独学でも効率よく上達できる',pop:true},
  {n:'Premium',p:'¥2,980 <span class="muted" style="font-size:14px">/ 月</span>',who:'検定合格・実用レベルを目指す人',f:['Standardの全機能','AI会話練習','音声発音評価','個別学習計画','CEFRレベル判定','詳細な作文添削','AIチャット無制限・優先処理'],v:'AIが家庭教師のように伴走する',pop:false},
  {n:'教育機関ライセンス',p:'要見積 <span class="muted" style="font-size:14px">/ 年</span>',who:'大学・語学学校・専門学校',f:['一括導入・SSO','クラス進捗ダッシュボード','独自の試験データを学習','教材作成・添削の自動化','請求書対応'],v:'低コストで大量演習を提供、教員負担を軽減',pop:false}
 ],
 en:[
  {n:'Free',p:'¥0',who:'Just trying it out',f:['AI items (20/day)','AI chat (10/day)','Basic explanations','3 mock exams','7-day history','Ads'],v:'Start learning even a low-resource language',pop:false},
  {n:'Standard',p:'¥1,980 <span class="muted" style="font-size:14px">/ mo</span>',who:'Studying consistently',f:['Unlimited AI items','Weakness analysis','Unlimited history','Unlimited flashcards','Unlimited mock exams','No ads','Chat community'],v:'Improve efficiently on your own',pop:true},
  {n:'Premium',p:'¥2,980 <span class="muted" style="font-size:14px">/ mo</span>',who:'Aiming for the test / fluency',f:['Everything in Standard','AI conversation practice','Speech pronunciation scoring','Personal study plan','CEFR level assessment','Detailed writing feedback','Unlimited chat + priority'],v:'AI that coaches you like a private tutor',pop:false},
  {n:'Institutional license',p:'Quote <span class="muted" style="font-size:14px">/ yr</span>',who:'Universities, language & vocational schools',f:['Org rollout + SSO','Class progress dashboard','Train on your own exam data','Automated authoring & grading','Invoice billing'],v:'Deliver high-volume practice cheaply, cut teacher workload',pop:false}
 ]
};
function renderPricing(){
  document.getElementById('priceGrid').innerHTML=PLANS[lang].map(function(pl){
    return '<div class="card'+(pl.pop?' popular':'')+'">'+(pl.pop?'<div class="badge">★</div>':'')+
    '<h3>'+pl.n+'</h3><div class="amt">'+pl.p+'</div>'+
    '<div class="muted" style="font-size:13px;margin-top:4px">'+pl.who+'</div>'+
    '<ul>'+pl.f.map(function(x){return '<li>・'+x+'</li>';}).join('')+'</ul>'+
    '<div style="border-top:1px solid var(--line);padding-top:10px;font-size:13.5px;color:var(--gold)">“'+pl.v+'”</div></div>';}).join('');
}

var pages=['home','exam','ai','community','pricing','dash'];
function go(id){pages.forEach(function(p){document.getElementById(p).classList.toggle('hide',p!==id);});window.scrollTo({top:0,behavior:'smooth'});}
function applyLang(){
  document.documentElement.lang=lang;
  document.querySelectorAll('[data-k]').forEach(function(el){el.innerHTML=tr(el.dataset.k);});
  document.querySelectorAll('[data-kph]').forEach(function(el){el.placeholder=tr(el.dataset.kph);});
  document.getElementById('langBtn').textContent= lang==='ja'?'EN':'日本語';
  document.getElementById('chat').innerHTML='<div class="msg"><b>AI:</b> '+tr('tut_seed')+'</div>';
  document.getElementById('genInf').textContent= genCount?tr('gen_inf')+': '+genCount:'';
  buildSecBtns(); renderCommunity(); renderPricing(); updateDash();
  if(cur){var b=document.querySelector('.secbtn[data-k="'+cur+'"]'); if(b){b.classList.add('active'); renderItem();}}
}
function toggleLang(){ lang= lang==='ja'?'en':'ja'; applyLang(); }

applyLang();
var first=document.querySelector('.secbtn'); if(first)first.click();
