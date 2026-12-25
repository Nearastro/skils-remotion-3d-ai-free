#!/usr/bin/env python3
"""Build src/data/episodeScript.json from lines.json (aligned word timing) + the shot list below.
A shot starts at an anchor word (line id, word token, nth) and lasts until the next shot starts."""
import json, re, os
FPS = 30
# ---- opsi output (ubah lewat environment variable) ----
OUT_W = int(os.environ.get('OUT_W', 1080))            # 1080 = HD vertikal (default); 720 = lebih cepat
OUT_H = round(OUT_W * 16 / 9)
WM_TEXT = os.environ.get('WATERMARK_TEXT', '').strip()  # kosong = TANPA watermark (default)
WATERMARK = dict(text=WM_TEXT, opacity=float(os.environ.get('WATERMARK_OPACITY', 0.1)), position='top-center') if WM_TEXT else None
END_FOOTER = os.environ.get('END_FOOTER', '')
lines = json.load(open('src/data/lines.json'))
L = {l['id']: l for l in lines}
audio = json.load(open('src/data/audio.json'))
AUDIO_END = round(audio['duration'] * FPS)

def norm(s): return re.sub(r"[^\w]", "", s.lower())

def at(line, token=None, nth=0):
    l = L[line]
    if token is None:
        return round(l['start'] * FPS)
    hits = [w for w in l['words'] if norm(w['word']) == norm(token)]
    return round(hits[nth]['start'] * FPS)

# ---- common building blocks -------------------------------------------------
RAKA_T = dict(who='raka')
def raka(pose, pos, rotY=0, **k): return dict(who='raka', pose=pose, pos=pos, rotY=rotY, **k)
def sari(pose, pos, rotY=0, **k): return dict(who='sari', pose=pose, pos=pos, rotY=rotY, **k)
def cam(f, t, look, fov=32, lookFrom=None, shake=None, fovFrom=None):
    c = dict(**{'from': f}, to=t, lookAt=look, fov=fov)
    if lookFrom: c['lookFrom'] = lookFrom
    if shake: c['shake'] = shake
    if fovFrom: c['fovFrom'] = fovFrom
    return c

RAKA_K = (-0.4, 0, -0.78)          # Raka seated, facing +z
SARI_K = (0.45, 0, 0.78)           # Kak Sari seated, facing -z
MART_K = [0.12, 0.775, 0.0]

notes_macro = dict(type='notes', items=[
    dict(pos=[-0.07, 0.79, -0.07], rot=0.1, text=['Martabak Telor.', 'Pesanan semalam.'], w=0.24),
    dict(pos=[0.1, 0.80, -0.05], rot=-0.08, text=['Martabak Telor.', 'Pesanan semalam.'], w=0.22),
])
money_macro = dict(type='money', pos=[-0.04, 0.775, 0.19], n=4, spread=0.9, bounce=True, scale=0.95)

# pos ronda positions
HUT_BENCH_R = (-0.9, 0.5, -0.62)   # bench sitting (y is absolute above hut floor 0.14)
shots = []
def S(id, anchor, kind='3d', **k):
    shots.append(dict(id=id, anchor=anchor, kind=kind, **k))

# L01 -- money & notes on the table (macro), then Raka reacting
S('s01_macro_money', ('L01', None), env='kitchen', rain=False,
  camera=dict(cam([0.15, 1.85, 1.25], [0.1, 1.8, 1.1], [0.0, 0.78, 0.0], fov=34), roll=-0.12),
  actors=[], props=[notes_macro, money_macro])
S('s02_raka_reaction', ('L01', 'bayar'), env='kitchen',
  camera=cam([2.7, 1.5, 1.3], [2.5, 1.45, 1.1], [-0.35, 1.05, -0.78], fov=34),
  actors=[raka('sit_table', RAKA_K, 0, eyes='wide', brows='raised', mouth='open_small', headYaw=[0.5, 0.7]),
          sari('sit_table', SARI_K, math_pi := 3.14159, eyes='normal')],
  props=[dict(type='money', pos=[-0.05, 0.775, -0.2], n=4, spread=1.2), dict(type='martabak', pos=MART_K, rotY=0.3)])
