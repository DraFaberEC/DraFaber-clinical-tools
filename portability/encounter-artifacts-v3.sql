begin;
-- Structured artifacts saved in the same transaction and revision as the clinical note.
-- Existing private tables stay locked. No attachments or production records are enabled.
create function faber_private.encounter_save_artifacts_v3(p_encounter uuid,p_patient uuid,p_actor uuid,p_revision integer,p_bundle jsonb)
returns void language plpgsql set search_path='' as $$
declare j jsonb; item jsonb; k text; oid uuid; category text; kind text; snap jsonb; qty integer; unit_value numeric; pct numeric; lines jsonb;
begin
 if p_bundle is null then return; end if;
 if jsonb_typeof(p_bundle) is distinct from 'object' or pg_column_size(p_bundle)>196608
 or jsonb_typeof(p_bundle->'orders') is distinct from 'array' or jsonb_array_length(p_bundle->'orders')>100
 or jsonb_typeof(p_bundle->'procedures') is distinct from 'array' or jsonb_array_length(p_bundle->'procedures')>100
 or jsonb_typeof(p_bundle->'documents') is distinct from 'array' or jsonb_array_length(p_bundle->'documents')>100
 or jsonb_typeof(p_bundle->'account') is distinct from 'object' then raise exception 'Documentos de consulta inválidos' using errcode='22023'; end if;
 select jsonb_build_object('code',pat.code,'name',pr.name,'document',pr.document_number,'birthDate',pr.birth_date,'profile',pr.physiological_profile) into snap
 from faber_private.patients pat join lateral(select * from faber_private.patient_profile_versions where patient_id=pat.id order by revision desc limit 1) pr on true where pat.id=p_patient;
 for j in select value from jsonb_array_elements(p_bundle->'orders') loop
  if jsonb_typeof(j) is distinct from 'object' or j->>'visitId' is distinct from p_encounter::text or nullif(trim(j->>'reason'),'') is null or length(j->>'reason')>30000
   or jsonb_typeof(j->'diagnoses') is distinct from 'array' or jsonb_array_length(j->'diagnoses') not between 1 and 100
   or jsonb_typeof(j->'studies') is distinct from 'array' or jsonb_array_length(j->'studies') not between 1 and 100 then raise exception 'Orden inválida' using errcode='22023'; end if;
  oid:=(j->>'id')::uuid;
  category:=case j->>'category' when 'Laboratorio' then 'lab' when 'Imagenología' then 'imaging' when 'Ecografía' then 'ultrasound' when 'Otros estudios' then 'other' end;
  if oid is null or category is null then raise exception 'Orden inválida' using errcode='22023'; end if;
  for item in select value from jsonb_array_elements(j->'diagnoses') loop
   if coalesce(item->>'code','') !~ '^[A-Z][0-9]{2}(\.[A-Z0-9]{1,2})?$' or nullif(trim(item->>'label'),'') is null then raise exception 'Diagnóstico inválido' using errcode='22023'; end if;
  end loop;
  for item in select value from jsonb_array_elements(j->'studies') loop
   if jsonb_typeof(item) is distinct from 'object' or nullif(trim(item->>'type'),'') is null then raise exception 'Estudio inválido' using errcode='22023'; end if;
  end loop;
  if exists(select 1 from faber_private.encounter_orders_v2 where id=oid and encounter_id<>p_encounter) then raise exception 'Orden no disponible' using errcode='42501'; end if;
  insert into faber_private.encounter_orders_v2(id,encounter_id,created_by,ordered_on,category,patient_snapshot,clinician_snapshot,diagnoses,reason,studies,notes)
  values(oid,p_encounter,p_actor,(j->>'date')::date,category,snap,jsonb_build_object('clinician_uid',p_actor,'draft',true),j->'diagnoses',j->>'reason',j->'studies',coalesce(j->>'note','')) on conflict(id) do nothing;
 end loop;
 for j in select value from jsonb_array_elements(p_bundle->'procedures') loop
  oid:=(j->>'id')::uuid;qty:=(j->>'qty')::integer;
  if oid is null or j->>'visitId' is distinct from p_encounter::text or nullif(trim(j->>'service'),'') is null or qty is null or qty not between 1 and 100 then raise exception 'Tratamiento inválido' using errcode='22023'; end if;
  if exists(select 1 from faber_private.encounter_procedures_v2 where id=oid and encounter_id<>p_encounter) then raise exception 'Tratamiento no disponible' using errcode='42501'; end if;
  insert into faber_private.encounter_procedures_v2(id,encounter_id,selected_by,service,zone,quantity)
  values(oid,p_encounter,p_actor,j->>'service',coalesce(j->>'zone',''),qty) on conflict(id) do nothing;
 end loop;
 for j in select value from jsonb_array_elements(p_bundle->'documents') loop
  oid:=(j->>'id')::uuid;
  kind:=case j->>'kind' when 'recetas' then 'prescription' when 'certificados' then 'certificate' when 'interconsultas' then 'referral' when 'documentos' then 'document' when 'agenda' then 'document' end;
  if oid is null or kind is null or j->>'visitId' is distinct from p_encounter::text or nullif(trim(j->>'title'),'') is null or coalesce(j->>'status','') not in ('Borrador','Pendiente','Revisado') then raise exception 'Documento inválido' using errcode='22023'; end if;
  if exists(select 1 from faber_private.encounter_documents_v2 where id=oid and encounter_id<>p_encounter) then raise exception 'Documento no disponible' using errcode='42501'; end if;
  insert into faber_private.encounter_documents_v2(id,encounter_id,kind,document_date,created_by,content)
  values(oid,p_encounter,kind,(j->>'date')::date,p_actor,jsonb_build_object('kind',j->>'kind','title',j->>'title','notes',coalesce(j->>'notes',''),'status',j->>'status')) on conflict(id) do nothing;
 end loop;
 j:=p_bundle->'account';lines:=j->'lines';pct:=(j->>'discount')::numeric;
 if jsonb_typeof(lines) is distinct from 'array' or jsonb_array_length(lines)>200 or pct is null or pct<0 or pct>100 or round(pct,2)<>pct or jsonb_typeof(j->'showDiscount') is distinct from 'boolean' then raise exception 'Cuenta inválida' using errcode='22023'; end if;
 for item in select value from jsonb_array_elements(lines) loop
  if jsonb_typeof(item) is distinct from 'object' or nullif(trim(item->>'service'),'') is null or jsonb_typeof(item->'qty') is distinct from 'number' or not (item ? 'unit') then raise exception 'Ítem inválido' using errcode='22023'; end if;
  qty:=(item->>'qty')::integer;
  if qty not between 1 and 10000 or (item->>'qty')::numeric<>qty then raise exception 'Cantidad inválida' using errcode='22023'; end if;
  if item->'unit'<>'null'::jsonb then
   if jsonb_typeof(item->'unit') is distinct from 'number' then raise exception 'Precio inválido' using errcode='22023'; end if;
   unit_value:=(item->>'unit')::numeric;
   if unit_value<0 or unit_value>100000000 or trunc(unit_value)<>unit_value then raise exception 'Precio inválido' using errcode='22023'; end if;
  end if;
 end loop;
 insert into faber_private.encounter_account_revisions_v2(encounter_id,revision,created_by,lines,discount_pct,show_discount)
 values(p_encounter,p_revision,p_actor,lines,pct,(j->>'showDiscount')::boolean);
