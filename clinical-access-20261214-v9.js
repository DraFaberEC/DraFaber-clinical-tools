
import {createClient} from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm';
import {createSessionBridge} from './lib/session-bridge-v1.js?v=staff3';
import {createClinicalBridge} from './lib/clinical-bridge-v1.js';
import {createClinicalWorkspace} from './lib/clinical-workspace-v1.js?v=1';
import {createEncounterDesk,DEMO_PATIENT,VITALS,ALERT_SYMPTOMS} from './lib/clinical-encounter-v2.js?v=certdatos15';
import {pilotContext,labInputs,formUrl,patientPilotContext,pilotBodyRows} from './lib/form-context-pilot-v1.js?v=followup9';
const client=createClient('https://dbwjwmbfhrxnnbvcpaum.supabase.co','sb_publishable_hVvh0EBzAgKvxs4wDespzA_6nCNcjrx',{auth:{persistSession:false,autoRefreshToken:true,detectSessionInUrl:false,flowType:'pkce'}});
const session=createSessionBridge(client),clinical=createClinicalBridge(client);
const root=document.getElementById('app');
const links={Lab:'https://drafaberec.github.io/faber-lab/faber-lab-v12-integration.html',PhenoAge:'https://drafaberec.github.io/faber-bioage/faber-phenoage-v07-integration.html',BodyTrack:'https://drafaberec.github.io/faber-bodytrack/faber-bodytrack-v12-integration.html',Longeva:'./longeva.html'};
const paths={user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',users:'<circle cx="9" cy="7" r="3"/><path d="M2 20v-2a7 7 0 0 1 14 0v2M16 4a3 3 0 0 1 0 6m2 3a6 6 0 0 1 4 6"/>',history:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2M9 10h6m-6 4h6m-6 4h4"/>',lab:'<path d="M9 3h6m-5 0v7l-5 8a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-8V3M8 15h8"/>',dna:'<path d="M4 3c0 10 16 8 16 18M20 3C20 13 4 11 4 21M7 6h10M7 18h10M9 10h6M9 14h6"/>',activity:'<path d="M2 12h4l3-8 5 16 3-8h5"/>',heart:'<path d="M20.8 8.5c0 4.6-8.8 9.8-8.8 9.8S3.2 13.1 3.2 8.5a4.5 4.5 0 0 1 8.8-1 4.5 4.5 0 0 1 8.8 1Z"/><path d="M2 12h6l2-3 3 6 2-3h7"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-14 4h3m4 0h3m-10 4h3"/>',shield:'<path d="m12 3 8 3v6c0 5-4 8-8 10-4-2-8-5-8-10V6zM8 12l3 3 5-6"/>',pill:'<path d="M5 19a5 5 0 0 1 0-7l7-7a5 5 0 0 1 7 7l-7 7a5 5 0 0 1-7 0ZM9 8l7 7"/>',folder:'<path d="M3 5h7l2 3h9v12H3z"/>',plus:'<circle cx="9" cy="7" r="4"/><path d="M2 21v-2a7 7 0 0 1 14 0v2m4-12v8m-4-4h8"/>',settings:'<circle cx="12" cy="12" r="4"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4M5 5l3 3m8 8 3 3M5 19l3-3m8-8 3-3"/>',surgery:'<path d="m3 21 8-8m-1 1 3 3 8-12-2-2-12 8z"/>',document:'<path d="M5 3h9l5 5v13H5zM14 3v6h5M8 12h8m-8 4h8"/>',scan:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6M7 12h10"/>',imaging:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M12 6v12M6 9l6 3 6-3M6 15l6 3 6-3M8 6l4 3 4-3"/>',cost:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8m-8 5h1m3 0h1m3 0h1m-9 4h1m3 0h1m3 0h1"/>',stethoscope:'<path d="M5 3v6a5 5 0 0 0 10 0V3M3 3h4m6 0h4M10 14v2a5 5 0 0 0 10 0v-2"/><circle cx="20" cy="12" r="2"/>',check:'<path d="m4 12 5 5L20 6"/>'};
Object.assign(paths,{idcard:'<rect x="2" y="5" width="20" height="14" rx="3"/><circle cx="8" cy="10" r="2"/><path d="M4.5 16c0-3 7-3 7 0M14 9h5M14 13h5M14 16h3"/>',house:'<path d="m3 10 9-8 9 8v11H3zM9 21v-8h6v8"/>',briefcase:'<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V3h8v4M3 13h18M10 13v2h4v-2"/>',phone:'<path d="M4 3h4l2 5-3 2a15 15 0 0 0 7 7l2-3 5 2v4c-9 4-21-8-17-17Z"/>',pin:'<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',moon:'<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z"/>',wine:'<path d="M6 3h12l1 6a7 7 0 0 1-14 0ZM12 16v5M8 21h8M5 9h14"/>',smoke:'<rect x="3" y="14" width="16" height="4" rx="1"/><path d="M15 14v4M21 14v4M16 11c3-2-3-4 1-7M20 11c3-2-2-4 0-6"/>',reproductive:'<circle cx="12" cy="8" r="5"/><path d="M12 13v9M8 18h8"/>'});
function el(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n}
function icon(k){const span=el('span','iconbox');span.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[k]||paths.document)+'</svg>';return span}
function button(t,fn,cls=''){const b=el('button',cls,t);b.type='button';b.addEventListener('click',fn);return b}
function anchor(t,url,cls='entrylink'){const a=el('a',cls,t);a.href=url;a.rel='noopener noreferrer';return a}
function panel(title,cls=''){const s=el('section','panel '+cls);if(title)s.append(el('h2','',title));return s}
function draw(node){document.body.classList.toggle('encounter-desk-view',node.classList.contains('encounter-desk'));document.body.classList.toggle('patient-app-view',node.classList.contains('patient-app-shell'));root.replaceChildren(node);window.scrollTo(0,0)}
function nav(back,label='Volver'){const n=el('div','navline');n.append(button(label,back,'secondary'));return n}
function text(s,t,c='muted'){s.append(el('p',c,t))}
function tile(n,i,fn,sub){const b=button('',fn||(()=>{}),'module');b.append(icon(i),el('span','',n));if(sub)b.append(el('small','',sub));b.disabled=!fn;return b}
function grid(items){const g=el('div','grid');for(const x of items)g.append(tile(...x));return g}

