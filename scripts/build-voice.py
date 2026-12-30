"""Generate English offline score clips with FFmpeg's local Flite voice."""
import concurrent.futures, json, pathlib, subprocess, tempfile, wave
root=pathlib.Path(__file__).resolve().parents[1]/'public/audio';root.mkdir(parents=True,exist_ok=True)
ones='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split();tens='zero ten twenty thirty forty fifty sixty seventy eighty ninety'.split()
def words(n):
 if n<20:return ones[n]
 if n<100:return tens[n//10]+(' '+ones[n%10] if n%10 else '')
 return 'one hundred'+(' and '+words(n-100) if n!=100 else '')
texts=[words(n) for n in range(181)]+['bust','game shot']
def render(job):
 i,text=job
 args=['ffmpeg','-hide_banner','-loglevel','error','-f','lavfi','-i',f'flite=text={text}:voice=slt','-ar','16000','-ac','1','-f','s16le','pipe:1']
 return i,subprocess.check_output(args)
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool: clips=dict(pool.map(render,enumerate(texts)))
meta={};offset=0;pad=bytes(3200)
with tempfile.TemporaryDirectory() as temp:
 wav=pathlib.Path(temp)/'voice.wav'
 with wave.open(str(wav),'wb') as w:
  w.setnchannels(1);w.setsampwidth(2);w.setframerate(16000)
  for i in range(len(texts)):
   data=pad+clips[i]+pad;seconds=len(data)/32000;meta[str(i)]=[round(offset,5),round(seconds,5)];w.writeframes(data);offset+=seconds
 subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(wav),'-ac','1','-ar','16000','-b:a','32k',str(root/'scores-en.mp3')],check=True)
(root/'scores-en.json').write_text(json.dumps(meta,separators=(',',':')))
print('voice clips',len(meta),'duration',offset)
