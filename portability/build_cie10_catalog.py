#!/usr/bin/env python3
"""Build a local non-patient CIE-10 search index from the Mexican government open catalog.
Source is attributed in the output. No patient inputs, network calls or credentials."""
import argparse,csv,hashlib,io,json,pathlib,re,unicodedata

SOURCE="https://www.datos.gob.mx/es/dataset/catalogo_cie_10/resource/8e99b4f4-9b12-4e6a-9379-4bcb7a9cd69e"
DOWNLOAD="https://repodatos.atdt.gob.mx/api_update/hjm/catalogo_cie_10/catalogo_cie10.csv"
def normalize(s):
 return ''.join(c for c in unicodedata.normalize('NFKD',s.lower()) if not unicodedata.combining(c))
def build(raw, minimum=10000):
 text=None
 for enc in ('utf-8-sig','cp1252','latin1'):
  try:text=raw.decode(enc);break
  except UnicodeDecodeError:pass
 if text is None:raise ValueError('Encoding')
 dialect=csv.Sniffer().sniff(text[:12000],delimiters=',;\t|')
 rows=list(csv.reader(io.StringIO(text),dialect));headers=rows[0];names=[normalize(x).strip() for x in headers]
 idx_code=next((i for i,h in enumerate(names) if h in ('cie10','cie_10','cie-10','codigo','clave','code','cve_cie10','clave_cie10','codigo_cie10')),None)
 idx_name=next((i for i,h in enumerate(names) if h in ('descripcion','diagnostico','nombre','denominacion','description','desc_cie10','nombre_cie10','descripcion_cie10','nombre_diagnostico')),None)
 codepat=re.compile(r'^[A-Z][0-9]{2}(?:\.?[0-9A-Z]{1,2})?$')
 # Infer only when a clear code column and a descriptive text column exist.
 data=rows[1:201]
 if idx_code is None:
  scores=[sum(i<len(r) and bool(codepat.fullmatch(r[i].strip().upper())) for r in data) for i in range(len(headers))]
  idx_code=max(range(len(scores)),key=scores.__getitem__)
  if scores[idx_code]<len(data)*0.75:raise ValueError('No recognizable code column')
 if idx_name is None:
  candidates=[i for i in range(len(headers)) if i!=idx_code]
  idx_name=max(candidates,key=lambda i:sum(len(r[i].strip()) for r in data if i<len(r)))
 if idx_code==idx_name:raise ValueError('Ambiguous headers')
 out={}
 for r in rows[1:]:
  if len(r)<=max(idx_code,idx_name):continue
  c=r[idx_code].strip().upper(); d=' '.join(r[idx_name].split())
  if not codepat.fullmatch(c) or not d or len(d)>500:continue
  if '.' not in c and len(c)>3: c=c[:3]+'.'+c[3:]
  if c in out and out[c]!=d:raise ValueError('Conflicting descriptions for '+c)
  out[c]=d
 if len(out)<minimum:raise ValueError('Catalog incomplete: '+str(len(out)))
 return {'format':'faber-cie10','version':1,'system':'CIE-10','source':'Secretaría de Salud / Hospital Juárez de México (datos.gob.mx)','source_url':SOURCE,'download_url':DOWNLOAD,'license':'CC BY 4.0','published':'2026-03-10','jurisdiction':'México; catálogo de referencia pendiente de validación de adopción ecuatoriana','sha256_csv':hashlib.sha256(raw).hexdigest(),'count':len(out),'codes':[[k,out[k]] for k in sorted(out)]}
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('csv',type=pathlib.Path);p.add_argument('output',type=pathlib.Path);args=p.parse_args()
 pkg=build(args.csv.read_bytes());args.output.parent.mkdir(parents=True,exist_ok=True);args.output.write_text(json.dumps(pkg,ensure_ascii=False,separators=(',',':')),encoding='utf-8');print('CIE-10 rows:',pkg['count'])
