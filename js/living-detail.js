/* Living Kingdom: detail pass and occupational learning. */
(function(){
"use strict";
const previousFacade=facade,previousMan=drawMan,previousDuty=duty98,previousTick=tick98,previousUI=ui;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function hash(n){return ((Math.sin(n*91.73)*43758.5453)%1+1)%1;}
facade=function(b,night){
 if(g.canvas===c&&!s.world.low&&!b[3]){
 const [x,y]=xy(b),r=b[2]===9?55:26;
 g.save();g.translate(x,y+7);g.scale(1,.38);
 const grad=g.createRadialGradient(0,0,r*.15,0,0,r*1.4);
 grad.addColorStop(0,'rgba(17,22,13,.32)');grad.addColorStop(1,'rgba(17,22,13,0)');
 g.fillStyle=grad;g.fillRect(-r*1.4,-r*1.4,r*2.8,r*2.8);g.restore();
 }
 previousFacade(b,night);
 if(g.canvas!==c||s.world.low||b[3]||z<1.1||![0,5,6,9].includes(b[2]))return;
 const [x,y]=xy(b),r=b[2]===9?38:23;
 g.save();g.lineWidth=.65;
 for(let i=0;i<12;i++){
 const u=x+(hash(i+b[0]*17+b[1]*31)-.5)*r*2;
 const w=y+12+Math.abs(u-x)*.13+hash(i+72)*5;
 g.strokeStyle=i%2?'#c4aa7977':'#302b2177';
 g.beginPath();g.moveTo(u,w);g.lineTo(u+3,w-1.5);g.stroke();
 }g.restore();
};
drawMan=function(x,y,k,dir,phase,load,action,stroke,back,bend,heading){
 if(g.canvas===c&&!s.world.low){
 g.save();g.translate(x,y);g.scale(1,.42);
 g.fillStyle='rgba(19,23,17,.22)';g.beginPath();g.ellipse(0,0,8,4,0,0,Math.PI*2);g.fill();g.restore();
 }
 previousMan.apply(this,arguments);
};
duty98=function(b){
 const state=previousDuty(b);
 if(!b||state!=='work')return state;
 if(b[2]===11)return 'husbandry';
 if(b[2]===86)return 'maintenance';
 if(b[2]===3)return 'cultivate';
 return state;
};
tick98=function(){
 previousTick();
 const now=s.world.tick98||0;
 for(const p of s.world.people||[]){
 const m=p.mind98;if(!m)continue;
 const lk=p.lkCareer??={skills:{},transitions:0,last:null,days:0};
 if(lk.last!==m.state){lk.transitions++;lk.last=m.state;}
 if((now+p.id)%32!==0||!p.job||m.away||m.health<40)continue;
 const b=s.build.find(b=>cell98(b)===cell98(p.job));
 if(!b||!working(b)||staff98.get(b)!==p)continue;
 const key=String(b[2]);lk.skills[key]=clamp((lk.skills[key]||0)+1,0,100);
 lk.days++;
 }
};
ui=function(){
 previousUI();
 if(!$('menu').hidden||tab!==7)return;
 const b=s.build[selected],p=b&&staff98.get(b);if(!p)return;
 const lk=p.lkCareer,skill=lk?.skills?.[String(b[2])]||0;
 const el=document.createElement('div');el.className='lk-pasture';
 el.textContent=L('Radno iskustvo: ','Occupational experience: ')+skill+'/100';
 const meter=document.createElement('progress');meter.max=100;meter.value=skill;el.append(meter);
 const hint=document.createElement('small');hint.textContent=L('Promene stanja: ','State transitions: ')+(lk?.transitions||0);el.append(hint);$('panel').append(el);
};
})();