"""Render fixed portfolio text. No visitor input, API key, or remote synthesis."""
import json, re, subprocess, wave
from pathlib import Path
from piper import PiperVoice, SynthesisConfig
from imageio_ffmpeg import get_ffmpeg_exe
output=Path('voice-pack')
output.mkdir(exist_ok=True)
rows=json.loads(Path('tools/voice-phrases.json').read_text())
def spoken(text, lang):
    if lang=='ur':
        for src,dst in [('مرزا رمیض','مِرزا رَمِیض'),('مرزا','مِرزا'),('رہنما','رَہنُما'),('وعلیکم السلام','وَعَلَیکُم السَّلَام'),('Download CV (PDF)','ڈاؤن لوڈ سی وی، پی ڈی ایف'),('WordPress Insights','ورڈ پریس اِن سائٹس'),('پروجیکٹس','پراجیکٹس'),('الف گروپ','اَلِف گُروپ')]:
            text=text.replace(src,dst)
    else:
        text=text.replace('Rahnuma','Reh noo ma').replace('Rameez','Ra meez').replace('ALIF GROUP','Alif Group').replace('SEO','S E O').replace('B2B','B to B')
    return text
for lang,model in [('ur','ur_PK-fasih-medium'),('en','en_US-joe-medium')]:
    voice=PiperVoice.load('/tmp/models/'+model+'.onnx')
    for row in rows:
        if row['lang']!=lang: continue
        assert re.fullmatch(r'[a-z.\-]+',row['id'])
        name=lang+'-'+row['id'].replace('.','-')+'.mp3'
        with wave.open('/tmp/phrase.wav','wb') as f:
            voice.synthesize_wav(spoken(row['text'],lang), f, syn_config=SynthesisConfig(length_scale=1.07 if lang=='ur' else 1.02,noise_scale=0.52,noise_w_scale=0.45))
        subprocess.run([get_ffmpeg_exe(),'-nostdin','-loglevel','error','-y','-i','/tmp/phrase.wav','-af','highpass=f=55,alimiter=limit=0.93','-codec:a','libmp3lame','-b:a','40k','-ac','1',str(output/name)],check=True)
        assert (output/name).stat().st_size>2500
        print(name,(output/name).stat().st_size)
