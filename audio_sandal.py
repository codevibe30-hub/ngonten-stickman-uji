import subprocess, wave, json, pathlib
import numpy as np
sr=48000; root=pathlib.Path('voice-sandal'); lines=json.loads(pathlib.Path('voice-sandal/lines.json').read_text()) if pathlib.Path('voice-sandal/lines.json').exists() else None
texts=["Pak Darto! Cepat sini! Sandal jepit saya kok ada di atap warung?","Lho, tadi malam kan Ibu lempar ke kucing yang nyuri ikan.","Saya lempar satu, Pak. Itu dua-duanya nangkring rapi.","Berarti kucingnya sopan, Bu. Habis dilempar, sandalnya diparkir sekalian.","Jangan bercanda. Turunkan, saya mau ke pasar.","Siap. Tapi kalau dua-duanya di atap, Ibu jalan pakai apa?","Satu kaki pakai sandal, satu kaki nyeker. Makanya pincang dari tadi.","Pantas. Saya kira Ibu lagi latihan tari tradisional.","Turunkan dulu, baru komentar.","Dapat! Eh, tunggu. Di solnya ada tulisan.","Tulisan apa?","'Milik Bu Sri. Jangan dipinjam Pak Darto lagi.'","Nah! Itu sandal saya yang hilang minggu lalu!","Lho, terus yang di atap satunya lagi sandal siapa?","Coba Bapak lihat kaki Bapak sendiri.","Astaga... ini sandal saya. Pantes dari tadi sempit sebelah.","Berarti Bapak sendiri yang naik atap bawa sandal saya?","Saya cuma mau ngusir kucing, Bu. Sandalnya ikut pulang sendiri.","Mulai besok sandal Bapak saya kasih nama juga.","Tulis saja, Bu: 'Pak Darto, jangan naik atap lagi.'"]
whos=["busri","pakdarto"]*10
def read(p):
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',str(p),'-ar',str(sr),'-ac','1','/tmp/x.wav'],check=True)
    w=wave.open('/tmp/x.wav'); x=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16)/32768; return x
parts=[]; meta=[]; t=0.15
for i,(who,text) in enumerate(zip(whos,texts)):
    x=read(root/f"line-{i:02d}-{who}.wav")
    # trim silence edges lightly
    idx=np.where(np.abs(x)>0.01)[0]
    if len(idx): x=x[max(0,idx[0]-1200):idx[-1]+2400]
    dur=len(x)/sr; meta.append({"i":i,"who":who,"text":text,"start":round(t,3),"end":round(t+dur,3),"dur":round(dur,3)})
    parts.append((t,x)); t+=dur+0.22
total=t+0.55; n=int(sr*total); mix=np.zeros(n)
for s,x in parts: mix[int(s*sr):int(s*sr)+len(x)]+=x*0.96
bgm=read('public/tiangbesi/bgm-cc0.wav'); b=np.tile(bgm,int(np.ceil(n/len(bgm))))[:n]; b=b/(np.max(np.abs(b))+1e-9)*0.055
tt=np.arange(n)/sr; env=np.minimum(1,tt/1.5)*np.minimum(1,(total-tt)/2)
mix+=b*env
# warung ambience: kicau + denting gelas pelan sintetis
for s in [3,11,23,37,49]:
    if s<total-1:
        u=tt-s; mix+=np.sin(2*np.pi*(2300+500*np.sin(2*np.pi*7*u))*u)*np.exp(-np.clip(u,0,None)*5)*(u>0)*0.010
for s in [6.5,19,31,44]:
    if s<total-1:
        u=tt-s; mix+=np.sin(2*np.pi*3200*u)*np.exp(-np.clip(u,0,None)*18)*(u>0)*0.012
mix=np.clip(mix,-0.98,0.98)
pathlib.Path('public/sandal').mkdir(parents=True,exist_ok=True)
w=wave.open('public/sandal/mix-raw.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((mix*32767).astype(np.int16).tobytes());w.close()
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','public/sandal/mix-raw.wav','-af','atempo=1.18,loudnorm=I=-14:TP=-1.5:LRA=11','-ar',str(sr),'public/sandal/mix.wav'],check=True)
meta=[{**m,"start":round(m["start"]/1.18,3),"end":round(m["end"]/1.18,3),"dur":round(m["dur"]/1.18,3)} for m in meta]; total=total/1.18
pathlib.Path('voice-sandal/meta.json').write_text(json.dumps({"total":round(total,3),"lines":meta},indent=1))
print(total,meta)
