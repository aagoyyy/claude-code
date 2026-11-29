import json, os, sys, time
import rijks
IDS={'treaty':'200204447','medal_gb':'20018213','medal_nl':'20018225','worldmap':'200456375','newams':'200319050','novibelgii':'200724521','banda1599':'200488768','nutmeg':'200488773','shipmodel':'20053777','grenade':'200760083'}
cred={}
for k,oid in IDS.items():
    i=rijks.info(oid); fn=f'../assets/raw/{k}.jpg'
    if not os.path.exists(fn):
        open(fn,'wb').write(rijks.get(f"{i['iiif']}/full/!1800,1800/0/default.jpg",binary=True)); time.sleep(.4)
    cred[k]={'id':oid,'title':(i['names'][1] if len(i['names'])>1 else i['names'][0]),'objnum':i['objnum'],'maker':i['maker'],'date':i['date'],'license':i['license'] or 'Public Domain (Rijksmuseum open data)','source':f"https://id.rijksmuseum.nl/{oid}"}
    print(k,os.path.getsize(fn)//1024,'KB',cred[k]['title'][:60],'|',cred[k]['license'])
json.dump(cred,open('../assets/credits.json','w'),ensure_ascii=False,indent=1)
