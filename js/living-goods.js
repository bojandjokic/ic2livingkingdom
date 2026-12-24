/* Remastered production, stockpiles, carried goods and cart payloads. */
(function(){
"use strict";
const rects=window.LKGoodsAtlas,im=new Image();
let ready=false,drawn=0;
const old={load:loadGoods,cargo,sheaf,cube,hand:showHandLoad};
const direct={2:0,3:4,4:5,12:6,14:7,20:3,21:1,22:8,23:9,24:3,25:2,26:10,27:11,28:12,29:15};
const byResource={0:3,1:1,2:0,3:4,4:5,6:6,7:7,8:8,9:9,10:10,11:11,12:12,13:15,17:0,18:14,20:14,21:13,26:12,27:14,31:9,32:6,33:8,37:14};
const widths=[16,18,15,25,19,20,16,17,17,17,18,17,17,13,15,19];
function indexFor(code){return direct[code]??(code>=40&&code<99?byResource[code-40]:undefined);}
function active(){return ready&&window.LivingRemastered?.mode()!=='classic';}
function drawIndex(index,x,y,w=null){
 if(!active()||index==null||!rects[index])return false;
 const r=rects[index];w=w??widths[index];const h=w*r[3]/r[2];
 g.drawImage(im,...r,x-w/2,y-h,w,h);drawn++;return true;
}
function draw(code,x,y,w=null){return drawIndex(indexFor(code),x,y,w);}
im.onload=()=>{ready=!!im.naturalWidth;};im.onerror=()=>console.warn('Remastered goods atlas unavailable');im.src='assets/graphics/remastered-goods.webp';
loadGoods=function(code,x,y){if(!draw(code,x,y))return old.load(code,x,y);};
cargo=function(code,x,y){if(!draw(code,x,y))return old.cargo(code,x,y);};
sheaf=function(x,y){if(!drawIndex(2,x,y,14))return old.sheaf(x,y);};
cube=function(x,y){if(!drawIndex(1,x,y,16))return old.cube(x,y);};
showHandLoad=function(code){const i=indexFor(code);if(!drawIndex(i,0,1.5,i==null?null:Math.min(24,widths[i])))return old.hand(code);};
window.LivingGoods=Object.freeze({ready:()=>ready,active,draw,drawIndex,indexFor,stats:()=>({sprites:rects.length,drawn})});
})();