let state=null,code=null,profile=null,selected=null,busy=false,epoch=0,draft=null,step=0;
const $=id=>document.getElementById(id);
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function ageAt(d,on=today()){if(!/^\d{4}-\d{2}-\d{2}$/.test(d||'')||d>on)return null;const b=new Date(d+'T00:00:00Z');if(!Number.isFinite(+b)||b.toISOString().slice(0,10)!==d)return null;const a=Number(on.slice(0,4))-Number(d.slice(0,4))-(on.slice(5)<d.slice(5)?1:0);return a>=0&&a<=120?a:null}
let onboardingDocument=null,patientReady=false;
function clear(){workspace.reset();encounterDesk.reset();document.body.classList.remove('encounter-desk-view');document.body.classList.remove('patient-app-view');onboardingDocument=null;patientReady=false;epoch++;state=null;code=null;profile=null;selected=null;draft=null;step=0;root.replaceChildren()}
function statusText(s){const n=$('portalStatus');if(n)n.textContent=s}
function statusBox(s){const p=el('p','error');p.id='portalStatus';p.setAttribute('role','status');s.append(p)}
function fields(s,items){const g=el('div','fields');for(const [id,label,type,max] of items){const wrap=el('div','field'),l=el('label','',label),n=el('input');n.type=type;n.id=id;n.autocomplete=type==='password'?'current-password':type==='email'?'username':'off';if(max)n.maxLength=max;l.htmlFor=id;wrap.append(l,n);g.append(wrap)}s.append(g)}
function value(s,k,v){const n=el('div','labelval');n.append(el('small','',k),el('strong','',String(v??'No informado')));s.append(n)}
const workspace=createClinicalWorkspace({el,icon,button,panel,nav,text,grid,value,draw,canUse:()=>state?.role==='doctor',onExit:home});
const encounterDesk=createEncounterDesk({icon,draw,loadProfessional:()=>clinicianCertificateProfile(),onProfessional:professionalProfilePanel,canUse:role=>state?.role===role&&(role!=='patient'||patientReady),onExit:home,openAlertPatient:c=>{if(state?.role!=='doctor')return home();if(c===DEMO_PATIENT.code&&!centralDeskProfile())return openEncounter('vitales',true);return choosePatient(c,true);},fetchAlertQueue:async()=>{await verified();if(state?.role!=='doctor')throw Error('No autorizado');const result=await encounterCommand('alert_queue');if(state?.role!=='doctor')throw Error('No autorizado');return result;}});
function centralDeskProfile(){
 const p=profile?.profile,a=p?.anamnesis;
 if(!selected||profile?.code!==selected||!p||!/\bDEMO\b/i.test(p.name||'')||!/^DEMO[A-Z0-9]{1,16}$/.test(p.document_number||'')||!eligible('Lab'))return null;
 const antecedents={};for(const k of ['personal','family','surgery','allergy','medication','reproductive']){const answer=a?.[k];antecedents[k]=describeChoice(k,answer?.status)+(answer?.detail?' · '+answer.detail:'')}
 antecedents.habits=[['smoking','Tabaco'],['alcohol','Alcohol'],['activity','Actividad física'],['sleep','Descanso']].map(([k,t])=>t+': '+describeChoice(k,a?.[k])).join(' · ');
 return {code:selected,name:p.name,document:p.document_number,birthDate:p.birth_date,gender:describeChoice('physiological_profile',p.physiological_profile),antecedents};
}
function deskContext(expected){return {loadPersonal:async()=>{await verified();if(state?.role!=='doctor'||selected!==expected||!centralDeskProfile())throw Error('Expediente no autorizado');const d=personalRecord(await rpc('faber_account_personal',{p_code:expected}));if(state?.role!=='doctor'||selected!==expected||!centralDeskProfile())throw Error('Expediente no autorizado');return d.personal;},sync:async(action,payload={})=>{await verified();if(state?.role!=='doctor'||selected!==expected||!centralDeskProfile())throw Error('Expediente no autorizado');const result=await encounterCommand(action,expected,payload);if(state?.role!=='doctor'||selected!==expected||!centralDeskProfile())throw Error('Expediente no autorizado');return result;},onProfile:medicalAnamnesis,onEdit:()=>personalSetup(epoch,expected),onSelect:selectPatient,openEvaluation:key=>{if(state?.role!=='doctor'||selected!==expected||!centralDeskProfile())return home();const n={lab:'Lab',body:'BodyTrack',pheno:'PhenoAge',longeva:'Longeva'}[key];if(n)return launchForm(n,null,key)},loadEvaluation:async key=>{
 await verified();if(state?.role!=='doctor'||selected!==expected||!centralDeskProfile())throw Error('Expediente no autorizado');
 const same=()=>state?.role==='doctor'&&selected===expected&&!!centralDeskProfile();
 let out=[];
 if(key==='body'){const rows=await clinical.bodyHistory(expected);if(!same())throw Error();const rr=Array.isArray(rows)?rows.slice(0,5):[];out=rr.map(r=>({date:r.measured_on,text:Object.entries(r.metrics||{}).filter(([k])=>Object.hasOwn(metrics,k)).map(([k,v])=>metrics[k]+': '+v).join(' · ')}));if(rr.length>1){const [a,b]=rr,d=Object.keys(metrics).filter(k=>typeof a.metrics?.[k]==='number'&&typeof b.metrics?.[k]==='number').map(k=>metrics[k]+': '+(a.metrics[k]-b.metrics[k]).toFixed(2));if(d.length)out.unshift({date:a.measured_on+' vs '+b.measured_on,text:'Diferencia entre dos controles (actual − anterior): '+d.join(' · ')})}}
 else if(key==='lab'||key==='pheno'){const rows=await clinical.labList(expected);if(!same())throw Error();for(const r of (Array.isArray(rows)?rows.slice(0,3):[])){if(key==='lab'){const d=await clinical.labOpen(r.id);if(!same())throw Error();out.push({date:d.collected_on||r.collected_on,text:(d.results||[]).slice(0,40).map(v=>[v.original_label,v.original_value,v.original_unit,v.verified_at?'(revisado)':'(sin revisión)'].filter(Boolean).join(' ')).join('\n')})}else if(r.phenoage_ready){const d=await clinical.phenoageDraft(r.id);if(!same())throw Error();if(d?.status==='draft')out.push({date:r.collected_on,text:'Edad cronológica en el estudio: '+d.chronological_age+' · Estimación fenotípica: '+d.phenotypic_age+' · Borrador experimental, requiere revisión.'})}}}
 else if(key==='longeva'){const rows=await rpc('faber_longeva_pilot_history',{p_code:expected,p_before_date:null,p_before_id:null});if(!same())throw Error();out=(Array.isArray(rows)?rows.slice(0,5):[]).map(r=>({date:r.assessed_on,text:'Cuestionario registrado · versión '+r.questionnaire_version+' · consulta el formulario original para revisar las respuestas.'}))}
 if(!same())throw Error();return out;
}}}
function openEncounter(section='diagnosticos',resume=false){if(state?.role!=='doctor')return home();return work(async e=>{await verified();if(e!==epoch||state?.role!=='doctor')return;const p=centralDeskProfile();encounterDesk.open(p||DEMO_PATIENT,p?deskContext(p.code):null,section,resume)})}
function openPatientStudies(){if(state?.role!=='patient'||!patientReady)return home();return work(async e=>{await verified();if(e!==epoch||state?.role!=='patient'||!patientReady)return;encounterDesk.openPatient()})}
function openWorkspace(section=null){if(state?.role!=='doctor')return home();return work(async e=>{await verified();if(e!==epoch||state?.role!=='doctor')return;if(section)workspace.open(section);else workspace.home()})}
async function encounterCommand(action,patientCode=null,payload={}){return rpc('faber_encounter_command_v3',{p_action:action,p_code:patientCode,p_payload:payload})}
async function rpc(name,args={}){const r=await client.rpc(name,args);if(r.error)throw Error('Operación no disponible o no autorizada.');return r.data}
async function verified(){const s=await session.status();if(s.status!=='active'||!state||s.role!==state.role||(state.role==='patient'&&s.registered!==state.registered)){clear();login('Tu sesión ha caducado o cambió su autorización.');throw Error('Sesión no vigente.')}return s}
async function work(fn){if(busy)return;busy=true;const before=epoch,buttons=Array.from(root.querySelectorAll('button')).filter(b=>!b.disabled);buttons.forEach(b=>b.disabled=true);statusText('Procesando…');try{await fn(before)}catch{if(epoch===before)statusText('No fue posible completar la operación. Comprueba la sesión y los permisos de prueba.')}finally{busy=false;buttons.forEach(b=>b.disabled=false)}}
async function logout(){clear();try{await session.signOut();login('Sesión cerrada.')}catch{login('La pantalla se ha limpiado. No se pudo confirmar el cierre remoto; cierre el navegador.')} }
function login(msg=''){const s=panel('Iniciar sesión','entry');text(s,'Accede o crea tu cuenta de paciente. El almacenamiento clínico permanece restringido a pruebas; no registres datos clínicos reales.');fields(s,[['email','Correo electrónico','email',254],['pass','Contraseña','password',0]]);s.append(button('Iniciar sesión',()=>work(async e=>{const mail=$('email').value,pass=$('pass').value;$('pass').value='';let st;try{st=await session.passwordLogin(mail,pass)}catch(err){if(e===epoch)statusText(err.message||'No se pudo ingresar.');return}if(e!==epoch)return;if(st.status==='confirmation_pending'){registrationPending(mail);return}await route(st,e)}),'block'));
s.append(button('Ingresar con código por correo',()=>work(async e=>{const mail=$('email').value;await session.requestOtp(mail,true);if(e!==epoch)return;otp(mail)}),'block secondary'),button('Crear mi cuenta',()=>registrationInfo(false),'block secondary'),button('Crear cuenta del personal',()=>registrationInfo(true),'block secondary'),button('No recibí la confirmación',()=>{const mail=$('email').value.trim();if(!mail||!$('email').checkValidity())return statusText('Escribe el correo que utilizaste al registrarte.');registrationPending(mail)},'block secondary'));statusBox(s);draw(s);statusText(msg)}
function registrationInfo(staffAccount=false){staffAccount=staffAccount===true;
 if(state?.role==='doctor'){reviewIdentity();return}
 const s=panel(staffAccount?'Crear cuenta del personal':'Crear mi cuenta','entry');s.append(nav(()=>login()));
 text(s,staffAccount?'Crea una cuenta con tu propio correo, confírmalo y comunica la dirección a la médica para que te asigne el rol. No completes la ficha de paciente. El acceso de enfermería está limitado a expedientes ficticios autorizados.':'Crea tu cuenta de paciente con un correo al que tengas acceso. Confirma el correo antes de ingresar. La cuenta de acceso es real; por ahora el expediente clínico permanece restringido a pruebas y no debes introducir datos de salud reales.');
 fields(s,[['regEmail','Correo electrónico','email',254],['regPassword','Crear contraseña (mínimo 12 caracteres)','password',72],['regConfirm','Confirmar contraseña','password',72]]);
 for(const id of ['regPassword','regConfirm']){const n=s.querySelector('#'+id);n.autocomplete='new-password';n.minLength=12}
 const l=el('label','check'),check=el('input');check.type='checkbox';l.append(check,el('span','',staffAccount?'Confirmo que controlo este correo y deseo crear una cuenta del personal. Entiendo que el acceso depende de autorización y segundo factor.':'Confirmo que controlo este correo y deseo crear una cuenta de paciente. Entiendo que el almacenamiento clínico aún está restringido a pruebas.'));s.append(l);
 s.append(button('Crear cuenta',()=>work(async e=>{
 const mail=$('regEmail').value.trim(),password=$('regPassword').value,confirmation=$('regConfirm').value;
 if(!mail||!$('regEmail').checkValidity())return statusText('Escribe un correo válido.');
 if(password.length<12||new TextEncoder().encode(password).length>72)return statusText('Usa entre 12 y 72 caracteres, sin superar 72 bytes.');
 if(password!==confirmation)return statusText('Las contraseñas no coinciden.');
 if(!check.checked)return statusText('Confirma que deseas crear la cuenta.');
 $('regPassword').value='';$('regConfirm').value='';
 try{await session.registerPatient(mail,password,confirmation,true)}catch(err){if(e===epoch&&root.contains(s))statusText(err.message||'No se pudo completar el registro.');return}
 if(e===epoch&&root.contains(s))registrationPending(mail,staffAccount);
 }),'block'));statusBox(s);draw(s)
}
function registrationPending(mail,staffAccount=false){
 const s=panel('Confirma tu correo','entry');
 text(s,'Si la solicitud fue aceptada y el servicio de correo está configurado, recibirás un mensaje para verificar tu dirección. Revisa también correo no deseado. Si ya tienes una cuenta, inicia sesión con tu contraseña.');
 value(s,'Correo',mail);
 if(staffAccount)text(s,'Después de confirmar el correo, informa a tu médica para que te asigne el rol. No registres datos personales como paciente.');
 text(s,'Abre el enlace de confirmación del correo y regresa a Clinical para iniciar sesión. Si recibes un código numérico, puedes usarlo aquí.');
 fields(s,[['regOtp','Código de confirmación (si lo recibiste)','text',10]]);
 s.append(button('Verificar código',()=>work(async e=>{const t=$('regOtp').value.trim();$('regOtp').value='';if(!/^\d{6,10}$/.test(t))return statusText('Introduce el código recibido.');const st=await session.verifyOtp(mail,t);if(e===epoch)await route(st,e)}),'block'),
 button('Ya confirmé mi correo · Iniciar sesión',()=>{login();$('email').value=mail},'block secondary'),
 button('Reenviar correo de confirmación',()=>work(async e=>{try{await session.resendRegistration(mail);if(e===epoch)statusText('Solicitud de reenvío recibida. Comprueba tu bandeja de entrada.')}catch(err){if(e===epoch)statusText(err.message||'No se pudo reenviar el correo.')}}),'block secondary'),
 button('Volver al registro',()=>registrationInfo(staffAccount),'block secondary'));statusBox(s);draw(s)
}
function otp(mail){const s=panel('Código de acceso','entry');s.append(nav(()=>login()));text(s,'Si la cuenta autorizada existe, el servidor enviará un código al correo.');fields(s,[['otp','Código recibido','text',10]]);s.append(button('Confirmar código',()=>work(async e=>{const v=$('otp').value.trim();$('otp').value='';const st=await session.verifyOtp(mail,v);if(e===epoch)await route(st,e)}),'block'));statusBox(s);draw(s)}
async function route(st,e){if(e!==epoch)return;if(st.status!=='active'){clear();login('No se confirmó una sesión activa.');return}state=st;if(['mfa_required','staff_mfa_required'].includes(st.role)){await mfa(e);return}if(st.role==='staff'){await staffDashboard();return}if(st.role==='patient'){if(!st.registered||!st.documentIdentityVerified){await patientEntry(e);return}code=await clinical.myCode();if(e!==epoch)return;if(!code){clear();login('Identidad no confirmada.');return}await loadProfile(null,e);if(e===epoch)home()}else if(st.role==='doctor'){home()}else{clear();login('Acceso no autorizado.')}}
async function mfa(e){const list=await session.factors();if(e!==epoch)return;const s=panel('Verificación profesional','entry');text(s,'El segundo factor es obligatorio para el acceso profesional.');const select=el('select');select.id='factor';select.setAttribute('aria-label','Autenticador');for(const f of list){const o=el('option','',f.label);o.value=f.id;select.append(o)}s.append(select);fields(s,[['mfacode','Código de seis dígitos','text',6]]);const b=button('Verificar',()=>work(async ep=>{const v=$('mfacode').value.trim();$('mfacode').value='';const st=await session.verifyMfa($('factor').value,v);if(ep===epoch)await route(st,ep)}),'block');b.disabled=!list.length;s.append(b,button('Cerrar sesión',logout,'block secondary'));if(!list.length){if(state?.role==='staff_mfa_required'){text(s,'Configura tu autenticador en tu propio dispositivo. No compartas la clave.');s.append(button('Configurar autenticador',()=>work(async ep=>{const factor=await session.enrollStaffMfa();if(ep===epoch)staffMfaSetup(factor)}),'block'));}else text(s,'No consta un autenticador verificado. Solicite la configuración del acceso profesional.');}statusBox(s);draw(s)}
function staffMfaSetup(factor){if(state?.role!=='staff_mfa_required')return login();const s=panel('Configurar autenticador','entry');text(s,'En tu aplicación de autenticación crea una cuenta basada en tiempo (TOTP) con esta clave. Guárdala únicamente en tu autenticador.');value(s,'Clave de configuración',factor.secret);fields(s,[['staffMfaCode','Código de seis dígitos','text',6]]);s.append(button('Verificar y activar',()=>work(async e=>{const v=$('staffMfaCode').value.trim();$('staffMfaCode').value='';const st=await session.verifyMfa(factor.id,v);if(e===epoch)await route(st,e)}),'block'),button('Cerrar sesión',logout,'block secondary'));statusBox(s);draw(s)}
function syntheticDocument(v){const d=String(v||'').trim().toUpperCase();if(!/^DEMO[A-Z0-9]{1,16}$/.test(d))throw Error('Documento ficticio inválido.');return d}
function requestId(v){const id=String(v||'').trim();if(!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(id))throw Error('Solicitud inválida.');return id}
// Account creation is independent of clinical identity approval. An unverified account can
// use its own portal; no clinical access or patient code is issued from a self-declared ID.
function validateDocument(raw,kind,country){
 const d=String(raw||'').trim().toUpperCase().replace(/[\s-]/g,'');
 const c=String(country||'').trim().toUpperCase();
 if(kind==='CEDULA'){
  if(c!=='EC'||!/^\d{10}$/.test(d))return {error:'La cédula ecuatoriana debe tener 10 dígitos.'};
  const province=Number(d.slice(0,2)),third=Number(d[2]);
  if((province<1||province>24)&&province!==30||third>5)return {error:'Revisa el número de cédula: su estructura no es válida.'};
  let sum=0;for(let i=0;i<9;i++){const n=Number(d[i])*(i%2===0?2:1);sum+=n>9?n-9:n}
  if((10-sum%10)%10!==Number(d[9]))return {error:'El dígito verificador de la cédula no coincide. Revisa los 10 números de tu documento.'};
  return {doc:d,kind,country:c};
 }
 if(kind==='PASAPORTE'){
  if(!/^[A-Z0-9]{4,20}$/.test(d)||!/^[A-Z]{2}$/.test(c))return {error:'Revisa el número de pasaporte y el código del país emisor (dos letras).'};
  return {doc:d,kind,country:c};
 }
 return {error:'Selecciona un documento válido.'}
}
function documentFields(s,prefix){
 const g=el('div','fields'),w=el('div','field'),l=el('label','','Tipo de documento'),n=el('select');n.id=prefix+'Kind';l.htmlFor=n.id;
 for(const [v,label] of [['CEDULA','Cédula ecuatoriana'],['PASAPORTE','Pasaporte']]){const o=el('option','',label);o.value=v;n.append(o)}w.append(l,n);
 const wc=el('div','field'),lc=el('label','','País emisor (EC para Ecuador)'),country=el('input');country.type='text';country.id=prefix+'Country';country.maxLength=2;country.value='EC';lc.htmlFor=country.id;wc.append(lc,country);
 const wd=el('div','field'),ld=el('label','','Número de documento'),doc=el('input');doc.type='text';doc.id=prefix+'Doc';doc.autocomplete='off';ld.htmlFor=doc.id;wd.append(ld,doc);
 const update=()=>{const ced=n.value==='CEDULA';wc.hidden=ced;if(ced)country.value='EC';doc.inputMode=ced?'numeric':'text';doc.maxLength=ced?10:20;doc.placeholder=ced?'10 dígitos':'Número de pasaporte';ld.textContent=ced?'Número de cédula':'Número de pasaporte'};
 n.addEventListener('change',update);g.append(w,wc,wd);s.append(g);n.value='CEDULA';update();
 return {read:()=>validateDocument(doc.value,n.value,country.value),clear:()=>{doc.value=''}};
}
function declaredIdentity(data){
 if(!data||!Number.isInteger(data.revision)||data.revision<0)throw Error('Identificación no disponible');
 if(data.revision===0)return null;
 if(data.status!=='declared'||!['CEDULA','PASAPORTE'].includes(data.document_kind)||!/^[A-Z]{2}$/.test(data.document_country)||!/^[A-Z0-9]{4}$/.test(data.document_last4))throw Error('Identificación no disponible');
 return data;
}
function identitySummary(s,data){
 if(!data){text(s,'Todavía no has registrado tu documento.');return}
 value(s,'Documento registrado',(data.document_kind==='CEDULA'?'Cédula':'Pasaporte')+' · ••••••'+data.document_last4);
 value(s,'País emisor',data.document_country);
 text(s,'Datos declarados por el titular o personal autorizado. No equivalen a una verificación de identidad.');
}
const certificateDemographicFields=[["employment_status","Situación laboral",[["unknown","No informado"],["employed","Trabaja para una empresa / institución"],["self_employed","Trabaja por cuenta propia"],["not_working","No trabaja"],["student","Estudiante"],["retired","Jubilado/a"],["other","Otra situación"]],150],["company","Empresa / institución donde trabaja","text",150],["job","Puesto de trabajo","text",150],["representative_applicable","¿Tiene representante legal?",[["unknown","No informado"],["yes","Sí"],["no","No"]],150],["representative_name","Nombre completo del representante legal","text",150],["representative_document","Cédula / pasaporte del representante","text",30],["representative_phone","Teléfono del representante legal","tel",30],["representative_relationship","Parentesco / calidad en que representa","text",150],["representative_employment_status","Situación laboral del representante",[["unknown","No informado"],["employed","Trabaja para una empresa / institución"],["self_employed","Trabaja por cuenta propia"],["not_working","No trabaja"],["student","Estudiante"],["retired","Jubilado/a"],["other","Otra situación"]],150],["representative_company","Empresa / institución del representante","text",150],["representative_job","Puesto de trabajo del representante","text",150]];
const additionalDemographicKeys=new Set(certificateDemographicFields.map(x=>x[0]));
const demographicFields=[
 ['first_names','Nombres','text',150],['last_names','Apellidos','text',150],['birth_date','Fecha de nacimiento','date',10],
 ['sex','Sexo biológico',[['unknown','No informado'],['f','Femenino'],['m','Masculino'],['other','Otro / intersexual']],150],
 ['gender','Género (opcional)','text',150],
 ['marital_status','Estado civil',[['unknown','No informado'],['single','Soltero/a'],['married','Casado/a'],['union','Unión de hecho'],['divorced','Divorciado/a'],['widowed','Viudo/a'],['separated','Separado/a'],['other','Otro']],150],
 ['phone','Teléfono','tel',30],['nationality','Nacionalidad','text',150],['country','País de residencia','text',150],['province','Provincia','text',150],['city','Ciudad o cantón','text',150],['address','Dirección domiciliaria','text',250],['occupation','Ocupación','text',150],['emergency_name','Contacto de emergencia (opcional)','text',150],['emergency_relationship','Parentesco / relación','text',150],['emergency_phone','Teléfono de emergencia','tel',30],...certificateDemographicFields
];
function personalRecord(data){
 if(!data||!Number.isInteger(data.revision)||data.revision<0||typeof data.email!=='string'||!data.identity||!Number.isInteger(data.identity.revision))throw Error('Ficha no disponible');
 if(data.code!==null&&!/^FAB-[A-Z0-9-]+$/.test(data.code))throw Error('Código no válido');
 if(data.revision>0&&(!data.personal||!data.code||demographicFields.some(([k])=>!additionalDemographicKeys.has(k)&&typeof data.personal[k]!=='string')))throw Error('Ficha incompleta');
 return data;
}
// Keep the legacy profession value for RPC compatibility and existing records.
function displayedOccupation(personal){return personal?.occupation?.trim()||personal?.profession?.trim()||''}
const personalGroups=[
 ['Identificación','idcard','Documento y nacionalidad.',['nationality']],
 ['Información personal','user','Datos básicos de tu perfil.',['first_names','last_names','birth_date','sex','gender','marital_status','representative_applicable']],
 ['Contacto y domicilio','house','Información para contactarte.',['phone','country','province','city','address']],
 ['Datos laborales','briefcase','Solo si corresponde al paciente.',['occupation','employment_status','company','job']],
 ['Representante legal','users','Datos del representante para menores de edad u otros casos aplicables.',['representative_name','representative_document','representative_phone','representative_relationship','representative_employment_status','representative_company','representative_job']],
 ['Contacto de emergencia','shield','Persona de referencia en caso de urgencia.',['emergency_name','emergency_relationship','emergency_phone']]
];
const fieldIcons={nationality:'pin',birth_date:'calendar',occupation:'briefcase',phone:'phone',country:'pin',province:'pin',city:'pin',address:'house',emergency_name:'user',emergency_relationship:'users',emergency_phone:'phone'};
const wideFields=new Set(['nationality','occupation','address','emergency_phone','company','job','representative_name','representative_company','representative_job']);
function isMinorPersonal(personal){const a=ageAt(personal?.birth_date||'');return typeof a==='number'&&a<18;}
function personalHasRepresentative(personal){return isMinorPersonal(personal)||personal?.representative_applicable==='yes';}
function works(status){return !['not_working','student','retired'].includes(status);}
function formTitle(s,title,ico,subtitle){
 const h=el('div','faber-form-title'),copy=el('div');copy.append(el('h2','',title),el('p','',subtitle));h.append(icon(ico),copy);s.append(h);
}
function sectionHeading(title,ico,subtitle){
 const h=el('div','faber-section-heading'),copy=el('div');copy.append(el('h3','',title),el('p','',subtitle));h.append(icon(ico),copy);return h;
}
function showPersonalSummary(s,data){
 const top=el('div','faber-summary-meta');value(top,'Código único',data.code||'Se asigna al guardar');value(top,'Correo de la cuenta',data.email);s.append(top);
 if(!data.personal)return;
 for(const [title,ico,subtitle,keys] of personalGroups){
  if(title==='Datos laborales'&&isMinorPersonal(data.personal)||title==='Representante legal'&&!personalHasRepresentative(data.personal))continue;
  const card=el('section','faber-form-card');card.append(sectionHeading(title,ico,subtitle));
  if(title==='Identificación')identitySummary(card,declaredIdentity(data.identity));
  const g=el('div','faber-field-grid');
  for(const k of keys){if(k==='representative_applicable'&&isMinorPersonal(data.personal))continue;if(['company','job'].includes(k)&&!works(data.personal.employment_status)||['representative_company','representative_job'].includes(k)&&!works(data.personal.representative_employment_status))continue;const [,label,kind]=demographicFields.find(f=>f[0]===k);const v=k==='occupation'?displayedOccupation(data.personal):data.personal[k];value(g,label,Array.isArray(kind)?kind.find(x=>x[0]===v)?.[1]||'No informado':v||'No informado');if(k==='birth_date')value(g,'Edad calculada',ageAt(v));}
  card.append(g);s.append(card);
 }
}
function onboardingProgress(s,stage,showModules=false){
 const p=el('div','faber-onboarding'),track=el('ol','faber-step-track');
 for(const [i,label] of ['Datos personales','Anamnesis','Aplicaciones'].entries()){const item=el('li',i+1===stage?'active':i+1<stage?'complete':'');if(i+1===stage)item.setAttribute('aria-current','step');item.append(el('span','faber-step-dot',i+1<stage?'✓':String(i+1)),el('small','',label));track.append(item)}
 p.append(track,el('p','faber-step-caption','Completa tu registro · Paso '+stage+' de 3'));s.append(p);if(showModules)lockedApplications(s);
}
function lockedApplications(s){const locked=el('details','faber-locked-apps'),summary=el('summary');summary.append(icon('shield'),el('span','','Aplicaciones bloqueadas'));locked.append(summary);text(locked,'Completa ambos formularios para desbloquear las aplicaciones.');locked.append(grid(patientModuleTiles(false)));s.append(locked)}
async function patientStage(){
 await verified();
 const d=personalRecord(await rpc('faber_account_personal',{p_code:null}));
 if(!d.personal||d.revision<1||!d.code||d.identity.revision<1)return {stage:1,personal:d};
 const a=await rpc('faber_account_anamnesis_test');
 if(a?.status==='personal_required')return {stage:1,personal:d};
 if(a?.status!=='test'||!Number.isInteger(a.revision)||a.revision<0||a.code!==d.code)throw Error('Estado de registro no disponible');
 return {stage:a.revision>0?3:2,personal:d};
}
async function patientEntry(enterEpoch=epoch){
 if(state?.role!=='patient')return login();
 patientReady=false;
 const loading=panel('Mi portal','entry');text(loading,'Comprobando el estado de tu registro…');loading.append(button('Cerrar sesión',logout,'block secondary'));statusBox(loading);draw(loading);
 try{
  const result=await patientStage();if(enterEpoch!==epoch||!root.contains(loading))return;
  if(result.stage===1)return personalSetup(enterEpoch,null,true);
  if(result.stage===2)return clinicalQuestionnaire(true);
  patientReady=true;
  if(state.documentIdentityVerified&&state.registered)return dashboard();
  provisionalDashboard(result.personal);
 }catch{if(enterEpoch===epoch&&root.contains(loading)){statusText('No se pudo verificar el registro. Las aplicaciones permanecen bloqueadas.');loading.append(button('Reintentar',()=>patientEntry(epoch),'block'));}}
}
function provisionalDashboard(d){
 const s=panel('Mi portal','entry');const hero=el('div','hero'),c=el('div');hero.append(icon('user'));c.append(el('h2','','Cuenta activa'),el('p','muted','Registro completo · Datos personales y Anamnesis'));hero.append(c);s.append(hero);
 const info=el('div','record');value(info,'Paciente',d.personal.first_names+' '+d.personal.last_names);value(info,'Código único',d.code);text(info,'Puedes actualizar tus datos sin cambiar el código.');s.append(info);
 s.append(grid([['Datos personales','user',()=>personalSetup(epoch),'Consultar / editar · Código único'],['Anamnesis','history',clinicalQuestionnaire,'Consultar / editar antecedentes']]));
 s.append(el('h2','sectiontitle','Mis evaluaciones'),grid(patientModuleTiles()),patientHistoryEntry(),grid([['Mis estudios e informes','imaging',openPatientStudies,'Prueba · Anexar resultados']]));
 s.append(button('Cerrar sesión',logout,'block secondary'));statusBox(s);draw(s);
}
async function personalSetup(enterEpoch=epoch,patientCode=null,onboarding=false){
 const doctor=state?.role==='doctor';
 if(doctor?(!patientCode||patientCode!==selected):state?.role!=='patient'||patientCode!==null)return home();
 const back=doctor?medicalChartScreen:home;
 const s=panel('','wizard faber-form');if(onboarding&&!doctor){s.append(nav(logout,'Cerrar sesión'));onboardingProgress(s,1)}else s.append(nav(back));formTitle(s,'Datos personales','user','Completa o actualiza la información de tu perfil.');const current=el('div','faber-summary');text(current,'Consultando datos…');s.append(current);statusBox(s);draw(s);
 try{
  await verified();let data=personalRecord(await rpc('faber_account_personal',{p_code:patientCode}));if(enterEpoch!==epoch||!root.contains(s)||(doctor&&selected!==patientCode))return;
  const summary=()=>{current.replaceChildren();showPersonalSummary(current,data)};summary();const firstSave=!data.personal||data.revision<1;
  const editor=el('div','faber-editor');editor.hidden=!!data.personal;
   const controls={},cards={},rows={};const docEditor=el('div','faber-document-editor');let f;
   for(const [title,ico,subtitle,keys] of personalGroups){
    const card=el('section','faber-form-card');cards[title]=card;card.append(sectionHeading(title,ico,subtitle));
    if(title==='Identificación'){
     const docInfo=el('div','faber-identity-info');docInfo.id='faberIdentityInfo';if(data.identity.revision>0)identitySummary(docInfo,declaredIdentity(data.identity));else docInfo.hidden=true;card.append(docInfo);
     docEditor.hidden=data.identity.revision>0;f=documentFields(docEditor,'personalIdentity');
     const editDoc=button('Editar documento',()=>{docEditor.hidden=false;editDoc.hidden=true},'block secondary');editDoc.id='faberEditDocument';editDoc.hidden=data.identity.revision===0;card.append(editDoc,docEditor);
    }
    const group=el('div','faber-field-grid');
    for(const k of keys){
     const [,label,kind,max]=demographicFields.find(field=>field[0]===k);
     const row=el('div','field faber-field'+(wideFields.has(k)?' wide':'')),l=el('label'),n=el(Array.isArray(kind)?'select':'input');n.id='personal_'+k;l.htmlFor=n.id;
     if(fieldIcons[k])l.append(icon(fieldIcons[k]));l.append(document.createTextNode(label));
     if(Array.isArray(kind)){for(const [v,name] of kind){const o=el('option','',name);o.value=v;n.append(o)}}else{n.type=kind;n.maxLength=max;n.autocomplete='off';if(kind==='date')n.max=today()}
     n.value=k==='occupation'?displayedOccupation(data.personal):data.personal?.[k]??(Array.isArray(kind)?'unknown':k==='country'?'Ecuador':'');row.append(l,n);group.append(row);controls[k]=n;rows[k]=row;
     if(k==='birth_date'){const age=el('p','faber-age');const calc=()=>{const a=ageAt(n.value);age.textContent=a===null?'Edad automática':'Edad: '+a+' años'};n.addEventListener('input',calc);calc();row.append(age)}
    }
    card.append(group);editor.append(card);
   }
   const updateApplicable=()=>{
 const minor=isMinorPersonal({birth_date:controls.birth_date.value});
 if(minor)controls.representative_applicable.value='yes';
 const rep=minor||controls.representative_applicable.value==='yes';
 cards['Datos laborales'].hidden=minor;cards['Representante legal'].hidden=!rep;rows.representative_applicable.hidden=minor;
 for(const k of ['company','job'])rows[k].hidden=!works(controls.employment_status.value);
 for(const k of ['representative_company','representative_job'])rows[k].hidden=!works(controls.representative_employment_status.value);
 };
 for(const k of ['birth_date','representative_applicable','employment_status','representative_employment_status'])controls[k].addEventListener('input',updateApplicable);updateApplicable();
 const docInfo=editor.querySelector('#faberIdentityInfo'),editDoc=editor.querySelector('#faberEditDocument');
   const check=el('input');check.type='checkbox';const l=el('label','check');l.append(check,el('span','','Confirmo que los datos son correctos y deseo guardarlos en mi cuenta.'));editor.append(l);
  const edit=button('Editar datos personales',()=>{editor.hidden=false;edit.hidden=true;current.hidden=true;statusText('Puedes corregir tus datos sin cambiar tu código único.')},'block secondary');edit.hidden=!data.personal;
  const save=button(!doctor&&(onboarding||firstSave)?'Guardar datos personales y continuar':'Guardar datos personales',()=>work(async e=>{
   await verified();if(doctor&&selected!==patientCode)return;
   const personal=Object.fromEntries(demographicFields.map(([k])=>[k,controls[k].value.trim()]));
   personal.profession=data.personal?.profession??'';
   if(isMinorPersonal(personal)){personal.occupation='';personal.profession='';personal.employment_status='unknown';personal.company='';personal.job='';personal.representative_applicable='yes';}else if(!works(personal.employment_status)){personal.company='';personal.job='';}
   if(!personalHasRepresentative(personal)){for(const [k] of certificateDemographicFields.filter(x=>x[0].startsWith('representative_')&&x[0]!=='representative_applicable'))personal[k]=k==='representative_employment_status'?'unknown':'';}else if(!works(personal.representative_employment_status)){personal.representative_company='';personal.representative_job='';}
   if(personal.first_names.length<2||personal.last_names.length<2||ageAt(personal.birth_date)===null)return statusText('Revisa los nombres, apellidos y fecha de nacimiento.');
   let d={doc:null,kind:null,country:null};if(!docEditor.hidden){d=f.read();if(d.error)return statusText(d.error)}
   if(!check.checked)return statusText('Confirma los datos antes de guardar.');
   let saved;try{saved=personalRecord(await rpc('faber_account_personal_save',{p_expected_revision:data.revision,p_identity_revision:data.identity.revision,p_personal:personal,p_doc:d.doc,p_kind:d.kind,p_country:d.country,p_confirm:true,p_code:patientCode}))}catch{if(e===epoch&&root.contains(s))statusText('No se pudieron guardar los datos. Verifica el documento o vuelve a abrir la ficha si hubo cambios.');return}
   if(e!==epoch||!root.contains(s)||(doctor&&selected!==patientCode))return;
   data=saved;if(!doctor&&(onboarding||firstSave)){await clinicalQuestionnaire(true);return}f.clear();check.checked=false;docEditor.hidden=true;editDoc.hidden=false;docInfo.hidden=false;docInfo.replaceChildren();identitySummary(docInfo,declaredIdentity(data.identity));editor.hidden=true;current.hidden=false;edit.hidden=false;summary();statusText('Datos guardados. Código único: '+data.code);
  }),'block');
  save.classList.add('faber-primary');editor.append(save);s.append(edit,editor);if(doctor||!firstSave)s.append(button(doctor?'Volver al expediente':'Continuar a Anamnesis',doctor?back:()=>clinicalQuestionnaire(onboarding),'block secondary'));if(onboarding&&!doctor)lockedApplications(s);s.append($('portalStatus'));
  if(data.identity.revision>0){const kind=$('personalIdentityKind'),country=$('personalIdentityCountry');kind.value=data.identity.document_kind;kind.dispatchEvent(new Event('change'));country.value=data.identity.document_country}
 }catch{if(enterEpoch===epoch&&root.contains(s)){current.replaceChildren();text(current,'No se pudieron consultar los datos personales.');statusText('Comprueba la sesión y vuelve a intentarlo.');}}
}
function identitySetup(e=epoch,patientCode=null){return personalSetup(e,patientCode)}
// The clinical-only questionnaire is independent of demographics. Permanent health-data
// storage remains closed until end-to-end authorization and isolation have been validated.
async function clinicalQuestionnaire(onboarding=false){
 onboarding=onboarding===true;
 if(state?.role!=='patient')return home();
 const openingEpoch=epoch,loading=panel('ANAMNESIS','wizard');loading.append(nav(home));text(loading,'Cargando antecedentes…');statusBox(loading);draw(loading);
 let record;
 try{await verified();record=await rpc('faber_account_anamnesis_test')}catch{if(openingEpoch===epoch&&root.contains(loading))statusText('No se pudo abrir Anamnesis. Vuelve a ingresar a tu cuenta.');return}
 if(openingEpoch!==epoch||!root.contains(loading))return;
 if(record?.status==='personal_required'){patientReady=false;return personalSetup(openingEpoch,null,true)}
 if(record?.status!=='test'||!Number.isInteger(record.revision)||record.revision<0||!/^FAB-[A-Z0-9-]+$/.test(record.code||'')){statusText('No se pudo cargar la ficha.');return}
 const questions=steps.filter(x=>['personal','family','surgery','allergy','medication','reproductive','smoking','alcohol','activity','sleep','extra'].includes(x[0]));
 const data=Object.fromEntries(questions.map(([k])=>[k,record.answers?.[k]??empty().anamnesis[k]]));let revision=record.revision;const initial=revision===0,answered=new Set(initial?[]:questions.filter(([, , ,kind])=>Array.isArray(kind)).map(([k])=>k));
 const s=panel('','wizard faber-form faber-anamnesis');
 if(initial||onboarding){s.append(nav(()=>personalSetup(epoch,null,true),'Volver a Datos personales'));onboardingProgress(s,2)}else s.append(nav(home,'Volver'));
 formTitle(s,'Anamnesis','history','Conoce tu salud en profundidad. Completa cada sección de tu historia clínica.');
 s.append(el('p','faber-trial-note','Modo de prueba · Introduce únicamente respuestas ficticias.'));
 const progress=el('div','faber-answer-progress'),caption=el('span'),meter=el('progress');meter.max=questions.filter(([, , ,kind])=>Array.isArray(kind)).length;meter.setAttribute('aria-label','Preguntas respondidas');progress.append(caption,meter);s.append(progress);
 const groups=[
  ['Antecedentes personales','heart','Enfermedades y diagnósticos previos.',['personal']],
  ['Antecedentes familiares','users','Enfermedades relevantes en tu familia.',['family']],
  ['Cirugías','surgery','Intervenciones quirúrgicas previas.',['surgery']],
  ['Alergias','shield','Alergias y reacciones adversas.',['allergy']],
  ['Medicamentos y suplementos','pill','Tratamientos y suplementación habitual.',['medication']],
  ['Salud reproductiva','reproductive','Antecedentes reproductivos o ginecoobstétricos.',['reproductive']],
  ['Hábitos','activity','Estilo de vida, actividad y descanso.',['smoking','alcohol','activity','sleep']],
  ['Información adicional','document','Otras observaciones que desees indicar.',['extra']]
 ];
 const cards=[],questionCards=new Map(),habitIcons={smoking:'smoke',alcohol:'wine',activity:'activity',sleep:'moon'};
 function updateProgress(){
  meter.value=answered.size;caption.textContent=answered.size+' de '+meter.max+' preguntas respondidas';
  for(const {keys,marker} of cards){const required=keys.filter(k=>k!=='extra');const done=required.length?required.every(k=>answered.has(k)):Boolean(data.extra.trim());marker.textContent=done?'✓':'';marker.hidden=!done;}
 }
 for(const [index,[label,ico,subtitle,keys]] of groups.entries()){
  const card=el('details','faber-accordion');card.dataset.section=keys[0];card.open=index===0;
  const heading=el('summary','faber-accordion-header'),copy=el('div');copy.append(el('strong','',label),el('small','',subtitle));
  const marker=el('span','faber-done');marker.setAttribute('aria-label','Completado');heading.append(icon(ico),copy,marker,el('span','faber-chevron'));card.append(heading);
  const body=el('div','faber-accordion-body'+(keys.length>1?' faber-habits':''));
  for(const k of keys){
   const [, ,q,kind, ,detail]=questions.find(x=>x[0]===k);questionCards.set(k,card);
   const item=el('div','faber-question');item.dataset.question=k;
   const title=el('p','faber-question-title');if(habitIcons[k])title.append(icon(habitIcons[k]));title.append(document.createTextNode(q));item.append(title);
   if(Array.isArray(kind)){
    const choices=el('div','choices faber-chips');choices.setAttribute('role','group');choices.setAttribute('aria-label',q);let d=null;
    if(detail){const wrap=el('div','faber-detail');d=el('textarea');d.id='anamnesis_'+k+'_detail';d.maxLength=2000;d.placeholder=detail;d.value=data[k].detail;const l=el('label','','Especifica (opcional)');l.htmlFor=d.id;wrap.append(l,d);wrap.hidden=data[k].status!=='yes';d.addEventListener('input',()=>{data[k].detail=d.value});item.append(choices,wrap);}
    else item.append(choices);
    for(const [v,optionLabel] of kind){
     const btn=button(optionLabel,()=>{answered.add(k);if(detail){data[k]={status:v,detail:v==='yes'?d.value:''};d.parentElement.hidden=v!=='yes';if(v!=='yes')d.value=''}else data[k]=v;for(const x of choices.children)x.setAttribute('aria-pressed',String(x.dataset.value===v));updateProgress();statusText('')});
     btn.dataset.value=v;btn.setAttribute('aria-pressed',String(answered.has(k)&&(detail?data[k].status:data[k])===v));choices.append(btn);
    }
   }else{const n=el('textarea');n.maxLength=2000;n.value=data[k];n.setAttribute('aria-label',q);n.placeholder='Escribe aquí si deseas añadir alguna información.';n.addEventListener('input',()=>{data[k]=n.value;updateProgress()});item.append(n)}
   body.append(item);
  }
  card.append(body);s.append(card);cards.push({keys,marker});
 }
 const check=el('input');check.type='checkbox';const l=el('label','check faber-confirm');l.append(check,el('span','','Confirmo que las respuestas son ficticias y autorizo guardarlas para validar el funcionamiento.'));s.append(l);
 statusBox(s);
 const save=button('Guardar Anamnesis',()=>work(async e=>{
  const missing=questions.find(([k, , ,kind])=>Array.isArray(kind)&&!answered.has(k));
  if(missing){const card=questionCards.get(missing[0]);card.open=true;card.scrollIntoView({behavior:'smooth',block:'center'});card.querySelector('[data-question="'+missing[0]+'"] button')?.focus({preventScroll:true});statusText('Completa todas las preguntas o selecciona No informado / No sé.');return}
  if(!check.checked)return statusText('Confirma que son respuestas ficticias.');
  await verified();if(!root.contains(s)||e!==openingEpoch)return;
  let saved;try{saved=await rpc('faber_account_anamnesis_test_save',{p_expected_revision:revision,p_answers:data,p_synthetic:true})}catch{if(e===epoch&&root.contains(s))statusText('No se pudo guardar. Vuelve a abrir la ficha si fue modificada desde otro dispositivo.');return}
  if(e!==epoch||!root.contains(s))return;
  if(!Number.isInteger(saved)||saved!==revision+1)return statusText('No se pudo confirmar el guardado.');
  revision=saved;if(initial||onboarding){await patientEntry(e);return}check.checked=false;statusText('Anamnesis guardada correctamente.');
 }),'block faber-primary');
 s.append(save,button(initial||onboarding?'Cerrar sesión':'Volver al portal',initial||onboarding?logout:home,'block secondary'));if(initial||onboarding)lockedApplications(s);
 updateProgress();draw(s);
}

