import asyncio
from playwright.async_api import async_playwright
B="http://localhost:8765/"
L={"number-line":10,"below-zero":9,"fractions":9,"matrix-moves-space":11}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        errs=[]
        pg=await b.new_page(viewport={"width":1440,"height":900})
        pg.on("console",lambda m: errs.append(m.text) if m.type=="error" else None)
        pg.on("pageerror",lambda e: errs.append(str(e)))
        for l,n in L.items():
            for i in range(1,n+1):
                await pg.goto(f"{B}#/{l}/{i}"); await pg.wait_for_timeout(120)
                if await pg.locator("[data-pick]").count(): await pg.locator("[data-pick]").nth(1).click()
                ov=await pg.evaluate("document.documentElement.scrollWidth>innerWidth")
                if ov: print("OVERFLOW",l,i)
        # drag test: number-line step 2, drag p to 7
        await pg.goto(f"{B}#/number-line/2"); await pg.wait_for_timeout(200)
        k=pg.locator('[data-drag="p"] .knob'); bb=await k.bounding_box()
        svg=await pg.locator("#svg").bounding_box()
        await pg.mouse.move(bb["x"]+12,bb["y"]+12); await pg.mouse.down()
        tx=svg["x"]+svg["width"]*(60+7/12*680)/800
        await pg.mouse.move(tx,bb["y"]+12,steps=8); await pg.mouse.up()
        print("goal met by drag:",await pg.locator(".goal.met").count(), "next enabled:", await pg.locator("#next").is_enabled())
        # keyboard: matrix step 2, i-hat right x4
        await pg.goto(f"{B}#/matrix-moves-space/2"); await pg.wait_for_timeout(200)
        await pg.locator('[data-drag="i"]').focus()
        for _ in range(4): await pg.keyboard.press("ArrowRight")
        print("goal met by keys:",await pg.locator(".goal.met").count())
        # quiz
        await pg.goto(f"{B}#/number-line/10"); await pg.wait_for_timeout(200)
        await pg.fill('[name=q0]','1'); await pg.click('#quiz .btn'); print("quiz:",await pg.locator('.why').inner_text())
        await pg.goto(f"{B}#/matrix-moves-space/7"); await pg.wait_for_timeout(300); await pg.screenshot(path="shots/matrix_1440.png")
        await pg.goto(f"{B}#/fractions/7"); await pg.wait_for_timeout(300); await pg.screenshot(path="shots/frac_1440.png")
        for w,h in ((390,844),(800,1280)):
            q=await b.new_page(viewport={"width":w,"height":h})
            for l,i in (("below-zero",3),("matrix-moves-space",4)):
                await q.goto(f"{B}#/{l}/{i}"); await q.wait_for_timeout(300)
                if await q.locator("[data-pick]").count(): await q.locator("[data-pick]").nth(1).click()
                print(w,l,"overflow:",await q.evaluate("document.documentElement.scrollWidth>innerWidth"))
                await q.screenshot(path=f"shots/{l}_{w}.png",full_page=(w==390))
        print("errors:",errs)
        await b.close()
asyncio.run(main())
