import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm';
const client = createClient('https://dbwjwmbfhrxnnbvcpaum.supabase.co', "sb_publishable_hVvh0EBzAgKvxs4wDespzA_6nCNcjrx", {auth:{persistSession:false,autoRefreshToken:true,detectSessionInUrl:false}});
const $=id=>document.getElementById(id);
const status=(s)=>{$('status').textContent=s};
let role='', busy=false, reviewedToken='';
function show(id,on){$(id).hidden=!on}
function clearPrivate(){
  role='';reviewedToken='';$('myCode').textContent='';$('inviteOut').value='';$('inviteIn').value='';$('invitePreview').textContent='';$('acceptConsent').checked=false;$('consentBox').hidden=true;$('careList').replaceChildren();$('factor').replaceChildren();$('mfaCode').value='';$('otp').value='';$('password').value='';$('email').value='';
  for(const id of ['patient','doctor','mfa','logout','otpBox'])show(id,false);
  show('login',true);
}
function must(r){if(r.error)throw new Error('No fue posible completar la operación. Revisa tu sesión o los datos de prueba.');return r.data}
async function rpc(n,args={}){return must(await client.rpc(n,args))}
function email(){const el=$('email');if(!el.value.trim()||!el.checkValidity())throw Error('Escribe un correo válido de prueba.');return el.value.trim()}
async function run(fn){if(busy)return;busy=true;document.querySelectorAll('button').forEach(b=>b.disabled=true);status('Procesando…');try{await fn()}catch(e){status(e instanceof Error?e.message:'Operación no completada.')}finally{busy=false;document.querySelectorAll('button').forEach(b=>b.disabled=false)}}
function on(id,fn){$(id).addEventListener('click',()=>run(fn))}
async function refresh(){
  const u=must(await client.auth.getUser());
  if(!u?.user)throw Error('Inicia sesión nuevamente.');
  role=await rpc('faber_role');
  show('login',false);show('logout',true);show('patient',role==='patient');show('doctor',role==='doctor');show('mfa',role==='mfa_required');
  if(role==='patient'){
    const c=await rpc('faber_my_code');$('myCode').textContent=c||'Registro central pendiente. Realiza el alta de prueba en Faber Lab.';
    show('patientActions',Boolean(c));
    if(c)await loadCare();
    status('Cuenta de paciente conectada. La identidad documental aún no está verificada.');
  }else if(role==='mfa_required'){
    const data=must(await client.auth.mfa.listFactors());$('factor').replaceChildren();
    for(const f of data.totp||[]){if(f.status!=='verified')continue;const opt=document.createElement('option');opt.value=f.id;opt.textContent=f.friendly_name||'Autenticador registrado';$('factor').append(opt)}
    status($('factor').options.length?'Completa el segundo factor de prueba.':'No hay autenticador verificado. Configúralo en Faber Lab.');
  }else if(role==='doctor'){status('Acceso profesional con segundo factor confirmado por el servidor.')}
  else {clearPrivate();throw Error('Rol no reconocido.')}
}
async function loadCare(){
  const rows=await rpc('faber_my_care');
  $('careList').replaceChildren();
  if(!Array.isArray(rows))throw Error('No se pudo obtener la lista de autorizaciones.');
  if(!rows.length){$('careList').textContent='Sin autorizaciones registradas.';return}
  for(const r of rows){
    const item=document.createElement('li');const label=document.createElement('span');
    label.textContent=(r.clinician_email||'Profesional')+' · '+(r.revoked_at?'Revocada':'Activa');item.append(label);
    if(!r.revoked_at){const b=document.createElement('button');b.type='button';b.className='secondary';b.textContent='Revocar';b.addEventListener('click',()=>run(async()=>{if(!window.confirm('¿Revocar el acceso de este profesional a tu expediente de prueba?')){status('Sin cambios.');return}const changed=await rpc('faber_revoke_care',{p_clinician:r.clinician_uid});await loadCare();status(changed?'Autorización revocada.':'No se modificó ninguna autorización.')}));item.append(b)}
    $('careList').append(item);
  }
}
on('sendOtp',async()=>{must(await client.auth.signInWithOtp({email:email(),options:{shouldCreateUser:false}}));show('otpBox',true);status('Si la cuenta de prueba existe y el correo está configurado para OTP, recibirás el código.');});
on('verifyOtp',async()=>{const token=$('otp').value.trim();$('otp').value='';if(!/^\d{6,10}$/.test(token))throw Error('Ingresa el código de correo.');must(await client.auth.verifyOtp({email:email(),token,type:'email'}));await refresh()});
on('passwordLogin',async()=>{const e=email(),password=$('password').value;$('password').value='';if(!password)throw Error('Ingresa la contraseña de prueba.');must(await client.auth.signInWithPassword({email:e,password}));await refresh()});
on('verifyMfa',async()=>{const factorId=$('factor').value,code=$('mfaCode').value.trim();$('mfaCode').value='';if(!factorId||!/^\d{6}$/.test(code))throw Error('Selecciona un autenticador e ingresa seis dígitos.');must(await client.auth.mfa.challengeAndVerify({factorId,code}));await refresh()});
on('createInvite',async()=>{if(role!=='doctor')throw Error('Acceso profesional requerido.');$('inviteOut').value='';$('inviteOut').value=await rpc('faber_create_care_invite');status('Invitación de prueba creada. Caduca en una hora; compártela solo con el destinatario. No la incluyas en enlaces.');});
on('copyInvite',async()=>{const t=$('inviteOut').value;if(!t)throw Error('Genera una invitación primero.');if(!navigator.clipboard)throw Error('Selecciona el código y cópialo manualmente.');await navigator.clipboard.writeText(t);status('Invitación copiada. Borra el portapapeles cuando termines.');});
$('inviteIn').addEventListener('input',()=>{reviewedToken='';$('invitePreview').textContent='';$('acceptConsent').checked=false;show('consentBox',false)});
on('previewInvite',async()=>{reviewedToken='';$('acceptConsent').checked=false;show('consentBox',false);const t=$('inviteIn').value.trim();if(!/^[0-9a-f]{64}$/.test(t))throw Error('Invitación de prueba inválida.');const d=await rpc('faber_preview_care_invite',{p_token:t});reviewedToken=t;$('invitePreview').textContent='Profesional: '+d.clinician_email+' · Caducidad: '+new Date(d.expires_at).toLocaleString('es-EC');show('consentBox',true);status('Revisa el profesional y el alcance antes de aceptar.');});
on('acceptInvite',async()=>{if(!$('acceptConsent').checked||!reviewedToken||reviewedToken!==$('inviteIn').value.trim())throw Error('Revisa y acepta expresamente la autorización.');const accepted=await rpc('faber_accept_care_invite',{p_token:reviewedToken,p_consent_version:'care-access-v1',p_accept:true});reviewedToken='';$('inviteIn').value='';$('invitePreview').textContent='';$('acceptConsent').checked=false;show('consentBox',false);await loadCare();status(accepted?'Autorización de prueba registrada.':'No se registró la autorización.');});
on('reloadCare',async()=>{await loadCare();status('Autorizaciones actualizadas.');});
on('logout',async()=>{try{must(await client.auth.signOut({scope:'local'}));status('Sesión cerrada.')}finally{clearPrivate()}});
client.auth.onAuthStateChange((event)=>{if(event==='SIGNED_OUT'){clearPrivate();status('Sesión cerrada.')}});
window.addEventListener('pagehide',()=>{clearPrivate()});
clearPrivate();status('Entorno de prueba. Usa únicamente cuentas ficticias autorizadas.');
