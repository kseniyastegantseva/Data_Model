(async()=>{try{
 const ids=['2062:76188','2062:76273','2062:85395','2062:85439','2062:85580','2062:85751','2062:85799','2062:85981','2062:79041','2062:86079','2062:86128'];
 figma.showUI('<html><body><h3>Экраны для отчёта</h3><div id="list">Подготовка...</div><script>onmessage=e=>{let m=e.data.pluginMessage;if(!m)return;let d=document.getElementById("list");if(m.type==="init")d.textContent="";if(m.type==="image"){let a=document.createElement("a");a.href=URL.createObjectURL(new Blob([new Uint8Array(m.bytes)],{type:"image/png"}));a.download=m.file;a.textContent=m.file;d.appendChild(a);d.appendChild(document.createElement("br"));}}</script></body></html>',{width:500,height:550,title:'Экраны отчёта'});
 figma.ui.postMessage({type:'init'});
 for(let i=0;i<ids.length;i++){const n=await figma.getNodeByIdAsync(ids[i]); if(n && n.type==='FRAME'){const b=await n.exportAsync({format:'PNG',constraint:{type:'SCALE',value:1}});figma.ui.postMessage({type:'image',file:'screen-'+String(i+1).padStart(2,'0')+'.png',bytes:Array.from(b)});}}
}catch(e){figma.closePlugin('Ошибка: '+String(e));}})();
