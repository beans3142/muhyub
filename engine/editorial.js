// Editorial context: facts witnessed, a person's established identity, and what a conversation actually changed.
(function(G){'use strict';const L=G.LIFE,E=L.ED={},I=()=>L._in;
E.headTitle=f=>f.ladTop?[].concat(f.ladTop).slice(-1)[0]:f.lad==='clan'?'가주':/궁$/.test(f.n)?'궁주':f.id==='shaolin'?'방장':f.lad==='demon'?'교주':f.lad==='beggar'?'방주':'장문인';
E.leader=function(P,f,top=false){
 if(!P.v2||!G.V2?.meetV2)return null;
 const seat=P.world?.v2?.seat?.[f.id];
 if(!top){const p=(G.V2_PEOPLE||[]).find(p=>p.id===seat?.pid);return p?G.V2.meetV2(P,p,'사문 어른'):null;}
 const candidates=(G.V2_PEOPLE||[]).filter(p=>p.fid===f.id&&p.id!==seat?.pid&&p.born<=P.year-60&&(!p.died||p.died>P.year)&&P.world?.v2?.people?.[p.id]?.diedY==null&&/태상/.test(p.seat||''));
 const p=candidates.sort((a,b)=>a.born-b.born)[0];return p?G.V2.meetV2(P,p,'사문 어른'):null;
};
E.actorFits=function(P,t,n){
 const role=t.who?.r||'',rel=t.who?.rel;if(n.storyOnly)return false;
 if(/하녀|시녀|기녀|누이|아가씨|딸/.test(role)&&n.sex!=='f')return false;
 if(rel==='동료'&&P.member&&n.fid!==P.member.fid)return false;
 if(/어린|아이|꼬마/.test(role)&&(n.age||0)>=18)return false;
 if(L.CONT&&L.CONT.contact(P,n)!=='visit'){
  const text=t.s||'',mail=/서신|소식|편지|기별|부고/.test(text),arrival=/\{who\}(?:이|가|은|는)\s[^.!?"]{0,16}(?:찾아왔|찾아온|문 앞에 섰)/.test(text);
  if(!mail&&!arrival)return false;
 }return true;
};
E.isSpar=t=>!!t.spar||/비무|대회|도장|대련|겨루기|교류전/.test(t.n||'');
E.wound=function(P,text){
 const found=[],patterns=[[/((?:왼|오른)?(?:다리|허벅지|정강이|무릎|발목|종아리))[^.!?]{0,18}(?:베였|스쳤|꿰뚫|들이받|찢|다쳤|피가|피를|맞았)/g,'leg'],[/((?:왼|오른)?(?:팔뚝|손목|팔|손바닥|손등))[^.!?]{0,18}(?:베였|스쳤|꿰뚫|찢|다쳤|피가|피를|맞았)/g,'arm'],[/(어깨)[^.!?]{0,18}(?:베였|스쳤|꿰뚫|찢|다쳤|맞았)/g,'어깨'],[/(얼굴|이마|뺨)[^.!?]{0,18}(?:베였|스쳤|찢|다쳤|맞았)/g,'얼굴']];
 const source=String(text||'');for(const[re,k]of patterns)for(const m of source.matchAll(re)){
  const owner=source.slice(Math.max(0,m.index-14),m.index);if(/(?:상대|그|그놈|사내|여인|\{who\})(?:의)?\s*$/.test(owner))continue;
  const part=k==='leg'?(m[1].startsWith('오른')?'오른다리':'왼다리'):k==='arm'?(m[1].startsWith('오른')?'오른팔':'왼팔'):k;found.push({i:m.index,part});
 }return found.sort((a,b)=>b.i-a.i)[0]?.part||null;
};
E.injuryKind=text=>E.wound(null,text)?'외상':/기운이 (?:거꾸로|경맥을 거슬러)|역류|내장이|피를 토/.test(text||'')?'내상':/독이 (?:덜|남|퍼)|독을 .*못|열이|오한|앓았|앓아|몸져/.test(text||'')?'병':null;
E.afterSaga=function(P,S,ch){
 if(S.def.id!=='twinblade')return;const n=S.cast['사제'];if(!n)return;
 if(ch.id==='c3'){n.storyOnly=true;n.far=true;n.contact='hidden';n.hiddenSince=P.year;}
 if(ch.id==='c5'&&S.history.at(-1)?.ok&&/마공을 함께 끊자/.test(S.history.at(-1).choice)){n.storyOnly=false;n.far=false;n.contact='near';n.home=P.place;}
};
E.allowed=function(P,t){
 const north=P.place==='beihai',text=[t.n,t.s,t.at].join(' ');
 if(t.who?.k==='known'&&t.who.rel&&!P.bonds.some(n=>n.alive!==false&&n.rels?.includes(t.who.rel)&&E.actorFits(P,t,n)))return false;
 if(t.id.startsWith('ed_north_'))return north;
 if(north&&/모내기|참외|메뚜기|뽕잎|벼를|논에|장마/.test(text))return false;
 const anchored=(t.homeLife||['놀이','가족'].includes(t.src)||/^(k_|hf_)/.test(t.id))&&/할머니|할아버지|어머니가|아버지가|온 식구/.test(t.s||'');
 if(anchored&&!/부고|장례|유품|빈 안방|부모의 죽음|죽은|돌아가신/.test(text)&&(P.captivity||P.jail||P.place!==P.home||!I().familyOf(P).some(n=>n.alive!==false&&!n.apart)))return false;
 return true;
};
const northChoice=(t,c,ok,bad,ot,bt)=>({t,c,dc:45,ok,bad,r:{ok:ot,bad:bt}});
G.EVENT_TEMPLATES=G.EVENT_TEMPLATES||[];
G.EVENT_TEMPLATES.push(
 {id:'ed_north_ice',n:'얼음 밑의 물길',src:'놀이',w:22,need:{age:[7,13],max:1},at:'물가',s:'얼음 바다 가까운 얕은 내에서 어른들이 고기잡이 구멍을 냈다. 발자국 옆 얼음이 검게 비쳤다. 뒤따라오던 아이가 발을 내디디려 했다. 지금 본 것을 어떻게 전할까.',ch:[northChoice('아이를 멈춰 세우고 어른을 부른다','없음',['grow:수읽기:0.02'],[],'아이가 한 발을 든 채 멈췄다. 고기잡이 어른이 달려와 장대로 검은 곳을 두드리자 얼음이 풀썩 꺼지고 물이 올라왔다. 어른이 나와 아이를 번갈아 보았다. "누가 봤느냐?" 아이가 나를 가리켰다. 돌아올 길에는 안전한 자리마다 어른과 함께 마른 가지를 꽂았다.',''),northChoice('눈을 치워 물길이 갈라지는 자리를 살핀다','수읽기',['grow:이해:0.03'],['grow:수읽기:0.01'],'눈을 걷어 내자 검은 줄이 뱀처럼 이어져 있었다. 물이 흐르는 자리만 얼음이 얇았다. 어른에게 알리자 구멍을 줄 바깥으로 옮겼다. "얼음은 빛깔만 보면 속는다. 밑에서 물이 어디로 가는지를 봐야지." 어른이 내 손을 잡아 얼음 위에 대 주었다.','눈을 걷어도 깊이는 알 수 없었다. 발로 시험하지 않고 물러나 어른에게 장대를 빌렸다.')]},
 {id:'ed_north_store',n:'말린 생선의 몫',src:'놀이',w:22,need:{age:[8,13],max:1},at:'집',s:'바람이 거세지기 전에 처마의 말린 생선을 걷었다. 두 집이 함께 말린 것인데 표시한 끈이 풀려 있었다. 어른들은 눈길을 뚫느라 아직 돌아오지 않았다. 작은 몫 하나 때문에 겨울 식량이 달라진다.',ch:[northChoice('원래 걸었던 순서를 적고 나누기는 기다린다','없음',['grow:학식:0.02','align+2'],[],'숯 조각으로 판자에 걸린 자리와 생선 수를 적었다. 밤에 돌아온 어른들이 판자를 보며 끈 색과 맞췄다. 말다툼 한마디 없이 몫이 갈렸다. 옆집 아재가 판자를 들고 웃었다. "네가 멋대로 나눴으면 오늘 밤 두 집이 다 잠을 못 잤을 게다."',''),northChoice('젖은 생선부터 골라 다시 말린다','정교',['grow:정교:0.03'],['grow:정교:0.01'],'배를 눌러 보고 물러지는 것만 골라 불에서 먼 자리에 다시 걸었다. 누구 것인지는 건드리지 않고 자리만 표시해 두었다. 돌아온 어머니가 배를 눌러 보더니 고개를 끄덕였다. "사흘만 늦었으면 다 버릴 뻔했다."','마른 겉과 젖은 속을 가리기 어려웠다. 생선을 섞지 않고 자리를 표시해 두었다. 돌아온 어른에게 잘못 고른 것을 짚어 달라고 했다.')]}
);
E.template=function(P,t){
 if(t.id==='ob_clan_direct_heir'){const fix=s=>typeof s==='string'?s.replace(/소가주/g,'본가의 유력 자제'):Array.isArray(s)?s.map(fix):s&&typeof s==='object'?Object.fromEntries(Object.entries(s).map(([k,v])=>[k,fix(v)])):s;t=fix(t);t.who={...t.who,r:'본가의 유력 자제'};}
 if(t.id==='dk_father'){const ch=t.ch.map((c,i)=>({...c,r:i===0?{ok:'아버지 품에 안겼다. 옷에서 쇠 냄새가 났다. 어머니가 밥상을 들여놓자 아버지가 나를 내려놓았다. 밥이 식는 동안 나는 그가 다녀온 마을을 생각하지 않으려 했다.',bad:'아버지가 팔을 벌렸지만 몸이 굳었다. 그가 웃음을 거두고 물었다. "아비가 무서우냐?" 나는 대답하지 못했다. 어머니가 내 등을 감싸 방으로 데려갔다.'}:{ok:'"그 마을에도 애들이 있었어요?" 아버지는 대답하지 않았다. 그릇에 숟가락 부딪치는 소리만 났다. 다음 날부터 교리를 더 외우게 했지만, 나는 그 질문의 답을 듣지 못했다.',bad:'질문이 끝나기도 전에 아버지의 손이 올라왔다. 뺨이 뜨거웠다. 어머니가 나를 감싸 안고 방으로 들어갔다. 문밖에서 아버지가 교리를 외우는 소리가 들렸다.'}}));return {...t,ch};}
 if(t.id==='s_clan_marriage'){const ch=t.ch.map((c,i)=>i===0?{...c,r:{ok:['나는 혼사를 의논하겠다고 답했다. 두 집안은 혼약서를 주고받되, 혼례 날짜는 당사자와 다시 상의하기로 했다. 상대도 인사만 나누고 돌아갔다. 오늘은 혼인을 약속한 날이지, 부부가 된 날은 아니었다.']}}:c);return {...t,s:'가주가 다른 집안과 혼사를 의논하자며 나를 불렀다. 아직 혼례 날짜도, 당사자의 뜻도 정해지지 않았다. 가문의 약속을 받아들일지부터 답해야 한다.',ch};}
 return t;
};
E.topicDetail=function(P,n,t){const young=(n.age??99)<16,mentor=n.rels?.some(r=>['스승','사부'].includes(r));
 if(young)return {practice:'어른이 보고 있으면 손에 힘이 들어간다고 했다. 혼자 할 때와 어느 자리에서 달라지는지부터 함께 짚었다.',place:'심부름을 마치면 연습 짝이 이미 돌아간다고 했다. 다음에는 만날 시간을 먼저 정해 보자고 했다.',family:'돈을 달라는 말이 아니었다. 어른들이 입을 다물 때마다 자기 탓인 것 같다는 이야기였다.',choice:'좋아하는 것을 말하면 어른을 실망시킬까 봐 말을 고르고 있었다. 당장 진로를 정하라고 재촉하지 않았다.',past:'잘못한 일보다 들키고 나서 혼자 남게 될까 봐 무서웠다고 했다.'}[t.id];
 const authored=G.REL_TOPICS?.[n.v2id]||G.REL_TOPICS?.[n.name];if(authored?.[t.id])return authored[t.id][1];
 if(n.name==='당소미')return {practice:'당소미가 손목을 펴 보였다. "빠르게 던지는 건 돼. 그런데 안 던져야 할 때도 손이 먼저 나가. 그걸 고치는 게 더 어렵더라."',choice:'"당가 이름을 빼고 나를 불러 주는 사람이 있으면 좋겠어. 그렇다고 집안을 버리겠다는 건 아니고." 웃고는 바늘집 끈을 다시 맸다.',past:'"겁이 안 났던 게 아냐. 먼저 웃으면 옆 사람도 덜 무서워할 줄 알았지." 이번에는 웃으며 넘기지 않았다.'}[t.id]||'당소미는 내 대답을 바로 받아넘기지 않고 한동안 바늘집의 매듭만 만졌다.';
 if(n.name==='당설')return {practice:'당설이 처방 두 장을 나란히 폈다. "약은 같아도 사람은 다르잖아. 이름만 외워서는 그 차이를 못 봐." 틀린 처방을 감추려는 이야기가 아니었다.',choice:'"고맙다는 말이 듣고 싶은 게 아냐. 다음에 같은 환자가 오면, 누가 봐도 손을 쓸 수 있어야지." 말을 마친 뒤 약봉지의 접힌 모서리를 눌렀다.',past:'당설이 잠깐 말을 멈췄다. "살렸으니 됐다고 하면 편하지. 그래도 살릴 수 있었던 사람은 자꾸 생각나." 더 말하라고 다그치지 않았다.'}[t.id]||'당설은 빈 위로에는 대꾸하지 않았다. 지금 손댈 수 있는 일부터 하나씩 따져 보았다.';
 const own=(G.REL_COMMON?.[t.id]||[]).find(x=>x[0]===t.text);if(own)return own[1];
 if(mentor&&t.id==='practice')return '가르칠 때는 짚어 줄 수 있던 대목이, 정작 자신의 손에서는 풀리지 않는다고 했다. 제자인 내게 그 말을 꺼내기까지 잠깐 뜸을 들였다.';
 return {practice:'막힌 초식을 처음부터 되풀이하는 대신, 힘이 끊기는 바로 앞 동작을 짚었다. 무엇이 안 되는지까지는 서로 같은 곳을 보게 되었다.',place:'일을 버리겠다는 뜻은 아니었다. 맡은 일 때문에 미뤄 둔 공부를 언제 다시 잡을 수 있을지 묻는 말이었다.',family:'가장 급한 지출과 미룰 수 있는 것을 나눠 이야기했다. 사정을 다 듣기 전에 돈부터 내밀지는 않았다.',choice:'원하는 길과 잃기 싫은 것을 따로 말해 보니, 망설이는 까닭이 조금 선명해졌다.',past:'처음에는 남의 일처럼 말하다가, 끝에 가서야 자기 일이었다고 했다. 나는 그 대목을 다시 캐묻지 않았다.'}[t.id]||'말을 마칠 때까지 기다렸다.';
};
E.plan=function(P,n,t,choice){if(['listen','advice','practice','help'].includes(choice))t.plan={year:P.year,kind:choice,followed:false};};
E.followup=function(P,n,t,remote=false){if(!t.plan||t.plan.followed||P.year<=t.plan.year)return null;t.plan.followed=true;const kind=t.plan.kind;if(kind==='practice'){n.prof=Math.min(100,(n.prof||0)+2);n.real=(n.real||0)+2;}const text=kind==='help'?`${I().J(n.name,'이가')} 내가 보탠 ${I().money(t.aidGiven||0)} 덕분에 당장 급한 몫을 감당할 여지가 생겼다고 했다. 앞으로의 살림까지 풀린 것은 아니라는 말도 덧붙였다.`:kind==='practice'?`${I().J(n.name,'이가')} 지난번에 짚었던 동작을 먼저 펼쳤다. 덜 흔들리는 곳과 여전히 끊기는 곳을 나눠 보였다. 한 번의 말로 공부가 끝난 것은 아니었다.`:`${I().J(n.name,'이가')} 지난 대화 뒤에 해 본 일을 들려주었다. 마음먹은 대로 되지 않은 대목도 숨기지 않았다. 답을 대신 정해 주기보다 다음에 바꿔 볼 일을 하나 골랐다.`;if(remote&&kind==='practice'){t.status='open';t.followups=(t.followups||0)+1;return `${n.name}의 글에는 지난번에 짚었던 동작을 혼자 다시 펼쳐 봤다고 적혀 있었다. 덜 흔들린 대목과 여전히 막힌 곳을 나눠 적었다. 다음에 만나면 함께 확인하기로 했다.`;}t.status='open';t.followups=(t.followups||0)+1;return text;};
})(typeof window!=='undefined'?window:globalThis);
