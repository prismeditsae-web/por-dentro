"""voz_gemini.py · pasa la voz de Gemini (assets/voz.wav + assets/transcript.json, que deja voz.sh) al formato del motor 2D.

  python voz_gemini.py <proyecto>

Lee <proyecto>/voz.txt (lo que se dice), <proyecto>/assets/voz.wav y <proyecto>/assets/transcript.json
y deja <proyecto>/voz/voz.wav, voz/timeline.json y voz/timeline.js, con las palabras del GUION
(no las que oyó whisper) puestas sobre los tiempos reales de la voz.
"""
import json, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import voz as V

proy = pathlib.Path(sys.argv[1]).resolve()
texto = (proy / 'voz.txt').read_text(encoding='utf-8').strip()
crudo = json.loads((proy / 'assets' / 'transcript.json').read_text(encoding='utf-8'))
if isinstance(crudo, dict): crudo = crudo.get('words') or [w for sg in crudo.get('segments', []) for w in sg.get('words', [])]
if crudo and isinstance(crudo[0], dict) and 'words' in crudo[0]: crudo = [w for sg in crudo for w in sg['words']]
ws = [{'w': str(p.get('text') or p.get('word') or p.get('w') or '').strip(), 's': float(p.get('start', p.get('s', 0))), 'e': float(p.get('end', p.get('e', 0)))}
      for p in crudo]
ws = [w for w in ws if w['w']]
if not ws: sys.exit('transcript.json no trae palabras.')
n_txt = len(texto.split())
if len(ws) < 0.9 * n_txt: print(f'AVISO: whisper solo oyó {len(ws)} de {n_txt} palabras.')
V.guardar(proy, V._al_guion(texto, ws), proy / 'assets' / 'voz.wav', 'gemini + whisper (palabras del guion)')
