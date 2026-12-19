-- Synthetic fixtures contained in transaction. No fixture survives rollback.
begin;
insert into auth.users(id,email,email_confirmed_at,created_at,updated_at) values
 ('d3000000-0000-4000-8000-000000000001','doctor-v3-test@example.invalid',now(),now(),now()),
 ('d3000000-0000-4000-8000-000000000002','patient-v3-test@example.invalid',now(),now(),now()),
 ('d3000000-0000-4000-8000-000000000003','nurse-v3-test@example.invalid',now(),now(),now()),
 ('d3000000-0000-4000-8000-000000000004','other-v3-test@example.invalid',now(),now(),now());
insert into auth.sessions(id,user_id,aal,created_at,updated_at) values
 ('d3000000-0000-4000-9000-000000000001','d3000000-0000-4000-8000-000000000001','aal2',now(),now()),
 ('d3000000-0000-4000-9000-000000000002','d3000000-0000-4000-8000-000000000002','aal2',now(),now()),
 ('d3000000-0000-4000-9000-000000000003','d3000000-0000-4000-8000-000000000003','aal2',now(),now()),
 ('d3000000-0000-4000-9000-000000000004','d3000000-0000-4000-8000-000000000004','aal2',now(),now());
insert into faber_private.clinicians(uid) values('d3000000-0000-4000-8000-000000000001');
insert into faber_private.identity_verifiers(clinician_uid) values('d3000000-0000-4000-8000-000000000001');
insert into faber_private.patients(id,code,identity_digest,owner_uid) values ('d3000000-0000-4000-a000-000000000001','FAB-DEMO-SYNC3',decode(repeat('d3',32),'hex'),'d3000000-0000-4000-8000-000000000002');
insert into faber_private.identity_requests(owner_uid,identity_digest,reviewed_by,reviewed_at,patient_id) values ('d3000000-0000-4000-8000-000000000002',decode(repeat('d3',32),'hex'),'d3000000-0000-4000-8000-000000000001',now(),'d3000000-0000-4000-a000-000000000001');
insert into faber_private.portal_pilot_patients(patient_id) values('d3000000-0000-4000-a000-000000000001');
insert into faber_private.care_assignments(patient_id,clinician_uid) values('d3000000-0000-4000-a000-000000000001','d3000000-0000-4000-8000-000000000001');
insert into faber_private.patient_profile_versions(patient_id,revision,name,birth_date,document_kind,document_country,document_number,physiological_profile,anamnesis,consent_version,recorded_by) values('d3000000-0000-4000-a000-000000000001',1,'TEST DEMO','1980-05-14','CEDULA','EC','DEMOSYNC3','unknown','{}','portal-pilot-v1','d3000000-0000-4000-8000-000000000002');
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"d3000000-0000-4000-8000-000000000001","session_id":"d3000000-0000-4000-9000-000000000001","aal":"aal2","is_anonymous":false,"role":"authenticated"}',true);
do $$
declare r jsonb; eid text:='d3000000-0000-4000-b000-000000000001'; visit jsonb; bundle jsonb; denied boolean;
begin
 r:=public.faber_encounter_command_v3('status','FAB-DEMO-SYNC3'); if r->>'enabled'<>'false' then raise exception 'Expected pilot disabled'; end if;
 r:=public.faber_encounter_command_v3('enable','FAB-DEMO-SYNC3','{"confirm":true}'); if r->>'enabled'<>'true' then raise exception 'enable failed'; end if;
 visit:=jsonb_build_object('id',eid,'date','2026-12-19','reason','CONSULTA DEMO','evolution','EVOLUCION DEMO','additional','','general','','systemExam','{}'::jsonb,'diagnoses','[]'::jsonb,'plan','','follow','');
 bundle:=jsonb_build_object('orders',jsonb_build_array(jsonb_build_object('id','d3000000-0000-4000-c000-000000000001','visitId',eid,'date','2026-12-19','category','Imagenología','reason','DEMO','diagnoses',jsonb_build_array(jsonb_build_object('code','I10','label','DEMO')),'studies',jsonb_build_array(jsonb_build_object('type','TAC','region','Tórax')),'note','DEMO')),
 'procedures',jsonb_build_array(jsonb_build_object('id','d3000000-0000-4000-c000-000000000002','visitId',eid,'service','PRP','zone','Rodilla','qty',1)),
 'documents',jsonb_build_array(jsonb_build_object('id','d3000000-0000-4000-c000-000000000003','visitId',eid,'kind','certificados','title','DEMO','date','2026-12-19','notes','DEMO','status','Borrador')),
 'account',jsonb_build_object('lines',jsonb_build_array(jsonb_build_object('id','demo','service','Consulta','qty',1,'unit',4000)),'discount',5,'showDiscount',false));
 r:=public.faber_encounter_command_v3('save','FAB-DEMO-SYNC3',jsonb_build_object('id',eid,'expected',0,'visit',visit,'bundle',bundle)); if r->>'status'<>'saved' or r->>'revision'<>'1' then raise exception 'save failed'; end if;
 r:=public.faber_encounter_command_v3('save','FAB-DEMO-SYNC3',jsonb_build_object('id',eid,'expected',0,'visit',visit)); if r->>'status'<>'conflict' then raise exception 'concurrency failed'; end if;
 r:=public.faber_encounter_command_v3('staff_add',null,'{"email":"nurse-v3-test@example.invalid","role":"nurse","confirm":true}'); if jsonb_array_length(r->'staff')<>1 then raise exception 'staff add failed'; end if;
 r:=public.faber_encounter_command_v3('staff_assign','FAB-DEMO-SYNC3','{"uid":"d3000000-0000-4000-8000-000000000003"}');
 if jsonb_array_length(r->'assigned_staff')<>1 then raise exception 'assignment failed'; end if;
 perform set_config('request.jwt.claims','{"sub":"d3000000-0000-4000-8000-000000000003","session_id":"d3000000-0000-4000-9000-000000000003","aal":"aal1","is_anonymous":false,"role":"authenticated"}',true);
 r:=public.faber_encounter_command_v3('staff_status'); if r->>'role'<>'staff_mfa_required' then raise exception 'mfa gate failed'; end if;
 denied:=false; begin perform public.faber_encounter_command_v3('staff_queue'); exception when insufficient_privilege then denied:=true; end; if not denied then raise exception 'MFA bypass'; end if;
 perform set_config('request.jwt.claims','{"sub":"d3000000-0000-4000-8000-000000000003","session_id":"d3000000-0000-4000-9000-000000000003","aal":"aal2","is_anonymous":false,"role":"authenticated"}',true);
 r:=public.faber_encounter_command_v3('staff_queue'); if jsonb_array_length(r->'visits')<>1 or (r->'visits'->0) ? 'reason' then raise exception 'queue failed'; end if;
 denied:=false; begin perform public.faber_encounter_command_v3('load','FAB-DEMO-SYNC3'); exception when insufficient_privilege then denied:=true; end; if not denied then raise exception 'Nurse history bypass'; end if;
 r:=public.faber_encounter_command_v3('vitals','FAB-DEMO-SYNC3',jsonb_build_object('id',eid,'values',jsonb_build_object('systolic',120,'diastolic',80))); if r->>'by'<>'nurse' then raise exception 'vitals failed'; end if;
 perform set_config('request.jwt.claims','{"sub":"d3000000-0000-4000-8000-000000000004","session_id":"d3000000-0000-4000-9000-000000000004","aal":"aal2","is_anonymous":false,"role":"authenticated"}',true);
 denied:=false; begin perform public.faber_encounter_command_v3('vitals','FAB-DEMO-SYNC3',jsonb_build_object('id',eid,'values',jsonb_build_object('systolic',100))); exception when insufficient_privilege then denied:=true; end; if not denied then raise exception 'Other user access bypass'; end if;
 perform set_config('request.jwt.claims','{"sub":"d3000000-0000-4000-8000-000000000002","session_id":"d3000000-0000-4000-9000-000000000002","aal":"aal2","is_anonymous":false,"role":"authenticated"}',true);
 denied:=false; begin perform public.faber_encounter_command_v3('load','FAB-DEMO-SYNC3'); exception when insufficient_privilege then denied:=true; end; if not denied then raise exception 'Patient history bypass'; end if;
 perform set_config('request.jwt.claims','{"sub":"d3000000-0000-4000-8000-000000000001","session_id":"d3000000-0000-4000-9000-000000000001","aal":"aal2","is_anonymous":false,"role":"authenticated"}',true);
 r:=public.faber_encounter_command_v3('load','FAB-DEMO-SYNC3'); if r->'visits'->0->'vitals'->0->'values'->>'systolic'<>'120' then raise exception 'vitals not visible to doctor'; end if;
 if jsonb_array_length(r->'visits'->0->'orders')<>1 or jsonb_array_length(r->'visits'->0->'procedures')<>1 or jsonb_array_length(r->'visits'->0->'documents')<>1 or r->'visits'->0->'account'->>'discount'<>'5.00' then raise exception 'artifacts missing'; end if;
 denied:=false; begin perform public.faber_encounter_command_v3('save','FAB-DEMO-SYNC3',jsonb_build_object('id',eid,'expected',1,'visit',visit,'bundle',jsonb_set(bundle,'{account,discount}','101'::jsonb))); exception when invalid_parameter_value then denied:=true; end; if not denied then raise exception 'invalid account accepted'; end if;
 r:=public.faber_encounter_command_v3('load','FAB-DEMO-SYNC3'); if r->'visits'->0->'latest'->>'revision'<>'1' then raise exception 'failed transaction committed'; end if;
 r:=public.faber_encounter_command_v3('close','FAB-DEMO-SYNC3',jsonb_build_object('id',eid,'expected',1)); if r->>'status'<>'closed' then raise exception 'close failed'; end if;
 r:=public.faber_encounter_command_v3('staff_revoke',null,'{"uid":"d3000000-0000-4000-8000-000000000003"}');
 perform set_config('request.jwt.claims','{"sub":"d3000000-0000-4000-8000-000000000003","session_id":"d3000000-0000-4000-9000-000000000003","aal":"aal2","is_anonymous":false,"role":"authenticated"}',true);
 denied:=false; begin perform public.faber_encounter_command_v3('staff_queue'); exception when insufficient_privilege then denied:=true; end; if not denied then raise exception 'revoked staff bypass'; end if;
end $$;
reset role;
rollback;
select 'PASS: synthetic doctor, staff, MFA, revision conflicts, unauthorized users, vitals, orders, account, atomic rollback, revoke; rollback complete' as result;