function reviewIdentity(){
 if(state?.role!=='doctor')return login();
 const s=panel('Nuevos registros · Verificación');s.append(nav(home));text(s,'Revisión de identidad clínica. Solo el verificador autorizado, con MFA y comprobación presencial del documento y del control de la cuenta, puede vincular el expediente. No es necesaria para crear ni abrir una cuenta.');
 fields(s,[['reviewId','Número de solicitud','text',36]]);
 const result=el('div','record');result.hidden=true;let reviewed=null;
 const clearReview=()=>{reviewed=null;result.replaceChildren();result.hidden=true};
 s.append(button('Consultar solicitud',()=>work(async e=>{
  clearReview();await verified();const id=requestId($('reviewId').value);
  const data=await rpc('faber_identity_review_preview',{p_request:id});if(e!==epoch||!root.contains(s))return;
  if(!data||data.request_id!==id||typeof data.account_email!=='string'||!Number.isFinite(Date.parse(data.expires_at))||Date.parse(data.expires_at)<=Date.now())throw Error('Solicitud no disponible.');
  reviewed=id;result.hidden=false;value(result,'Correo de la cuenta solicitante',data.account_email);value(result,'Caducidad',new Date(data.expires_at).toLocaleString('es-EC'));
  const identity=documentFields(result,'reviewIdentity');fields(result,[['reviewMail','Correo comprobado presencialmente','email',254]]);
  const label=el('label','check'),check=el('input');check.type='checkbox';label.append(check,el('span','','He comprobado el documento presentado y el control de la cuenta de forma presencial.'));result.append(label);
  result.append(button('Verificar identidad clínica',()=>work(async ep=>{
   await verified();if(!reviewed||reviewed!==requestId($('reviewId').value)||!check.checked)return statusText('Revisa la solicitud y confirma expresamente.');
   const d=identity.read();if(d.error)return statusText(d.error);const mail=$('reviewMail').value.trim();if(mail.toLowerCase()!==data.account_email.trim().toLowerCase())return statusText('El correo comprobado no coincide.');
   const ok=await rpc('faber_identity_approve',{p_request:reviewed,p_doc:d.doc,p_kind:d.kind,p_country:d.country,p_account_email:mail,p_confirm:true});
   if(ep!==epoch||!root.contains(s))return;if(ok!==true)throw Error('No se aprobó.');clearReview();$('reviewId').value='';statusText('Identidad aprobada. El servidor asignó el código único. El paciente puede consultar su estado en Clinical.');
  }),'block'));
  statusText('Solicitud disponible para revisión.');
 }),'block'),result);statusBox(s);draw(s);$('reviewId').addEventListener('input',clearReview)
}
async function loadProfile(patientCode,e){profile=null;try{const p=await rpc('faber_portal_profile',{p_code:patientCode});if(e!==epoch)return;if(p&&typeof p.code==='string'){profile=p;}}catch{/* profile API remains closed until validation */}}
function openAnamnesis(){return work(async e=>{await verified();await loadProfile(null,e);if(e!==epoch)return;if(profile){startWizard();return}const s=panel('Anamnesis','wizard');s.append(nav(home));text(s,'La ficha central todavía no está habilitada para esta cuenta. El registro de datos reales permanece cerrado. Puedes revisar el cuestionario con datos ficticios.');s.append(anchor('Ver cuestionario de prueba','./anamnesis-preview.html','btn block secondary'));draw(s)})}
function subject(){return state?.role==='patient'?null:selected}
function canRead(){return state?.role==='patient'?!!code:!!selected}
const moduleItems=[['Lab','lab'],['PhenoAge','dna'],['BodyTrack','activity'],['Longeva','heart']];