# L02 -- riding to the pos ronda, then the empty hut
S('s03_ride_dry', ('L02', None), env='night', rain=False, scroll=0.22,
  camera=cam([2.7, 1.3, 6.2], [2.5, 1.28, 6.0], [0.1, 0.95, 1.6], fov=34, shake=dict(amp=0.004)),
  props=[dict(type='scooter', pos=[0, 0, 1.6], rotY=0, wheelSpeed=0.9,
              riders=[raka('ride', [0, 0, 0], 0, eyes='normal', brows='neutral', poncho=False)])],
  actors=[])
S('s04_hut_empty', ('L02', 'pos'), env='night', rain=False,
  camera=cam([2.4, 1.5, 7.0], [1.6, 1.45, 6.2], [0, 1.45, 0], fov=40),
  actors=[], props=[dict(type='coffee', pos=[1.2, 0.79, -0.55])])
# L03 -- coffee close-up
S('s05_coffee', ('L03', None), env='night', rain=False,
  camera=cam([1.0, 1.15, 0.9], [1.12, 1.0, 0.45], [1.2, 0.9, -0.55], fov=30),
  actors=[], props=[dict(type='coffee', pos=[1.2, 0.79, -0.55])])
# L04 -- Kak Sari speaks
S('s06_sari_speak', ('L04', None), env='kitchen',
  camera=cam([0.0, 1.6, -2.55], [0.05, 1.58, -2.45], [0.35, 1.2, 0.78], fov=48),
  actors=[sari('sit_table', SARI_K, 3.14159, eyes='normal', brows='neutral'),
          raka('sit_table', RAKA_K, 0, eyes='normal')],
  props=[dict(type='martabak', pos=MART_K, rotY=0.3)])
S('s07_raka_listen', ('L04', 'lagi'), env='kitchen',
  camera=cam([2.6, 1.4, 0.2], [2.4, 1.4, 0.0], [-0.4, 1.05, -0.78], fov=30),
  actors=[raka('sit_table', RAKA_K, 0, eyes='half_lid', brows='neutral', headYaw=[0.6, 0.7]),
          sari('sit_table', SARI_K, 3.14159)],
  props=[dict(type='martabak', pos=MART_K, rotY=0.3)])
# L05 -- Raka asks
S('s08_raka_ask', ('L05', None), env='kitchen',
  camera=cam([0.05, 1.6, 2.55], [0.0, 1.58, 2.45], [-0.3, 1.2, -0.78], fov=48),
  actors=[raka('sit_table', RAKA_K, 0, eyes='normal', brows='raised'),
          sari('sit_table', SARI_K, 3.14159)],
  props=[dict(type='martabak', pos=MART_K, rotY=0.3)])
S('s09_sari_hmm', ('L05', 'gak'), env='kitchen',
  camera=cam([0.0, 1.6, -2.55], [0.05, 1.58, -2.45], [0.35, 1.2, 0.78], fov=48),
  actors=[sari('sit_table', SARI_K, 3.14159, eyes='half_lid', brows='neutral'),
          raka('sit_table', RAKA_K, 0)], props=[dict(type='martabak', pos=MART_K, rotY=0.3)])
# L06
S('s10_sari_order', ('L06', None), env='kitchen',
  camera=cam([0.0, 1.6, -2.55], [0.05, 1.58, -2.45], [0.35, 1.2, 0.78], fov=48),
  actors=[sari('sit_table', SARI_K, 3.14159, eyes='normal', brows='angry'),
          raka('sit_table', RAKA_K, 0)], props=[dict(type='martabak', pos=MART_K, rotY=0.3)])
S('s11_box_closeup', ('L06', 'anterin'), env='kitchen',
  camera=cam([-0.3, 1.1, 0.9], [-0.05, 0.95, 0.55], [0.12, 0.85, 0.0], fov=30),
  actors=[], props=[dict(type='martabak', pos=MART_K, rotY=0.3), dict(type='money', pos=[-0.1, 0.775, 0.1], n=3)])
# L07 -- wrapping the martabak
S('s12_wrap_wide', ('L07', None), env='kitchen',
  camera=cam([2.7, 1.5, 1.3], [2.5, 1.45, 1.1], [-0.3, 1.0, -0.5], fov=34),
  actors=[raka('sit_table', RAKA_K, 0, eyes='normal', brows='neutral', headPitch=0.15)],
  props=[dict(type='martabak', pos=MART_K, rotY=0.3, plastic=[0, 1])])
