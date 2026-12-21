import asyncio, sys
from playwright.async_api import async_playwright
from PIL import Image
S=sys.argv[2:]; out=sys.argv[1]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={"width":1440,"height":900})
        ims=[]
        for s in S:
            await pg.goto(f"http://localhost:8765/#/{s}"); await pg.wait_for_timeout(250)
            await pg.locator(".stage").screenshot(path="/tmp/claude-1000/_s.png"); ims.append(Image.open("/tmp/claude-1000/_s.png").convert("RGB").resize((640,int(640*0.62))))
        w=3; h=(len(ims)+w-1)//w; sh=Image.new("RGB",(640*w,ims[0].height*h),"white")
        for k,im in enumerate(ims): sh.paste(im,((k%w)*640,(k//w)*im.height))
        sh.save(out); await b.close()
asyncio.run(main())
