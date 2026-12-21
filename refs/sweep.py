import asyncio, json
from playwright.async_api import async_playwright
B="http://localhost:8765/"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        pg=await b.new_page(viewport={"width":1440,"height":900}); errs=[]
        cur=[""]
        pg.on("console",lambda m: errs.append((cur[0],m.text[:160])) if m.type=="error" else None)
        pg.on("pageerror",lambda e: errs.append((cur[0],str(e)[:160])))
        await pg.goto(B); await pg.wait_for_timeout(500)
        L=await pg.evaluate("import('./lessons.js').then(m=>m.lessons.map(l=>[l.id,l.steps.length,typeof l.engine]))")
        steps=0; issues=[]
        for lid,n,et in L:
            for i in range(1,n+1):
                cur[0]=f"{lid}/{i}"; steps+=1
                await pg.goto(f"{B}#/{lid}/{i}"); await pg.wait_for_timeout(60)
                # press each action twice, move each slider
                for k in range(await pg.locator("[data-act]").count()):
                    for _ in range(2):
                        if k < await pg.locator("[data-act]").count(): await pg.locator("[data-act]").nth(k).click()
                for k in range(await pg.locator("#controls input").count()):
                    await pg.locator("#controls input").nth(k).press("ArrowRight")
                # keyboard-nudge every handle
                for k in range(min(4,await pg.locator("[data-drag]").count())):
                    h=pg.locator("[data-drag]").nth(k)
                    try:
                        await h.focus(timeout=500); await pg.keyboard.press("ArrowRight"); await pg.keyboard.press("ArrowUp")
                    except Exception as e: pass
                if await pg.locator("[data-pick]").count(): await pg.locator("[data-pick]").nth(0).click()
                r=await pg.evaluate("""()=>{const s=document.querySelector('#svg'),v=s.viewBox.baseVal;let out=0,tiny=0,bad=0;
                  for(const t of s.querySelectorAll('text')){const b=t.getBBox();if(!t.textContent.trim())continue;if(b.x<-2||b.x+b.width>v.width+2||b.y<-2||b.y+b.height>v.height+2)out++;if(parseFloat(getComputedStyle(t).fontSize)<11)tiny++;}
                  if(/NaN|undefined/.test(s.innerHTML+document.querySelector('#stats').innerText))bad=1;
                  return {out,tiny,bad,ov:document.documentElement.scrollWidth>innerWidth,h:document.querySelector('#panel').scrollHeight}}""")
                if r["out"] or r["tiny"] or r["bad"] or r["ov"]: issues.append((cur[0],r))
        print("lessons",len(L),"steps",steps)
        print("ERRORS",len(errs)); [print(" ",e) for e in errs[:25]]
        print("ISSUES",len(issues)); [print(" ",i) for i in issues[:60]]
        await b.close()
asyncio.run(main())