S('s13_wrap_close', ('L07', 'plastik'), env='kitchen',
  camera=cam([-0.2, 1.1, 0.9], [0.0, 0.98, 0.6], [0.12, 0.9, 0.0], fov=28),
  actors=[], props=[dict(type='martabak', pos=MART_K, rotY=0.3, plastic=[1, 2])])
# L08 -- ride in the rain
S('s14_ride_rain', ('L07', 'air'), env='night', scroll=0.3, rain=True,
  camera=cam([2.9, 1.3, 6.0], [2.3, 1.25, 5.5], [0.1, 0.95, 1.6], fov=34, shake=dict(amp=0.006)),
  props=[dict(type='scooter', pos=[0, 0, 1.6], rotY=0, wheelSpeed=1.0,
              riders=[raka('ride', [0, 0, 0], 0, eyes='half_lid', brows='neutral', poncho=True)])],
  actors=[])
S('s15_poncho_close', ('L08', 'pakai'), env='night', scroll=0.3, rain=True,
  camera=cam([1.9, 1.25, 5.0], [1.5, 1.2, 4.5], [0.12, 1.05, 1.6], fov=32, shake=dict(amp=0.006)),
  props=[dict(type='scooter', pos=[0, 0, 1.6], rotY=0, wheelSpeed=1.0,
              riders=[raka('ride', [0, 0, 0], 0, eyes='normal', brows='neutral', poncho=True, headYaw=[-0.8, -0.9])])],
  actors=[])
# L09 -- arriving, empty hut
S('s16_arrive', ('L09', None), env='night', rain=True,
  camera=cam([0.5, 1.4, 8.5], [-0.3, 1.35, 7.8], [-1.8, 0.9, 2.0], fov=38),
  props=[dict(type='scooter', pos=[-5, 0, 2.6], rotY=0, wheelSpeed=0, move=dict(from_=None) if False else None,
              riders=[raka('ride', [0, 0, 0], 0, eyes='normal', poncho=True)])],
  actors=[], _arrive=True)
S('s17_empty_again', ('L09', 'lagi-lagi'), env='night', rain=True,
  camera=cam([0.4, 1.3, 5.2], [0.2, 1.25, 4.8], [0.4, 0.9, -0.3], fov=34),
  props=[dict(type='coffee', pos=[1.2, 0.79, -0.55]),
         dict(type='scooter', pos=[-1.9, 0, 2.5], rotY=0, lightOn=True,
              riders=[raka('ride', [0, 0, 0], 0, eyes='half_lid', brows='sad', poncho=True)])],
  actors=[])
# L10 -- turning back, then the call
S('s18_turn', ('L10', None), env='night', rain=True,
  camera=cam([-0.2, 1.3, 4.6], [-0.7, 1.3, 4.2], [-1.9, 1.0, 2.5], fov=30),
  props=[dict(type='scooter', pos=[-1.9, 0, 2.5], rotY=0,
              riders=[raka('ride', [0, 0, 0], 0, eyes='look_side', look=1, brows='neutral', poncho=True, headYaw=[-0.5, -1.0])])],
  actors=[])
S('s19_call_ring', ('L10', 'bunyi'), kind='call', ui=dict(name='Kak Sari', clock='20.50'))
# L11 -- Kak Sari on the phone (answered), then Raka listening
S('s20_call_talk', ('L11', None), kind='call', ui=dict(name='Kak Sari', clock='20.50', answerAt=0))
S('s21_raka_phone', ('L11', 'dia'), env='night', rain=True,
  camera=cam([-0.4, 1.45, 3.7], [-0.6, 1.4, 3.3], [-1.9, 1.25, 2.5], fov=28),
  props=[dict(type='scooter', pos=[-1.9, 0, 2.5], rotY=0,
              riders=[raka('ride', [0, 0, 0], 0, eyes='normal', brows='raised', poncho=True, phone=True, armLift=0.5, headYaw=[-0.8, -0.9])])],
  actors=[])
# L12 -- first time he didn't cancel
S('s22_face_wide', ('L12', None), env='night', rain=True,
  camera=cam([-1.2, 1.5, 3.3], [-1.55, 1.48, 3.0], [-1.9, 1.35, 2.5], fov=38),
  props=[dict(type='scooter', pos=[-1.9, 0, 2.5], rotY=0,
              riders=[raka('ride', [0, 0, 0], 0, eyes='wide', brows='raised', poncho=True, headYaw=[-0.9, -1.0])])],
  actors=[])
