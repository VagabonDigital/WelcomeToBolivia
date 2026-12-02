#!/usr/bin/env python3
"""Smoke-test the hosted-style local lesson in headless Chrome."""
import json
import time
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.support.ui import WebDriverWait

opts = Options()
opts.add_argument("--headless=new")
opts.add_argument("--no-sandbox")
opts.add_argument("--disable-dev-shm-usage")
opts.add_argument("--hide-scrollbars")
opts.add_argument("--disable-gpu")
driver = webdriver.Chrome(options=opts)
wait = WebDriverWait(driver, 12)
url = "http://127.0.0.1:8765/"

def size(width, height):
    driver.execute_cdp_cmd("Emulation.setDeviceMetricsOverride", {
        "width": width, "height": height, "deviceScaleFactor": 1, "mobile": False
    })

def stats():
    return driver.execute_script("""
      const panel=document.querySelector('.panel');
      const title=panel.querySelector('.display');
      const rect=x=>x.getBoundingClientRect();
      const p=rect(panel),h=rect(title);
      return {
        viewport:[innerWidth,innerHeight],
        bodyScroll:document.documentElement.scrollHeight-innerHeight,
        panelScroll:panel.scrollHeight-panel.clientHeight,
        titleTop:h.top-panel.getBoundingClientRect().top,
        titleBottom:h.bottom-p.bottom,
        titleLines:h.height/parseFloat(getComputedStyle(title).lineHeight),
        screen:Math.round(rect(document.querySelector('.screen')).height),
        imageWidth:document.querySelector('.visual img').naturalWidth
      };
    """)

def check_layout(width,height,strict_intro=True):
    size(width,height);driver.get(url)
    wait.until(lambda d: d.execute_script("return !!document.querySelector('.panel .display')"))
    info=stats()
    print(f"INTRO {width}x{height}: {json.dumps(info)}",flush=True)
    assert info["bodyScroll"]<=2,"Body is vertically scrollable"
    assert info["titleTop"]>=-1,"Intro title starts above panel"
    assert info["titleBottom"]<=1,"Intro title extends below panel"
    assert info["imageWidth"]>100,"Cover image failed to load"
    assert 1.8<=info["titleLines"]<=2.15,"Intro title is not exactly two lines"
    alignment = driver.execute_script("""
      const button=document.getElementById('indexBtn').getBoundingClientRect();
      const chevron=document.querySelector('#indexBtn .chevron').getBoundingClientRect();
      return Math.abs((button.top+button.bottom)/2-(chevron.top+chevron.bottom)/2);
    """)
    assert alignment<3, f"Chapters chevron misaligned: {alignment}px"

    cover = driver.execute_script("""
      const im=document.querySelector('.visual img');
      return {source:im.currentSrc, fallback:im.dataset.fallbackAttempted==='1', loaded:im.naturalWidth>100}
    """)
    print(f"COVER {width}x{height}: {json.dumps(cover)}",flush=True)
    if strict_intro:
        assert info["panelScroll"]<=3,"Intro requires scrolling on desktop"
    return info

