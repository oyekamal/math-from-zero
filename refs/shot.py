import asyncio
from playwright.async_api import async_playwright
U={"elec":"https://electronics-101-six.vercel.app/bridge","scale":"https://designed-to-scale.vercel.app/#/caching/7","secrets":"https://well-kept-secrets.vercel.app/","wired":"https://how-its-wired.vercel.app/read-meter","scale_home":"https://designed-to-scale.vercel.app/","elec_home":"https://electronics-101-six.vercel.app/"}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        for n,u in U.items():
            for w,h in ((1440,900),(390,844)):
                pg=await b.new_page(viewport={"width":w,"height":h})
                try:
                    await pg.goto(u,wait_until="networkidle",timeout=45000)
                except Exception as e: print(n,"goto",e)
                await pg.wait_for_timeout(4000)
                await pg.screenshot(path=f"{n}_{w}.png")
                if w==1440:
                    info=await pg.evaluate("""()=>({fonts:[...new Set([...document.querySelectorAll('h1,h2,p,button,a,span')].slice(0,300).map(e=>getComputedStyle(e).fontFamily))].slice(0,8),bg:getComputedStyle(document.body).backgroundColor,color:getComputedStyle(document.body).color,text:document.body.innerText.slice(0,1500),scripts:[...document.scripts].map(s=>s.src).filter(Boolean).slice(0,6)})""")
                    print("=====",n,info)
                await pg.close()
        await b.close()
asyncio.run(main())
