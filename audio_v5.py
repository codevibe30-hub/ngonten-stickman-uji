# v5 mix: VO Puck di atas, BGM CC0 (free-sfx-bgm-pack, CC0 1.0) + hujan/petir/ambience sintetis bikinan sendiri pelan di bawah VO.
# Tanpa hit/whoosh di cut/teks. Output public/tiangbesi/mix.wav, loudnorm -14 LUFS via ffmpeg di workflow lokal.
import numpy as np, wave, subprocess, pathlib
sr=48000; dur=54.85; n=int(sr*dur); t=np.arange(n)/sr
def read(p):
    import soundfile as sf
    x,s=sf.read(p); 
    if x.ndim>1: x=x.mean(1)
    if s!=sr: x=np.interp(np.arange(int(len(x)*sr/s)), np.arange(len(x))*sr/s, x)
    return x
try:
    voice=read('public/tiangbesi/voice.wav'); bgm=read('public/tiangbesi/bgm-cc0.wav')
except Exception:
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i','public/tiangbesi/voice.wav','-ar',str(sr),'-ac','1','/tmp/v.wav'],check=True)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i','public/tiangbesi/bgm-cc0.wav','-ar',str(sr),'-ac','1','/tmp/b.wav'],check=True)
    def rd(p):
        w=wave.open(p); x=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16)/32768; return x
    voice=rd('/tmp/v.wav'); bgm=rd('/tmp/b.wav')
mix=np.zeros(n); mix[:min(n,len(voice))]+=voice[:n]*0.95
# BGM loop pelan -22dB, fade in/out, duck saat badai
b=np.tile(bgm, int(np.ceil(n/len(bgm))))[:n]; b=b/(np.max(np.abs(b))+1e-9)*0.07
env=np.minimum(1,t/2)*np.minimum(1,(dur-t)/2.5); env*=np.where((t>22)&(t<43),0.55,1)
mix+=b*env
rng=np.random.default_rng(7)
# hujan: noise terfilter (moving average) hanya adegan badai-sambar, pelan
noise=rng.standard_normal(n); rain=np.convolve(noise,np.ones(240)/240,mode='same')*2.2
renv=np.clip((t-22)/2,0,1)*np.clip((43.5-t)/1.5,0,1)
mix+=rain*renv*0.045
# ambience warung pagi/sore: dengung halus + kicau sintetis jarang, sangat pelan
mix+=np.sin(2*np.pi*180*t)*0.004*np.where(t<22,1,0.3)
for s in [2.5,7.0,45.0,50.0]:
    tt=t-s; chirp=np.sin(2*np.pi*(2400+600*np.sin(2*np.pi*8*tt))*tt)*np.exp(-tt*6)*(tt>0)
    mix+=chirp*0.012
# petir jauh + sambaran: rumble sine rendah fade panjang, di bawah VO, tanpa crack tajam
for s,amp in [(27.3,0.10),(28.3,0.12),(29.3,0.14),(32.5,0.22)]:
    tt=t-s; r=np.sin(2*np.pi*(52-18*np.clip(tt,0,2))*tt)*np.exp(-np.clip(tt,0,None)*1.1)*(tt>0)
    mix+=r*amp
mix=np.clip(mix,-0.98,0.98)
w=wave.open('public/tiangbesi/mix-raw.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
w.writeframes((mix*32767).astype(np.int16).tobytes()); w.close()
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','public/tiangbesi/mix-raw.wav','-af','loudnorm=I=-12.4:TP=-1.5:LRA=11','-ar',str(sr),'public/tiangbesi/mix.wav'],check=True)
print('mix ok')
