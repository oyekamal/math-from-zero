import asyncio
from playwright.async_api import async_playwright
B="http://localhost:8765/"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={"width":1440,"height":900})
        await pg.goto(B); await pg.wait_for_timeout(500)
        L=await pg.evaluate("import('./lessons.js').then(m=>({n:m.parts.reduce((a,p)=>a+p[2].length,0),missing:m.parts.flatMap(p=>p[2]).filter(([id])=>!m.lessons.find(l=>l.id===id)).map(x=>x[0]),ls:m.lessons.map(l=>[l.id,l.steps.length,l.steps.map(s=>s.tag[0]).join(''),l.steps.map(s=>s.body.replace(/<[^>]+>/g,'').length)])}))")
        print("listed",L["n"],"built",len(L["ls"]),"missing",L["missing"])
        for lid,n,tags,lens in L["ls"]:
            rows=[]; static=0; empty=[]; thin=[k+1 for k,x in enumerate(lens) if x<60 and tags[k]=='I']
            for i in range(1,n+1):
                await pg.goto(f"{B}#/{lid}/{i}"); await pg.wait_for_timeout(50)
                r=await pg.evaluate("()=>({el:document.querySelectorAll('#svg *').length,h:document.querySelectorAll('#svg [data-drag]').length,c:document.querySelectorAll('#controls input,#controls button').length,ink:document.querySelector('#svg').getBBox().width})")
                if r["el"]<8 or r["ink"]<150: empty.append(i)
                if tags[i-1] in "IT" and r["h"]+r["c"]==0: static+=1
                if tags[i-1]=="T" and r["h"]+r["c"]==0: empty.append(f"{i}:TRY-no-control")
            flag = empty or thin or static>n*0.5
            print(("!! " if flag else "   ")+f"{lid:22} {n:2} {tags:12} static={static} empty={empty} thinText={thin}")
        await b.close()
asyncio.run(main())
