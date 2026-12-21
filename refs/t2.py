import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={"width":1440,"height":900}); errs=[]
        pg.on("pageerror",lambda e: errs.append(str(e))); pg.on("console",lambda m: errs.append(m.text) if m.type=="error" else None)
        await pg.goto("http://localhost:8765/#/lines-slope/1"); await pg.wait_for_timeout(300)
        await pg.click("[data-act]"); await pg.locator("#svg").screenshot(path="shots/plot.png")
        await pg.goto("http://localhost:8765/#/lines-slope/2"); await pg.wait_for_timeout(200)
        await pg.locator('[data-drag="a"]').focus()
        for _ in range(4): await pg.keyboard.press("ArrowRight")
        print("plot key goal:",await pg.locator(".goal.met").count())
        await pg.goto("http://localhost:8765/#/entropy/1"); await pg.wait_for_timeout(300); await pg.locator("#svg").screenshot(path="shots/bars.png")
        print(errs); await b.close()
asyncio.run(main())
