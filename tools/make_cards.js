// 인스타 카드 생성기: index.html의 계산 코드를 그대로 써서 1080x1350 PNG를 만든다.
// 사용법: node tools/make_cards.js [YYYY-MM-DD] [출력폴더] [--person 이름,YYYY-MM-DD,HH:MM]
//   날짜 생략 시 한국 시간 기준 오늘. --person을 주면 개인 결과 카드(3_personal)도 만든다.
// 준비: npm i playwright pretendard (Pretendard가 없으면 시스템 글꼴로 대체)
const fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const argv=process.argv.slice(2), pi=argv.indexOf('--person');
const person=pi>=0?argv.splice(pi,2)[1].split(','):null;
const kst=new Date(Date.now()+9*3600e3).toISOString().slice(0,10);
const [Y,M,D]=(argv[0]||kst).split('-').map(Number), pad=n=>String(n).padStart(2,'0');
const OUT=path.resolve(argv[1]||`cards/${Y}-${pad(M)}-${pad(D)}`); fs.mkdirSync(OUT,{recursive:true});
const src=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const js=src.slice(src.indexOf('<script>')+8);
const core=js.slice(0,js.indexOf('// ===== 저장/상태'));
const consts=js.slice(js.indexOf('const CATS='),js.indexOf('function renderAll'));
const L=new Function(core+consts+';return {STEMS,STEM_KO,BR_KO,STEM_EL,EL_KO,EL_COLOR,tenGod,grp,gz,dayIdx,BR_MAIN,analyze,fortune,GOD_DESC,ACTION,ELRX,WIT}')();
const date=new Date(Y,M-1,D), wd='일월화수목금토'[date.getDay()];
const dayGz=L.gz(L.dayIdx(Y,M,D)), st=dayGz[0], br=dayGz[1];
const dstr=`${Y}.${pad(M)}.${pad(D)} ${wd}요일`, iljin=`오늘 일진 ${L.STEM_KO[st]}${L.BR_KO[br]} ${dayGz}`;
let fonts='';
try{const fd=path.join(path.dirname(require.resolve('pretendard/package.json')),'dist/web/static/woff2');
 fonts=[['Regular',400],['Medium',500],['Bold',700],['ExtraBold',800],['Black',900]].map(([n,w])=>`@font-face{font-family:P;font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(fd,'Pretendard-'+n+'.woff2')).toString('base64')})}`).join('');
}catch(e){console.warn('pretendard 패키지가 없어 시스템 글꼴을 씁니다');}
const css=`${fonts}*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1350px;font-family:P,"Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR","WenQuanYi Zen Hei",sans-serif;background:#f6f5f2;color:#23211c;padding:72px 76px;display:flex;flex-direction:column;letter-spacing:-.5px}
.top{display:flex;justify-content:space-between;font-size:30px;color:#8c887d;font-weight:500}
.foot{margin-top:auto;border-top:2px solid #e2ddd2;padding-top:30px;display:flex;justify-content:space-between;align-items:center;font-size:30px;color:#6a6457;font-weight:500}
.foot b{color:#23211c;font-weight:800}.pill{background:#23211c;color:#fff;border-radius:999px;padding:14px 30px;font-weight:700;font-size:28px}
.han{font-family:"Noto Serif KR","Batang","AppleMyungjo","WenQuanYi Zen Hei",serif}
.lab{font-size:28px;font-weight:700;color:#8c887d;margin-bottom:14px}
li{list-style:none;display:flex;gap:20px;align-items:flex-start;font-size:37px;font-weight:500;line-height:1.35;margin-top:20px}
.mk{flex:none;width:46px;height:46px;border-radius:50%;margin-top:3px;display:flex;align-items:center;justify-content:center}
.mk svg{width:24px;height:24px;fill:none;stroke:#fff;stroke-width:3.5;stroke-linecap:round;stroke-linejoin:round}`;
const ok=`<span class="mk" style="background:#2f8f4e"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>`;
const no=`<span class="mk" style="background:#b4452f"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></span>`;
const page=b=>`<!doctype html><meta charset=utf8><style>${css}</style><body>${b}</body>`;
function acts(groups){const d=[],a=[];groups.forEach(g=>{d.push(...L.ACTION[g].do);a.push(...L.ACTION[g].avoid)});return [[...new Set(d)].slice(0,3),[...new Set(a)].slice(0,2)];}
const out={};
// cover
const rows=[...L.STEMS].map(s=>{const g=L.tenGod(s,st),c=L.EL_COLOR[L.STEM_EL[s]];
 return `<div style="display:flex;align-items:center;gap:26px;padding:13px 0;border-bottom:2px solid #e7e3da">
 <span class="han" style="width:60px;height:60px;border-radius:50%;background:${c};color:#fff;font-size:36px;display:flex;align-items:center;justify-content:center">${s}</span>
 <span style="font-size:36px;font-weight:800;width:150px">${L.STEM_KO[s]}${L.EL_KO[L.STEM_EL[s]]}</span>
 <span style="font-size:36px;font-weight:700;flex:1">${L.GOD_DESC[g][0]}</span>
 <span style="font-size:28px;color:#8c887d;font-weight:500">${g}</span></div>`}).join('');
out['1_cover']=page(`<div class="top"><span>${dstr}</span><span>${iljin}</span></div>
 <div style="font-size:76px;font-weight:900;line-height:1.12;margin:26px 0 14px;letter-spacing:-2.5px">일간별<br>오늘의 업무운</div>
 <div>${rows}</div>
 <div class="foot"><span>내 일간을 모른다면 <b>프로필 링크</b></span><span class="pill">넘겨서 내 일간 보기</span></div>`);
