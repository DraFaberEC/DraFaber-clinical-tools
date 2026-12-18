import {createRequire} from 'node:module'; const require=createRequire(import.meta.url); const {chromium}=require('playwright');
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},acceptDownloads:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 await page.goto('http://127.0.0.1:8765/.github/tests/workspace.html');
 const titles=['Evolución médica','Tratamientos','Interconsultas','Imagenología','Ecografía','Documentos','Agenda','Recetas','Certificados','Consentimientos','Protocolos','Costos','Administración'];
 for(const title of titles){
  await page.getByRole('button',{name:new RegExp('^'+title+' 0 registros')}).click();
  await page.getByRole('button',{name:'Nuevo registro de prueba',exact:true}).click();
  const required=page.locator('input[required],textarea[required]');
  for(const input of await required.all()){
   const t=await input.getAttribute('type');
   if(t==='date')await input.fill('2026-12-18');
   else if(t==='time')await input.fill('10:30');
   else if(t==='number')await input.fill('2');
   else await input.fill('Registro DEMO');
  }
  if(title==='Tratamientos')await page.locator('input[type=file]').setInputFiles({name:'demo.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.4\nDEMO')});
  await page.getByRole('checkbox').check();
  await page.getByRole('button',{name:'Guardar borrador de prueba'}).click();
  await page.getByRole('button',{name:'Corregir registro'}).waitFor();
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2);
  assert.equal(overflow,false,title+' on mobile');
  await page.getByRole('button',{name:'Volver',exact:true}).click();
 }
 await page.getByRole('button',{name:/^Evolución médica 1 registros/}).click();
 await page.getByRole('button',{name:'Corregir registro'}).click();
 await page.locator('#workspace-reason').fill('Corrección DEMO');
 await page.getByRole('checkbox').check();
 await page.getByRole('button',{name:'Guardar borrador de prueba'}).click();
 await page.getByText('2 · Vigente',{exact:true}).waitFor();
 assert.equal(await page.getByText('1 · Archivada',{exact:true}).count(),1);
 await page.getByRole('button',{name:'Volver',exact:true}).click();
 await page.getByRole('button',{name:'Respaldo y migración de prueba'}).click();
 const d=page.waitForEvent('download');await page.getByRole('button',{name:'Exportar paquete DEMO (JSON)'}).click();
 const download=await d,path=await download.path(),pkg=JSON.parse(await readFile(path,'utf8'));
 assert.equal(pkg.records.length,14);assert.equal(pkg.records.filter(r=>r.section==='tratamientos')[0].fields.attachments[0].name,'demo.pdf');
 await page.reload();await page.getByRole('button',{name:'Respaldo y migración de prueba'}).click();
 await page.getByLabel('Importar paquete DEMO').setInputFiles({name:'demo.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(pkg))});
 await page.getByRole('button',{name:'Restaurar paquete DEMO'}).click();
 await page.getByText('14',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Volver',exact:true}).click();await page.getByRole('button',{name:'Vista del paciente de prueba'}).click();
 await page.getByText('demo.pdf · 1 KB',{exact:true}).waitFor();
 assert.equal(errors.length,0,errors.join('\n'));
 console.log('PASS: 13 modules, mobile layout, version history, download/import with attachment, patient preview');
} finally {await browser.close()}