# L13 -- waiting on the bench
S('s23_bench_wait', ('L13', None), env='night', rain=True,
  camera=cam([1.8, 1.35, 5.3], [1.2, 1.3, 4.7], [-0.9, 0.9, -0.2], fov=32),
  actors=[raka('sit_bench', [-0.9, 0.14, -0.55], 0.15, eyes='half_lid', brows='neutral', poncho=True)],
  props=[dict(type='coffee', pos=[1.2, 0.79, -0.55]), dict(type='scooter', pos=[-2.4, 0, 2.7], rotY=0, lightOn=False)])
# L14 -- time passes, message from Mamah
S('s24_wait_longer', ('L14', None), env='night', rain=True,
  camera=cam([-0.6, 1.2, 3.8], [-0.8, 1.2, 3.2], [-0.9, 0.95, -0.4], fov=28),
  actors=[raka('sit_bench', [-0.9, 0.14, -0.55], 0.15, eyes='look_side', look=-1, brows='sad', poncho=True, phone=True, armLift=0.6)],
  props=[dict(type='coffee', pos=[1.2, 0.79, -0.55])])
S('s25_lock', ('L14', 'pesan'), kind='lock',
  ui=dict(time='21.45', sender='MAMAH', message='Pintu depan dikunci jam sepuluh. Jangan telat.'))
# L15 -- door locked at ten sharp
S('s26_sad', ('L15', 'dikunci'), env='night', rain=True,
  camera=cam([-0.1, 1.35, 2.9], [-0.55, 1.3, 2.4], [-0.9, 1.05, -0.45], fov=26),
  actors=[raka('sit_bench', [-0.9, 0.14, -0.55], 0.15, eyes='half_lid', brows='sad', poncho=True, headPitch=0.12)],
  props=[])
# L16 -- Raka talks to Kak Sari
S('s27_raka_talk', ('L16', None), env='night', rain=True,
  camera=cam([-0.4, 1.35, 3.2], [-0.7, 1.3, 2.8], [-0.9, 1.05, -0.45], fov=28),
  actors=[raka('sit_bench', [-0.9, 0.14, -0.55], 0.15, eyes='normal', brows='sad', poncho=True, phone=True, armLift=0.5)],
  props=[])
S('s28_leave_box', ('L16', 'martabaknya'), env='night', rain=True,
  camera=cam([1.8, 1.4, 3.2], [1.4, 1.3, 2.7], [1.0, 0.95, -0.55], fov=28),
  actors=[raka('stand', [0.35, 0.14, -0.15], 0.9, eyes='normal', brows='sad', poncho=True)],
  props=[dict(type='martabak', pos=[1.2, 0.79, -0.55], rotY=0.2, plastic=[2, 2]), dict(type='coffee', pos=[1.45, 0.79, -0.5])])
# L17 -- Kak Sari answers
S('s29_sari_phone', ('L17', None), env='kitchen',
  camera=cam([-2.6, 1.4, -1.0], [-2.3, 1.35, -0.7], [0.35, 1.1, 0.9], fov=32),
  actors=[sari('stand', [0.35, 0, 1.3], 3.14159, eyes='normal', brows='neutral', phone=True, armLift=0.6, headYaw=[0.6, 0.6]),
          ],
  props=[])
S('s30_photo', ('L17', 'difoto'), env='night', rain=True,
  camera=cam([1.2, 1.3, 3.0], [1.1, 1.25, 2.7], [1.2, 0.95, -0.55], fov=28),
  actors=[raka('stand', [0.5, 0.14, 0.15], 0.5, eyes='normal', brows='neutral', poncho=True, phone=True, armLift=0.7)],
  props=[dict(type='martabak', pos=[1.2, 0.79, -0.55], rotY=0.2, plastic=[2, 2]), dict(type='coffee', pos=[1.45, 0.79, -0.5])],
  flashAt=24)
# L18 -- umbrella left on the bench
S('s31_umbrella', ('L18', None), env='night', rain=True,
  camera=cam([-0.6, 1.0, 1.5], [-0.8, 0.85, 1.05], [-1.2, 0.6, -0.65], fov=28),
  actors=[], props=[dict(type='umbrella', pos=[-1.2, 0.57, -0.6], rotY=0.1)])
