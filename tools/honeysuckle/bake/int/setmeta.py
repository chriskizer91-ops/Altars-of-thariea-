import json
s=open('int.model.js').read(); J=json.loads(s[15:]); J['meta']=json.load(open('work/meta.json')); open('int.model.js','w').write('export default '+json.dumps(J,separators=(',',':')))
