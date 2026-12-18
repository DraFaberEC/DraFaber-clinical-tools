import copy,pathlib,tempfile,unittest,sqlite3
from demo_store import import_demo,export_demo
class RoundTrip(unittest.TestCase):
 def test_two_independent_databases(self):
  row={'id':'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','section':'documentos','createdAt':'2026-12-18T12:00:00Z','state':'void','revision':1,'previousId':None,'fields':{'date':'2026-12-18','title':'DEMO','attachments':[{'name':'demo.pdf','type':'application/pdf','size':4,'data':'data:application/pdf;base64,RE0xMg=='}]}}
  nextrow=copy.deepcopy(row);nextrow.update(id='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',state='active',revision=2,previousId=row['id']);nextrow['fields']['title']='DEMO corregido'
  pkg={'format':'faber-clinical-demo','version':1,'synthetic':True,'patient':{'code':'FAB-DEMO-WORKSPACE'},'records':[row,nextrow]}
  with tempfile.TemporaryDirectory() as tmp:
   a=pathlib.Path(tmp)/'origin.sqlite';b=pathlib.Path(tmp)/'destination.sqlite'
   import_demo(pkg,a);transfer=export_demo(a);import_demo(transfer,b);result=export_demo(b)
   self.assertEqual(pkg['records'],result['records'])
   self.assertRaises(FileExistsError,import_demo,pkg,b)
   self.assertRaises(ValueError,import_demo,{**pkg,'synthetic':False},pathlib.Path(tmp)/'invalid.sqlite')
   with sqlite3.connect(b) as db:db.execute("UPDATE attachment SET content=x'00000000'")
   self.assertRaises(ValueError,export_demo,b)
if __name__=='__main__':unittest.main()