// per-stem
for(const s of L.STEMS){const sg=L.tenGod(s,st),bg=L.tenGod(s,L.BR_MAIN[br]),c=L.EL_COLOR[L.STEM_EL[s]];
 const [d,a]=acts([...new Set([L.grp(sg),L.grp(bg)])]);
 out['2_stem_'+L.STEM_KO[s]+L.EL_KO[L.STEM_EL[s]]]=page(`<div class="top"><span>${dstr}</span><span>${iljin}</span></div>
 <div style="display:flex;align-items:center;gap:36px;margin-top:50px">
  <span class="han" style="width:190px;height:190px;border-radius:50%;background:${c};color:#fff;font-size:120px;display:flex;align-items:center;justify-content:center">${s}</span>
  <div><div style="font-size:34px;font-weight:700;color:${c}">${L.STEM_KO[s]}${L.EL_KO[L.STEM_EL[s]]} 일간의 오늘</div>
  <div style="font-size:92px;font-weight:900;letter-spacing:-3px;line-height:1.15">${L.GOD_DESC[sg][0]}</div></div></div>
 <div style="font-size:35px;line-height:1.5;color:#4a463d;margin-top:38px;font-weight:500"><b style="color:#23211c">${sg}의 날.</b> ${L.GOD_DESC[sg][1]}</div>
 <div style="background:#fff;border:2px solid #e7e3da;border-radius:32px;padding:38px 42px 44px;margin-top:40px">
  <div class="lab">오늘 이렇게 해보세요</div><ul>${d.map(x=>`<li>${ok}<span>${x}</span></li>`).join('')}${a.map(x=>`<li>${no}<span>${x}</span></li>`).join('')}</ul></div>
 <div class="foot"><span>내 사주로 보는 <b>오늘 업무운 점수</b></span><span class="pill">프로필 링크</span></div>`);}
// personal
if(person){
const p={name:person[0],birth:person[1],time:person[2]||'',timeUnknown:!person[2],correction:true};
const A=L.analyze(p),F=L.fortune(A,date);
let tier,head; if(F.s>=78){tier='매우 좋음';head='힘이 실리는 날 — 중요한 업무·결정을 밀어붙이기 좋습니다.'}else if(F.s>=66){tier='좋음';head='무난히 잘 풀리는 날 — 협업과 실무에 집중하면 성과가 납니다.'}else if(F.s>=52){tier='보통';head='기복 있는 평범한 날 — 벌인 일을 마무리하는 데 집중하세요.'}else if(F.s>=40){tier='주의';head='분주하지만 소모적 — 새 일 벌이기보다 방어·관리에 무게를 두세요.'}else{tier='흉';head='압박이 큰 날 — 무리한 추진·언쟁을 피하고 컨디션 관리부터.'}
const col=F.s>=66?'#2f8f4e':F.s>=52?'#c9a227':'#b4452f', tcol=F.s>=66?'#2f8f4e':F.s>=52?'#9a7b1f':'#b4452f';
const C=2*Math.PI*52,[pd,pa]=acts([...new Set([L.grp(F.sg),L.grp(F.bg)])]);
const wit=(F.s>=66?L.WIT.hi:F.s>=52?L.WIT.mid:L.WIT.lo)[date.getDate()%2];
out['3_personal']=page(`<div class="top"><span>${dstr}</span><span>${iljin}</span></div>
 <div style="display:flex;align-items:center;gap:50px;margin-top:46px">
  <div style="position:relative;width:340px;height:340px;flex:none"><svg viewBox="0 0 120 120" width="340" height="340"><circle cx="60" cy="60" r="52" fill="none" stroke="#e9e3d6" stroke-width="12"/><circle cx="60" cy="60" r="52" fill="none" stroke="${col}" stroke-width="12" stroke-linecap="round" transform="rotate(-90 60 60)" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-F.s/100)}"/></svg>
   <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center"><b style="font-size:130px;font-weight:900;line-height:1;letter-spacing:-4px">${F.s}</b><span style="font-size:26px;color:#8c887d;font-weight:500;margin-top:6px">업무운 / 100</span></div></div>
  <div><div style="font-size:34px;font-weight:700;color:#8c887d">${p.name}님의 오늘 업무운</div>
   <div style="font-size:96px;font-weight:900;color:${tcol};letter-spacing:-3px;line-height:1.2">${tier}</div>
   <div style="font-size:30px;font-weight:700;margin-top:10px">${F.sg} · ${L.GOD_DESC[F.sg][0]}</div></div></div>
 <div style="font-size:36px;line-height:1.45;font-weight:700;margin-top:38px">${head}</div>
 <div style="background:#fff;border:2px solid #e7e3da;border-radius:32px;padding:34px 42px 40px;margin-top:34px">
  <div class="lab">오늘 이렇게 해보세요</div><ul>${pd.slice(0,2).map(x=>`<li>${ok}<span>${x}</span></li>`).join('')}${pa.slice(0,1).map(x=>`<li>${no}<span>${x}</span></li>`).join('')}</ul></div>
 <div style="font-size:31px;line-height:1.5;color:#6a6457;margin-top:30px;font-weight:500">${wit}</div>
 <div class="foot"><span><b>업무 운세 · 사주 대시보드</b></span><span class="pill">나도 해보기</span></div>`);
}
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1080,height:1350}});
 for(const [k,h] of Object.entries(out)){await pg.setContent(h);await pg.evaluate(()=>document.fonts.ready);
  const over=await pg.evaluate(()=>document.body.scrollHeight>1350||[...document.querySelectorAll('.foot')].some(e=>e.getBoundingClientRect().bottom>1350-40));
  await pg.screenshot({path:path.join(OUT,k+'.png')});console.log(k,over?'OVERFLOW':'ok');}
 await b.close();console.log(dayGz,'->',OUT)})();
