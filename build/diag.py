import json, os, subprocess, time, urllib.request, base64, sys, socket, struct
from urllib.parse import urlparse

EXE = r"C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
PORT = 9339
URL = sys.argv[1] if len(sys.argv) > 1 else "https://www.kentopauto.com/"

prof = os.path.abspath("build/edgeprof_diag")
os.makedirs(prof, exist_ok=True)
_args = [EXE, f"--remote-debugging-port={PORT}", f"--user-data-dir={prof}"]
_proxy = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
if URL.startswith("https") and _proxy and not _proxy.startswith("http://127.0.0.1"):
    _args.append("--proxy-server=" + _proxy)
proc = subprocess.Popen(_args + [
                        "--headless=new", "--disable-gpu", "--hide-scrollbars",
                        "--window-size=1400,1000", "about:blank"],
                        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(3)


def api(path):
    return json.loads(urllib.request.urlopen(f"http://127.0.0.1:{PORT}{path}", timeout=10).read())


ws = api("/json/list")[0]["webSocketDebuggerUrl"]
u = urlparse(ws)
sock = socket.create_connection((u.hostname, u.port), timeout=20)
key = base64.b64encode(os.urandom(16)).decode()
sock.send((f"GET {u.path} HTTP/1.1\r\nHost: {u.hostname}:{u.port}\r\nUpgrade: websocket\r\n"
           f"Connection: Upgrade\r\nSec-WebSocket-Key: {key}\r\nSec-WebSocket-Version: 13\r\n\r\n").encode())
buf = b""
while b"\r\n\r\n" not in buf:
    buf += sock.recv(4096)

mid = [0]


def send(obj):
    d = json.dumps(obj).encode()
    h = bytearray([0x81]); n = len(d); m = os.urandom(4)
    if n < 126: h.append(0x80 | n)
    elif n < 65536: h.append(0x80 | 126); h += struct.pack(">H", n)
    else: h.append(0x80 | 127); h += struct.pack(">Q", n)
    h += m
    sock.send(bytes(h) + bytes(b ^ m[i % 4] for i, b in enumerate(d)))


def recv():
    hh = sock.recv(2)
    if not hh: return None
    ln = hh[1] & 0x7F
    if ln == 126: ln = struct.unpack(">H", sock.recv(2))[0]
    elif ln == 127: ln = struct.unpack(">Q", sock.recv(8))[0]
    d = b""
    while len(d) < ln:
        got = sock.recv(ln - len(d))
        if not got: break
        d += got
    return json.loads(d)


EVENTS = []

def call(method, params=None):
    mid[0] += 1
    send({"id": mid[0], "method": method, "params": params or {}})
    while True:
        msg = recv()
        if msg and msg.get("id") == mid[0]:
            return msg
        if msg and msg.get("method"):
            EVENTS.append(msg)


def ev(expr):
    r = call("Runtime.evaluate", {"expression": expr, "returnByValue": True, "awaitPromise": True})
    return r["result"]["result"].get("value")


call("Page.enable"); call("Runtime.enable"); call("Network.enable")
call("Page.addScriptToEvaluateOnNewDocument", {"source":
      "window.__errs=[];addEventListener('error',function(e){window.__errs.push(String(e.message||'err'))});"
      "addEventListener('unhandledrejection',function(e){window.__errs.push('rej:'+String(e.reason).slice(0,160))});"})
call("Page.navigate", {"url": URL})
for _ in range(30):
    time.sleep(1)
    if ev("document.title && document.readyState === 'complete'"):
        break
print("readyState:", ev("document.readyStateÂ") if False else ev("document.readyState"))

print("URL:", URL)
print("title:", ev("document.title"))
print("body class:", ev("document.body.className"))
print("errors:", ev("JSON.stringify(window.__errs||[])"))
print("l1 tabs:", ev("document.querySelectorAll('.pc-l1').length"))
print("l2 tabs:", ev("document.querySelectorAll('.pc-l2').length"))
print("cards:", ev("document.querySelectorAll('.product-card').length"))
print("specs blocks:", ev("document.querySelectorAll('.pc-specs').length"))
print("productData entries:", ev("(function(){try{return Object.keys(JSON.parse(document.getElementById('productData').textContent)).length}catch(e){return 'ERR '+e.message}})()"))
print("modal present:", ev("!!document.getElementById('productModal')"))
print("spec button text:", ev("(document.querySelector('.pc-specs') ? document.querySelector('.pc-specs').parentElement.innerText.slice(0,80) : 'none')"))
print("sidenav items:", ev("document.querySelectorAll('.pc-l2-btn, .pc-nav a, .pc-side a').length"))
print("js loaded:", ev("typeof window.initProductCatalogue !== 'undefined' ? 'yes' : 'unknown'"))

print("--- interaction ---")
ev("document.querySelectorAll('.pc-l1-btn')[1] && document.querySelectorAll('.pc-l1-btn')[1].click()")
time.sleep(1)
print("visible cards after tab click:", ev("[].filter.call(document.querySelectorAll('.product-card'),function(c){return c.offsetParent!==null}).length"))
ev("(function(){var v=[].filter.call(document.querySelectorAll('.product-card'),function(c){return c.offsetParent!==null}); if(v[0]) v[0].click(); return true})()")
time.sleep(1)
print("modal hidden:", ev("(function(){var m=document.getElementById('productModal'); return m ? (m.hidden || getComputedStyle(m).display==='none') : 'missing'})()"))
print("modal title:", ev("(document.getElementById('pmTitle')||{}).textContent"))
print("modal specs rows:", ev("(document.querySelectorAll('#pmSpecs > *')||[]).length"))


print("--- form ---")
ev("""(function(){
  var f=document.getElementById('quoteForm');
  if(!f) return 'no form';
  document.getElementById('name').value='Test Name';
  document.getElementById('email').value='test@example.com';
  document.getElementById('whatsapp').value='12345678';
  document.getElementById('message').value='Testing the form handler.';
  var before=location.href;
  var evt=new Event('submit',{cancelable:true,bubbles:true});
  f.dispatchEvent(evt);
  return JSON.stringify({defaultPrevented:evt.defaultPrevented, urlSame:location.href===before});
})()""")
time.sleep(2)
print("success visible:", ev("(function(){var s=document.getElementById('formSuccess'); return s? !s.hidden : 'missing'})()"))
print("url now:", ev("location.href.split('#')[0]"))
print("api responses:", [(e["params"]["response"]["url"].split("/api")[1], e["params"]["response"]["status"]) for e in EVENTS
      if e.get("method") == "Network.responseReceived"
      and "/api/" in e.get("params", {}).get("response", {}).get("url", "")])
print("api requests:", [e["params"]["request"]["url"] for e in EVENTS
      if e.get("method") == "Network.requestWillBeSent"
      and "/api/" in e.get("params", {}).get("request", {}).get("url", "")]
)

sock.close(); proc.terminate()