async function clinicianCertificateProfile(msp=null){await verified();if(state?.role!=='doctor')throw Error('No autorizado');const d=await rpc('faber_clinician_certificate_profile_v1',{p_msp:msp});if(state?.role!=='doctor')throw Error('No autorizado');return d&&typeof d==='object'?d:{};}
async function professionalProfilePanel(){if(state?.role!=='doctor')return home();const before=epoch,s=panel('Datos profesionales');s.append(nav(home));text(s,'Datos privados de tu cuenta médica. Se reutilizan automáticamente en los certificados; no se publican en el código ni se requiere ingresarlos nuevamente por documento.');const info=el('div','record');s.append(info);statusBox(s);draw(s);try{const d=await clinicianCertificateProfile();if(before!==epoch||!root.contains(s))return;if(!d.document){text(info,'Perfil profesional pendiente de configuración.');return;}value(info,'Nombre profesional',d.fullName);value(info,'Cédula profesional',d.document);value(info,'Registro SENESCYT 1',d.senescytPrimary);value(info,'Registro SENESCYT 2',d.senescytSecondary);fields(info,[['mspOnce','Código / registro MSP (si está confirmado)','text',80]]);$('mspOnce').value=d.msp||'';text(info,'Ingresa el código MSP únicamente cuando lo hayas confirmado; no se sustituye por un registro SENESCYT.');info.append(button('Guardar registro profesional',()=>work(async e=>{const v=$('mspOnce').value.trim();if(!v)return statusText('Escribe el código MSP confirmado.');await clinicianCertificateProfile(v);if(e===epoch&&root.contains(s))statusText('Registro profesional actualizado. Se reutilizará en los documentos nuevos.');}),'block'));}catch{if(before===epoch&&root.contains(s))statusText('No se pudo consultar el perfil privado. Revisa el acceso médico.');}}

