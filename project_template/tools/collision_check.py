#!/usr/bin/env python3
"""Cek fisika statis: karakter/skuter menembus benda padat, dan properti melayang/tenggelam.
Pakai setelah build_script.py:  python3 tools/collision_check.py   (exit 1 bila ada temuan)
Ini pemeriksaan kasar (footprint lingkaran vs kotak). Tetap lihat still/frames untuk memastikan."""
import json, sys, math
S = json.load(open('src/data/episodeScript.json'))
SOL = json.load(open('tools/solids.json'))
R_ACTOR, R_SCOOTER = 0.22, 0.55
issues = []
def hit(px, pz, r, b):  # lingkaran (px,pz,r) vs kotak xz
    cx = min(max(px, b[0]), b[1]); cz = min(max(pz, b[4]), b[5])
    return (px - cx) ** 2 + (pz - cz) ** 2 < r * r
def check_body(sid, name, pos, y0, r, sit, env):
    for s in SOL.get(env, []):
        b = s['box']
        if sit and s.get('sit_ok'): continue
        if y0 + 1.5 < b[2] or y0 > b[3] - 0.02: continue   # tidak sebidang vertikal
        if hit(pos[0], pos[2], r, b):
            issues.append(f"{sid}: {name} menembus '{s['name']}' di x={pos[0]:.2f}, z={pos[2]:.2f}")
def supports(env): return [s for s in SOL.get(env, []) if s.get('support')]
for sc in S['scenes']:
    env = sc.get('env')
    if env not in SOL: continue
    for a in sc.get('actors') or []:
        check_body(sc['id'], a['who'], a['pos'], a['pos'][1], R_ACTOR, a.get('pose', '').startswith('sit'), env)
    for p in sc.get('props', []):
        t = p['type']
        if t == 'scooter':
            pts = [p['pos']]
            if 'move' in p:
                f, to = p['move']['from'], p['move']['to']
                pts = [[f[i] + (to[i] - f[i]) * k / 20 for i in range(3)] for k in range(21)]
            for q in pts: check_body(sc['id'], 'skuter', q, 0, R_SCOOTER, False, env)
            continue
        items = p.get('items') if t == 'notes' else [p]
        if t not in ('money', 'martabak', 'coffee', 'notes', 'umbrella'): continue
        for it in items:
            pos = it['pos']
            if pos[1] < 0.3: continue
            sup = [s for s in supports(env) if s['box'][0] <= pos[0] <= s['box'][1] and s['box'][4] <= pos[2] <= s['box'][5]]
            if not sup:
                issues.append(f"{sc['id']}: {t} melayang di udara (x={pos[0]:.2f}, z={pos[2]:.2f}, y={pos[1]:.2f}) tanpa permukaan di bawahnya"); continue
            top = sup[0]['top']
            tol = 0.12 if t == 'umbrella' else 0.06
            if pos[1] > top + tol: issues.append(f"{sc['id']}: {t} melayang {pos[1]-top:.2f} m di atas '{sup[0]['name']}'")
            if pos[1] < top - 0.01: issues.append(f"{sc['id']}: {t} tenggelam {top-pos[1]:.2f} m ke dalam '{sup[0]['name']}'")
if issues:
    print(f'FISIKA: {len(issues)} temuan'); [print(' -', i) for i in sorted(set(issues))]; sys.exit(1)
print('FISIKA OK: tidak ada penembusan benda padat / properti melayang yang terdeteksi (cek visual tetap wajib).')