S('s32_umbrella_wide', ('L18', 'tinggal'), env='night', rain=True,
  camera=cam([2.0, 1.5, 6.6], [1.3, 1.45, 6.0], [-0.4, 0.8, 0.0], fov=34),
  actors=[], props=[dict(type='umbrella', pos=[-1.2, 0.57, -0.6], rotY=0.1),
                    dict(type='martabak', pos=[1.2, 0.79, -0.55], rotY=0.2, plastic=[2, 2]),
                    dict(type='scooter', pos=[-2.4, 0, 2.7], rotY=0,
                         riders=[raka('ride', [0, 0, 0], 0, poncho=True, eyes='normal')])])
# L19 -- engine on; phone vibrates; chat
S('s33_start_engine', ('L19', None), env='night', rain=True,
  camera=cam([-0.6, 1.2, 4.6], [-1.0, 1.15, 4.0], [-2.1, 0.95, 2.7], fov=30, shake=dict(amp=0.004)),
  props=[dict(type='scooter', pos=[-2.1, 0, 2.7], rotY=0, wheelSpeed=0,
              riders=[raka('ride', [0, 0, 0], 0, eyes='normal', brows='neutral', poncho=True)])],
  actors=[])
S('s34_phone_buzz', ('L19', 'getar'), env='night', rain=True,
  camera=cam([-0.8, 1.45, 3.9], [-0.9, 1.4, 3.5], [-2.1, 1.25, 2.7], fov=26, shake=dict(amp=0.012)),
  props=[dict(type='scooter', pos=[-2.1, 0, 2.7], rotY=0,
              riders=[raka('ride', [0, 0, 0], 0, eyes='wide', brows='raised', poncho=True, phone=True, armLift=0.5, headYaw=[-0.8, -0.9])])],
  actors=[])
S('s35_chat', ('L19', 'chat'), kind='chat',
  ui=dict(name='Pelanggan', clock='21.52', message='Terima kasih martabaknya. Payungnya saya pinjam dulu, besok saya antar ke warung.'))
# L20 -- reading, then the empty hut reveal
S('s36_reveal', ('L20', 'datang'), env='night', rain=True,
  camera=cam([1.6, 1.4, 5.6], [1.0, 1.35, 5.0], [0.0, 0.85, -0.4], fov=32),
  actors=[], props=[dict(type='coffee', pos=[1.2, 0.79, -0.55])])
# L21 -- last line, riding off
S('s37_ride_away', ('L21', None), env='night', rain=True, scroll=0.3,
  camera=cam([3.0, 1.4, 6.3], [2.6, 1.3, 5.9], [0.1, 0.98, 1.6], fov=34, shake=dict(amp=0.006)),
  props=[dict(type='scooter', pos=[0, 0, 1.6], rotY=0, wheelSpeed=1.0,
              riders=[raka('ride', [0, 0, 0], 0, eyes='normal', brows='raised', poncho=True)])],
  actors=[])

KMAP = {'s18_turn':2.8,'s21_raka_phone':3.2,'s22_face_wide':3.4,'s11_box_closeup':1.5,'s13_wrap_close':1.5,
        's23_bench_wait':1.5,'s24_wait_longer':2.0,'s26_sad':2.2,'s27_raka_talk':2.0,'s28_leave_box':2.0,'s30_photo':2.0,
        's33_start_engine':3.0,'s34_phone_buzz':3.2,'s17_empty_again':1.3}
for s in shots:
    k = KMAP.get(s['id'])
    if k:
        c = s['camera']; la = c['lookAt']
        for key in ('from','to'):
            c[key] = [la[i] + (c[key][i]-la[i])*k for i in range(3)]
        c['from'][1] = max(c['from'][1], 1.0); c['to'][1] = max(c['to'][1], 1.0)
for s in shots:
    if s['id'] in ('s01_macro_money','s02_raka_reaction','s05_coffee','s06_sari_speak','s07_raka_listen','s08_raka_ask','s09_sari_hmm','s10_sari_order','s11_box_closeup','s12_wrap_wide','s13_wrap_close','s15_poncho_close','s21_raka_phone','s22_face_wide','s27_raka_talk','s29_sari_phone'):
        s['dof'] = True
    if s['id'] in ('s04_hut_empty','s32_umbrella_wide','s36_reveal'):
        s['car'] = True
# ----------------------------------------------------------------- timeline
for s in shots:
    s['startFrame'] = at(*s['anchor'])
