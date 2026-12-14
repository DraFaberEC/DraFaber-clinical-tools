// Central form context: synthetic pilot only. Never includes tokens or credentials.
export const MODULES=Object.freeze({Lab:'https://drafaberec.github.io/faber-lab/faber-lab-v12-integration.html',PhenoAge:'https://drafaberec.github.io/faber-bioage/faber-phenoage-v07-integration.html',BodyTrack:'https://drafaberec.github.io/faber-bodytrack/faber-bodytrack-v12-integration.html',Longeva:'https://drafaberec.github.io/DraFaber-clinical-tools/longeva.html'});
export function ageAt(birth,date){if(!/^\d{4}-\d{2}-\d{2}$/.test(birth||'')||!/^\d{4}-\d{2}-\d{2}$/.test(date||'')||birth>date)return null;for(const x of [birth,date]){const d=new Date(x+'T00:00:00Z');if(!Number.isFinite(+d)||d.toISOString().slice(0,10)!==x)return null}const n=Number(date.slice(0,4))-Number(birth.slice(0,4))-(date.slice(5)<birth.slice(5)?1:0);return n>=0&&n<=120?n:null}
export function pilotContext(record,expectedCode,role,module,now){
 const p=record?.profile;
 if(!p||record.code!==expectedCode||!/^FAB-[A-Z0-9-]+$/.test(record.code)||!/\bDEMO\b/i.test(p.name||'')||p.document_kind!=='PASAPORTE'||!/^DEMO[A-Z0-9]{1,16}$/.test(p.document_number||'')||ageAt(p.birth_date,now)===null||!['patient','doctor'].includes(role)||!Object.hasOwn(MODULES,module))throw Error('Se requiere un perfil ficticio autorizado.');
 return Object.freeze({version:1,module,synthetic:true,role,code:record.code,name:p.name,document:p.document_number,birthDate:p.birth_date,profile:['f','m'].includes(p.physiological_profile)?p.physiological_profile:'unknown',documentKind:p.document_kind,documentCountry:p.document_country});
}
export function labInputs(panel,ctx){
 const unit={albumin:'g/dL',creat:'mg/dL',glucose:'mg/dL',crp:'mg/L',alp:'U/L',wbc:'10^3/µL',lymph:'%',mcv:'fL',rdw:'%'};
 const map={creat:'creatinine'};
 if(!panel||panel.context_verified!==true||!Array.isArray(panel.results)||!panel.collected_on)return null;
 const age=ageAt(ctx.birthDate,panel.collected_on);
 if(age===null||age<20||age>84||panel.age!==age)return null;
 const values={};for(const [k,u] of Object.entries(unit)){const rows=panel.results.filter(x=>x.marker_key===k);if(rows.length!==1)continue;const r=rows[0],v=r.canonical_value;if(r.verified_at&&r.canonical_unit===u&&typeof v==='number'&&Number.isFinite(v)&&v>0&&(k!=='lymph'||v<=100))values[map[k]||k]=v}
 return Object.freeze({date:panel.collected_on,values,crpUnit:'mg/L'});
}
export function formUrl(module){if(!Object.hasOwn(MODULES,module))throw Error('Módulo desconocido');return MODULES[module]+'?clinical=pilot1'+(module==='BodyTrack'?'&v=compactsteps1':module==='Lab'?'&v=profileprefill1':'')}

/* A registered clinical pilot profile must be explicitly verified and synthetic.
 * Unverified or ordinary accounts receive the same non-identifying demo fixture.
 * No demographic registration payload, free-text anamnesis, or tokens enter this bridge. */
export function patientPilotContext({record=null,expectedCode=null,verified=false,module,now}){
 if(!Object.hasOwn(MODULES,module))throw Error('Módulo desconocido');
 if(verified===true&&typeof expectedCode==='string'&&expectedCode){
  try{return Object.freeze({context:pilotContext(record,expectedCode,'patient',module,now),linked:true})}catch{}
 }
 return Object.freeze({context:Object.freeze({version:1,module,synthetic:true,role:'patient',code:'FAB-TEST-0001',name:'Paciente DEMO',document:'DEMOTEST01',birthDate:'1980-05-14',profile:'unknown',documentKind:'PASAPORTE',documentCountry:'EC'}),linked:false});
}
const bodyKeys=new Set('weight bmi fat fatp muscle musclep totalmuscle totalmusclep lean waterkg waterp proteinp proteinkg bone skeletalmass visceral subfat bmr metage bodyage obesity obesityfit asmi whr score target age height'.split(' '));
export function pilotBodyRows(rows,linked){
 if(linked!==true||!Array.isArray(rows))return [];
 return rows.slice(0,50).flatMap(r=>{
  if(!r||!/^[a-f0-9-]{36}$/i.test(r.id||'')||!/^\d{4}-\d{2}-\d{2}$/.test(r.measured_on||'')||!r.metrics||typeof r.metrics!=='object'||Array.isArray(r.metrics))return [];
  const entries=Object.entries(r.metrics);
  if(!entries.length||entries.some(([k,v])=>!bodyKeys.has(k)||typeof v!=='number'||!Number.isFinite(v)))return [];
  return [{id:r.id,measured_on:r.measured_on,reviewed_at:typeof r.reviewed_at==='string'&&/^\d{4}-\d{2}-\d{2}T/.test(r.reviewed_at)?r.reviewed_at:null,metrics:Object.fromEntries(entries)}];
 });
}