try:
    check_layout(1774,862)
    check_layout(1366,768)
    check_layout(1024,768)
    check_layout(390,844,strict_intro=False)
    size(1774,862);driver.get(url)
    wait.until(lambda d: d.execute_script("return !!document.querySelector('.panel .display')"))
    driver.execute_script("document.querySelector('[data-action=begin]').click()")
    assert driver.execute_script("return slide") == 1,"Start button does not work"
    assert driver.execute_script("return phases[0]") == 0
    driver.execute_script("document.querySelector('[data-action=reveal]').click()")
    assert driver.execute_script("return phases[0]") == 1,"Reveal does not work"
    story_font=driver.execute_script("return parseFloat(getComputedStyle(document.querySelector('.story-copy')).fontSize)")
    assert story_font>=20, f"Story body remains too small for screen sharing: {story_font}px"
    assert driver.execute_script("return document.documentElement.scrollHeight-innerHeight")<=2, "Story causes outer page scrolling"
    driver.execute_script("document.querySelector('[data-action=discuss]').click()")
    assert driver.execute_script("return phases[0]") == 2,"Discussion mode does not work"
    assert driver.execute_script("""
        const entries=Array.from(document.querySelectorAll('#screen .vocab-line li'));
        return entries.length===FACTS[0].words.length && entries.every((el,i)=>el.textContent.startsWith(FACTS[0].words[i][0]) && (i===0 || el.getBoundingClientRect().top>=entries[i-1].getBoundingClientRect().bottom));
    """),"Vocabulary entries should appear on separate lines"
    before=driver.execute_script("return questionNumbers[0]")
    driver.execute_script("document.querySelector('[data-action=angle]').click()")
    assert driver.execute_script("return questionNumbers[0]")==before+1,"New question does not work"
    driver.execute_script("document.querySelector('#indexBtn').click()")
    assert driver.execute_script("return document.querySelector('#indexDialog').classList.contains('open')")
    driver.execute_script("document.querySelector('[data-slide=\"5\"]').click()")
    assert driver.execute_script("return slide")==5,"Chapter navigation failed"
    photo_fails=[]
    fact_count=driver.execute_script("return FACTS.length")
    assert fact_count==12, "Expected twelve chapters"
    expected_order=["The place where you walk through the sky","The flying cholitas","The city that commutes through the clouds","The vertical dinosaur highway","The frog wearing a baggy suit","The navy with no ocean","The zebra crossing… with actual zebras","The civilisation before the Incas","The mountain that changed global history","Pink dolphins in a landlocked country","The clock that went backwards","The living Andes."]
    assert driver.execute_script("return FACTS.map(f=>f.title)")==expected_order,"Story order changed"
    assert driver.execute_script("return Array.from(document.querySelectorAll('#chaptersList [data-slide]')).slice(1,-1).map(b=>b.textContent.trim().replace(/^\\d+\\s*/,''))")==expected_order,"Chapter menu out of order"
    assert driver.execute_script("return Array.from(document.querySelectorAll('#onlyPrint .printpage h1')).slice(1).map(h=>h.textContent)")==expected_order,"Print order incorrect"
    # Start each story in clue mode; earlier interaction checks leave story one in discussion mode.
    for i in range(1,fact_count+1):
        driver.execute_script("phases[arguments[0]-1]=0; go(arguments[0])",i)
        if driver.execute_script("return !!FACTS[slide-1].feature"):
            assert driver.execute_script("return document.querySelector('#screen').dataset.phase")=="culture"
            assert driver.execute_script("return document.querySelector('.panel .display').textContent")==expected_order[i-1]
            assert driver.execute_script("return document.querySelectorAll('#screen .culture-mosaic img').length")==4
            assert driver.execute_script("return document.querySelectorAll('#screen .culture-topic').length")==4
            assert driver.execute_script("return !document.querySelector('[data-action=reveal]')")
            wait.until(lambda d:d.execute_script("return Array.from(document.querySelectorAll('#screen .culture-mosaic img')).every(im=>im.naturalWidth>0||im.hidden)"))
            print("CULTURE IMAGES:",driver.execute_script("return Array.from(document.querySelectorAll('#screen .culture-mosaic img')).map(im=>({loaded:im.naturalWidth>0,src:im.currentSrc}))"),flush=True)
            for w,h in [(1774,862),(1366,768),(1024,768),(390,844)]:
                size(w,h)
                assert driver.execute_script("return document.documentElement.scrollHeight-innerHeight")<=2
                assert driver.execute_script("return document.querySelector('.culture-mosaic').getBoundingClientRect().height")>0
                assert driver.execute_script("return parseFloat(getComputedStyle(document.querySelector('.culture-topic p')).fontSize)")>=16
            size(1774,862)
            continue
        wait.until(lambda d:d.execute_script("return document.querySelector('.visual img').complete"))
        natural=driver.execute_script("return document.querySelector('.visual img').naturalWidth")
        if expected_order[i-1]=="Pink dolphins in a landlocked country":
            assert driver.execute_script("return document.querySelector('.visual img').naturalWidth===2910 && document.querySelector('.visual img').naturalHeight===1455 && !document.querySelector('.visual img').dataset.fallbackAttempted"), "Remastered dolphin image must load at 2910 × 1455 without fallback"
        assert driver.execute_script("return document.querySelector('.panel .display').textContent")==expected_order[i-1], "Wrong story rendered"
        assert driver.execute_script("""
            const f=FACTS[slide-1], im=document.querySelector('.visual img');
            const expected=im.dataset.fallbackAttempted==='1'?f.photoFallbackCaption:f.displayCaption;
            return document.querySelector('.photo-caption').textContent===expected;
        """), "Wrong photo caption"
        if i==1:
            print("OPENING STORY IMAGE:",json.dumps(driver.execute_script("""
              const im=document.querySelector('.visual img');
              return {source:im.currentSrc, fallback:im.dataset.fallbackAttempted==='1', naturalWidth:im.naturalWidth}
            """)),flush=True)
        if natural<100:photo_fails.append(i)
    assert not photo_fails,f"Photo failures: {photo_fails}"
    assert driver.execute_script("return document.querySelectorAll('#onlyPrint .printpage').length")==fact_count+1,"Print pages missing"
    assert driver.execute_script("return document.querySelectorAll('#chaptersList [data-slide]').length")==fact_count+2,"Chapter entries missing"
    driver.execute_script("go(FACTS.findIndex(f=>f.title==='The city that commutes through the clouds')+1)")
    assert driver.execute_script("return document.querySelector('.panel .display').textContent")=="The city that commutes through the clouds"
    driver.execute_script("document.querySelector('[data-action=reveal]').click()")
    assert "Guinness" in driver.execute_script("return document.querySelector('.story-copy').textContent")
    driver.execute_script("document.querySelector('[data-action=discuss]').click()")
    assert driver.execute_script("return phases[slide-1]")==2
    driver.execute_script("go(FACTS.length)")
    driver.execute_script("document.querySelector('#next').click()")
    assert driver.execute_script("return document.querySelector('#screen').dataset.phase")=="ending"
    assert driver.execute_script("return document.querySelector('#progress').getAttribute('aria-valuemax')")==str(fact_count+2)
    assert driver.execute_script("return document.querySelector('#progressCount').textContent")==f"{fact_count+2} / {fact_count+2}"
    print("PASS: two-line intro, aligned chevron, readable story type, 4 viewports, all photographs, reveal, discuss, questions, chapter navigation and print.",flush=True)
finally:
    driver.quit()
