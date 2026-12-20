-- Faber Clinical: estructura de perfil profesional privado y datos personales extendidos.
-- No contiene cédulas, registros individuales ni semillas. En una nueva instalación configurar los perfiles mediante un proceso privado autorizado.
CREATE OR REPLACE FUNCTION public.faber_account_personal_save(p_expected_revision integer, p_identity_revision integer, p_personal jsonb, p_doc text, p_kind text, p_country text, p_confirm boolean, p_code text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid; rev integer; ir integer; c text; v jsonb; birth date; a record; max_len int;
begin
 u:=faber_private.account_identity_owner(p_code);
 if p_confirm is distinct from true or p_expected_revision is null or p_expected_revision<0 or p_identity_revision is null or p_identity_revision<0 then raise exception 'Confirmación requerida' using errcode='22023'; end if;
 if p_personal is null or jsonb_typeof(p_personal)<>'object' or octet_length(p_personal::text)>10000 or not(p_personal ?& array['first_names','last_names','birth_date','sex','gender','marital_status','phone','nationality','country','province','city','address','occupation','profession','emergency_name','emergency_relationship','emergency_phone']) or (p_personal-array['first_names','last_names','birth_date','sex','gender','marital_status','phone','nationality','country','province','city','address','occupation','profession','emergency_name','emergency_relationship','emergency_phone','employment_status','company','job','representative_applicable','representative_name','representative_document','representative_phone','representative_relationship','representative_employment_status','representative_company','representative_job'])<>'{}'::jsonb then raise exception 'Datos inválidos' using errcode='22023'; end if;
 for a in select key,value from jsonb_each(p_personal) loop
  max_len:=case when a.key='address' then 250 when a.key in ('phone','emergency_phone','representative_phone','representative_document') then 30 else 150 end;
  if jsonb_typeof(a.value)<>'string' or length(a.value#>>'{}')>max_len then raise exception 'Datos inválidos' using errcode='22023'; end if;
 end loop;
 if length(trim(p_personal->>'first_names'))<2 or length(trim(p_personal->>'last_names'))<2 or p_personal->>'birth_date' !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' or p_personal->>'sex' not in ('unknown','f','m','other') or p_personal->>'marital_status' not in ('unknown','single','married','union','divorced','widowed','separated','other') then raise exception 'Datos inválidos' using errcode='22023'; end if;
 if coalesce(p_personal->>'employment_status','unknown') not in ('unknown','employed','self_employed','not_working','student','retired','other') or coalesce(p_personal->>'representative_employment_status','unknown') not in ('unknown','employed','self_employed','not_working','student','retired','other') or coalesce(p_personal->>'representative_applicable','unknown') not in ('unknown','yes','no') then raise exception 'Datos laborales o representación inválidos' using errcode='22023'; end if;
 birth:=(p_personal->>'birth_date')::date;
 if birth>current_date or birth<current_date-interval '121 years' then raise exception 'Fecha inválida' using errcode='22023'; end if;
 perform pg_advisory_xact_lock(hashtextextended('identity-account:'||u::text,0));
 select coalesce(max(revision),0) into rev from faber_private.account_demographic_versions where owner_uid=u;
 select coalesce(max(revision),0) into ir from faber_private.account_identity_versions where owner_uid=u;
 if rev<>p_expected_revision or ir<>p_identity_revision then raise exception 'Ficha modificada; recargue antes de guardar' using errcode='40001'; end if;
 -- Retain new optional fields when a previous client saves an existing record.
 if rev>0 then select personal into v from faber_private.account_demographic_versions where owner_uid=u and revision=rev; p_personal:=coalesce(v,'{}'::jsonb)||p_personal; end if;
 if p_doc is not null then
  v:=public.faber_account_identity_save(ir,p_doc,p_kind,p_country,p_code);
  ir:=(v->>'revision')::int;
 elsif ir=0 then raise exception 'Documento requerido' using errcode='22023'; end if;
 select code into c from faber_private.account_registration where owner_uid=u;
 if c is null then
  select code into c from faber_private.patients where owner_uid=u;
  if c is null then c:='FAB-R-'||upper(encode(extensions.gen_random_bytes(16),'hex')); end if;
  insert into faber_private.account_registration(owner_uid,code) values(u,c);
 end if;
 insert into faber_private.account_demographic_versions(owner_uid,revision,personal,identity_revision,recorded_by) values(u,rev+1,p_personal,ir,auth.uid());
 insert into faber_private.audit(actor,action,object_id) values(auth.uid(),case when p_code is null then 'account_personal_self_saved' else 'account_personal_staff_saved' end,u);
 return public.faber_account_personal(p_code);
end; $function$
;

create table if not exists faber_private.clinician_certificate_profile (
 clinician_uid uuid primary key references faber_private.clinicians(uid) on delete cascade,
 full_name text not null check(length(full_name) between 3 and 200),
 document_number text not null check(document_number ~ '^[0-9]{10}$'),
 senescyt_primary text not null check(length(senescyt_primary) between 1 and 50),
 senescyt_secondary text not null default '' check(length(senescyt_secondary)<=50),
 msp_registration text not null default '' check(length(msp_registration)<=80),
 updated_at timestamptz not null default now()
);
alter table faber_private.clinician_certificate_profile enable row level security;
revoke all on table faber_private.clinician_certificate_profile from public, anon, authenticated;
create or replace function faber_encounter_api_private.clinician_certificate_profile_v1(p_msp text default null)
returns jsonb language plpgsql security definer set search_path='' as $fn$
declare u uuid:=auth.uid(); out jsonb;
begin
 if u is null or not coalesce(faber_private.is_doctor(),false) then raise exception 'No autorizado' using errcode='42501'; end if;
 if p_msp is not null then
  if length(trim(p_msp))>80 then raise exception 'Registro inválido' using errcode='22023'; end if;
  update faber_private.clinician_certificate_profile set msp_registration=trim(p_msp),updated_at=now() where clinician_uid=u;
  if not found then raise exception 'Perfil profesional no configurado' using errcode='22023'; end if;
  insert into faber_private.audit(actor,action,object_id) values(u,'clinician_certificate_profile_msp_updated',u);
 end if;
 select jsonb_build_object('fullName',full_name,'document',document_number,'senescytPrimary',senescyt_primary,'senescytSecondary',senescyt_secondary,'msp',msp_registration) into out from faber_private.clinician_certificate_profile where clinician_uid=u;
 return coalesce(out,'{}'::jsonb);
end $fn$;
revoke all on function faber_encounter_api_private.clinician_certificate_profile_v1(text) from public, anon, authenticated;
grant execute on function faber_encounter_api_private.clinician_certificate_profile_v1(text) to authenticated;
create or replace function public.faber_clinician_certificate_profile_v1(p_msp text default null)
returns jsonb language sql security invoker set search_path='' as $fn$
 select faber_encounter_api_private.clinician_certificate_profile_v1(p_msp)
$fn$;
revoke all on function public.faber_clinician_certificate_profile_v1(text) from public, anon, authenticated;
grant execute on function public.faber_clinician_certificate_profile_v1(text) to authenticated;
