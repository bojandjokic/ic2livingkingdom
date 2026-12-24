/* Reassemble the original PNG locally, avoiding oversized GitHub uploads. */
(async()=>{
 const menu=document.getElementById('menu');
 try{
 const parts=await Promise.all(Array.from({length:23},async(_,i)=>{
 const r=await fetch('assets/graphics/title-parts/part-'+String(i).padStart(2,'0')+'.txt');
 if(!r.ok)throw Error('Missing title segment '+i);return (await r.text()).trim();
 }));
 const raw=atob(parts.join('')),bytes=Uint8Array.from(raw,c=>c.charCodeAt(0));
 const url=URL.createObjectURL(new Blob([bytes],{type:'image/png'}));
 const img=new Image();img.src=url;await img.decode();
 menu.style.backgroundImage='linear-gradient(90deg,#090e12eb,#100f13ae 27%,transparent 62%),url("'+url+'")';
 menu.style.backgroundSize='cover';menu.style.backgroundPosition='center';
 menu.style.imageRendering='auto';
 }catch(e){console.warn('Local title artwork unavailable; CSS fallback retained',e);}
})();