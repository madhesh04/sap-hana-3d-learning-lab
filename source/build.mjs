import fs from 'fs'; import {buildSync} from 'esbuild';
const rd=p=>fs.readFileSync(p,'utf8'), b64=p=>fs.readFileSync(p).toString('base64');
buildSync({entryPoints:['src/three-entry.js'],bundle:true,minify:true,format:'iife',globalName:'THREE',outfile:'tmp/three.js',target:'es2020',legalComments:'none'});
const js=['10-core','20-engine','30-content-a','31-content-b','32-content-day2','40-labs-a','41-labs-b','42-labs-day2','50-app'].map(f=>rd(`src/${f}.js`)).join('\n');
// content check: every topic must have every required part, and every question a valid answer
{const r=new Function(rd('src/30-content-a.js')+rd('src/31-content-b.js')+rd('src/32-content-day2.js')+';return {TOPICS,LEVELS,FINAL,FINAL2}')(); if(r.TOPICS.length!==21||r.FINAL.length<30||r.FINAL2.length<20) throw 'counts';
 if(r.LEVELS.flatMap(l=>l.s).join()!==r.TOPICS.map(t=>t.id).join()) throw 'every topic needs one level, in order';
 for(const t of r.TOPICS){for(const k of ['what','why','how','concepts','technical','abap','mistakes','myths','terms','keys','quiz']) if(!Array.isArray(t[k])||!t[k].length) throw `topic ${t.id}: ${k}`; if(!t.analogy||!t.example?.p) throw `topic ${t.id}: example`; for(const c of t.concepts) if(c.length!==4||c[2].length<30) throw `topic ${t.id}: ${c[0]}`; for(const c of [...t.terms,...t.myths]) if(c.length!==2) throw `topic ${t.id}: pair ${c[0]}`;}
 for(const q of [...r.TOPICS.flatMap(t=>t.quiz),...r.FINAL,...r.FINAL2]) if(!q.o[q.a]||new Set(q.o).size!==q.o.length||!q.why) throw q.q; }
const names=new Set(['house','check','bookmark','bookmark-check','zap','book-open','clipboard-check','menu','boxes','search','maximize','minimize','circle-help','x','circle','circle-check']);
for(const m of js.matchAll(/'([a-z][a-z0-9]*(?:-[a-z0-9]+)*)'/g)) if(fs.existsSync(`node_modules/lucide-static/icons/${m[1]}.svg`)&&/^(play|pause|square|plus|database|server|table-2|git-merge|shuffle|warehouse|layers|braces|arrow-down-to-line|split|activity|shield-check|truck|flask-conical|chevron-left|chevron-right|rotate-ccw|zoom-in|zoom-out|crosshair|box|tag|palette|code-xml|calculator|repeat|cloud|wrench|puzzle|globe)$/.test(m[1])) names.add(m[1]);
const alias={'circle-help':'circle-question-mark'};
const icons={}; for(const n of names){let p=`node_modules/lucide-static/icons/${n}.svg`; if(!fs.existsSync(p))p=`node_modules/lucide-static/icons/${alias[n]}.svg`; icons[n]=rd(p).replace(/<!--.*?-->/s,'').replace(/\s*class="[^"]*"/,'').replace(/\s+/g,' ').trim();}
const F='node_modules/@fontsource-variable/', fonts=`@font-face{font-family:"Archivo Variable";font-weight:100 900;font-stretch:62% 125%;font-display:swap;src:url(data:font/woff2;base64,${b64(F+'archivo/files/archivo-latin-standard-normal.woff2')}) format("woff2")}
@font-face{font-family:"JetBrains Mono Variable";font-weight:100 800;font-display:swap;src:url(data:font/woff2;base64,${b64(F+'jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2')}) format("woff2")}`;
const put=(s,k,v)=>s.replace(k,()=>v), safe=s=>s.replace(/<\/script/gi,'<\\/script');
let out=rd('src/index.tpl.html'); out=put(out,'/*FONTS*/',fonts); out=put(out,'/*CSS*/',rd('src/00-style.css')); out=put(out,'/*THREE*/',safe(rd('tmp/three.js'))); out=put(out,'/*ICONS*/','const ICONS = '+safe(JSON.stringify(icons))+';'); out=put(out,'/*JS*/',safe(js));
fs.writeFileSync('../index.html',out); console.log('KB',Math.round(out.length/1024),'icons',Object.keys(icons).length);
