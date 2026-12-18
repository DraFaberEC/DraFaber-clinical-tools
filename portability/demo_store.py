#!/usr/bin/env python3
"""Offline, synthetic-only reference store for verifying portability across databases.
Not an authentication service, clinical backend or replacement for encrypted backups."""
import argparse, base64, datetime as dt, hashlib, json, pathlib, sqlite3, uuid

SECTIONS=set('consultas tratamientos interconsultas imagenes ecografia documentos agenda recetas certificados consentimientos protocolos costos administracion'.split())
PATIENT={"code":"FAB-DEMO-WORKSPACE","name":"PACIENTE DEMO","birth_date":"1980-05-14","gender":"Femenino"}
MIMES={'application/pdf','image/jpeg','image/png','image/webp'}
MAX_FILE=2*1024*1024; MAX_TOTAL=12*1024*1024
SCHEMA="""
PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS record (
 id TEXT PRIMARY KEY, section TEXT NOT NULL, created_at TEXT NOT NULL,
 state TEXT NOT NULL CHECK(state IN ('active','void')), revision INTEGER NOT NULL CHECK(revision>0),
 previous_id TEXT REFERENCES record(id), fields_json TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS attachment (
 record_id TEXT NOT NULL REFERENCES record(id), sequence INTEGER NOT NULL,
 name TEXT NOT NULL, mime TEXT NOT NULL, size INTEGER NOT NULL CHECK(size>0), sha256 TEXT NOT NULL,
 content BLOB NOT NULL, PRIMARY KEY(record_id,sequence)
);
"""
def check_package(pkg):
 if not isinstance(pkg,dict) or pkg.get('format')!='faber-clinical-demo' or pkg.get('version')!=1 or pkg.get('synthetic') is not True or pkg.get('patient',{}).get('code')!=PATIENT['code']:raise ValueError('Solo paquetes ficticios Faber v1.')
 rows=pkg.get('records')
 if not isinstance(rows,list) or len(rows)>500:raise ValueError('Registros inválidos.')
 ids={};total=0
 for row in rows:
  rid=row['id'];uuid.UUID(rid)
  if rid in ids or row['section'] not in SECTIONS or row['state'] not in {'active','void'} or type(row['revision']) is not int or not 1<=row['revision']<=500:raise ValueError('Registro inválido.')
  dt.datetime.fromisoformat(row['createdAt'].replace('Z','+00:00'))
  fields=row['fields']
  if not isinstance(fields,dict) or len(fields)>30 or not isinstance(fields.get('date'),str) or dt.date.fromisoformat(fields['date']).isoformat()!=fields['date']:raise ValueError('Campos inválidos.')
  for k,v in fields.items():
   if k=='attachments':continue
   if not isinstance(v,str) or len(v)>5000:raise ValueError('Campo inválido.')
  attachments=fields.get('attachments',[])
  if not isinstance(attachments,list) or len(attachments)>4:raise ValueError('Adjuntos inválidos.')
  for a in attachments:
   name,mime,size,data=a['name'],a['type'],a['size'],a['data']
   if not isinstance(name,str) or not 1<=len(name)<=180 or mime not in MIMES or type(size) is not int or not 0<size<=MAX_FILE or not data.startswith('data:'+mime+';base64,'):raise ValueError('Adjunto inválido.')
   raw=base64.b64decode(data.split(',',1)[1],validate=True)
   if len(raw)!=size:raise ValueError('Tamaño del adjunto incoherente.')
   total+=size
  ids[rid]=row
 if total>MAX_TOTAL:raise ValueError('Límite total de adjuntos superado.')
 for row in rows:
  rev,prior=row['revision'],row['previousId']
  if rev==1 and prior is not None:raise ValueError('Versión inicial inválida.')
  if rev>1:
   prev=ids.get(prior)
   if not prev or prev['section']!=row['section'] or prev['revision']!=rev-1 or prev['state']!='void':raise ValueError('Historial incompleto.')
 return rows

def import_demo(pkg,db_path):
 rows=check_package(pkg)
 db_path=pathlib.Path(db_path)
 if db_path.exists():raise FileExistsError('Use un destino nuevo; no se reemplaza una base existente.')
 # Atomic, fail-closed filesystem creation. Only a DEMO, not an encrypted clinical database.
 with db_path.open('xb'):pass
 try:
  with sqlite3.connect(db_path) as db:
   db.executescript(SCHEMA)
   for row in sorted(rows,key=lambda r:r['revision']):
    fields=dict(row['fields']);files=fields.pop('attachments',None)
    if files is not None:fields['attachments']=[]
    db.execute('INSERT INTO record VALUES (?,?,?,?,?,?,?)',(row['id'],row['section'],row['createdAt'],row['state'],row['revision'],row['previousId'],json.dumps(fields,ensure_ascii=False)))
    for seq,a in enumerate(files or []):
     raw=base64.b64decode(a['data'].split(',',1)[1],validate=True)
     db.execute('INSERT INTO attachment VALUES (?,?,?,?,?,?,?)',(row['id'],seq,a['name'],a['type'],a['size'],hashlib.sha256(raw).hexdigest(),raw))
   if db.execute('PRAGMA foreign_key_check').fetchall():raise ValueError('Integridad referencial inválida.')
 except BaseException:
  db_path.unlink(missing_ok=True);raise

def export_demo(db_path):
 db_path=pathlib.Path(db_path).resolve()
 if not db_path.is_file():raise FileNotFoundError(db_path)
 records=[]
 with sqlite3.connect(db_path.as_uri()+'?mode=ro',uri=True) as db:
  if db.execute('PRAGMA integrity_check').fetchone()!=('ok',):raise ValueError('Base de prueba dañada.')
  for rid,section,created,state,revision,previous,raw in db.execute('SELECT id,section,created_at,state,revision,previous_id,fields_json FROM record ORDER BY rowid'):
   fields=json.loads(raw)
   for name,mime,size,sha,blob in db.execute('SELECT name,mime,size,sha256,content FROM attachment WHERE record_id=? ORDER BY sequence',(rid,)):
    if len(blob)!=size or hashlib.sha256(blob).hexdigest()!=sha:raise ValueError('Integridad del adjunto inválida.')
    fields.setdefault('attachments',[]).append({'name':name,'type':mime,'size':size,'data':'data:'+mime+';base64,'+base64.b64encode(blob).decode('ascii')})
   records.append({'id':rid,'section':section,'createdAt':created,'state':state,'revision':revision,'previousId':previous,'fields':fields})
 pkg={'format':'faber-clinical-demo','version':1,'synthetic':True,'patient':PATIENT,'records':records,'exportedAt':dt.datetime.now(dt.timezone.utc).isoformat()}
 check_package(pkg)
 return pkg

def main():
 p=argparse.ArgumentParser(description=__doc__);sub=p.add_subparsers(dest='command',required=True)
 a=sub.add_parser('import');a.add_argument('json_file',type=pathlib.Path);a.add_argument('database',type=pathlib.Path)
 b=sub.add_parser('export');b.add_argument('database',type=pathlib.Path);b.add_argument('json_file',type=pathlib.Path)
 args=p.parse_args()
 if args.command=='import':
  if args.json_file.stat().st_size>24*1024*1024:raise ValueError('Archivo demasiado grande.')
  import_demo(json.loads(args.json_file.read_text(encoding='utf-8')),args.database)
 else:
  data=export_demo(args.database)
  with args.json_file.open('x',encoding='utf-8') as output:json.dump(data,output,ensure_ascii=False,indent=2)
 print('Operación DEMO verificada.')
if __name__=='__main__':main()
