(function(){
'use strict';
var JSONURL='assets/gre_questions.json';
var QCOPTS=["Quantity A is greater","Quantity B is greater","The two quantities are equal","The relationship cannot be determined"];
function el(h){var d=document.createElement('div');d.innerHTML=h.trim();return d.firstChild}
function $(s,r){return (r||document).querySelector(s)}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}

/* ---------- figures: bar | line | pie | table | svg ---------- */
function T(x,y,s,c){return '<text x="'+x+'" y="'+y+'" text-anchor="middle" class="ft '+(c||'')+'">'+s+'</text>'}
function figure(f){
  if(!f)return '';
  var title=f.title?'<div class="ttl">'+f.title+'</div>':'',body='',i;
  if(f.type==='table'){
    body='<div class="tblw"><table><tr>'+f.head.map(function(h){return '<th>'+h+'</th>'}).join('')+'</tr>'+f.rows.map(function(r){return '<tr>'+r.map(function(c){return '<td>'+c+'</td>'}).join('')+'</tr>'}).join('')+'</table></div>';
  }else if(f.type==='bar'||f.type==='line'){
    var n=f.values.length,max=Math.max.apply(null,f.values)*1.15,w=340/n,pts=[];
    body='<line x1="35" y1="170" x2="385" y2="170" class="ln"/><line x1="35" y1="10" x2="35" y2="170" class="ln"/>';
    for(i=0;i<n;i++){var x=40+i*w+w/2,y=170-f.values[i]/max*150;
      if(f.type==='bar')body+='<rect x="'+(x-w*.32)+'" y="'+y+'" width="'+(w*.64)+'" height="'+(170-y)+'" class="fa o7"/>';
      else{pts.push(x+','+y);body+='<circle cx="'+x+'" cy="'+y+'" r="4" class="fa"/>'}
      body+=T(x,y-7,f.values[i],'b')+T(x,184,f.labels[i],'sm')}
    if(f.type==='line')body+='<polyline points="'+pts.join(' ')+'" class="fo"/>';
    body='<svg class="fsvg" viewBox="0 0 400 190" role="img">'+body+'</svg>';
  }else if(f.type==='pie'){
    var tot=f.values.reduce(function(a,b){return a+b},0),a=-Math.PI/2,cols=['#2563eb','#16a34a','#dc2626','#d97706','#7c3aed','#0891b2'];
    f.values.forEach(function(v,k){var b=a+v/tot*2*Math.PI,p=function(t){return (110+80*Math.cos(t))+' '+(95+80*Math.sin(t))};
      body+='<path d="M110 95 L'+p(a)+' A80 80 0 '+(b-a>Math.PI?1:0)+' 1 '+p(b)+'Z" fill="'+cols[k%6]+'" stroke="var(--card)" stroke-width="2"/>';
      body+='<rect x="225" y="'+(35+k*24)+'" width="13" height="13" fill="'+cols[k%6]+'"/><text x="246" y="'+(46+k*24)+'" class="ft">'+f.labels[k]+' — '+v+'%</text>';a=b});
    body='<svg class="fsvg" viewBox="0 0 400 190" role="img">'+body+'</svg>';
  }else if(f.type==='svg'){
    body='<svg class="fsvg" viewBox="'+(f.viewBox||'0 0 400 190')+'" role="img">'+f.code+'</svg>';
  }else if(f.type==='image'){
    body='<img src="'+f.src+'" alt="'+(f.caption||'figure')+'" style="max-width:100%">';
  }
  return '<figure class="gfig">'+title+body+(f.caption?'<figcaption>'+f.caption+'</figcaption>':'')+'</figure>';
}

/* ---------- load + validate ---------- */
function load(box,cb){
  function ok(data){
    var bad=[],seen={},list=(data.questions||[]).filter(function(q,i){
      if(q.type==='qc'&&!q.options)q.options=QCOPTS;
      var good=q.id&&!seen[q.id]&&q.question&&q.topic&&Array.isArray(q.options)&&Array.isArray(q.answer)&&q.answer.length&&q.answer.every(function(a){return a>=0&&a<q.options.length});
      if(good)seen[q.id]=1;else bad.push(q.id||('#'+(i+1)));return good});
    box.innerHTML=bad.length?'<div class="co red">বাদ পড়েছে (ভুল format বা duplicate id): '+bad.join(', ')+'</div>':'';
    cb(list);
  }
  fetch(JSONURL,{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error();return r.json()}).then(ok).catch(function(){
    box.innerHTML='<div class="co blue">প্রশ্নের ফাইল নিজে থেকে load হয়নি (file সরাসরি খুললে বা JSON-এ ভুল থাকলে এমন হয়)। <b>assets/gre_questions.json</b> বেছে দিন:<br><input type="file" accept=".json"></div>';
    $('input',box).onchange=function(){var fr=new FileReader();fr.onload=function(){try{ok(JSON.parse(fr.result))}catch(e){alert('JSON ভুল আছে: '+e.message)}};fr.readAsText(this.files[0])};
  });
}

/* ---------- one question card ---------- */
function card(q,num,sel,onpick,review){
  var multi=q.type==='multi';
  var c=el('<div class="gq'+(multi?' multi':'')+'"><div class="meta">'+q.topic+' · '+q.difficulty+(q.type==='qc'?' · Quantitative Comparison':multi?' · one or more answers':'')+'</div><div><b>'+num+'.</b> '+q.question+'</div>'+figure(q.figure)+'<div class="opts"></div></div>');
  var box=$('.opts',c);
  q.options.forEach(function(o,i){
    var b=el('<button type="button" class="opt"><b>'+'ABCDEFGH'[i]+'</b><span>'+o+'</span></button>');
    if(sel.indexOf(i)>-1)b.classList.add('sel');
    if(review){b.disabled=true;if(q.answer.indexOf(i)>-1)b.classList.add('right');else if(sel.indexOf(i)>-1)b.classList.add('wrong')}
    b.onclick=function(){var p=sel.indexOf(i);
      if(multi){if(p>-1)sel.splice(p,1);else sel.push(i)}else{sel.length=0;sel.push(i)}
      [].forEach.call(box.children,function(x,k){x.classList.toggle('sel',sel.indexOf(k)>-1)});if(onpick)onpick()};
    box.appendChild(b)});
  if(review)c.appendChild(el('<div class="sol"><b>'+(right(q,sel)?'✅ সঠিক':sel.length?'❌ ভুল':'— উত্তর দেননি')+'</b><br>'+(q.solution||'')+'</div>'));
  return c;
}
function right(q,sel){return sel.length===q.answer.length&&q.answer.every(function(a){return sel.indexOf(a)>-1})}

/* ---------- practice (note pages) ---------- */
function practice(root,topic){
  var msg=el('<div></div>'),list=el('<div></div>');root.appendChild(msg);root.appendChild(list);
  load(msg,function(all){
    list.innerHTML='';var qs=all.filter(function(q){return q.topic===topic}),score=el('<p><b></b></p>'),done=0,ok=0;
    list.appendChild(score);var upd=function(){$('b',score).textContent='Score: '+ok+'/'+done+' · মোট '+qs.length+'টি প্রশ্ন'};upd();
    qs.forEach(function(q,i){
      var sel=[],wrap=el('<div></div>');list.appendChild(wrap);
      function finish(){done++;if(right(q,sel))ok++;upd();wrap.replaceChildren(card(q,i+1,sel,null,true))}
      var c=card(q,i+1,sel,q.type==='multi'?null:finish);
      if(q.type==='multi'){var b=el('<button class="go" style="margin-top:8px">Check</button>');b.onclick=function(){if(sel.length)finish()};c.appendChild(b)}
      wrap.appendChild(c)});
  });
}

/* ---------- adaptive mock ---------- */
var SEC=[{n:12,min:21,qc:5},{n:15,min:26,qc:6}];
function pick(all,used,sec,level){
  var order={easy:['easy','medium','hard'],medium:['medium','easy','hard'],hard:['hard','medium','easy']}[level];
  var pool=shuffle(all.filter(function(q){return !used[q.id]})).sort(function(a,b){return order.indexOf(a.difficulty)-order.indexOf(b.difficulty)});
  var out=[];
  function take(test,n){for(var i=0;i<pool.length&&n>0;i++){var q=pool[i];if(!used[q.id]&&test(q)){used[q.id]=1;out.push(q);n--}}}
  take(function(q){return q.type==='qc'},sec.qc);
  take(function(q){return q.type!=='qc'},sec.n-out.length);
  take(function(){return true},sec.n-out.length);
  return out.sort(function(a,b){return (b.type==='qc')-(a.type==='qc')});
}
function mock(root){
  var msg=el('<div></div>'),main=el('<div></div>');root.appendChild(msg);root.appendChild(main);
  var all,used,done,qs,sels,flags,cur,end,iv,level;
  window.addEventListener('beforeunload',function(e){if(iv){e.preventDefault();e.returnValue=''}});
  load(msg,function(list){all=list;intro()});
  function intro(){
    main.innerHTML='';var c=el('<div class="gq"><h2>📝 Full Quant Mock</h2><p>Section 1: ১২টা প্রশ্ন, ২১ মিনিট<br>Section 2: ১৫টা প্রশ্ন, ২৬ মিনিট (Section 1-এর ফল অনুযায়ী সহজ, মাঝারি বা কঠিন)</p><p>প্রশ্নব্যাংকে এখন '+all.length+'টি প্রশ্ন আছে।</p><button class="go">▶ শুরু করুন</button></div>');
    $('button',c).onclick=function(){
      if(all.length<27){alert('Full mock-এর জন্য অন্তত ২৭টি প্রশ্ন দরকার।');return}
      used={};done=[];section('medium')};
    main.appendChild(c);
  }
  function section(lv){
    level=lv;qs=pick(all,used,SEC[done.length],lv);sels=qs.map(function(){return[]});flags=[];cur=0;
    end=Date.now()+SEC[done.length].min*60000;clearInterval(iv);iv=setInterval(tick,500);draw();
  }
  function left(){return Math.max(0,Math.ceil((end-Date.now())/1000))}
  function clock(){var s=left(),e=$('#clk',main);if(e)e.textContent=Math.floor(s/60)+':'+('0'+s%60).slice(-2)}
  function tick(){clock();if(!left())submit()}
  var calcOpen=false,calc=null;
  function draw(){
    main.innerHTML='';
    var bar=el('<div class="tools"><b>Section '+(done.length+1)+'</b><span class="sp"></span>⏱ <span class="timer" id="clk"></span><button class="tb">🧮 Calculator</button></div>');
    main.appendChild(bar);
    calc=calc||calculator();calc.hidden=!calcOpen;main.appendChild(calc);
    $('button',bar).onclick=function(){calcOpen=!calcOpen;calc.hidden=!calcOpen};
    var pal=el('<div class="pal"></div>');
    function paint(){[].forEach.call(pal.children,function(b,i){b.className=(i===cur?'cur ':sels[i].length?'done ':'')+(flags[i]?'flag':'')})}
    qs.forEach(function(q,i){var b=el('<button>'+(i+1)+'</button>');b.onclick=function(){cur=i;draw()};pal.appendChild(b)});paint();
    main.appendChild(pal);main.appendChild(card(qs[cur],cur+1,sels[cur],paint));
    var a=el('<div class="acts"><button class="tb">← আগের</button><button class="tb">'+(flags[cur]?'⚑ Mark সরান':'⚐ Mark')+'</button><button class="tb">পরের →</button><button class="go">Section জমা দিন</button></div>'),b=a.children;
    b[0].disabled=!cur;b[2].disabled=cur===qs.length-1;
    b[0].onclick=function(){cur--;draw()};b[1].onclick=function(){flags[cur]=!flags[cur];draw()};b[2].onclick=function(){cur++;draw()};
    b[3].onclick=function(){var u=sels.filter(function(s){return !s.length}).length;if(!u||confirm(u+'টি প্রশ্ন বাকি। তবুও জমা দেবেন?'))submit()};
    main.appendChild(a);clock();
  }
  function submit(){
    clearInterval(iv);iv=null;
    var ok=qs.filter(function(q,i){return right(q,sels[i])}).length;
    done.push({qs:qs,sels:sels,ok:ok,level:level});
    if(done.length===1){
      var lv=ok>=9?'hard':ok>=5?'medium':'easy';main.innerHTML='';
      var c=el('<div class="gq"><h2>Section 1 শেষ</h2><p>Section 2-এ ২৬ মিনিটে ১৫টা প্রশ্ন।</p><button class="go">Section 2 শুরু করুন</button></div>');
      $('button',c).onclick=function(){section(lv)};main.appendChild(c);
    }else result();
    window.scrollTo(0,0);
  }
  function result(){
    main.innerHTML='';var tp={},tot=0,n=0;
    done.forEach(function(s){s.qs.forEach(function(q,i){var t=tp[q.topic]||(tp[q.topic]=[0,0]);t[1]++;n++;if(right(q,s.sels[i])){t[0]++;tot++}})});
    main.appendChild(el('<div class="gq"><h2>🏁 ফলাফল: '+tot+' / '+n+'</h2><p>Section 1: '+done[0].ok+'/'+done[0].qs.length+' · Section 2 ('+done[1].level+'): '+done[1].ok+'/'+done[1].qs.length+'</p><div class="tblw"><table><tr><th>Topic</th><th>সঠিক</th></tr>'+Object.keys(tp).map(function(k){return '<tr><td>'+k+'</td><td>'+tp[k][0]+'/'+tp[k][1]+'</td></tr>'}).join('')+'</table></div><p><small>এটা শুধু সঠিক উত্তরের সংখ্যা। ETS-এর 130–170 score-এ রূপান্তর এখানে করা হয় না।</small></p><button class="go">আবার দিন</button></div>'));
    $('button',main).onclick=intro;
    done.forEach(function(s,k){main.appendChild(el('<h2 class="sec">Section '+(k+1)+' · সমাধান</h2>'));s.qs.forEach(function(q,i){main.appendChild(card(q,i+1,s.sels[i],null,true))})});
  }
}
function calculator(){
  var c=el('<div class="calc"><output>0</output><div></div></div>'),o=$('output',c),acc=null,op=null,fresh=true;
  function calc(a,b){return op==='+'?a+b:op==='−'?a-b:op==='×'?a*b:op==='÷'?a/b:b}
  function show(v){o.textContent=isFinite(v)?String(+v.toPrecision(10)):'Error'}
  ['C','√','±','÷','7','8','9','×','4','5','6','−','1','2','3','+','0','.','⌫','='].forEach(function(k){
    var b=el('<button class="tb">'+k+'</button>');$('div',c).appendChild(b);
    b.onclick=function(){var v=o.textContent;
      if(/[0-9.]/.test(k)){if(fresh){v='0';fresh=false}if(k==='.'&&v.indexOf('.')>-1)return;o.textContent=v==='0'&&k!=='.'?k:v+k}
      else if(k==='C'){acc=op=null;fresh=true;show(0)}
      else if(k==='⌫'){if(!fresh)o.textContent=v.slice(0,-1)||'0'}
      else if(k==='√'){show(Math.sqrt(+v));fresh=true}
      else if(k==='±'){show(-v)}
      else{if(op&&!fresh)show(calc(acc,+v));acc=+o.textContent;op=k==='='?null:k;fresh=true}};
  });
  return c;
}
window.GRE={practice:practice,mock:mock,figure:figure};
document.addEventListener('DOMContentLoaded',function(){
  var p=$('#gre-practice');if(p)practice(p,p.dataset.topic);
  var m=$('#gre-mock');if(m)mock(m);
});
})();
