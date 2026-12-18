const { app, BrowserWindow } = require('electron'); const fs=require('fs'), path=require('path');
app.on('window-all-closed',()=>{});
app.whenReady().then(async()=>{ for (const estilo of ['fosforo','lapiz']) {
  const dir=path.join(__dirname,'fr_'+estilo); fs.rmSync(dir,{recursive:true,force:true}); fs.mkdirSync(dir);
  const w=new BrowserWindow({width:960,height:540,show:false,webPreferences:{webSecurity:false}});
  await w.loadFile(path.join(__dirname,'boceto.html'),{query:{estilo}});
  for(let i=0;i<40&&(await w.webContents.executeJavaScript('document.title'))!=='listo';i++) await new Promise(r=>setTimeout(r,100));
  for(let f=0;f<150;f++){ const d=await w.webContents.executeJavaScript(`dibujar(${f/30});document.getElementById('c').toDataURL('image/png')`);
    fs.writeFileSync(path.join(dir,String(f).padStart(4,'0')+'.png'),Buffer.from(d.split(',')[1],'base64')); }
  w.destroy(); }
  app.exit(0); });
