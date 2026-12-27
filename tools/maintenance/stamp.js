// 배포 전에 돌린다: v2/index.html(실제로 내보내는 화면)의 로컬 스크립트 주소에 붙은 ?v= 값을 새로 바꿔 브라우저가 옛 엔진을 캐시에서 쓰지 않게 한다.
// GitHub Pages는 max-age=600이라, 이것 없이 배포하면 새 index.html이 옛 engine/life.js를 불러 화면이 깨질 수 있다.
// 실행: node tools/maintenance/stamp.js
const fs = require('fs'), path = require('path');
const file = path.join(__dirname, '..', '..', 'v2', 'index.html');
const v = Date.now().toString(36);
const html = fs.readFileSync(file, 'utf8').replace(/<script src="((?:data|engine|ui|art|v2)\/[^"?]+)(?:\?v=[^"]*)?"><\/script>/g, (_, src) => `<script src="${src}?v=${v}"></script>`)
  .replace(/(<link rel="stylesheet" href="v2\/[^"?]+)(?:\?v=[^"]*)?"/g, (_, head) => `${head}?v=${v}"`);
fs.writeFileSync(file, html);
console.log('stamp', v, (html.match(/\?v=/g) || []).length, 'scripts');

for(const dir of fs.readdirSync(path.join(__dirname,'../../v2/combat/draft'),{withFileTypes:true}).filter(d=>d.isDirectory())){const page=path.join(__dirname,'../../v2/combat/draft',dir.name,'index.html');if(!fs.existsSync(page))continue;const h=fs.readFileSync(page,'utf8').replace(/<script src="([^"?]+)(?:\?v=[^"]*)?"><\/script>/g,(_,src)=>/^https?:/.test(src)?_:`<script src="${src}?v=${v}"></script>`);fs.writeFileSync(page,h);}
