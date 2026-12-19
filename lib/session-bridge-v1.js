// Faber Session Bridge v1. Development only; synthetic accounts.
// One already configured Supabase client, in memory, per trusted application context.
// No session serialization, URL tokens, browser storage, or credential logging.
export function createSessionBridge(client) {
 if(!client?.auth||typeof client.rpc!=='function') throw new TypeError('Cliente requerido');
 const fail=()=>new Error('No se pudo completar la autenticación de prueba.');
 const checked=r=>{if(r?.error)throw fail();return r?.data};
 // Only predefined public-safe messages; do not expose provider payloads or account data.
 const mailError=r=>{
  const c=r?.error?.code;
  if(c==='signup_disabled')return new Error('El servidor aún no acepta registros nuevos.');
  if(c==='email_address_not_authorized')return new Error('El servicio de confirmación de correo no admite esta dirección. Contacta al consultorio para revisar la configuración.');
  if(['over_email_send_rate_limit','over_request_rate_limit'].includes(c))return new Error('Se alcanzó el límite de envíos. Intenta más tarde.');
  return new Error('No se pudo procesar el correo de confirmación. Revisa la dirección e inténtalo más tarde.');
 };
 const validEmail=v=>{if(typeof v!=='string'||v.length>254||!/^\S+@\S+\.\S+$/.test(v.trim()))throw new TypeError('Correo inválido');return v.trim()};
 async function status(){
  const s=checked(await client.rpc('faber_session_status'));
  if(s?.status==='reauthenticate')return Object.freeze({status:'reauthenticate'});
  if(s?.status!=='active'||!['doctor','mfa_required','patient'].includes(s.role))throw fail();
  if(s.role==='patient'){
   const staff=await client.rpc('faber_encounter_command_v3',{p_action:'staff_status',p_code:null,p_payload:{}});
   if(staff?.data?.status==='active'&&['staff','staff_mfa_required'].includes(staff.data.role)&&['nurse','assistant'].includes(staff.data.staff_role))return Object.freeze({status:'active',role:staff.data.role,staffRole:staff.data.staff_role});
  }
  return Object.freeze({status:'active',role:s.role,registered:s.role==='patient'?s.registered===true:undefined,documentIdentityVerified:s.role==='patient'&&s.document_identity_verified===true})
 }
 return Object.freeze({
  status,
  async passwordLogin(email,password){
   if(typeof password!=='string'||!password)throw new TypeError('Contraseña requerida');
   const r=await client.auth.signInWithPassword({email:validEmail(email),password});
   if(r.error){
    if(r.error.code==='email_not_confirmed')return Object.freeze({status:'confirmation_pending'});
    if(['over_request_rate_limit','over_email_send_rate_limit'].includes(r.error.code))throw new Error('Se alcanzó el límite de intentos. Vuelve a intentarlo más tarde.');
    throw new Error('No se pudo ingresar. Comprueba el correo y la contraseña.');
   }
   return status();
  },
  async registerPatient(email,password,confirmation,accepted){
   const mail=validEmail(email);
   if(accepted!==true||typeof password!=='string'||password.length<12||password.length>72||new TextEncoder().encode(password).length>72||password!==confirmation)throw new TypeError('Revisa la contraseña y la confirmación.');
   const r=await client.auth.signUp({email:mail,password,options:{emailRedirectTo:'https://drafaberec.github.io/DraFaber-clinical-tools/clinical.html'}});
   if(r.error)throw mailError(r);
   // Registration never grants clinical access or assigns a role.
   if(r.data?.session){checked(await client.auth.signOut({scope:'local'}));}
   return Object.freeze({status:'confirmation_pending'});
  },
  async resendRegistration(email){
   const r=await client.auth.resend({type:'signup',email:validEmail(email),options:{emailRedirectTo:'https://drafaberec.github.io/DraFaber-clinical-tools/clinical.html'}});
   if(r.error)throw mailError(r);return true;
  },
  async requestOtp(email,confirmed){
   if(confirmed!==true)throw new Error('Confirmación expresa requerida');
   checked(await client.auth.signInWithOtp({email:validEmail(email),options:{shouldCreateUser:false}}));return true;
  },
  async verifyOtp(email,token){
   if(typeof token!=='string'||!/^\d{6,10}$/.test(token))throw new TypeError('Código inválido');
   checked(await client.auth.verifyOtp({email:validEmail(email),token,type:'email'}));return status();
  },
  async factors(){
   const s=await status();if(s.status!=='active'||!['doctor','mfa_required','staff','staff_mfa_required'].includes(s.role))throw fail();
   const f=checked(await client.auth.mfa.listFactors());
   return (f?.totp||[]).filter(x=>x.status==='verified').map(x=>({id:x.id,label:x.friendly_name||'Autenticador registrado'}));
  },
  async enrollStaffMfa(){
   const s=await status();if(s.status!=='active'||s.role!=='staff_mfa_required')throw fail();
   const f=checked(await client.auth.mfa.enroll({factorType:'totp',friendlyName:'Faber Clinical Personal'}));
   if(!f?.id||typeof f.totp?.secret!=='string')throw fail();
   return {id:f.id,secret:f.totp.secret};
  },
  async verifyMfa(factorId,code){
   if(typeof factorId!=='string'||!factorId||typeof code!=='string'||!/^\d{6}$/.test(code))throw new TypeError('Autenticador o código inválido');
   checked(await client.auth.mfa.challengeAndVerify({factorId,code}));return status();
  },
  async signOut(){
   checked(await client.auth.signOut({scope:'local'}));return Object.freeze({status:'reauthenticate'});
  }
 })
}