end $$;
revoke all on function faber_private.encounter_save_artifacts_v3(uuid,uuid,uuid,integer,jsonb) from public,anon,authenticated;

create or replace function faber_encounter_api_private.encounter_command_v3(p_action text,p_code text default null,p_payload jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); staff faber_private.encounter_staff%rowtype; p uuid; e faber_private.encounters_v2%rowtype;
 v jsonb; d jsonb; out jsonb; n integer; expected integer; eid uuid; profile_id uuid; actor_role text;
 email_value text; member uuid; key text; val jsonb; a uuid; dt date;
begin
 if not coalesce(faber_private.session_is_live(false),false) then raise exception 'No autorizado' using errcode='42501'; end if;
 if p_action is null or p_action not in ('staff_status','staff_list','staff_add','staff_revoke','staff_assign','staff_unassign','staff_queue','status','enable','load','save','close','vitals') then raise exception 'Operación inválida' using errcode='22023'; end if;
 if p_code is not null and length(p_code)>120 then raise exception 'Operación inválida' using errcode='22023'; end if;
 if p_payload is null or jsonb_typeof(p_payload) is distinct from 'object' or pg_column_size(p_payload)>262144 then raise exception 'Operación inválida' using errcode='22023'; end if;
 select * into staff from faber_private.encounter_staff where uid=u and revoked_at is null;
 if p_action='staff_status' then
  if staff.uid is null then return jsonb_build_object('status','not_staff'); end if;
  return jsonb_build_object('status','active','role',case when faber_private.session_is_live(true) then 'staff' else 'staff_mfa_required' end,'staff_role',staff.role);
 end if;
 if not coalesce(faber_private.session_is_live(true),false) then raise exception 'No autorizado' using errcode='42501'; end if;
 if faber_private.is_doctor() then actor_role:='doctor';
 elsif staff.uid is not null then actor_role:=staff.role;
 else raise exception 'No autorizado' using errcode='42501'; end if;

 -- Staff management: confirmed accounts only, no change to patient/doctor roles.
 -- A doctor may manage only their own staff; adding does not grant a patient assignment.
 if p_action in ('staff_list','staff_add','staff_revoke') then
  if actor_role<>'doctor' then raise exception 'No autorizado' using errcode='42501'; end if;
  if p_action='staff_add' then
   email_value:=lower(trim(p_payload->>'email'));
   if email_value is null or length(email_value)>254 or email_value !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' or coalesce(p_payload->>'role','') not in ('nurse','assistant') or p_payload->'confirm' is distinct from 'true'::jsonb then raise exception 'Solicitud inválida' using errcode='22023'; end if;
   select au.id into member from auth.users au where lower(au.email)=email_value and au.email_confirmed_at is not null and coalesce(au.is_anonymous,false)=false and (au.banned_until is null or au.banned_until<=now())
   and not exists(select 1 from faber_private.clinicians c where c.uid=au.id)
   and not exists(select 1 from faber_private.patients pat where pat.owner_uid=au.id)
   and not exists(select 1 from faber_private.account_registration r where r.owner_uid=au.id);
   if member is null then raise exception 'Cuenta no disponible' using errcode='42501'; end if;
   insert into faber_private.encounter_staff(uid,clinician_uid,role) values(member,u,p_payload->>'role')
   on conflict(uid) do update set role=excluded.role,enabled_at=now(),revoked_at=null where faber_private.encounter_staff.clinician_uid=u;
   if not found then raise exception 'Cuenta no disponible' using errcode='42501'; end if;
   insert into faber_private.audit(actor,action,object_id) values(u,'encounter_staff_add_v3',member);
  elsif p_action='staff_revoke' then
   member:=(p_payload->>'uid')::uuid;
   update faber_private.encounter_staff set revoked_at=now() where uid=member and clinician_uid=u and revoked_at is null;
   if not found then raise exception 'No autorizado' using errcode='42501'; end if;
   update faber_private.encounter_staff_assignments set revoked_at=now() where staff_uid=member and clinician_uid=u and revoked_at is null;
   insert into faber_private.audit(actor,action,object_id) values(u,'encounter_staff_revoke_v3',member);
  end if;
  select coalesce(jsonb_agg(jsonb_build_object('uid',s.uid,'email',au.email,'role',s.role,'active',s.revoked_at is null) order by au.email),'[]') into out from faber_private.encounter_staff s join auth.users au on au.id=s.uid where s.clinician_uid=u;
  return jsonb_build_object('staff',out);
 end if;

 -- Nurse/assistant sees only assigned, currently open synthetic visits, never
 -- medical reason, anamnesis, diagnostic, prices, files, or other patients.
 if p_action='staff_queue' then
  if actor_role not in ('nurse','assistant') then raise exception 'No autorizado' using errcode='42501'; end if;
  select coalesce(jsonb_agg(to_jsonb(q) order by q.visit_date desc),'[]') into out from (
   select en.id,pat.code,pr.name,en.visit_date
   from faber_private.encounter_staff_assignments a1
   join faber_private.encounters_v2 en on en.patient_id=a1.patient_id and en.clinician_uid=a1.clinician_uid and en.status in ('draft','reviewed')
   join faber_private.encounter_pilot_patients ep on ep.patient_id=en.patient_id
   join faber_private.patients pat on pat.id=en.patient_id
   join faber_private.care_assignments ca on ca.patient_id=en.patient_id and ca.clinician_uid=en.clinician_uid and ca.revoked_at is null
   join lateral(select name from faber_private.patient_profile_versions where patient_id=pat.id order by revision desc limit 1) pr on true
   where a1.staff_uid=u and a1.revoked_at is null and a1.clinician_uid=staff.clinician_uid and faber_private.encounter_demo_patient_v3(pat.code)=pat.id
   order by en.visit_date desc limit 50
  ) q;
  insert into faber_private.audit(actor,action,object_id) values(u,'encounter_staff_queue_v3',u);
  return jsonb_build_object('visits',out);
 end if;

 p:=faber_private.encounter_demo_patient_v3(p_code);
 if p is null then raise exception 'No autorizado' using errcode='42501'; end if;
 if actor_role='doctor' then
  if not coalesce(faber_private.can_treat(p),false) then raise exception 'No autorizado' using errcode='42501'; end if;
 else
  if p_action<>'vitals' or not exists(
   select 1 from faber_private.encounter_staff_assignments a1 join faber_private.care_assignments ca on ca.patient_id=a1.patient_id and ca.clinician_uid=a1.clinician_uid and ca.revoked_at is null
   where a1.patient_id=p and a1.staff_uid=u and a1.clinician_uid=staff.clinician_uid and a1.revoked_at is null
  ) then raise exception 'No autorizado' using errcode='42501'; end if;
 end if;

 if p_action='status' then
  return jsonb_build_object('enabled',exists(select 1 from faber_private.encounter_pilot_patients where patient_id=p));
 elsif p_action='enable' then
  if actor_role<>'doctor' or p_payload->'confirm' is distinct from 'true'::jsonb then raise exception 'No autorizado' using errcode='42501'; end if;
  insert into faber_private.encounter_pilot_patients(patient_id,approved_by) values(p,u) on conflict(patient_id) do nothing;
  insert into faber_private.audit(actor,action,object_id) values(u,'encounter_pilot_enable_v3',p);
  return jsonb_build_object('enabled',true);
 end if;
 if not exists(select 1 from faber_private.encounter_pilot_patients where patient_id=p) then raise exception 'No autorizado' using errcode='42501'; end if;

 if p_action in ('staff_assign','staff_unassign') then
  if actor_role<>'doctor' then raise exception 'No autorizado' using errcode='42501'; end if;
  member:=(p_payload->>'uid')::uuid;
  if not exists(select 1 from faber_private.encounter_staff where uid=member and clinician_uid=u and revoked_at is null) then raise exception 'No autorizado' using errcode='42501'; end if;
  if p_action='staff_assign' then
   insert into faber_private.encounter_staff_assignments(patient_id,staff_uid,clinician_uid) values(p,member,u) on conflict(patient_id,staff_uid) do update set revoked_at=null,assigned_at=now() where faber_private.encounter_staff_assignments.clinician_uid=u;
  else
   update faber_private.encounter_staff_assignments set revoked_at=now() where patient_id=p and staff_uid=member and clinician_uid=u and revoked_at is null;
  end if;
  insert into faber_private.audit(actor,action,object_id) values(u,'encounter_'||p_action||'_v3',p);
 end if;

 if p_action in ('load','staff_assign','staff_unassign') then
  if actor_role<>'doctor' then raise exception 'No autorizado' using errcode='42501'; end if;
  select coalesce(jsonb_agg(to_jsonb(q) order by q.visit_date desc,q.created_at desc),'[]') into out from (
   select en.id,en.visit_date,en.created_at,en.status,
    (select jsonb_build_object('revision',r.revision,'saved_at',r.entered_at,'reason',r.reason,'evolution',r.evolution,'additional',r.additional_antecedents,'general',r.general_exam,'systemExam',r.system_exam,'diagnoses',r.diagnoses,'plan',r.plan,'follow',r.next_control) from faber_private.encounter_revisions_v2 r where r.encounter_id=en.id order by r.revision desc limit 1) as latest,
    (select coalesce(jsonb_agg(jsonb_build_object('id',vi.id,'at',vi.measured_at,'values',vi.readings,'by',coalesce(s2.role,'doctor')) order by vi.measured_at),'[]') from faber_private.encounter_vitals_v2 vi left join faber_private.encounter_staff s2 on s2.uid=vi.recorded_by where vi.encounter_id=en.id) as vitals,
    (select coalesce(jsonb_agg(jsonb_build_object('id',o.id,'visitId',en.id,'date',o.ordered_on,'category',case o.category when 'lab' then 'Laboratorio' when 'imaging' then 'Imagenología' when 'ultrasound' then 'Ecografía' else 'Otros estudios' end,'diagnoses',o.diagnoses,'reason',o.reason,'studies',o.studies,'note',o.notes) order by o.created_at),'[]') from faber_private.encounter_orders_v2 o where o.encounter_id=en.id) as orders,
    (select coalesce(jsonb_agg(jsonb_build_object('id',t.id,'visitId',en.id,'service',t.service,'zone',t.zone,'qty',t.quantity,'at',t.selected_at) order by t.selected_at),'[]') from faber_private.encounter_procedures_v2 t where t.encounter_id=en.id) as procedures,
    (select coalesce(jsonb_agg(jsonb_build_object('id',d.id,'visitId',en.id,'kind',d.content->>'kind','title',d.content->>'title','notes',d.content->>'notes','status',d.content->>'status','date',d.document_date) order by d.created_at),'[]') from faber_private.encounter_documents_v2 d where d.encounter_id=en.id) as documents,
    (select jsonb_build_object('lines',a2.lines,'discount',a2.discount_pct,'showDiscount',a2.show_discount) from faber_private.encounter_account_revisions_v2 a2 where a2.encounter_id=en.id order by a2.revision desc limit 1) as account
   from faber_private.encounters_v2 en where en.patient_id=p and en.clinician_uid=u order by en.visit_date desc,en.created_at desc limit 50
  ) q;
  insert into faber_private.audit(actor,action,object_id) values(u,'encounter_load_v3',p);
  return jsonb_build_object('visits',out,'assigned_staff',(select coalesce(jsonb_agg(staff_uid),'[]') from faber_private.encounter_staff_assignments where patient_id=p and clinician_uid=u and revoked_at is null));
 end if;

 eid:=(p_payload->>'id')::uuid;
 if eid is null then raise exception 'Consulta inválida' using errcode='22023'; end if;
 -- Serialize each doctor's patient operations against concurrent tabs.
 perform pg_advisory_xact_lock(hashtextextended(p::text||case when actor_role='doctor' then u::text else staff.clinician_uid::text end,0));
 select * into e from faber_private.encounters_v2 where id=eid and patient_id=p and clinician_uid=case when actor_role='doctor' then u else staff.clinician_uid end for update;

 if p_action='vitals' then
  if e.id is null or e.status not in ('draft','reviewed') then raise exception 'Consulta no disponible' using errcode='42501'; end if;
  v:=faber_private.encounter_readings_v3(p_payload->'values');
  insert into faber_private.encounter_vitals_v2(encounter_id,recorded_by,readings) values(eid,u,v) returning id into a;
  select jsonb_build_object('id',vi.id,'visitId',eid,'at',vi.measured_at,'values',vi.readings,'by',actor_role) into out from faber_private.encounter_vitals_v2 vi where vi.id=a;
  insert into faber_private.audit(actor,action,object_id) values(u,'encounter_vitals_v3',a);
  return out;
 end if;
 if actor_role<>'doctor' then raise exception 'No autorizado' using errcode='42501'; end if;
 if p_action='close' then
  if e.id is null or e.status not in ('draft','reviewed') then raise exception 'Consulta no disponible' using errcode='42501'; end if;
  expected:=coalesce((p_payload->>'expected')::integer,-1);
  select coalesce(max(revision),0) into n from faber_private.encounter_revisions_v2 where encounter_id=eid;
  if n<1 or expected<>n then return jsonb_build_object('status','conflict','revision',n); end if;
  update faber_private.encounters_v2 set status='closed' where id=eid;
  insert into faber_private.audit(actor,action,object_id) values(u,'encounter_close_v3',eid);
  return jsonb_build_object('status','closed');
 end if;
 if p_action<>'save' then raise exception 'Operación inválida' using errcode='22023'; end if;

 v:=p_payload->'visit';
 if jsonb_typeof(v) is distinct from 'object' or v->>'id' is distinct from eid::text or nullif(trim(v->>'reason'),'') is null
  or length(v->>'reason')>12000 or length(coalesce(v->>'evolution',''))>30000
  or jsonb_typeof(v->'systemExam') is distinct from 'object' or jsonb_typeof(v->'diagnoses') is distinct from 'array'
  or jsonb_array_length(v->'diagnoses')>100 then raise exception 'Consulta inválida' using errcode='22023'; end if;
 for key,val in select j.key,j.value from jsonb_each(v) j loop
  if key not in ('id','date','reason','evolution','additional','general','systemExam','diagnoses','plan','follow','revision','savedAt') then raise exception 'Consulta inválida' using errcode='22023'; end if;
 end loop;
 for d in select value from jsonb_array_elements(v->'diagnoses') loop
  if jsonb_typeof(d) is distinct from 'object' or coalesce(d->>'code','') !~ '^[A-Z][0-9]{2}(\.[A-Z0-9]{1,2})?$' or nullif(trim(d->>'label'),'') is null or length(d->>'label')>500 then raise exception 'Diagnóstico inválido' using errcode='22023'; end if;
 end loop;
 expected:=coalesce((p_payload->>'expected')::integer,-1);
 if e.id is null then
  if expected<>0 or exists(select 1 from faber_private.encounters_v2 where id=eid) then raise exception 'Consulta no disponible' using errcode='42501'; end if;
  if exists(select 1 from faber_private.encounters_v2 where patient_id=p and clinician_uid=u and status in ('draft','reviewed')) then return jsonb_build_object('status','open_visit_exists'); end if;
  insert into faber_private.encounters_v2(id,patient_id,clinician_uid,visit_date) values(eid,p,u,(v->>'date')::date);
 elsif e.status not in ('draft','reviewed') then return jsonb_build_object('status','closed');
 end if;
 select coalesce(max(revision),0) into n from faber_private.encounter_revisions_v2 where encounter_id=eid;
 if expected<>n then return jsonb_build_object('status','conflict','revision',n); end if;
 select id into profile_id from faber_private.patient_profile_versions where patient_id=p order by revision desc limit 1;
 update faber_private.encounters_v2 set visit_date=(v->>'date')::date where id=eid;
 insert into faber_private.encounter_revisions_v2(encounter_id,revision,entered_by,profile_revision,reason,evolution,additional_antecedents,general_exam,system_exam,diagnoses,plan,next_control)
 values(eid,n+1,u,profile_id,v->>'reason',coalesce(v->>'evolution',''),coalesce(v->>'additional',''),coalesce(v->>'general',''),v->'systemExam',v->'diagnoses',coalesce(v->>'plan',''),nullif(v->>'follow','')::date);
 perform faber_private.encounter_save_artifacts_v3(eid,p,u,n+1,p_payload->'bundle');
 insert into faber_private.audit(actor,action,object_id) values(u,'encounter_save_v3',eid);
 return jsonb_build_object('status','saved','revision',n+1,'savedAt',now());
end $$;

commit;
