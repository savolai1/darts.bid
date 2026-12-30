"""Build the bundled English arena caller sprite from four original recordings.

Requires Python/numpy/scipy, FFmpeg and the four score-voice source WAVs.
Arguments: units.wav teens.wav tens.wav one-eighty.wav
The source WAVs are not needed to build/deploy the PWA; the finished sprite is included.
"""
import json, pathlib, sys, tempfile, subprocess
import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly, butter, sosfilt
from math import gcd

rate=24000
root=pathlib.Path(__file__).resolve().parents[1]/'public/audio'
segments=[
 [(1.36,1.84),(4.48,4.84),(7.48,7.90),(10.48,10.84),(13.48,13.92),(16.46,16.94),(19.36,19.92),(22.36,22.86),(25.48,25.88),(28.50,29.06)],
 [(0.04,1.78),(3.32,4.84),(6.36,8.04),(9.42,10.74),(12.34,13.78),(15.32,16.76),(18.32,19.62),(21.32,22.68),(24.30,25.58),(27.30,28.62)],
 [(1.24,1.82),(4.36,4.88),(7.40,7.86),(10.38,10.88),(13.34,13.90),(16.26,16.94),(19.34,19.84),(22.32,22.92),(25.32,25.94),(28.30,28.86),(30.76,31.88),(34.56,35.26)],
 [(0.14,4.28)],
]
def extract(path,bounds):
 sr,x=wavfile.read(path)
 x=x.astype(np.float64)
 if x.ndim==2:x=x.mean(axis=1)
 d=gcd(sr,rate);x=resample_poly(x,rate//d,sr//d)
 x=sosfilt(butter(2,75,fs=rate,btype='highpass',output='sos'),x)
 out=[]
 for a,b in bounds:
  y=x[max(0,round((a-.055)*rate)):round((b+.075)*rate)].copy()
  rms=np.sqrt(np.mean(y*y))
  if rms<=0:raise ValueError('Silent recording '+str(path))
  y=y*(.115/rms)
  # Gentle soft compression, consistent loudness and de-clicking.
  y=.84*np.tanh(y/.84)
  fade=np.linspace(0,1,round(.012*rate));y[:len(fade)]*=fade;y[-len(fade):]*=fade[::-1]
  out.append(y)
 return out
if len(sys.argv)!=5:raise SystemExit(__doc__)
units,teens,tens,special=(extract(p,b) for p,b in zip(sys.argv[1:],segments))
def silence(seconds):return np.zeros(round(seconds*rate))
def join(*clips):
 return np.concatenate([v for i,c in enumerate(clips) for v in ([silence(.035),c] if i else [c])])
def score(n):
 if n<10:return units[n]
 if n<20:return teens[n-10]
 if n<100:
  t=tens[n//10-2];return join(t,units[n%10]) if n%10 else t
 if n==100:return tens[8]
 if n==140:return tens[10]
 if n==180:return special[0]
 return join(tens[9],score(n-100))
clips=[score(n) for n in range(181)]+[tens[11]]
meta={};out=[];pos=0
for n,clip in enumerate(clips):
 # A subtle arena reflection; no applause/music. Keep tail inside each clip.
 y=np.concatenate([clip,silence(.14)])
 for delay,gain in [(.043,.13),(.088,.07),(.127,.035)]:
  k=round(delay*rate);y[k:k+len(clip)]+=gain*clip
 y=np.concatenate([silence(.07),np.clip(y,-.94,.94),silence(.1)])
 meta[str(n)]=[round(pos/rate,6),round(len(y)/rate,6)]
 pos+=len(y);out.append(y)
with tempfile.TemporaryDirectory() as temp:
 wav=pathlib.Path(temp)/'caller.wav'
 wavfile.write(wav,rate,(np.concatenate(out)*32767).astype(np.int16))
 subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(wav),'-ac','1','-ar',str(rate),'-b:a','48k',str(root/'caller-en.mp3')],check=True)
(root/'caller-en.json').write_text(json.dumps(meta,separators=(',',':')))
print(f'{len(meta)} clips, {pos/rate:.2f} seconds')
