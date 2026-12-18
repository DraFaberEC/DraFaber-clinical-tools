import pathlib, tempfile, unittest, json, hashlib
from package_site import build, CLINICAL_REQUIRED, MODULES, ORIGINAL_HOST, ORIGINAL_API, ORIGINAL_KEY, validate_key
class PortableBuild(unittest.TestCase):
 def test_build_round_trip(self):
  with tempfile.TemporaryDirectory() as td:
   root=pathlib.Path(td);sources={};clinical=root/'clinical';clinical.mkdir();sources['clinical']=clinical
   for n in CLINICAL_REQUIRED:
    p=clinical/n;p.parent.mkdir(parents=True,exist_ok=True);p.write_text(f'{ORIGINAL_HOST}/DraFaber-clinical-tools/clinical.html {ORIGINAL_HOST}/faber-lab/faber-lab-v12-integration.html {ORIGINAL_API} {ORIGINAL_KEY}')
   (clinical/'.env').write_text('never package');(clinical/'patient.sql').write_text('never package')
   for slug,names in MODULES.items():
    p=root/slug;p.mkdir();sources[slug]=p
    for name in names:(p/name).write_text(f"const origin='{ORIGINAL_HOST}';")
   out=root/'out';m=build(sources,out,'https://clinical.example.com/faber','https://api.example.com','sb_publishable_TEST_PUBLIC_KEY',)
   self.assertFalse((out/'.env').exists());self.assertFalse((out/'patient.sql').exists())
   self.assertIn('https://clinical.example.com/faber/apps/faber-lab', (out/'clinical.html').read_text())
   self.assertEqual((out/'apps/faber-lab/faber-lab-v12-integration.html').read_text(),"const origin='https://clinical.example.com';")
   for name,h in m['files'].items():self.assertEqual(hashlib.sha256((out/name).read_bytes()).hexdigest(),h)
   self.assertRaises(ValueError,validate_key,'sb_secret_DO_NOT_PACKAGE')
   self.assertRaises(ValueError,build,sources,out,'https://clinical.example.com','https://api.example.com','sb_publishable_TEST_PUBLIC_KEY')
if __name__=='__main__':unittest.main()
