#!/usr/bin/env python3
"""Build Faber Clinical and its approved applications for an HTTPS hosting.
No DB dump, credentials, health data, or network requests are performed."""
import argparse, base64, hashlib, json, pathlib, re, shutil, tempfile, zipfile
from urllib.parse import urlsplit

P=pathlib.Path
ORIGINAL_HOST='https://drafaberec.github.io'
ORIGINAL_API='https://dbwjwmbfhrxnnbvcpaum.supabase.co'
ORIGINAL_KEY='sb_publishable_hVvh0EBzAgKvxs4wDespzA_6nCNcjrx'
CLINICAL='DraFaber-clinical-tools'
MODULES={
 'faber-lab': ['faber-lab-v12-integration.html','faber-clinical-config.js'],
 'faber-bioage': ['faber-phenoage-v07-integration.html'],
 'faber-bodytrack': ['faber-bodytrack-v12-integration.html'],
}
CLINICAL_REQUIRED=['index.html','clinical.html','acceso-clinical.html','clinical-access-20261214-v9.js',
 'clinical-portal-v1.css','faber-lab-report-v1.css','longeva.html','identity.html',
 'lib/session-bridge-v1.js','lib/clinical-bridge-v1.js','lib/form-context-pilot-v1.js','lib/clinical-workspace-v1.js','lib/clinical-encounter-v2.js','lib/clinical-print-brand-v1.js','clinical-encounter-v2.css']
ALLOWED={'.html','.js','.mjs','.css','.png','.jpg','.jpeg','.webp','.svg','.woff','.woff2','.ico'}

def valid_https(url,with_path):
 u=urlsplit(url)
 if u.scheme!='https' or not u.hostname or u.username or u.password or u.query or u.fragment or (not with_path and u.path not in ('','/')): raise ValueError('Use una URL HTTPS válida, sin credenciales, consultas ni fragmentos.')
 if any(x in ('.','..') for x in u.path.split('/')) or not re.fullmatch(r'[A-Za-z0-9/_\-.]*',u.path): raise ValueError('Ruta de hosting no válida.')
 return url.rstrip('/')

def validate_key(key):
 if re.fullmatch(r'sb_publishable_[A-Za-z0-9_-]{8,200}',key):return key
 # Legacy self-hosted anonymous JWT only. Never accept service_role or secret keys.
 try:
  parts=key.split('.'); assert len(parts)==3
  payload=json.loads(base64.urlsafe_b64decode(parts[1]+'='*((-len(parts[1]))%4)))
  if payload.get('role')=='anon':return key
 except Exception:pass
 raise ValueError('Solo clave pública publishable o JWT anon; nunca service_role, secret o contraseñas.')

def build(sources, destination, base, api, key):
 base=valid_https(base,True); api=valid_https(api,False);key=validate_key(key)
 origin='{0.scheme}://{0.netloc}'.format(urlsplit(base))
 destination=P(destination).resolve()
 if destination.exists():raise ValueError('El destino ya existe. Usa una carpeta nueva.')
 destination.parent.mkdir(parents=True,exist_ok=True)
 swaps=[(f'{ORIGINAL_HOST}/{CLINICAL}',base)]
 for slug in MODULES:swaps.append((f'{ORIGINAL_HOST}/{slug}',f'{base}/apps/{slug}'))
 swaps.extend([(ORIGINAL_HOST,origin),(ORIGINAL_API,api),(ORIGINAL_KEY,key)])
 def copy(source, target):
  if not source.is_file() or source.is_symlink():raise FileNotFoundError(source)
  target.parent.mkdir(parents=True,exist_ok=True)
  if source.suffix.lower() in {'.html','.js','.css'}:
   data=source.read_text(encoding='utf-8')
   for old,new in swaps:data=data.replace(old,new)
   target.write_text(data,encoding='utf-8')
  else:shutil.copyfile(source,target)
 with tempfile.TemporaryDirectory(dir=destination.parent,prefix='.faber-build-') as tmp:
  staging=P(tmp)/'site';staging.mkdir()
  clinical=P(sources['clinical'])
  for name in CLINICAL_REQUIRED:
   if not (clinical/name).is_file():raise FileNotFoundError(clinical/name)
  # Only application source/assets, never .env, dumps, uploads, docs or test fixtures.
  for p in sorted(clinical.glob('*')):
   if p.is_file() and p.suffix.lower() in ALLOWED:copy(p,staging/p.name)
  for directory in ('lib','assets','data'):
   root=clinical/directory
   if root.is_dir():
    for p in sorted(root.rglob('*')):
     if p.is_file() and (p.suffix.lower() in ALLOWED or (directory=='data' and p.name=='cie10-catalog-v1.json') or (directory=='lib' and p.name=='PDFJS-LICENSE')) and not any(x.startswith('.') for x in p.relative_to(root).parts):copy(p,staging/p.relative_to(clinical))
  for slug,names in MODULES.items():
   src=P(sources[slug])
   for name in names:copy(src/name,staging/'apps'/slug/name)
   if (src/'LICENSE').is_file():copy(src/'LICENSE',staging/'apps'/slug/'LICENSE')
  # License is source attribution, not part of the UI.
  if (clinical/'LICENSE').is_file():copy(clinical/'LICENSE',staging/'LICENSE')
  for p in staging.rglob('*'):
   if p.is_file() and p.suffix in {'.html','.js','.css'}:
    s=p.read_text(encoding='utf-8')
    if ORIGINAL_HOST in s and origin!=ORIGINAL_HOST:raise ValueError(f'Referencia residual al hosting anterior: {p.relative_to(staging)}')
    if 'sb_secret_' in s or re.search(r'(?i)postgres(?:ql)?://[^\s]+:[^\s]+@',s):raise ValueError(f'Posible secreto en {p.relative_to(staging)}')
  manifest={'format':'faber-clinical-site','version':1,'publicBase':base,'apiBase':api,'syntheticOnly':True,'files':{}}
  for p in sorted(staging.rglob('*')):
   if p.is_file():manifest['files'][p.relative_to(staging).as_posix()]=hashlib.sha256(p.read_bytes()).hexdigest()
  (staging/'faber-manifest.json').write_text(json.dumps(manifest,indent=2,ensure_ascii=False),encoding='utf-8')
  staging.rename(destination)
 return manifest

def main():
 parser=argparse.ArgumentParser(description=__doc__)
 for key in ['clinical','faber-lab','faber-bioage','faber-bodytrack']:parser.add_argument('--'+key,required=True,type=P)
 parser.add_argument('--public-base',required=True,help='Ej. https://clinica.example.com/faber')
 parser.add_argument('--api-url',required=True,help='URL HTTPS del backend existente o migrado')
 parser.add_argument('--publishable-key',required=True,help='Clave pública, nunca una clave de servicio')
 parser.add_argument('--output',required=True,type=P)
 args=parser.parse_args();d=vars(args)
 sources={k:d[k.replace('-','_')] for k in ['clinical',*MODULES]}
 manifest=build(sources,args.output,args.public_base,args.api_url,args.publishable_key)
 print(f"Paquete creado: {args.output} · {len(manifest['files'])} archivos · SHA-256 en faber-manifest.json")
if __name__=='__main__':main()
