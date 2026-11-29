import sys, json, time, os, re, urllib.request, urllib.parse
UA={'User-Agent':'collage-research/1.0'}
os.makedirs('cache',exist_ok=True)
def get(url,accept=None,binary=False,tries=3):
    h=dict(UA); 
    if accept: h['Accept']=accept
    for i in range(tries):
        try:
            r=urllib.request.urlopen(urllib.request.Request(url,headers=h),timeout=40); b=r.read(); return b if binary else json.loads(b)
        except Exception as e:
            if i==tries-1: raise
            time.sleep(4+i*4)
def search(**p):
    p.setdefault('imageAvailable','true'); u='https://data.rijksmuseum.nl/search/collection?'+urllib.parse.urlencode(p)
    d=get(u,'application/ld+json'); ids=[x['id'].rsplit('/',1)[1] for x in d.get('orderedItems',[])]
    return ids, d.get('partOf',{}).get('totalItems')
def walk(o):
    if isinstance(o,dict):
        yield o
        for v in o.values(): yield from walk(v)
    elif isinstance(o,list):
        for v in o: yield from walk(v)
def info(oid):
    fn=f'cache/{oid}.json'
    if os.path.exists(fn): return json.load(open(fn))
    d=get(f'https://id.rijksmuseum.nl/{oid}','application/ld+json')
    names=[n['content'] for n in d.get('identified_by',[]) if n.get('type')=='Name' and n.get('content')]
    ident=[n['content'] for n in d.get('identified_by',[]) if n.get('type')=='Identifier']
    iiif=None; lic=None
    for x in walk(d.get('subject_of')):
        for ap in x.get('access_point',[]) if isinstance(x.get('access_point'),list) else []:
            if 'iiif.micr.io' in ap.get('id','') and not iiif: iiif=ap['id'].split('/full/')[0]
    for x in walk(d):
        if x.get('_label') in ('Public Domain','CC0','Public Domain Mark') and not lic: lic=x['_label']
    date=None; maker=None
    for x in walk(d.get('produced_by')):
        if x.get('type')=='TimeSpan' and not date:
            for n in x.get('identified_by',[]): date=date or n.get('content')
        if x.get('type')=='Person' and not maker:
            for n in x.get('notation',[]):
                if n.get('@language')=='en': maker=n.get('@value')
    dims={}
    for x in d.get('dimension',[]): 
        try: dims[x['classified_as'][0].get('_label','?')]=x.get('value')
        except Exception: pass
    out={'id':oid,'names':names[:3],'objnum':ident[0] if ident else None,'iiif':iiif,'license':lic,'date':date,'maker':maker}
    json.dump(out,open(fn,'w'),ensure_ascii=False); return out
def thumb(oid,iiif,size=360):
    fn=f'cache/{oid}.t.jpg'
    if not os.path.exists(fn): open(fn,'wb').write(get(f'{iiif}/full/!{size},{size}/0/default.jpg',binary=True))
    return fn
def sheet(rows,out,cols=6,tw=300):
    from PIL import Image,ImageDraw
    n=len(rows); r=(n+cols-1)//cols; S=Image.new('RGB',(cols*tw,r*(tw+70)),'#222'); D=ImageDraw.Draw(S)
    for i,(k,cap,fn) in enumerate(rows):
        x,y=(i%cols)*tw,(i//cols)*(tw+70)
        try:
            im=Image.open(fn).convert('RGB'); im.thumbnail((tw-8,tw-8)); S.paste(im,(x+4,y+4))
        except Exception as e: pass
        D.text((x+6,y+tw),f'{k}',fill='#FFD84A'); D.text((x+6,y+tw+14),cap[:48],fill='#fff'); D.text((x+6,y+tw+28),cap[48:96],fill='#fff')
    S.save(out)
if __name__=='__main__':
    # usage: rijks.py out.png key=val ... [--n 18]
    out=sys.argv[1]; args=[a for a in sys.argv[2:] if '=' in a]; n=18
    if '--n' in sys.argv: n=int(sys.argv[sys.argv.index('--n')+1])
    p=dict(a.split('=',1) for a in args if not a.startswith('--'))
    ids,total=search(**p); print('total',total,'showing',min(n,len(ids)))
    rows=[]
    for oid in ids[:n]:
        try:
            i=info(oid)
            if not i['iiif']: continue
            fn=thumb(oid,i['iiif']); cap=f"{(i['names'][1] if len(i['names'])>1 else i['names'][0] if i['names'] else '?')} | {i['date']} | {i['license']}"
            rows.append((oid,cap,fn)); print(oid,'|',cap[:110]); time.sleep(.25)
        except Exception as e: print(oid,'ERR',type(e).__name__)
    sheet(rows,out)
