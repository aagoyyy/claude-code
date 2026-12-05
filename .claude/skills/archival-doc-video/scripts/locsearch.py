import json,subprocess,sys,time,urllib.parse
for q in sys.argv[1:]:
    url='https://www.loc.gov/pictures/search/?q='+urllib.parse.quote(q)+'&fo=json&c=12'
    r=subprocess.run(['curl','-sL','-m','40','-A','Mozilla/5.0 (research)',url],capture_output=True,text=True)
    try: d=json.loads(r.stdout)
    except Exception: print('FAIL',q,r.stdout[:100]); continue
    print('==',q)
    for it in d.get('results',[])[:12]:
        im=it.get('image',{})
        print(' ',it.get('pk'),'|',it.get('title','')[:70],'|',it.get('created_published_date',''),'|',it.get('collection',[''])[0] if it.get('collection') else '','|',im.get('full',''))
    time.sleep(2)
