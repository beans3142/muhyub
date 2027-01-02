// 선택 우선순위, 모든 곡의 조건, 배포 자산·로드 순서를 고정한다. 청취 검사는 아니다.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'), box={};vm.createContext(box);
vm.runInContext(fs.readFileSync(path.join(root,'v4/music.js'),'utf8'),box);
const M=box.V4.music, keys=Object.keys(M.tracks), seen=new Set();
assert.equal(keys.length,65);assert.equal(new Set(keys.map(k=>M.tracks[k].src)).size,65);
const check=(number,state)=>{const key=keys.find(k=>parseInt(k,10)===number);assert.equal(M.select(state),key,JSON.stringify(state));seen.add(key);};
check(1,{screen:'intro'});check(2,{newLife:true});check(3,{screen:'end',alive:true});check(4,{screen:'life',alive:false});
check(5,{});check(6,{large:true});check(7,{night:true});check(8,{grim:true});
check(9,{inside:'客 객잔'});check(10,{inside:'기루'});check(11,{inside:'관아'});check(12,{inside:'우리 집',home:true});
check(13,{festival:'하늘등'});check(14,{festival:'물등'});check(15,{event:true,text:'혼례'});
check(16,{weather:'비'});check(17,{weather:'눈'});
for(const [n,t] of [[18,'산길'],[19,'숲'],[20,'강'],[21,'바다'],[22,'사막'],[23,'초원'],[24,'동굴']])check(n,{road:true,terrain:t});
for(const [n,name] of [[25,'소림사'],[26,'무당파'],[27,'화산파'],[28,'아미파'],[29,'사천당가'],[30,'남궁세가'],[31,'개방'],[32,'무림맹'],[33,'곤륜파'],[34,'청성파'],[35,'사도련'],[36,'녹림 산채'],[37,'장강 수로채'],[38,'하오문'],[39,'살막'],[40,'천마신교'],[41,'북해빙궁'],[42,'포달랍궁'],[43,'남만 야수궁'],[44,'대막 열사궁'],[45,'요동 흑룡궁']])check(n,{faction:{n:name,lad:n===30?'clan':'sect'}});
for(const [n,text] of [[46,'고백'],[47,'장례'],[48,'밀서'],[50,'수련'],[51,'깨달음'],[52,'원한'],[61,'출정'],[65,'전쟁이 끝났다']])check(n,{event:true,text});
check(49,{chase:true});check(53,{combat:{mob:true}});check(54,{combat:{}});check(55,{combat:{},text:'비무 대회'});
check(56,{combat:{lethal:true,enemy:true}});check(57,{combat:{demonic:true,realm:4}});check(58,{combat:{realm:6}});
check(59,{combat:{beast:true}});check(60,{combat:{},text:'산채 습격'});check(62,{combat:{battle:true}});
check(63,{combat:{battle:true},text:'패주'});check(64,{combat:{battle:true},text:'마지막 결전'});
assert.equal(seen.size,65,'선택 조건 없는 곡');
check(54,{combat:{},chase:true,event:true,text:'혼례',festival:'하늘등',weather:'비'});
check(49,{chase:true,event:true,text:'수련'});check(15,{event:true,text:'혼례',faction:{n:'소림'},weather:'눈'});
check(25,{faction:{n:'소림'},weather:'비',night:true});check(9,{inside:'객잔',weather:'눈',night:true});
check(5,{event:false,text:'사랑 수련 원한'}); // 지난 글·지도 배경만으로 감정 곡을 고르지 않는다.
check(63,{event:true,title:'패주'});check(64,{event:true,title:'결전'});check(62,{event:true,title:'방어전'});check(61,{event:true,title:'척후'});check(65,{event:true,title:'논공'});
const html=fs.readFileSync(path.join(root,'v4/index.html'),'utf8');assert(html.indexOf("'v4/music.js'")<html.indexOf("'v4/audio.js'"));
for(const key of keys){const p=path.join(root,M.tracks[key].src);assert(fs.statSync(p).size>1000,key);assert.equal(fs.readFileSync(p).subarray(0,4).toString(),'OggS');}
console.log('music: 65 tracks reachable; priority, assets and load order passed');