function home(){if(state?.role==='staff')return staffDashboard();if(state?.role==='patient')return patientEntry(epoch);return dashboard()}
function dashboard(){if(!state||!['doctor','patient'].includes(state.role))return login();if(state.role==='patient'&&!patientReady)return patientEntry(epoch);const doctor=state.role==='doctor',host=el('div'),head=panel(''),hero=el('div','hero'),c=el('div');hero.append(icon(doctor?'stethoscope':'user'));c.append(el('h2','',doctor?'Panel médico':'Mi portal'),el('p','muted',doctor?'Acceso profesional verificado':'Cuenta autenticada'));if(!doctor)c.append(el('p','code',code||''));hero.append(c,button('Cerrar sesión',logout,'secondary'));head.append(hero);host.append(head);if(doctor)host.append(encounterDesk.alertStrip(true));
const dash=el('div','dashboard'),side=panel(doctor?'Paciente seleccionado':'Mi perfil'),main=el('div');
if(doctor){if(selected){value(side,'Código del paciente',selected);if(profile?.profile)value(side,'Nombre',profile.profile.name);side.append(button('Cambiar paciente',selectPatient,'block secondary'))}else{ text(side,'Selecciona un paciente autorizado.');side.append(button('Buscar paciente por código',selectPatient,'block'))}}
else{if(profile?.profile){value(side,'Nombre',profile.profile.name);value(side,'Edad actual',ageAt(profile.profile.birth_date));value(side,'Historia clínica',profile.profile.document_number)}else text(side,profile?'Completa el registro inicial en Anamnesis.':'La ficha central todavía no está habilitada para esta cuenta.');side.append(button('Completar / actualizar datos personales',()=>personalSetup(epoch),'block secondary'))}
if(doctor){main.append(el('h2','sectiontitle','Gestión clínica'),grid([['Pacientes','users',selectPatient],['Historia clínica','history',medicalChart],['Evolución médica','history',()=>openEncounter(),'Prueba'],['Signos vitales','activity',()=>openEncounter('vitales'),'Prueba'],['Diagnósticos CIE-10','history',()=>openEncounter('diagnosticos'),'Prueba'],['Imagenología','imaging',()=>openEncounter('imagenes'),'Prueba'],['Otros estudios','document',()=>openEncounter('otros'),'Prueba'],['Documentos','document',()=>openEncounter('documentos'),'Prueba'],['Espacio clínico de prueba','folder',()=>openWorkspace()],['Ecografía','scan',()=>openEncounter('eco'),'Prueba'],['Nuevos registros','plus',reviewIdentity],['Control de accesos','shield',access],['Personal asistencial','users',staffManagement,'Piloto'],['Agenda','calendar',()=>openEncounter('agenda'),'Prueba'],['Tratamientos','pill',()=>openEncounter('tratamientos'),'Prueba'],['Recetas','document',()=>openEncounter('recetas'),'Prueba'],['Certificados','document',()=>openEncounter('certificados'),'Prueba'],['Firma electrónica','shield',()=>openEncounter('firma'),'Configuración segura'],['Datos profesionales','idcard',()=>professionalProfilePanel(),'Perfil privado'],['Consentimientos','check',()=>openEncounter('consentimientos'),'Prueba'],['Interconsultas','folder',()=>openEncounter('interconsultas'),'Prueba'],['Protocolos','history',()=>openEncounter('protocolos'),'Prueba'],['Administración','settings',()=>openWorkspace('administracion'),'Prueba'],['Costos','cost',()=>work(async()=>{await verified();encounterDesk.openFinance('costos')}),'Prueba'],['Precios','cost',()=>work(async()=>{await verified();encounterDesk.openFinance('precios')}),'Prueba'],['Rentabilidad','cost',()=>work(async()=>{await verified();encounterDesk.openFinance('rentabilidad')}),'Prueba'],['Seguimiento de tratamientos','activity',()=>openEncounter('seguimiento'),'Prueba'],['Indicaciones extra','document',()=>openEncounter('extras'),'Prueba'],['Cuenta','cost',()=>openEncounter('cuenta'),'Prueba'],['Órdenes de laboratorio','lab',()=>openEncounter('lab'),'Prueba'],['Finalizar consulta / documentos','document',()=>openEncounter('impresion'),'Prueba']]))}else{main.append(el('h2','sectiontitle','Mi salud'),grid([['Datos personales','user',()=>personalSetup(epoch)],['Anamnesis','history',clinicalQuestionnaire],['Mi perfil','user',()=>personalSetup(epoch)],['Mis autorizaciones','shield',patientCare],['Mis tratamientos','pill',null,'Pendiente'],['Mis estudios e informes','imaging',openPatientStudies,'Prueba'],['Mis citas','calendar',null,'Pendiente'],['Mis indicaciones','document',null,'Pendiente']]))}
main.append(el('h2','sectiontitle',doctor?'Evaluaciones':'Mis evaluaciones'),grid(doctor?moduleItems.map(([n,i])=>[n,i,()=>openModule(n)]):patientModuleTiles()));if(!doctor)main.append(patientHistoryEntry());dash.append(side,main);host.append(dash);statusBox(host);draw(host)}
async function staffDashboard(){
 if(state?.role!=='staff')return home();const before=epoch,s=panel('Panel asistencial');const role=state.staffRole==='nurse'?'Enfermería':'Asistente';
 text(s,role+' · Acceso de prueba a consultas asignadas. No se muestran anamnesis, diagnósticos, costos ni resultados clínicos.');s.append(button('Actualizar consultas',()=>work(staffDashboard),'block secondary'),button('Cerrar sesión',logout,'block secondary'));const list=el('div','list');s.append(list);statusBox(s);draw(s);
 try{await verified();const result=await encounterCommand('staff_queue');if(before!==epoch||state?.role!=='staff'||!root.contains(s))return;const visits=Array.isArray(result?.visits)?result.visits:[];if(!visits.length)text(list,'No hay consultas de prueba abiertas asignadas. La médica debe guardar la consulta y asignarte el expediente.');for(const v of visits){const item=el('div','record');value(item,'Paciente',v.name);value(item,'Código único',v.code);value(item,'Fecha de consulta',v.visit_date);item.append(button('Registrar signos vitales',()=>staffVitals(v),'block'));list.append(item)}}catch{if(before===epoch&&root.contains(s))statusText('No se pudo consultar la lista. Comprueba tu autorización.')}
}
function staffVitals(v){
 if(state?.role!=='staff')return home();const s=panel('Registrar signos vitales');s.append(nav(staffDashboard));value(s,'Paciente',v.name);value(s,'Fecha de consulta',v.visit_date);text(s,'Registra únicamente las mediciones obtenidas. Los campos vacíos no se guardan.');fields(s,VITALS.map(([k,l,u])=>['sv_'+k,l+' ('+u+')','number',0]));for(const [k] of VITALS){const inp=s.querySelector('#sv_'+k);inp.min=0;inp.max=k==='spo2'?100:1000;inp.step='any';}
 const sx=el('section','record');sx.append(el('h3','','Síntomas o acontecimientos de alerta'),el('p','muted','Marca únicamente hallazgos presentes. Si hay signos de emergencia, avisa a la médica inmediatamente; no esperes la confirmación del sistema.'));const flags=new Map();for(const [k,l] of ALERT_SYMPTOMS){const label=el('label','staff-symptom-check'),check=el('input');check.type='checkbox';check.setAttribute('aria-label',l);label.append(check,el('span','',l));sx.append(label);flags.set(k,check);}s.append(sx);
 s.append(button('Guardar signos vitales',()=>work(async e=>{const readings={};for(const [k] of VITALS){const n=$('sv_'+k);if(n.value!==''){if(!n.checkValidity()||!Number.isFinite(Number(n.value)))return statusText('Revisa las unidades y los valores.');readings[k]=Number(n.value);}}for(const [k,n] of flags)if(n.checked)readings[k]=1;if(!Object.keys(readings).length)return statusText('Introduce al menos una medición o un síntoma.');await verified();const saved=await encounterCommand('vitals',v.code,{id:v.id,values:readings});if(e!==epoch||!root.contains(s))return;if(!saved?.id)return statusText('No se confirmó el registro.');for(const [k] of VITALS)$('sv_'+k).value='';for(const n of flags.values())n.checked=false;statusText('Signos vitales y síntomas guardados. La médica los verá al actualizar la consulta de prueba.');}),'block'));statusBox(s);draw(s);
}
async function staffManagement(){
 if(state?.role!=='doctor')return home();const before=epoch,s=panel('Personal asistencial');s.append(nav(home));text(s,'Autoriza cuentas de enfermería o asistencia ya confirmadas por correo. El acceso requiere segundo factor y asignación individual a un expediente ficticio. No permite leer la historia clínica.');fields(s,[['staffEmail','Correo de la cuenta confirmada','email',254]]);const wrap=el('div','field'),lbl=el('label','','Rol'),sel=el('select');sel.id='staffRole';lbl.htmlFor=sel.id;for(const [k,v] of [['nurse','Enfermería'],['assistant','Asistente']]){const o=el('option','',v);o.value=k;sel.append(o);}wrap.append(lbl,sel);s.append(wrap,button('Autorizar cuenta',()=>work(async e=>{const email=$('staffEmail').value.trim(),role=$('staffRole').value;if(!email||!$('staffEmail').checkValidity())return statusText('Introduce el correo confirmado del personal.');if(!window.confirm('¿Autorizar el rol '+(role==='nurse'?'Enfermería':'Asistente')+' para '+email+'? No se concederá acceso a ningún paciente hasta que lo asignes.'))return;await verified();await encounterCommand('staff_add',null,{email,role,confirm:true});if(e===epoch)await staffManagement()}),'block'));const list=el('div','list');s.append(el('h3','sectiontitle','Cuentas autorizadas'),list);statusBox(s);draw(s);
 try{await verified();const res=await encounterCommand('staff_list');if(before!==epoch||!root.contains(s))return;const staff=Array.isArray(res?.staff)?res.staff:[];const p=centralDeskProfile();let assignment=null;if(p){try{const st=await encounterCommand('status',p.code);if(st?.enabled)assignment=await encounterCommand('load',p.code)}catch{}}if(before!==epoch||!root.contains(s))return;if(p&&assignment)text(list,'Expediente ficticio seleccionado: '+p.name+' · '+p.code);else text(list,'Para asignar personal, abre un expediente ficticio autorizado y activa Guardado piloto en su historia clínica.');if(!staff.length)text(list,'Aún no hay cuentas autorizadas.');for(const person of staff){const item=el('div','record');value(item,'Correo',person.email);value(item,'Rol',person.role==='nurse'?'Enfermería':'Asistente');value(item,'Estado',person.active?'Activo':'Revocado');if(person.active){if(p&&assignment){const assigned=assignment.assigned_staff?.includes(person.uid);item.append(button(assigned?'Retirar de este expediente':'Asignar a este expediente',()=>work(async e=>{await verified();if(!centralDeskProfile()||selected!==p.code)return statusText('Selecciona nuevamente el expediente.');await encounterCommand(assigned?'staff_unassign':'staff_assign',p.code,{uid:person.uid});if(e===epoch)await staffManagement()}),'block secondary'));}item.append(button('Revocar acceso del personal',()=>work(async e=>{if(!window.confirm('¿Revocar la cuenta del personal y todas sus asignaciones?'))return;await verified();await encounterCommand('staff_revoke',null,{uid:person.uid});if(e===epoch)await staffManagement()}),'block secondary'));}list.append(item)}}catch{if(before===epoch&&root.contains(s))statusText('No se pudo consultar el personal. Comprueba la sesión.')}
}
function selectPatient(){
 if(state?.role!=='doctor')return home();
 const s=panel('Pacientes');s.append(nav(home));text(s,'Busca pacientes con autorización activa por nombre, documento o código permanente. El directorio ampliado permanece restringido al piloto.');
 fields(s,[['patientQuery','Nombre, documento o código','text',150]]);
 const results=el('div','list');const clearResults=()=>results.replaceChildren();
 s.append(button('Buscar',()=>work(async e=>{
  clearResults();await verified();const q=$('patientQuery').value.trim();if(q.length<3)return statusText('Escribe al menos tres caracteres.');
  let rows;try{rows=await rpc('faber_portal_patient_search',{p_query:q})}catch{if(e===epoch)statusText('Directorio aún no habilitado. Puedes seleccionar directamente por código.');return}
  if(e!==epoch||!root.contains(s))return;
  if(!Array.isArray(rows))throw Error('Resultado inválido');
  if(!rows.length)text(results,'No hay coincidencias autorizadas.');
  for(const row of rows){if(!row||typeof row.code!=='string')continue;const item=el('div','record');value(item,'Paciente',row.name||'Identidad aprobada; ficha pendiente');value(item,'Código',row.code);if(row.birth_date)value(item,'Edad',ageAt(row.birth_date));item.append(button('Abrir expediente',()=>choosePatient(row.code),'block secondary'));results.append(item)}
  statusText(rows.length?'Coincidencias autorizadas: '+rows.length:'Sin coincidencias.');
 }),'block'),results,button('Seleccionar por código exacto',()=>choosePatient($('patientQuery').value),'block secondary'));statusBox(s);draw(s);$('patientQuery').addEventListener('input',clearResults)
}
function choosePatient(input,fromAlert=false){return work(async e=>{await verified();if(state?.role!=='doctor')return;const c=String(input||'').trim().toUpperCase();if(!/^FAB-[A-Z0-9-]+$/.test(c)||c.length>120)return statusText('Introduce un código Faber válido.');await clinical.timeline(c);if(e!==epoch)return;selected=c;await loadProfile(c,e);if(e===epoch){const p=fromAlert?centralDeskProfile():null;if(p)encounterDesk.open(p,deskContext(p.code),'vitales',true);else medicalChartScreen()}})}
function showProfileSection(parent,title,items){
 const sec=el('section','record');sec.append(el('h3','',title));const g=el('div','fields');for(const [label,v] of items)value(g,label,v==null||v===''?'No informado':v);sec.append(g);parent.append(sec);
}
function describeChoice(key,v){const item=steps.find(x=>x[0]===key);return Array.isArray(item?.[3])?(item[3].find(x=>x[0]===v)?.[1]||'No informado'):(v||'No informado')}
function profileSections(parent,p,patientCode){
 const a=p.anamnesis||{};
 showProfileSection(parent,'Identificación',[['Nombre completo',p.name],['Código único',patientCode],['Documento / historia clínica',p.document_number],['Tipo de documento',p.document_kind],['País emisor',p.document_country],['Fecha de nacimiento',p.birth_date],['Edad actual',ageAt(p.birth_date)],['Perfil fisiológico',describeChoice('physiological_profile',p.physiological_profile)]]);
 showProfileSection(parent,'Datos personales y contacto',personalFields.filter(([k])=>!k.startsWith('emergency_')).map(([k,l])=>[l,describeChoice(k,a[k])]));
 showProfileSection(parent,'Contacto de emergencia',personalFields.filter(([k])=>k.startsWith('emergency_')).map(([k,l])=>[l,a[k]]));
 const sec=el('section','record');sec.append(el('h3','','Antecedentes referidos por el paciente'));
 for(const [k,label] of [['personal','Patológicos personales'],['family','Familiares'],['surgery','Quirúrgicos'],['allergy','Alergias y reacciones'],['medication','Medicamentos y suplementos'],['reproductive','Reproductivos / ginecoobstétricos']]){
  const answer=a[k],line=el('div','labelval');line.append(el('small','',label),el('strong','',describeChoice(k,answer?.status)));if(answer?.status==='yes'&&answer.detail)line.append(el('p','',answer.detail));sec.append(line)
 }parent.append(sec);
 showProfileSection(parent,'Hábitos y observaciones',[['Tabaco',describeChoice('smoking',a.smoking)],['Alcohol',describeChoice('alcohol',a.alcohol)],['Actividad física',describeChoice('activity',a.activity)],['Descanso',describeChoice('sleep',a.sleep)],['Observaciones',a.extra]]);
 text(parent,'Fuente: información referida por el paciente. No equivale a antecedentes confirmados por la médica. Versión '+(p.revision??'—')+' · '+(p.recorded_at&&Number.isFinite(Date.parse(p.recorded_at))?new Date(p.recorded_at).toLocaleString('es-EC'):'Sin fecha registrada'));
}
function myProfile(){return work(async e=>{await verified();if(state?.role!=='patient')return;await loadProfile(null,e);if(e!==epoch)return;const s=panel('Mi perfil');s.append(nav(home));if(profile?.profile){profileSections(s,profile.profile,profile.code);s.append(button('Actualizar Anamnesis',openAnamnesis,'block'),button('Ver versiones de mi ficha',()=>profileHistory(null),'block secondary'))}else{text(s,'Ficha pendiente o aún no habilitada para esta cuenta.');s.append(button('Completar Anamnesis',openAnamnesis,'block'))}statusBox(s);draw(s)})}
function medicalChart(){if(state?.role!=='doctor')return home();if(!selected)return selectPatient();return work(async e=>{await verified();const c=selected;await clinical.timeline(c);if(e!==epoch||selected!==c)return;await loadProfile(c,e);if(e===epoch&&selected===c)medicalChartScreen()})}
function medicalChartScreen(){
 if(state?.role!=='doctor'||!selected)return home();const demo=centralDeskProfile();if(demo){encounterDesk.open(demo,deskContext(demo.code));return}const s=panel('Historia clínica');s.append(nav(home));value(s,'Código único',selected);s.append(button('Cambiar paciente',selectPatient,'block secondary'),button('Editar datos personales',()=>personalSetup(epoch,selected),'block secondary'));
 if(profile?.code===selected&&profile.profile){value(s,'Paciente',profile.profile.name);s.append(button('Consultar Anamnesis',medicalAnamnesis,'block'),button('Historial de versiones de Anamnesis',()=>profileHistory(selected),'block secondary'))}else{text(s,'Anamnesis pendiente o aún no habilitada para este expediente.');s.append(button('Consultar Anamnesis',medicalAnamnesis,'block secondary'))}
 s.append(el('h3','sectiontitle','Evaluaciones'),grid(moduleItems.map(([n,i])=>[n,i,()=>openModule(n)])),button('Ver cronología de evaluaciones',()=>openModule('Historia clínica'),'block secondary'));s.append(button('Abrir consulta integral de prueba',()=>openEncounter(),'block secondary'));text(s,'La nueva evolución se prueba en un expediente ficticio separado; todavía no guarda datos de este paciente.');statusBox(s);draw(s);
}
function medicalAnamnesis(){return work(async e=>{if(state?.role!=='doctor'||!selected)return;await verified();const c=selected;await loadProfile(c,e);if(e!==epoch||selected!==c)return;const s=panel('Anamnesis · Vista médica');s.append(nav(medicalChartScreen));if(profile?.code===c&&profile.profile){profileSections(s,profile.profile,c);s.append(button('Ver versiones anteriores',()=>profileHistory(c),'block secondary'))}else{text(s,'Ficha no disponible para este expediente. El registro persistente permanece sujeto a autorización y validación.')}statusBox(s);draw(s)})}
function profileHistory(c,before=null){return work(async e=>{
 await verified();if(state?.role==='doctor'&&(!c||selected!==c)||state?.role==='patient'&&c!==null)return;
 const expected=state.role==='patient'?code:selected;
 const rows=await rpc('faber_portal_profile_history',{p_code:c,p_before_revision:before});
 if(e!==epoch||expected!==(state.role==='patient'?code:selected))return;
 if(!Array.isArray(rows))throw Error('Historial no disponible');
 const s=panel('Historial de Anamnesis');s.append(nav(state.role==='doctor'?medicalChartScreen:myProfile));text(s,'Versiones de la ficha referida. Las correcciones no sustituyen retrospectivamente los registros previos.');
 if(!rows.length)text(s,'No hay versiones adicionales.');
 for(const row of rows){if(!row||!Number.isInteger(row.revision)||row.revision<1)continue;const d=el('details','record'),label=el('summary','','Versión '+row.revision+' · '+(row.recorded_at&&Number.isFinite(Date.parse(row.recorded_at))?new Date(row.recorded_at).toLocaleString('es-EC'):'Fecha no informada'));d.append(label);profileSections(d,row,expected);s.append(d)}
 if(rows.length===10&&Number.isInteger(rows.at(-1)?.revision)&&rows.at(-1).revision>1)s.append(button('Ver versiones anteriores',()=>profileHistory(c,rows.at(-1).revision),'block secondary'));statusBox(s);draw(s)
})}
function imaging(){return openWorkspace('imagenes')}
function invitationToken(v){const t=String(v||'').trim().toLowerCase();if(!/^[0-9a-f]{64}$/.test(t))throw Error('Invitación inválida.');return t}
function professionalInvite(){
 if(state?.role!=='doctor')return home();
 const s=panel('Invitación de atención');s.append(nav(access));text(s,'Genera una invitación privada, de un solo uso y válida durante una hora. Compártela únicamente con el paciente de prueba al que atenderás.');
 const out=el('textarea');out.readOnly=true;out.hidden=true;out.setAttribute('aria-label','Invitación privada');out.rows=3;
 s.append(button('Generar invitación',()=>work(async e=>{await verified();if(state?.role!=='doctor')return;out.value='';out.hidden=true;const t=invitationToken(await rpc('faber_create_care_invite'));if(e!==epoch||!root.contains(s))return;out.value=t;out.hidden=false;statusText('Invitación generada. No es una contraseña ni un enlace de acceso.')}),'block'),out);statusBox(s);draw(s)
}
function patientCare(){
 if(state?.role!=='patient'||!state.documentIdentityVerified||!code)return home();
 const s=panel('Mis autorizaciones');s.append(nav(home));text(s,'Tú decides qué profesional puede consultar tu expediente. Autorizar no equivale a consentimiento de tratamiento. Puedes retirar el permiso posteriormente.');
 fields(s,[['careInvitation','Invitación entregada por la médica','text',64]]);
 const preview=el('div','record'),list=el('div','list');preview.hidden=true;let reviewed=null;
 const reset=()=>{reviewed=null;preview.replaceChildren();preview.hidden=true};
 const load=async e=>{
  await verified();const rows=await rpc('faber_my_care');if(e!==epoch||!root.contains(s))return;
  if(!Array.isArray(rows))throw Error('Autorizaciones no disponibles');list.replaceChildren();if(!rows.length)text(list,'No tienes autorizaciones registradas.');
  for(const row of rows){const item=el('div','record');value(item,'Profesional',row.clinician_email);value(item,'Estado',row.revoked_at?'Revocada':'Activa');if(!row.revoked_at)item.append(button('Retirar autorización',()=>work(async ep=>{await verified();if(!window.confirm('¿Retirar el acceso de esta profesional a tu expediente?'))return;const ok=await rpc('faber_revoke_care',{p_clinician:requestId(row.clinician_uid)});if(ep!==epoch||!root.contains(s))return;await load(ep);statusText(ok?'Autorización retirada.':'No se modificó ninguna autorización.')}),'secondary'));list.append(item)}
 };
 s.append(button('Revisar invitación',()=>work(async e=>{
  reset();await verified();const token=invitationToken($('careInvitation').value);const data=await rpc('faber_preview_care_invite',{p_token:token});if(e!==epoch||!root.contains(s)||$('careInvitation').value.trim().toLowerCase()!==token)return;
  if(data?.consent_version!=='care-access-v1'||typeof data.clinician_email!=='string'||!Number.isFinite(Date.parse(data.expires_at))||Date.parse(data.expires_at)<=Date.now())throw Error('Invitación no disponible');
  reviewed=token;preview.hidden=false;value(preview,'Profesional',data.clinician_email);value(preview,'Caducidad',new Date(data.expires_at).toLocaleString('es-EC'));
  const l=el('label','check'),check=el('input');check.type='checkbox';l.append(check,el('span','','Autorizo expresamente a esta profesional a consultar mi expediente de prueba. Puedo revocar el acceso en cualquier momento.'));preview.append(l);
  preview.append(button('Autorizar acceso',()=>work(async ep=>{await verified();if(!check.checked||!reviewed||reviewed!==invitationToken($('careInvitation').value))return statusText('Revisa y confirma la autorización.');const ok=await rpc('faber_accept_care_invite',{p_token:reviewed,p_consent_version:'care-access-v1',p_accept:true});if(ep!==epoch||!root.contains(s))return;if(ok!==true)throw Error('No se registró la autorización');$('careInvitation').value='';reset();await load(ep);statusText('Autorización registrada.')}),'block'));statusText('Revisa la profesional y el alcance antes de aceptar.');
 }),'block'),preview,el('h3','','Profesionales autorizados'),list,button('Actualizar lista',()=>work(load),'block secondary'));statusBox(s);draw(s);$('careInvitation').addEventListener('input',reset);work(load)
}
function access(){if(state?.role!=='doctor')return home();const s=panel('Control de accesos');s.append(nav(home));text(s,'El rol y la sesión se verifican en el servidor. La auditoría clínica ya registra consultas y guardados; su visualización profesional todavía requiere un endpoint con permisos específicos. No se muestran eventos simulados.');s.append(button('Invitar a un paciente',professionalInvite,'block'));draw(s)}

