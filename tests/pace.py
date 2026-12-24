"""Easy on the phone: how often the game draws, and that a touch always wakes it at once."""
import os
from playwright.sync_api import sync_playwright

URL = os.environ.get("GAME_URL", "http://localhost:4173")
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get("CHROMIUM"), args=["--no-sandbox"])
    tab = browser.new_page(viewport={"width": 412, "height": 915}, device_scale_factor=2.625, has_touch=True)
    errors = []
    tab.on("pageerror", lambda e: errors.append(str(e)))
    tab.goto(URL)
    js = tab.evaluate
    js("menu=false;save.stats.cups=60;save.news=newsNow;notice=()=>{};lastIntro=1e12;coachNow=()=>{};page();0")

    # The canvases hold only the art's own pixels, and still fill the screen.
    assert js("scene.width===frame.width&&fx.width===fxFrame.width&&scene.width<innerWidth*devicePixelRatio*.7")
    box = js("(()=>{const r=scene.getBoundingClientRect();return [r.left,r.top,r.right-innerWidth,r.bottom-innerHeight]})()")
    assert box[0] == 0 and box[1] == 0 and box[2] > -0.6 and box[3] > -0.6, box
    # A tap lands where the finger is.
    x, y = js("(()=>{const [x,y]=toClient(20,200);return toScene(x,y)})()")
    assert abs(x - 20) < 0.01 and abs(y - 200) < 0.01

    # What each moment asks for.
    wants = lambda ago: js("(n=>{lastTouch=n-%d;return framesWanted(n)})(performance.now())" % ago)
    js("bits=[];layers.fade=1")
    assert [wants(500), wants(9000), wants(60000)] == [60, 30, 20]
    js("save.smooth=true")
    assert [wants(500), wants(9000)] == [240, 60]
    js("save.smooth=false;steady=[]")
    assert wants(60000) == 60
    js("steady=null;panel='Goals'")
    assert wants(100) == 20
    js("panel=null")
    assert js("revive(JSON.stringify({...save,smooth:'yes'})).smooth") is False

    # And what is really drawn. A touch gets its answer without waiting for the next slow frame.
    js("let was=draw;window.drawn=0;draw=(...a)=>{drawn++;was(...a)};0")
    def rate(ago):
        js("lastTouch=performance.now()-%d;0" % ago)
        tab.wait_for_timeout(250)
        return js("new Promise(r=>{const n=drawn,t=performance.now();setTimeout(()=>r((drawn-n)*1000/(performance.now()-t)),1500)})")
    calm = rate(60000)
    assert 12 < calm < 26, calm
    assert js("document.body.classList.contains('resting')")
    waited = js("""new Promise(r=>{const n=drawn,t=performance.now();dispatchEvent(new PointerEvent('pointerdown'));
        const look=()=>drawn>n?r(performance.now()-t):setTimeout(look,1);look()})""")
    assert waited < 45, waited
    assert not js("document.body.classList.contains('resting')") and js("framesWanted()") == 60
    # The machines keep real time while nobody touches anything.
    js("save.lv[0]=30;earn();save.timers[0]=0;0")
    ran = js("""new Promise(r=>{lastTouch=performance.now()-60000;const t=performance.now();
        setTimeout(()=>{earn();r(save.timers[0]/((performance.now()-t)/1000))},3000)})""")
    assert 0.9 < ran < 1.1, ran

    # With sound effects off the sound engine sleeps, and comes back with them.
    js("startAudio();0")
    tab.mouse.click(200, 300)
    tab.wait_for_timeout(300)
    if js("audio?.state") == "running" and not js("noSongs"):
        js("save.sound=false;0")
        tab.wait_for_timeout(400)
        assert js("audio.state") == "suspended"
        js("save.sound=true;0")
        tab.wait_for_timeout(400)
        assert js("audio.state") == "running"

    # The setting is there, and says what it costs.
    js("openPanel('Settings');0")
    tab.locator("button[aria-label='Motion: Extra smooth']").dispatch_event("click")
    assert js("save.smooth") is True
    tab.locator("button[aria-label='Motion: Saves battery']").dispatch_event("click")
    assert js("save.smooth") is False
    assert not errors, errors
    browser.close()
print("Easy on the battery: fewer frames when nobody touches, awake at once")
