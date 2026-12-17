import json, os, subprocess, time, urllib.request, base64, sys, socket, struct
from urllib.parse import urlparse

EXE = r"C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
PORT = 9334
W = int(sys.argv[1]) if len(sys.argv) > 1 else 1440
OUT = sys.argv[2] if len(sys.argv) > 2 else "build/shot.png"
SEL = sys.argv[3] if len(sys.argv) > 3 else "section.services"

prof = os.path.abspath('build/edgeprof2')
os.makedirs(prof, exist_ok=True)
proc = subprocess.Popen([EXE, f"--remote-debugging-port={PORT}", f"--user-data-dir={prof}",
                         "--headless=new", "--disable-gpu", "--hide-scrollbars",
                         f"--window-size={W},1000", "about:blank"],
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
    d = json.dumps(obj).encode(); h = bytearray([0x81]); n = len(d); m = os.urandom(4)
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

def call(method, params=None):
    mid[0] += 1
    send({"id": mid[0], "method": method, "params": params or {}})
    while True:
        msg = recv()
        if msg and msg.get("id") == mid[0]:
            return msg

call("Page.enable"); call("Runtime.enable")
call("Emulation.setDeviceMetricsOverride",
     {"width": W, "height": 1000, "deviceScaleFactor": 1, "mobile": W < 600})
call("Page.navigate", {"url": "http://127.0.0.1:8815/index.html"})
time.sleep(9)

expr = f"""(() => {{
  const s = document.querySelector('{SEL}');
  if (!s) return JSON.stringify({{error:'not found'}});
  s.scrollIntoView({{block:'start'}});
  const r = s.getBoundingClientRect();
  return JSON.stringify({{top: r.top + window.scrollY, h: r.height, w: r.width}});
}})()"""
info = json.loads(call("Runtime.evaluate", {"expression": expr, "returnByValue": True})["result"]["result"]["value"])
print("box:", info)
H = info["h"]
shot = call("Page.captureScreenshot", {"format": "png", "captureBeyondViewport": True,
            "clip": {"x": 0, "y": info["top"], "width": W, "height": H, "scale": 1}})
open(OUT, "wb").write(base64.b64decode(shot["result"]["data"]))
print("saved", OUT)
sock.close(); proc.terminate()