// Patient access is independent of clinical identity review. This entry only launches
// the existing local evaluation forms with a fixed, clearly fictitious context.
// Never send a real registration code, date of birth, name, token or health record to an opaque iframe.
const patientModuleLabels=Object.freeze({Lab:'Analizar y comparar exámenes de laboratorio',PhenoAge:'Calcular y comparar edad fenotípica',BodyTrack:'Analizar y comparar bioimpedancias',Longeva:'Cuestionario de salud y longevidad'});
function patientModuleTiles(enabled=patientReady){return moduleItems.map(([n,i])=>[n,i,enabled?()=>patientModule(n):null,enabled?patientModuleLabels[n]:'Bloqueado hasta completar el registro'])}
async function patientTrialContext(n,e){
 const verifiedProfile=state?.role==='patient'&&state.registered===true&&state.documentIdentityVerified===true&&!!code;
 let record=null;
 if(verifiedProfile){try{record=await rpc('faber_portal_profile',{p_code:null})}catch{}}
 if(e!==epoch||state?.role!=='patient')throw Error('Sesión no vigente');
 const pilot=patientPilotContext({record,expectedCode:code,verified:verifiedProfile,module:n,now:today()});
 let body=[];
 if(pilot.linked&&n==='BodyTrack'){try{body=pilotBodyRows(await clinical.bodyHistory(null),true)}catch{}}
 if(e!==epoch||state?.role!=='patient')throw Error('Sesión no vigente');
 return {context:pilot.context,body};
}
function patientModule(n){
 if(state?.role!=='patient'||!Object.hasOwn(patientModuleLabels,n)||!patientReady)return home();
 return launchPatientTrial(n);
}
// Keep the actual account identity in Clinical, outside the OCR iframe.
function centralLabReport(message,record){
 const p=record.personal,b=message.dates?.b,a=message.dates?.a||null,age=ageAt(p.birth_date,b);
 if(!Number.isInteger(age)||age<18||age!==message.age||a&&(a>b||ageAt(p.birth_date,a)===null)||typeof message.html!=='string'||message.html.length>4500000||typeof message.css!=='string'||message.css.length>150000||/<\//i.test(message.css)||/@import\b/i.test(message.css))throw Error('Informe inválido');
 const t=document.createElement('template');t.innerHTML=message.html;
 const tags=new Set('div section article header footer h1 h2 h3 h4 p span small b strong i em u br hr img table thead tbody tfoot tr th td ul ol li details summary svg g path circle rect ellipse line polyline polygon text tspan defs lineargradient radialgradient stop title desc'.split(' '));
 const attrs=new Set('class id style title alt role aria-label colspan rowspan open width height viewbox xmlns x y x1 y1 x2 y2 cx cy r rx ry d points fill stroke stroke-width stroke-linecap stroke-linejoin stroke-dasharray opacity transform font-size font-weight text-anchor dominant-baseline offset stop-color stop-opacity preserveaspectratio data-clinical-identity'.split(' '));
 for(const node of [...t.content.querySelectorAll('*')]){
  if(!tags.has(node.localName.toLowerCase())){node.remove();continue}
  for(const at of [...node.attributes]){const k=at.name.toLowerCase();if(k==='src'&&node.localName==='img'&&/^data:image\/(?:png|jpeg|webp|gif);base64,[a-z0-9+/=\s]+$/i.test(at.value))continue;if(!attrs.has(k)||k==='style'&&/url\s*\(|@import|expression\s*\(/i.test(at.value))node.removeAttribute(at.name)}
  if(node.hasAttribute('style')){node.setAttribute('data-clinical-style',node.getAttribute('style'));node.removeAttribute('style')}
 }
 const slot=k=>{const nodes=t.content.querySelectorAll('[data-clinical-identity="'+k+'"]');if(nodes.length!==1)throw Error('Identidad no disponible en el informe');return nodes[0]};
 const name=p.first_names.trim()+' '+p.last_names.trim(),gender=p.gender.trim()||'No informado',sex=({f:'Femenino',m:'Masculino',other:'Otro / intersexual',unknown:'No informado'})[p.sex]||'No informado';
 const fmt=d=>d.split('-').reverse().join('/');
 slot('name').textContent=name+' · '+age+' años · Género: '+gender;
 slot('code').textContent='Código único: '+record.code;
 const details=slot('details');details.textContent='Sexo biológico: '+sex+' · Nacimiento: '+fmt(p.birth_date);details.append(document.createElement('br'),document.createTextNode((a?'Anterior: '+fmt(a)+' · ':'')+'Fecha del examen/reporte: '+fmt(b)));
 const trial=el('p','notice clinical-test-notice','PRUEBA / SIMULACIÓN · Los resultados de ejemplo no acreditan que pertenezcan al titular de esta cuenta. No utilizar como informe clínico ni incorporar al expediente.');
 details.after(trial);
 const label=t.content.querySelector('.hero>small');if(label)label.textContent='FABER LAB · INFORME DE PRUEBA';
 // srcdoc inherits Clinical's CSP, which deliberately blocks inline styles.
 // Use the approved static same-origin stylesheet; apply dynamic chart styles via CSSOM.
 return '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; style-src \'self\'; base-uri \'none\'; form-action \'none\'; object-src \'none\'"><title>FaberLab · Informe de prueba</title><link rel="stylesheet" href="https://drafaberec.github.io/DraFaber-clinical-tools/faber-lab-report-v1.css?v=1"></head><body><main><article class="report" id="report">'+t.innerHTML+'</article></main></body></html>';
}
function restoreLabReportStyles(doc){
 const allowed=new Set(['color','background','background-color','width','height','left','font-size','margin','margin-top','border-radius','overflow','display','break-inside','grid-template-columns']);
 for(const node of doc.querySelectorAll('[data-clinical-style]')){
  for(const decl of (node.getAttribute('data-clinical-style')||'').split(';')){
   const i=decl.indexOf(':');if(i<1)continue;const key=decl.slice(0,i).trim().toLowerCase(),value=decl.slice(i+1).trim();
   if(!allowed.has(key)||value.length>180||!/^[a-z0-9#.,%()\s+-]+$/i.test(value)||/url|expression|attr\s*\(/i.test(value))continue;
   node.style.setProperty(key,value);
  }
  node.removeAttribute('data-clinical-style');
 }
}

function launchPatientTrial(n){return work(async e=>{
 if(state?.role!=='patient'||!Object.hasOwn(patientModuleLabels,n))return;
 if(!patientReady)return home();const gate=await patientStage();if(e!==epoch)return;if(gate.stage!==3)return patientEntry(e);const payload=await patientTrialContext(n,e);if(e!==epoch)return;const ctx=payload.context;
 const s=el('section','patient-app-shell');const bar=el('div','patient-app-bar');bar.append(button('Cerrar y volver',home,'secondary'));if(state.documentIdentityVerified&&canRead())bar.append(button('Mi historial',()=>openModule(n),'secondary'));bar.append(el('small','patient-app-notice','Modo de prueba · No introduzcas datos reales.'));s.append(bar);
 const status=el('p','patient-app-status','Abriendo herramienta…');status.setAttribute('role','status');s.append(status);
 if(ctx.role==='doctor'){const h=el('details');h.append(el('summary','','Antecedentes ya registrados · no es necesario volver a preguntar'));for(const [k,t] of [['personal','Patológicos personales'],['surgery','Quirúrgicos'],['allergy','Alergias'],['medication','Medicamentos'],['reproductive','Reproductivos']]){const x=fresh.profile?.anamnesis?.[k];value(h,t,describeChoice(k,x?.status)+(x?.status==='yes'&&x.detail?' · '+x.detail:''))}s.append(h);}const frame=el('iframe','embedded-tool');frame.title=n+' · evaluación del paciente';frame.setAttribute('sandbox','allow-scripts allow-modals allow-downloads');frame.setAttribute('referrerpolicy','no-referrer');
 let sent=false,ack=false,reportRequest=null,reportAccount=null,preview=null;
 const clearPreview=()=>{if(preview){preview.remove();preview=null}reportControls.hidden=true;frame.style.display='';};
 const reportControls=el('div','patient-app-bar');reportControls.hidden=true;
 const printBtn=button('Imprimir / guardar PDF',()=>{try{preview?.contentWindow?.focus();preview?.contentWindow?.print()}catch{status.hidden=false;status.textContent='No se pudo abrir la impresión desde este navegador.'}},'secondary');printBtn.disabled=true;
 reportControls.append(button('Volver al análisis',clearPreview,'secondary'),printBtn);
 s.append(reportControls);
 const cleanup=()=>{window.removeEventListener('message',receive);reportAccount=null;reportRequest=null};
 const receive=async event=>{
  if(!frame.isConnected||e!==epoch){cleanup();return}
  if(event.source!==frame.contentWindow||event.origin!=='null')return;
  const m=event.data;
  if(m?.type==='faber-form-pilot-ready-v1'&&m.module===n){if(n==='Lab'&&m.reportMode!=='central-account-v1'){status.hidden=false;status.textContent='FaberLab aún no está actualizado. Cierra y vuelve a abrir Clinical.';frame.style.display='none';cleanup();return}ack=true;status.textContent='';status.hidden=true;if(n!=='Lab')cleanup();return}
  if(n!=='Lab'||!ack)return;
  if(m?.type==='faber-lab-report-invalidated-v1'){reportRequest=null;reportAccount=null;clearPreview();return}
  if(m?.type==='faber-lab-age-request-v1'){
   if(!Number.isSafeInteger(m.request)||m.request<1||typeof m.b!=='string'||m.a!==null&&typeof m.a!=='string')return;
   const request={id:m.request,a:m.a,b:m.b};reportRequest=request;reportAccount=null;clearPreview();
   try{
    const fresh=await patientStage();if(e!==epoch||!frame.isConnected||reportRequest!==request)return;
    if(fresh.stage!==3||fresh.personal.code!==gate.personal.code)throw Error('Cuenta no disponible');
    const validDate=d=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(+new Date(d+'T00:00:00Z'))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d&&d<=today();if(!validDate(m.b)||m.a&&!validDate(m.a))throw Error('Fecha inválida');const p=fresh.personal.personal,ageB=ageAt(p.birth_date,m.b),ageA=m.a?ageAt(p.birth_date,m.a):null;
    if(!Number.isInteger(ageB)||m.a&&(!Number.isInteger(ageA)||m.a>m.b))throw Error('Fecha inválida');
    reportAccount=fresh.personal;
    frame.contentWindow.postMessage({type:'faber-lab-age-response-v1',request:m.request,ageA,ageB,sex:['f','m'].includes(p.sex)?p.sex:'unknown'},'*');
   }catch{if(frame.isConnected&&reportRequest===request)frame.contentWindow.postMessage({type:'faber-lab-age-response-v1',request:m.request,ageA:null,ageB:null,sex:'unknown'},'*')}
   return;
  }
  if(m?.type==='faber-lab-report-v1'&&reportAccount&&reportRequest&&m.request===reportRequest.id&&m.dates?.a===reportRequest.a&&m.dates?.b===reportRequest.b){
   const request=reportRequest;
   try{
    const fresh=await patientStage();if(e!==epoch||!frame.isConnected||reportRequest!==request)return;
    if(fresh.stage!==3||fresh.personal.code!==reportAccount.code||fresh.personal.revision!==reportAccount.revision)throw Error('Perfil actualizado; genera nuevamente el análisis.');
    const html=centralLabReport(m,fresh.personal);
    clearPreview();preview=el('iframe','embedded-tool');preview.title='Informe FaberLab · perfil de Clinical';preview.setAttribute('sandbox','allow-same-origin allow-modals');preview.setAttribute('referrerpolicy','no-referrer');
    printBtn.disabled=true;const currentPreview=preview;preview.addEventListener('load',()=>{
     if(preview!==currentPreview)return;
     try{const doc=preview.contentDocument;restoreLabReportStyles(doc);const hero=doc.querySelector('.report .hero'),stats=doc.querySelector('.report .stats');const cssReady=hero&&stats&&preview.contentWindow.getComputedStyle(hero).backgroundColor==='rgb(18, 60, 67)'&&preview.contentWindow.getComputedStyle(stats).display==='grid';if(!cssReady)throw Error('Estilos no disponibles');printBtn.disabled=false;status.hidden=true;frame.contentWindow.postMessage({type:'faber-lab-report-status-v1',request:request.id,ok:true},'*')}
     catch{status.hidden=false;status.textContent='No se cargó el formato original del informe. Vuelve al análisis y reintenta sin perder los resultados.';frame.contentWindow.postMessage({type:'faber-lab-report-status-v1',request:request.id,ok:false},'*')}
    },{once:true});
    preview.srcdoc=html;frame.style.display='none';reportControls.hidden=false;status.hidden=true;s.append(preview);
   }catch{if(frame.isConnected&&reportRequest===request){status.hidden=false;status.textContent='No se pudo preparar el informe con tu perfil. Genera nuevamente el análisis.';frame.contentWindow.postMessage({type:'faber-lab-report-status-v1',request:request.id,ok:false},'*')}}
  }
 };
 window.addEventListener('message',receive);
 frame.addEventListener('load',async()=>{if(sent||!frame.isConnected||e!==epoch)return;sent=true;try{await verified();if(!frame.isConnected||e!==epoch)return;frame.contentWindow.postMessage({type:'faber-form-pilot-v1',context:ctx,lab:null,body:payload.body,reportMode:n==='Lab'?'central-account-v1':null},'*');if(!ack)status.textContent='Abriendo herramienta…'}catch{status.textContent='No se pudo confirmar la sesión. Vuelve al portal.';cleanup()}});
 setTimeout(()=>{if(frame.isConnected&&e===epoch&&!ack){status.textContent='Si el formulario no termina de abrir, vuelve al portal y reintenta.';cleanup()}else if(!frame.isConnected||e!==epoch)cleanup()},18000);const observer=new MutationObserver(()=>{if(!frame.isConnected){cleanup();observer.disconnect()}});observer.observe(root,{childList:true,subtree:true});
 frame.src=formUrl(n);s.append(frame);draw(s)
})}
const historyLabels=Object.freeze({Lab:'Exámenes de laboratorio',PhenoAge:'Edad fenotípica',BodyTrack:'Composición corporal',Longeva:'Evaluaciones de longevidad'});
function patientHistoryEntry(){const p=panel('Historial de evaluaciones');text(p,'Consulta tus controles e informes disponibles en Clinical.');p.append(button('Ver mi historial',patientHistory,'block secondary'));return p}
async function patientHistory(){
 if(state?.role!=='patient'||!patientReady)return home();
 const e=epoch,s=panel('Mi historial de evaluaciones');s.append(nav(home));text(s,'Consulta las evaluaciones asociadas a tu expediente.');statusBox(s);draw(s);
 try{
  const gate=await patientStage();if(e!==epoch||!root.contains(s))return;if(gate.stage!==3)return patientEntry(e);
  if(!state.documentIdentityVerified||!state.registered||!code){text(s,'Tu cuenta está activa. El historial clínico persistente todavía no está habilitado para esta cuenta. Las evaluaciones de prueba no se guardan.');for(const [n,i] of moduleItems)s.append(tile(historyLabels[n],i,null,'Historial no habilitado'));return}
  const results=await Promise.allSettled([clinical.labList(null),clinical.bodyHistory(null),rpc('faber_longeva_pilot_history',{p_code:null,p_before_date:null,p_before_id:null})]);
  await verified();if(e!==epoch||!root.contains(s))return;
  const index={Lab:0,PhenoAge:0,BodyTrack:1,Longeva:2};
  const g=el('div','list');
  for(const [n,i] of moduleItems){
   const result=results[index[n]],ok=result.status==='fulfilled'&&Array.isArray(result.value),rows=ok?result.value:[];
   const available=n==='PhenoAge'?rows.filter(r=>r.phenoage_ready===true):rows;
   const card=el('div','record'),heading=el('div','hero'),copy=el('div');copy.append(el('h3','',historyLabels[n]),el('p','muted',!ok?'Historial no disponible':n==='PhenoAge'?available.length+' panel(es) aptos para estimación':available.length+' registro(s) recientes'));heading.append(icon(i),copy);card.append(heading);
   if(n==='PhenoAge')text(card,'Paneles revisados; no equivalen a informes PhenoAge guardados.');
   if(ok)card.append(button('Consultar '+historyLabels[n],()=>openModule(n),'block secondary'));
   g.append(card);
  }
  s.append(g);
 }catch{if(e===epoch&&root.contains(s))statusText('No se pudo verificar el historial. No se mostraron datos sin autorización.')}
}
function eligible(module){try{pilotContext(profile,state?.role==='patient'?code:selected,state?.role,module,today());return true}catch{return false}}
function addFormButton(s,n){if(!moduleItems.some(x=>x[0]===n))return;const ok=eligible(n);const b=button('Abrir formulario integrado',()=>launchForm(n),'block secondary');b.disabled=!ok;s.append(b);if(!ok)text(s,'Formulario integrado reservado a perfiles ficticios autorizados del piloto.')}
function evaluationHistory(p){const a=p?.anamnesis||{},norm=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();const exact=(k,names)=>a[k]?.status==='yes'?names.filter(n=>norm(a[k].detail)===norm(n)):[];const path=exact('personal',['Gastritis','Reflujo','Gastroenteritis','SIBO','Colon irritable','Diabetes','Hipertensión','Hipotiroidismo','Hipertiroidismo','Ovario poliquístico','Enfermedad renal','Gota','Glaucoma','Asma']);if(a.personal?.status==='yes'&&['diabetes mellitus tipo 1','diabetes mellitus tipo 2','diabetes tipo 1','diabetes tipo 2'].includes(norm(a.personal.detail)))path.push('Diabetes');if(a.allergy?.status==='yes')path.push('Alergias');return {path,surg:exact('surgery',['Apendicectomía','Colecistectomía','Manga gástrica','Bypass gástrico','Histerectomía','Cirugía tiroidea','Cirugía intestinal','Cesárea']),med:exact('medication',['Suplementos','Sueroterapia','Hormonas','Péptidos','Anticonceptivos']),creatine:a.medication?.status==='yes'&&norm(a.medication.detail)==='creatina'?'yes':'unknown'};}
function launchForm(n,panelId=null,deskSection=null){return work(async e=>{
 await verified();if(state?.role==='patient'){if(!patientReady)return home();const gate=await patientStage();if(e!==epoch)return;if(gate.stage!==3)return patientEntry(e);}const p=subject(),expected=state.role==='patient'?code:selected;
 const fresh=await rpc('faber_portal_profile',{p_code:p});if(e!==epoch||expected!==(state.role==='patient'?code:selected))return;
 const ctx=pilotContext(fresh,expected,state.role,n,today());
 let lab=null,body=[];
 if(n==='PhenoAge'&&panelId){const d=await clinical.labOpen(panelId);if(d?.id!==panelId)throw Error('Panel incorrecto');lab=labInputs(d,ctx);if(!lab)throw Error('Panel no verificado o edad no coincide')}
 if(n==='BodyTrack'){const rows=await clinical.bodyHistory(p);body=rows.map(x=>({id:x.id,measured_on:x.measured_on,reviewed_at:x.reviewed_at,metrics:x.metrics}));}
 await verified();if(e!==epoch||expected!==(state.role==='patient'?code:selected))return;
 const s=panel(n);s.append(nav(()=>{if(deskSection&&state?.role==='doctor'&&selected===expected)return openEncounter(deskSection,true);home()},'Cerrar formulario y volver'));text(s,'Piloto ficticio · Contexto compartido, sin nueva sesión. Los informes generados son de prueba; el guardado central desde el formulario aún no está habilitado.');
 const frame=el('iframe','embedded-tool');frame.title=n+' · formulario integrado';frame.setAttribute('sandbox','allow-scripts allow-modals allow-downloads');frame.setAttribute('referrerpolicy','no-referrer');
 const ready=el('p','muted','Preparando formulario…');ready.setAttribute('role','status');
 let sent=false;
 frame.addEventListener('load',async()=>{if(sent||e!==epoch||!frame.isConnected)return;sent=true;try{await verified();if(e!==epoch||!frame.isConnected||expected!==(state.role==='patient'?code:selected))return;frame.contentWindow.postMessage({type:'faber-form-pilot-v1',context:ctx,lab,body,history:ctx.role==='doctor'?evaluationHistory(fresh.profile):null},'*');ready.textContent='Contexto de prueba enviado al formulario.'}catch{ready.textContent='No se pudo confirmar la sesión. Cierra el formulario.'}});
 frame.src=formUrl(n);s.append(ready,frame);draw(s);
})}

function openModule(n){if(state?.role==='patient'&&!patientReady)return home();if(!canRead()){if(state?.role==='doctor')return selectPatient();return home()}const s=panel(n);s.append(nav(home));if(profile?.profile){value(s,'Nombre',profile.profile.name);value(s,'Edad actual',ageAt(profile.profile.birth_date))}value(s,'Código',state.role==='patient'?code:selected);text(s,'Se consultará el expediente autenticado sin pedir nuevamente los datos del paciente.');statusBox(s);const load=()=>work(async e=>{await verified();const p=subject();if(n==='Lab'){const rows=await clinical.labList(p);if(e===epoch)labList(rows)}else if(n==='BodyTrack'){const rows=await clinical.bodyHistory(p);if(e===epoch)bodyList(rows)}else if(n==='PhenoAge'){const rows=await clinical.labList(p);if(e===epoch)phenoList(rows)}else if(n==='Longeva'){const rows=await rpc('faber_longeva_pilot_history',{p_code:p,p_before_date:null,p_before_id:null});if(e===epoch)longevaList(rows)}else{const rows=await clinical.timeline(p);if(e===epoch)timelineList(rows)}});s.append(button('Consultar evaluaciones',load,'block'));addFormButton(s,n);text(s,'El historial y los formularios de prueba utilizan la cuenta central. No se transfieren credenciales por enlaces.');draw(s);load()}
function listPage(name,rows,drawRow){const s=panel(name);s.append(nav(state?.role==='patient'?patientHistory:home));addFormButton(s,name.split(' · ')[0]);if(!Array.isArray(rows)||!rows.length)text(s,'No hay evaluaciones disponibles para esta cuenta.');else{const g=el('div','list');for(const r of rows){const x=el('div','record');drawRow(x,r);g.append(x)}s.append(g)}statusBox(s);draw(s)}
function labList(rows){listPage('Lab · Mis evaluaciones',rows,(x,r)=>{value(x,'Fecha',r.collected_on);text(x,r.context_verified_at?'Contexto revisado':'Pendiente de revisión');x.append(button('Ver resultados',()=>work(async e=>{await verified();const d=await clinical.labOpen(r.id);if(e!==epoch)return;const s=panel('Resultados de laboratorio');s.append(nav(()=>labList(rows)));value(s,'Fecha',d.collected_on);for(const v of d.results||[]){const item=el('div','record');value(item,v.original_label,[v.original_value,v.original_unit].filter(Boolean).join(' '));text(item,v.verified_at?'Revisado':'No revisado');s.append(item)}draw(s)}),'secondary'))})}
const metrics={weight:'Peso (kg)',fat:'Masa grasa (kg)',fatp:'Grasa corporal (%)',muscle:'Masa muscular esquelética (kg)',totalmuscle:'Masa muscular total (kg)',waterkg:'Agua corporal (kg)',waterp:'Agua corporal (%)',bmi:'IMC',visceral:'Indicador de grasa visceral'};
function bodyList(rows){listPage('BodyTrack · Controles',rows,(x,r)=>{value(x,'Fecha',r.measured_on);text(x,r.reviewed_at?'Control revisado':'Control sin revisión');for(const [k,v] of Object.entries(r.metrics||{}))if(metrics[k])value(x,metrics[k],v);})}
function phenoList(rows){listPage('PhenoAge · Laboratorios disponibles',rows,(x,r)=>{value(x,'Fecha',r.collected_on);text(x,r.phenoage_ready?'Panel completo y revisado para estimación':'Faltan biomarcadores o revisión del contexto');if(eligible('PhenoAge')&&r.context_verified_at)x.append(button('Usar resultados de esta fecha',()=>launchForm('PhenoAge',r.id),'secondary'));if(state.role==='doctor'&&r.phenoage_ready)x.append(button('Consultar borrador PhenoAge',()=>work(async e=>{await verified();const d=await clinical.phenoageDraft(r.id);if(e!==epoch)return;const s=panel('Estimación de edad fenotípica');s.append(nav(()=>phenoList(rows)));if(d.status==='draft'){value(s,'Edad en la fecha del estudio',d.chronological_age);value(s,'Edad fenotípica estimada',d.phenotypic_age);text(s,'Borrador experimental, no aprobado para diagnóstico.')}else text(s,'Estimación no disponible.');draw(s)}),'secondary'))})}
function longevaList(rows){listPage('Longeva · Evaluaciones',rows,(x,r)=>{value(x,'Fecha',r.assessed_on);text(x,'Respuestas registradas · '+r.questionnaire_version)})}
function timelineList(rows){listPage('Historia clínica · Evaluaciones',rows,(x,r)=>{value(x,r.kind==='lab'?'Laboratorio':'Bioimpedancia',r.event_date);text(x,r.reviewed?'Revisado':'Pendiente de revisión')})}
const personalFields=[["phone","Teléfono celular o de contacto","tel",30],["province","Provincia o región de residencia","text",150],["city","Ciudad o cantón","text",150],["address","Dirección domiciliaria (opcional)","text",250],["occupation","Ocupación o profesión","text",150],["marital_status","Estado civil (opcional)",[["unknown","Prefiero no indicar"],["single","Soltero/a"],["married","Casado/a"],["union","Unión de hecho"],["divorced","Divorciado/a"],["widowed","Viudo/a"],["separated","Separado/a"],["other","Otro"]],150],["emergency_name","Nombre del contacto de emergencia (opcional)","text",150],["emergency_relationship","Parentesco o relación con el contacto","text",150],["emergency_phone","Teléfono del contacto de emergencia","tel",30]];
const empty=()=>({revision:0,name:'',birth_date:'',document_number:'',document_kind:'PASAPORTE',document_country:'EC',physiological_profile:'unknown',anamnesis:{...Object.fromEntries(['personal','family','surgery','allergy','medication','reproductive'].map(k=>[k,{status:'unknown',detail:''}])),smoking:'unknown',alcohol:'unknown',activity:'unknown',sleep:'unknown',extra:'',...Object.fromEntries(personalFields.map(([k])=>[k,k==='marital_status'?'unknown':'']))}});
const yn=[['unknown','No sé / no informado'],['no','No'],['yes','Sí'],['na','No aplica']];
const steps=[
['name','Datos personales','¿Cuál es su nombre completo?','text','user'],['birth_date','Datos personales','¿Cuál es su fecha de nacimiento?','date','user'],['document_kind','Identidad verificada','¿Qué documento utiliza?',[['PASAPORTE','Pasaporte de prueba']],'shield'],['document_country','Identidad verificada','País emisor (código de dos letras, EC para Ecuador)','text','shield'],['document_number','Identidad verificada','Documento ya verificado','text','shield'],['physiological_profile','Perfil clínico','¿Qué perfil fisiológico desea indicar?',[['unknown','No informado'],['f','Femenino'],['m','Masculino'],['other','Personalizado']],'user'],
...[["phone","Datos personales y de contacto","Teléfono celular o de contacto","tel","user"],["province","Datos personales y de contacto","Provincia o región de residencia","text","user"],["city","Datos personales y de contacto","Ciudad o cantón","text","user"],["address","Datos personales y de contacto","Dirección domiciliaria (opcional)","text","user"],["occupation","Datos personales y de contacto","Ocupación o profesión","text","user"],["marital_status","Datos personales y de contacto","Estado civil (opcional)",[["unknown","Prefiero no indicar"],["single","Soltero/a"],["married","Casado/a"],["union","Unión de hecho"],["divorced","Divorciado/a"],["widowed","Viudo/a"],["separated","Separado/a"],["other","Otro"]],"user"],["emergency_name","Contacto de emergencia","Nombre del contacto de emergencia (opcional)","text","users"],["emergency_relationship","Contacto de emergencia","Parentesco o relación con el contacto","text","users"],["emergency_phone","Contacto de emergencia","Teléfono del contacto de emergencia","tel","users"]],
['personal','Antecedentes personales','¿Tiene enfermedades o diagnósticos previos?',yn,'heart','Enfermedad, año y estado actual'],['family','Antecedentes familiares','¿Conoce enfermedades relevantes en su familia?',yn,'users','Enfermedad y parentesco, sin nombres'],['surgery','Antecedentes quirúrgicos','¿Ha tenido alguna cirugía?',yn,'surgery','Procedimiento y fecha aproximada'],['allergy','Alergias','¿Tiene alergias o reacciones adversas conocidas?',yn,'shield','Sustancia y reacción'],['medication','Medicamentos y suplementos','¿Utiliza medicamentos o suplementos?',yn,'pill','Nombre, dosis y frecuencia si conoce'],['reproductive','Salud reproductiva','¿Desea indicar antecedentes reproductivos o ginecoobstétricos?',yn,'heart','Ciclo, gestaciones, menopausia u otros datos pertinentes'],
['smoking','Hábitos','¿Consume o ha consumido tabaco?',[['unknown','No informado'],['never','Nunca'],['former','Antes'],['current','Actualmente']],'activity'],['alcohol','Hábitos','¿Consume alcohol?',[['unknown','No informado'],['none','No'],['occasional','Ocasional'],['frequent','Frecuente']],'activity'],['activity','Hábitos','¿Cómo describe su actividad física?',[['unknown','No informado'],['low','Baja'],['moderate','Moderada'],['high','Alta']],'activity'],['sleep','Hábitos','¿Cómo describe su descanso?',[['unknown','No informado'],['good','Adecuado'],['variable','Variable'],['poor','Insuficiente']],'activity'],['extra','Información adicional','¿Desea añadir alguna observación?','textarea','history'],['review','Revisión','Confirme los datos antes de guardar.','review','check']];
function startWizard(){if(state?.role!=='patient'||!profile)return home();const defaults=empty();draft=profile.profile?{...defaults,...JSON.parse(JSON.stringify(profile.profile)),anamnesis:{...defaults.anamnesis,...JSON.parse(JSON.stringify(profile.profile.anamnesis||{}))}}:defaults;if(!profile.profile&&onboardingDocument)draft.document_number=onboardingDocument;step=0;wizard()}
function get(k){return Object.hasOwn(draft,k)?draft[k]:draft.anamnesis[k]}function put(k,v){if(Object.hasOwn(draft,k))draft[k]=v;else draft.anamnesis[k]=v}
function validStep(k){if(k==='name')return get(k).trim().length>=2&&/\bDEMO\b/i.test(get(k));if(k==='birth_date')return ageAt(get(k))!==null;if(k==='document_country')return /^[A-Z]{2}$/.test(get(k).toUpperCase());if(k==='document_number')return /^DEMO[A-Z0-9]{1,16}$/.test(get(k).trim().toUpperCase());if(k==='document_kind')return get(k)==='PASAPORTE';return true}
function wizard(){const [k,section,q,kind,ico,detail]=steps[step],s=panel('ANAMNESIS','wizard');s.append(nav(()=>{draft=null;home()},'Cancelar'));const p=el('div','progressline');p.append(el('span','','Pregunta '+(step+1)+' de '+steps.length),el('span','',Math.round((step+1)/steps.length*100)+' % del recorrido'));const meter=el('progress');meter.max=steps.length;meter.value=step+1;meter.setAttribute('aria-label','Avance de Anamnesis');s.append(p,meter);const h=el('div','stephead');h.append(icon(ico),el('h2','',section));s.append(h,el('h3','',q));let confirm=null;
if(kind==='review'){value(s,'Nombre',draft.name);value(s,'Documento',draft.document_number);value(s,'Fecha de nacimiento',draft.birth_date);value(s,'Edad calculada',ageAt(draft.birth_date));value(s,'Código único',profile.code);for(const [key,label,type] of personalFields){const v=get(key);value(s,label,Array.isArray(type)?type.find(x=>x[0]===v)?.[1]||'No informado':v||'No informado')}for(const [key,title] of [['personal','Personales'],['family','Familiares'],['surgery','Quirúrgicos'],['allergy','Alergias'],['medication','Medicamentos'],['reproductive','Reproductivos']]){const a=get(key);value(s,title,(yn.find(x=>x[0]===a.status)?.[1]||'No informado')+(a.detail?' · '+a.detail:''))}const l=el('label','check');confirm=el('input');confirm.type='checkbox';l.append(confirm,el('span','','Confirmo que los datos de esta prueba son ficticios y que he revisado mis respuestas.'));s.append(l)}
else if(Array.isArray(kind)){const opts=el('div','choices'),d=el('textarea');if(detail){d.maxLength=2000;d.placeholder=detail;d.setAttribute('aria-label',detail);d.value=get(k).detail;d.hidden=get(k).status!=='yes';d.addEventListener('input',()=>put(k,{status:'yes',detail:d.value}))}for(const [v,label] of kind){const b=button(label,()=>{if(detail){put(k,{status:v,detail:v==='yes'?d.value:''});d.hidden=v!=='yes';if(v!=='yes')d.value=''}else put(k,v);for(const item of opts.children)item.setAttribute('aria-pressed',String(item.dataset.value===v))});b.dataset.value=v;b.setAttribute('aria-pressed',String((detail?get(k).status:get(k))===v));opts.append(b)}s.append(opts);if(detail)s.append(d)}
else{const n=el(kind==='textarea'?'textarea':'input');if(kind!=='textarea')n.type=kind;n.maxLength=kind==='textarea'?2000:(personalFields.find(x=>x[0]===k)?.[3]||150);n.value=get(k)??'';n.setAttribute('aria-label',q);if(kind==='date')n.max=today();n.addEventListener('input',()=>put(k,n.value));s.append(n)}
statusBox(s);const a=el('div','actions'),prev=button('Anterior',()=>{step--;wizard()},'secondary');prev.disabled=step===0;a.append(prev,button(kind==='review'?'Guardar ficha':'Siguiente',()=>{if(!validStep(k)){statusText(k==='name'?'Use un nombre ficticio que incluya DEMO.':k==='document_number'?'Utilice un documento ficticio con prefijo DEMO.':'Revise este dato.');return}if(kind==='review'){if(!confirm.checked)return statusText('Confirme la revisión.');work(async e=>{await verified();const d=draft;await rpc('faber_portal_profile_save',{p_expected_revision:d.revision,p_name:d.name,p_birth:d.birth_date,p_doc:d.document_number,p_kind:d.document_kind,p_country:d.document_country.toUpperCase(),p_profile:d.physiological_profile,p_anamnesis:d.anamnesis,p_confirm:true});if(e!==epoch)return;draft=null;await loadProfile(null,e);if(e===epoch)home()})}else{step++;wizard()}}));s.append(a);draw(s)}
client.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT'){clear();login('Sesión cerrada.')}});
window.addEventListener('pagehide',()=>{clear();client.auth.stopAutoRefresh()});
window.addEventListener('pageshow',e=>{if(e.persisted){clear();client.auth.signOut({scope:'local'}).catch(()=>{});login('Inicia sesión nuevamente.')}});
// Confirmation links are processed by Auth; no session tokens are accepted from URLs.
const incoming=new URL(location.href);
const callback=incoming.searchParams.has('code')||incoming.searchParams.has('error')||incoming.searchParams.has('error_code')||/(access_token|refresh_token|error_description)=/.test(incoming.hash);
if(callback){const failed=incoming.searchParams.has('error')||incoming.searchParams.has('error_code')||/(?:^#|&)error(?:_code|_description)?=/.test(incoming.hash);history.replaceState(null,'',location.pathname);login(failed?'El enlace de confirmación no pudo validarse. Escribe tu correo y selecciona No recibí la confirmación para solicitar otro.':'Si confirmaste tu correo, inicia sesión con tu contraseña.')}else login();

