/* Living Kingdom: ambient rendering and persistent pasture ecology. */
(function(){
"use strict";
const oldScenery=scenery, oldTick=tick, oldUI=ui;
function pasture(b){const y=yard(b);return y.lkPasture??=100;}
tick=function(){
 const day=s.day; oldTick();
 if(s.day===day)return;
 for(const b of s.build){
  if(b[2]!==11||b[3]||!yard(b).mode)continue;
  const y=yard(b), p=pasture(b);
  y.lkPasture=Math.max(0,Math.min(100,p+(q()===3?-1:working(b)?-2:4)));
  if(y.lkPasture<25&&working(b)&&s.day%4===0){
   y.milk=Math.max(0,(y.milk||0)-1);
   y.wool=Math.max(0,(y.wool||0)-1);
  }
  if(y.lkPasture<25&&p>=25)eventLog(L('Pašnjak je iscrpljen.','Pasture depleted.'));
 }
};
scenery=function(list){
 oldScenery(list);
 if(s.world.low)return;
 for(const b of s.build){
  if(b[3]||b[2]!==11||!yard(b).mode)continue;
  const [x,y]=xy(b);if(offMap(x,y,120))continue;
  const p=pasture(b);
  list.push([y-22,()=>{
   g.save();g.lineWidth=0.8;
   for(let i=0;i<18;i++){
    const a=x+((i*37)%83)-41, d=y-17+((i*13)%29);
    g.strokeStyle=p<25?'#a98a53':q()===3?'#a9b4a3':'#78934c';
    g.beginPath();g.moveTo(a,d);g.quadraticCurveTo(a+Math.sin(t+i)*2,d-4,a+Math.sin(t+i)*3,d-7);g.stroke();
   }g.restore();
  }]);
 }
};
ui=function(){
 oldUI();
 if(!$('menu').hidden||tab!==7)return;
 const b=s.build[selected];if(!b||b[2]!==11||!yard(b).mode)return;
 const el=document.createElement('div');el.className='lk-pasture';
 el.textContent=L('Stanje pašnjaka: ','Pasture condition: ')+Math.round(pasture(b))+'%';
 const meter=document.createElement('progress');meter.max=100;meter.value=pasture(b);el.append(meter);
 const hint=document.createElement('small');hint.textContent=L('Odmor pašnjaka obnavlja travu van zime.','Resting the pasture restores grass outside winter.');el.append(hint);$('panel').append(el);
};
})();