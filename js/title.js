
/* Render a static, low-resolution title backdrop once. Keep all menu text at native resolution. */
(()=>{
 const menu=document.getElementById('menu')
 const layers=getComputedStyle(menu).backgroundImage
 const source=layers.match(/url\("([^"]+)"\)/)
 if(!source)return
 const art=new Image()
 art.onload=()=>{
  const paper=document.createElement('canvas'),w=paper.width=760,h=paper.height=Math.round(w*art.height/art.width)
  const pen=paper.getContext('2d')
  pen.imageSmoothingQuality='high'
  pen.drawImage(art,0,0,w,h)
  const pixels=pen.getImageData(0,0,w,h),a=pixels.data
  const pattern=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]
  let seed=1994
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
   const l=.3*a[i]+.59*a[i+1]+.11*a[i+2]
   const grain=(random()+random()-1)*17+(pattern[(y&3)*4+(x&3)]-7.5)*1.35
   for(let j=0;j<3;j++){
    const tone=(a[i+j]*.88+l*.12)*.93+grain+([11,10,6][j])
    a[i+j]=Math.round(tone/12)*12
   }
  }
  pen.putImageData(pixels,0,0)
  menu.style.backgroundImage=layers.replace(source[0],'url("'+paper.toDataURL()+'")')
  menu.style.imageRendering='pixelated'
 }
 art.src=source[1]
})()
