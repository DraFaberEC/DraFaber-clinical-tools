// Faber Clinical Bridge v1 — development only, synthetic data.
// Receives an already authenticated Supabase client; never persists or transfers a session.
// Explicit calls only. No DOM, network on import, telemetry or automatic uploads.
export function createClinicalBridge(client) {
 if(!client || typeof client.rpc!=='function') throw new TypeError('Cliente autenticado requerido');
 const uuid=v=>{if(typeof v!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v))throw new TypeError('Identificador inválido');return v};
 const code=v=>{if(v==null)return null;if(typeof v!=='string'||!v.trim()||v.length>120)throw new TypeError('Código inválido');return v.trim().toUpperCase()};
 const date=v=>{if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v)||!Number.isFinite(Date.parse(v))||new Date(v).toISOString().slice(0,10)!==v)throw new TypeError('Fecha inválida');return v};
 const confirm=v=>{if(v!==true)throw new Error('Confirmación expresa requerida');return true};
 const bool=v=>{if(v!=null&&typeof v!=='boolean')throw new TypeError('Contexto inválido');return v??null};
 const number=v=>{if(typeof v!=='number'||!Number.isFinite(v))throw new TypeError('Número inválido');return v};
 const optionalNumber=v=>v==null?null:number(v);
 const sha=v=>{if(typeof v!=='string'||!/^[a-f0-9]{64}$/.test(v))throw new TypeError('Huella inválida');return v};
 async function rpc(name,args={}){const r=await client.rpc(name,args);if(r.error)throw new Error('Operación clínica no completada. Revisa permisos y datos.');return r.data}
 function rows(v){
  if(!Array.isArray(v)||v.length<1||v.length>500)throw new TypeError('Resultados inválidos');
  const keys=['marker_key','original_label','original_value','original_unit','original_reference','source_page'];
  return v.map(row=>{
   if(!row||typeof row!=='object'||Array.isArray(row)||Object.keys(row).some(k=>!keys.includes(k)))throw new TypeError('Campos no permitidos');
   if(typeof row.original_label!=='string'||!row.original_label.trim()||typeof row.original_value!=='string'||!row.original_value.trim())throw new TypeError('Conserva etiqueta y valor originales');
   return Object.fromEntries(keys.filter(k=>Object.hasOwn(row,k)).map(k=>[k,row[k]]));
  })
 }
 function metrics(v){if(!v||typeof v!=='object'||Array.isArray(v)||!Object.keys(v).length)throw new TypeError('Mediciones inválidas');return Object.fromEntries(Object.entries(v).map(([k,n])=>[k,number(n)]))}
 return Object.freeze({
  role:()=>rpc('faber_role'),
  myCode:()=>rpc('faber_my_code'),
  timeline:(patientCode=null,cursor=null)=>{if(cursor&&!['lab','body'].includes(cursor.kind))throw new TypeError('Cursor inválido');return rpc('faber_clinical_timeline',{p_code:code(patientCode),p_before_date:cursor?date(cursor.event_date):null,p_before_kind:cursor?cursor.kind:null,p_before_id:cursor?uuid(cursor.id):null})},
  documentFolder:(patientCode=null)=>rpc('faber_document_folder',{p_code:code(patientCode)}),
  labImport:(v,accepted)=>{confirm(accepted);return rpc('faber_lab_import',{p_code:code(v.patientCode),p_sha256:sha(v.sha256),p_object_name:v.objectName??null,p_collected_on:date(v.collectedOn),p_age:optionalNumber(v.age),p_fasting:bool(v.fasting),p_acute:bool(v.acute),p_rows:rows(v.rows)})},
  labList:(patientCode=null,before=null)=>rpc('faber_lab_list',{p_code:code(patientCode),p_before:before==null?null:date(before)}),
  labOpen:id=>rpc('faber_lab_open',{p_panel:uuid(id)}),
  labConfirmContext:(id,accepted)=>rpc('faber_lab_confirm_context',{p_panel:uuid(id),p_confirm:confirm(accepted)}),
  labVerify:(id,value,unit,accepted)=>{if(typeof unit!=='string'||!unit)throw new TypeError('Unidad requerida');return rpc('faber_lab_verify_observation',{p_observation:uuid(id),p_value:number(value),p_unit:unit,p_confirm:confirm(accepted)})},
  phenoageDraft:id=>rpc('faber_phenoage_preview',{p_panel:uuid(id)}),
  bodySave:(v,accepted)=>{confirm(accepted);if(!['bia','manual','other','unknown'].includes(v.method))throw new TypeError('Método inválido');return rpc('faber_body_save',{p_code:code(v.patientCode),p_submission:uuid(v.submission),p_date:date(v.measuredOn),p_method:v.method,p_device:v.device??null,p_protocol:v.protocol??null,p_object:v.objectName??null,p_metrics:metrics(v.metrics)})},
  bodyVerify:(id,accepted)=>rpc('faber_body_verify',{p_control:uuid(id),p_confirm:confirm(accepted)}),
  bodyHistory:(patientCode=null,cursor=null)=>rpc('faber_body_history',{p_code:code(patientCode),p_before_date:cursor?date(cursor.measured_on):null,p_before_id:cursor?uuid(cursor.id):null}),
  bodyCompare:(oldId,newId,sameProtocolConfirmed=false)=>rpc('faber_body_compare',{p_old:uuid(oldId),p_new:uuid(newId),p_same_protocol_confirmed:sameProtocolConfirmed===true})
 })
}