shots.sort(key=lambda s: s['startFrame'])
shots[0]['startFrame'] = 0
NOTE_START = at('L21', 'lihat')
NOTE_END = NOTE_START + 135
END_START = NOTE_END
TOTAL = END_START + 105
for i, s in enumerate(shots):
    nxt = shots[i + 1]['startFrame'] if i + 1 < len(shots) else TOTAL
    s['durationInFrames'] = nxt - s['startFrame']
    s.pop('anchor')
    s.pop('_arrive', None) if False else None

# arrival shot: scooter moves in from the left, decelerating
for s in shots:
    if s['id'] == 's16_arrive':
        sc = s['props'][0]
        sc['move'] = dict(frm=None) if False else None
        sc['move'] = {'from': [-6.5, 0, 2.6], 'to': [-1.9, 0, 2.5], 'speed': 1.0}
        sc.pop('wheelSpeed', None)
    s.pop('_arrive', None)
    # scooters that move: wheel spins from distance (handled in renderer)

captions = []
cur = []
def flush():
    global cur
    if cur:
        captions.append(dict(text=' '.join(w[0] for w in cur).upper().strip(' ,.;:'),
                             startFrame=cur[0][1], endFrame=cur[-1][2],
                             speaker=cur[0][3] if cur[0][3] != 'NARATOR' else None))
        cur = []
for l in lines:
    for i, w in enumerate(l['words']):
        cur.append((w['word'], round(w['start'] * FPS), round(w['end'] * FPS), l['speaker']))
        last = i == len(l['words']) - 1
        if len(cur) >= 3 or last or w['word'].endswith(',') :
            flush()
# keep chunk visible until next starts (cap hold at 10 frames) and avoid gaps flicker
for i, c in enumerate(captions):
    nxt = captions[i + 1]['startFrame'] if i + 1 < len(captions) else c['endFrame'] + 8
    c['endFrame'] = min(max(c['endFrame'], c['startFrame'] + 8), nxt if nxt - c['endFrame'] < 12 else c['endFrame'] + 8)
    if i + 1 < len(captions) and c['endFrame'] > captions[i + 1]['startFrame']:
        c['endFrame'] = captions[i + 1]['startFrame']

out = dict(
    meta=dict(seriesNumber=1, episodeTitle='PESANAN POS RONDA', fps=FPS, width=1080, height=1920, outputWidth=OUT_W, outputHeight=OUT_H,
              totalFrames=TOTAL, audioEndFrame=AUDIO_END,
              watermark=WATERMARK),
    characters=dict(
        raka=dict(displayName='RAKA', badgeBgColor='#E5E7EB', badgeTextColor='#1F2937'),
        sari=dict(displayName='KAK SARI', badgeBgColor='#C084FC', badgeTextColor='#FFFFFF')),
    scenes=shots,
    overlays=[dict(type='note', startFrame=NOTE_START, endFrame=NOTE_END),
              dict(type='end', startFrame=END_START, endFrame=TOTAL, title='TAMAT',
                   subtitle='SERI 01 · PESANAN POS RONDA', footer=END_FOOTER)],
    captions=captions,
)
# SFX cue list for the audio mixer
cues = [
    ('paper_rustle', at('L01', None) + 2), ('paper_rustle', at('L01', 'tip')),
    ('vehicle_pass', at('L02', 'tiap')), ('crinkle', at('L07', 'bungkus')),
    ('engine', at('L08', 'tancap')), ('vehicle_pass', at('L09', None)),
    ('ringtone', at('L10', 'bunyi') - 3), ('notif', at('L14', 'pesan')),
    ('shutter', at('L17', 'difoto') + 24), ('engine_start', at('L19', 'nyalain')),
    ('vibrate', at('L19', 'getar')), ('notif', at('L19', 'chat')),
    ('engine', at('L21', None)), ('pen', NOTE_START + 14), ('pen', NOTE_START + 70), ('tada', END_START + 6),
]
out['sfx'] = [dict(name=n, frame=f) for n, f in cues]
json.dump(out, open('src/data/episodeScript.json', 'w'), ensure_ascii=False, indent=1)
for s in shots:
    print(f"{s['id']:22s} {s['startFrame']:5d} +{s['durationInFrames']:4d}  {s['startFrame']/FPS:6.2f}s")
print('note', NOTE_START, 'end', END_START, 'total', TOTAL, f'{TOTAL/FPS:.1f}s', 'captions', len(captions))
