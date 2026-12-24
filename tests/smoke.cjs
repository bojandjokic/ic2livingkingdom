/* Integration harness: native Canvas, real sprites, mocked HTML DOM and silent audio.
   Run with Node and @napi-rs/canvas installed. Browser UI still needs manual QA. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {createCanvas,loadImage,Path2D,DOMMatrix}=require('@napi-rs/canvas');
const root=path.join(__dirname,'..'),ids=new Map(),timers=[];
function decorate(el,tag='div'){
 Object.assign(el,{tagName:tag.toUpperCase(),style:{},dataset:{},hidden:false,children:[],classList:{contains:()=>false,toggle(){},add(){},remove(){}},attributes:{},_html:'',textContent:'',value:'',scrollTop:0});
 el.append=el.appendChild=(...children)=>{el.children.push(...children);for(const child of children)if(child?.id)ids.set(child.id,child);return children[0];};
 el.setAttribute=(k,v)=>{el.attributes[k]=v;};el.getAttribute=k=>el.attributes[k];
 el.addEventListener=()=>{};el.removeEventListener=()=>{};el.remove=()=>{};el.focus=()=>{};el.scrollIntoView=()=>{};
 el.querySelectorAll=sel=>sel==='button'&&el.id==='languagePicker'?[element('button'),element('button')]:[];
 el.querySelector=sel=>sel.startsWith('#')?ids.get(sel.slice(1)):null;
 el.getBoundingClientRect=()=>({left:0,top:0,width:el.width||1280,height:el.height||800});
 el.insertAdjacentHTML=(_where,html)=>{for(const match of html.matchAll(/\bid=["']([^"']+)["']/g)){const id=match[1];if(!ids.has(id))make(id,html.slice(Math.max(0,match.index-10),match.index).includes('canvas')?'canvas':'div');}};
 Object.defineProperty(el,'innerHTML',{get:()=>el._html,set:html=>{el._html=String(html);el.children=[];el.insertAdjacentHTML('beforeend',el._html);}});
 el.showModal=()=>{el.open=true;};el.close=()=>{el.open=false;};
 return el;
}
function element(tag){return decorate(tag==='canvas'?createCanvas(300,150):{},tag);}
function make(id,tag='div'){const el=element(tag);el.id=id;ids.set(id,el);return el;}
const map=make('map','canvas');map.width=1280;map.height=800;make('mini','canvas').width=200;
for(const id of ['bar','panel','nav','note','menu','codeBox','codeForm','codeInput','codeMsg','codeTitle','codeOptions'])make(id);
ids.get('codeBox').hidden=true;
const localStorage={getItem(k){return this[k]??null},setItem(k,v){this[k]=String(v)},removeItem(k){delete this[k]}};
localStorage.ironMenuMusic='off';localStorage.ironSound='off';
const document={getElementById:id=>ids.get(id)||null,createElement:element,body:element('body'),documentElement:element('html'),addEventListener(){},createTreeWalker:()=>({nextNode:()=>null}),hidden:false,activeElement:null};
const fileNames=Array.from({length:13},(_,i)=>'assets/graphics/graphics-'+String(i+2).padStart(2,'0')+(i===7?'.png':'.webp'));
fileNames.push(...["buildings","nature","terrain","advanced","people","mill"].map(k=>"assets/graphics/remastered-"+k+".webp"));
let imageIndex=0,loaded=[],onloads=[];
class Image{constructor(){
 const name=fileNames[imageIndex],image=loaded[imageIndex++];
 assert.ok(image,'Unexpected image constructor');
 Object.defineProperties(image,{naturalWidth:{get:()=>image.width},naturalHeight:{get:()=>image.height},src:{get:()=>name,set:file=>{assert.equal(file,name);if(image.onload)onloads.push(()=>image.onload());}}});return image;
}}
class Audio{constructor(){this.paused=true;this.readyState=0;}load(){}pause(){this.paused=true;}play(){this.paused=false;return Promise.resolve();}addEventListener(){}}
const sandbox={console,document,localStorage,Image,Audio,Path2D,DOMMatrix,innerWidth:1280,innerHeight:800,devicePixelRatio:1,performance,URL,Blob,Math,Date,JSON,Map,Set,WeakMap,fetch:async()=>{throw Error('network disabled in harness')},setTimeout:()=>0,clearTimeout(){},setInterval:fn=>{timers.push(fn);return 1;},clearInterval(){},requestAnimationFrame(){},cancelAnimationFrame(){},addEventListener(){},navigator:{},getComputedStyle:()=>({getPropertyValue:()=>''})};
sandbox.window=sandbox;sandbox.globalThis=sandbox;
(async()=>{
loaded=await Promise.all(fileNames.map(file=>loadImage(path.join(root,file))));
vm.createContext(sandbox);
function run(code){return vm.runInContext(code,sandbox,{timeout:30000});}
for(const name of ['game','living-kingdom','living-lighting','living-detail','living-visuals','living-remastered-atlas','living-remastered']){
 try{run(fs.readFileSync(path.join(root,'js',name+'.js'),'utf8'));}catch(e){console.error('Loading '+name);throw e;}
}
for(const cb of onloads)cb();
assert.equal(run('LivingRemastered.ready()'),true,'new atlases loaded');
assert.equal(run('art.naturalWidth'),1254,'base building atlas');
assert.equal(run('detail.naturalWidth'),1254,'forest atlas');
assert.equal(run('rural.naturalWidth'),1254,'rural atlas');
assert.notEqual(run('garment(17,0)[0]'),run('garment(17,1)[0]'),'individual clothing variation');
assert.equal(run('garment(18,0)[0]'),run('garment(18,2)[0]'),'military uniform retained');
const output=run(`(()=>{
 start(0);v=0;
 const farm=[1,1,11,0];s.build.push(farm);yard(farm).mode=2;
 workforce();peopleRoll();tick98();
 let y=yard(farm);
 const worker=staff98.get(farm);
 if(!worker)throw Error('Expected an assigned farmer');
 y.lkPasture=60;y.p=8*optionsFarm[2][1]-1;
 const old=y.stock; ruralTick(farm);
 if(!(y.stock>old&&y.stock-old<optionsFarm[2][2]))throw Error('Pasture yield not applied');
 y.lkRest=true;const progress=y.p; ruralTick(farm);if(y.p!==progress)throw Error('Rest advanced production');
 const previous=y.lkPasture;
 tick();if(y.lkPasture<=previous)throw Error('Rest did not restore pasture');
 if(duty98(farm)!=='pastureRest')throw Error('FSM pasture rest state');
 y.lkRest=false; if(duty98(farm)!=='husbandry')throw Error('FSM husbandry state');
 worker.skills120={11:300,5:18};worker.mind98.away=false;
 staff98.set(farm,worker);y.skill=0;const stock=y.stock;put(farm,20);
 if(y.stock-stock<27)throw Error('Master bonus not applied');
 if(LivingCareers.skill(worker,5)!==18)throw Error('Cross-job skill mixed');
 const market=[-1,1,6,0];s.build.push(market);workforce();peopleRoll();
 if(!count(6))throw Error('Expected functional market');
 s.r[5]=100;s.r[21]=5;const p=LivingEconomy.farmQuote(21);LivingEconomy.farmTrade(21,false);
 if(s.r[21]!==4||s.r[5]!==100+p)throw Error('Farm-market sale');
 const buy=LivingEconomy.farmQuote(21)+3;LivingEconomy.farmTrade(21,true);
 if(s.r[21]!==5||s.r[5]!==100+p-buy)throw Error('Farm-market purchase');
 const beforeGold=s.r[5],beforeMilk=s.r[21];
 LivingEconomy.farmTrade(999,true);
 if(s.r[5]!==beforeGold||s.r[21]!==beforeMilk)throw Error('Unlisted market item accepted');
 const c0=s.r[5];s.r[5]=0;LivingEconomy.farmTrade(21,true);
 if(s.r[21]!==beforeMilk)throw Error('Market overdraft');s.r[5]=c0;
 const snap=JSON.stringify(s);restoreState(snap);v=0;
 const restored=s.build.find(b=>b[2]===11);
 if(yard(restored).lkPasture!==y.lkPasture)throw Error('Pasture lost across save');
 s.storm=0;sceneStart();frame(performance.now());s.world.low=true;frame(performance.now()+16);s.world.low=false;
 const pixels=LivingVisuals.livestockFrame(2,1,3,false).getContext('2d').getImageData(0,0,168,120).data;
 if(!pixels.some((v,i)=>i%4===3&&v>0))throw Error('Livestock sprite empty');
 const remaster=LivingRemastered.stats();if(remaster.assets!==6||remaster.terrain<1||remaster.buildings<1||remaster.trees<1)throw Error("New artwork was not actually rendered");
 const day=s.day,resources=s.r.real.slice();
 v=1;for(let day=0;day<6;day++){for(let i=0;i<8;i++)cycles();tick();}v=0;
 if(s.r.real.some(n=>!Number.isFinite(n)||n<0))throw Error('Invalid resource ledger after simulation');
 return {loadedDay:day,finalDay:s.day,people:s.world.people.length,resources:resources.slice(0,8),remaster,cache:LivingVisuals.cacheSizes(),pasture:yard(restored).lkPasture};
})()`);
console.log('PASS:',JSON.stringify(output));
if(process.env.IC2_SCREENSHOT){
 run(`(()=>{start(0);v=0;s.mapSeed=8713;setup();s.storm=0;s.day=4;clock=0;z=1.45;X=0;Y=25;
 s.build.push([-2,-1,0,0],[-1,-2,0,0],[1,-1,6,0],[1,0,4,0],[0,1,5,0],[2,0,11,0],[-2,1,17,0],[-1,2,2,0],[1,2,15,0],[2,1,3,0],[0,2,28,0]);
 yard(s.build.find(b=>b[2]===11)).mode=2;yard(s.build.find(b=>b[2]===3)).p=46;workforce();peopleRoll();season=-1;frame(performance.now());})()`);
 fs.writeFileSync(process.env.IC2_SCREENSHOT,map.toBuffer('image/png'));
 if(process.env.IC2_CLASSIC_SCREENSHOT){run("LivingRemastered.setEnabled(false);frame(performance.now())");fs.writeFileSync(process.env.IC2_CLASSIC_SCREENSHOT,map.toBuffer('image/png'));assert.notEqual(fs.readFileSync(process.env.IC2_SCREENSHOT).compare(fs.readFileSync(process.env.IC2_CLASSIC_SCREENSHOT)),0,"Comparison must show real rendering changes");}
}
})().catch(error=>{console.error(error);process.exitCode=1;});
