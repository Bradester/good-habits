"""Makes the bell tracks and app icons. Needs numpy and ffmpeg."""
import subprocess, wave, struct, zlib, os
import numpy as np
R = 44100; TAIL = 12
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public")

def bell():
    t = np.arange(R * TAIL) / R
    s = np.zeros_like(t)
    # (frequency ratio, loudness, decay seconds) of a small bronze bowl
    for ratio, amp, decay in [(1,1,3.6),(1.003,.6,3.4),(2.71,.5,2.0),(5.15,.25,1.0),(8.3,.1,.5)]:
        s += amp * np.sin(2*np.pi*330*ratio*t) * np.exp(-t/decay)
    s *= np.minimum(1, t/0.006) * np.minimum(1, (TAIL - t)/0.5)
    return s / np.abs(s).max() * 0.8

def track(name, seconds):
    b = bell(); x = np.zeros(R * (seconds + TAIL))
    x[:len(b)] += b; x[R*seconds:R*seconds+len(b)] += b
    wav = f"/tmp/{name}.wav"
    with wave.open(wav, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(R)
        w.writeframes((x * 32767).astype("<i2").tobytes())
    subprocess.run(["ffmpeg","-y","-loglevel","error","-i",wav,"-c:a","aac","-b:a","96k",
                    "-movflags","+faststart",f"{OUT}/audio/{name}.m4a"], check=True)

def icon(n):
    y, x = np.mgrid[0:n, 0:n] / n
    img = np.zeros((n, n, 3)); img[:] = (22, 48, 43)
    r = np.hypot(x-.5, y-.62)
    img[(r < .2)] = (244, 190, 92)
    for q in (.27, .34): img[(abs(r-q) < .012) & (y < .62)] = (244, 190, 92)
    img[y > .62] = (22, 48, 43); img[(abs(y-.66) < .014) & (abs(x-.5) < .36)] = (232, 240, 236)
    raw = b"".join(b"\0" + row.astype("uint8").tobytes() for row in img)
    c = lambda k, d: struct.pack(">I", len(d)) + k + d + struct.pack(">I", zlib.crc32(k+d))
    open(f"{OUT}/icons/icon-{n}.png","wb").write(b"\x89PNG\r\n\x1a\n" +
        c(b"IHDR", struct.pack(">IIBBBBB", n, n, 8, 2, 0, 0, 0)) + c(b"IDAT", zlib.compress(raw, 9)) + c(b"IEND", b""))

# The app needs only the full track.
track("bell-14min", 840)
for n in (180, 192, 512): icon(n)
