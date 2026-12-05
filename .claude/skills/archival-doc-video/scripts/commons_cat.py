import json,subprocess,sys,urllib.parse,time
def get(url):
    for i in range(4):
        r=subprocess.run(['curl','-sL','-m','40','-A','research-script/1.0 (educational video)',url],capture_output=True,text=True)
        try: return json.loads(r.stdout)
        except Exception: time.sleep(5*(i+1))
    return {}
mode=sys.argv[1]
for q in sys.argv[2:]:
    if mode=='cat': g='generator=categorymembers&gcmtype=file&gcmlimit=40&gcmtitle='+urllib.parse.quote('Category:'+q)
    elif mode=='sub': 
        d=get('https://commons.wikimedia.org/w/api.php?action=query&format=json&list=categorymembers&cmtype=subcat&cmlimit=100&cmtitle='+urllib.parse.quote('Category:'+q))
        print('==',q); [print('  ',m['title']) for m in d.get('query',{}).get('categorymembers',[])]; time.sleep(6); continue
    else: g='generator=search&gsrnamespace=6&gsrlimit=20&gsrsearch='+urllib.parse.quote(q+' filetype:audio')
    d=get('https://commons.wikimedia.org/w/api.php?action=query&format=json&'+g+'&prop=imageinfo&iiprop=url|size|extmetadata&iiextmetadatafilter=LicenseShortName')
    print('==',q)
    for p in d.get('query',{}).get('pages',{}).values():
        ii=p['imageinfo'][0]; lic=ii.get('extmetadata',{}).get('LicenseShortName',{}).get('value','')
        print('  ',p['title'][5:][:75],'|',lic,'|',round(ii.get('size',0)/1e3),'kB |',ii['url'].split('?')[0])
    time.sleep(6)
