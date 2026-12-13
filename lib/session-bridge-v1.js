// Faber Session Bridge v1. Development only; synthetic accounts.
// One already configured Supabase client, in memory, per trusted application context.
// No session serialization, URL tokens, browser storage, or credential logging.
export function createSessionBridge(client) {
 if(!client?.auth||typeof client.rpc!=='function') throw new TypeError('Cliente requerido');
 const fail=()=>new Error('No se pudo completar la autenticación de prueba.');
 const checked=r=>{if(r?.error)throw fail();return r?.data};
 const validEmail=v=>{if(typeof v!=='string'||v.length>254||!/^\S+@\S+\.\S+$/.test(v.trim()))throw new TypeError('Correo inválido');return v.trim()};
 async function status(){
  const s=checked(await client.rpc('faber_session_status'));
  if(s?.status==='reauthenticate')return Object.freeze({status:'reauthenticate'});
  if(s?.status!=='active'||!['doctor','mfa_required','patient'].includes(s.role))throw fail();
  return Object.freeze({status:'active',role:s.role,registered:s.role==='patient'?s.registered===true:undefined,documentIdentityVerified:s.role==='patient'&&s.document_identity_verified===true})
 }
 return Object.freeze({
  status,
  async passwordLogin(email,password){
   if(typeof password!=='string'||!password)throw new TypeError('Contraseña requerida');
   checked(await client.auth.signInWithPassword({email:validEmail(email),password}));return status();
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
   const s=await status();if(s.status!=='active'||!['doctor','mfa_required'].includes(s.role))throw fail();
   const f=checked(await client.auth.mfa.listFactors());
   return (f?.totp||[]).filter(x=>x.status==='verified').map(x=>({id:x.id,label:x.friendly_name||'Autenticador registrado'}));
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
