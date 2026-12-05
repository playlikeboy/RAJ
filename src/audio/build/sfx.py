"""Builds RAJ's sound bank: slices, trims, normalises and encodes the CC0 source
recordings into assets/audio/sfx/*.ogg (mono Vorbis) and writes assets/audio/bank.json.

Usage (from the repo root):
  uv run --with numpy python -I src/audio/build/sfx.py <raw dir> <fork dir>
<raw dir>  holds the extracted OpenGameArt packs (see SPEC paths), <fork dir> the extra
CC0 downloads with their manifest.json. Needs ffmpeg with libvorbis on PATH.
Then run src/audio/build/real.py (the real-recording pass and the radio), which merges into
the bank.json written here.
"""
import glob, json, os, subprocess, sys, tempfile
import numpy as np

SR = 44100
OUT = 'assets/audio/sfx'
RAW, EXTRA = sys.argv[1], sys.argv[2]


def load(path, sr=SR):
    """Decode anything ffmpeg reads into mono float32 at sr."""
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def env_db(x, win=256):
    n = len(x) // win
    if n == 0:
        return np.array([-120.0])
    e = np.sqrt(np.mean(x[: n * win].reshape(n, win) ** 2, axis=1) + 1e-12)
    return 20 * np.log10(e)


def trim(x, floor_db=-50, pre=0.004, fade=0.04, maxlen=None, sr=SR):
    """Cut leading/trailing quiet (relative to the peak), cap the length, fade the tail."""
    win = 256
    e = env_db(x, win)
    top = e.max()
    on = np.where(e > top + floor_db)[0]
    if len(on) == 0:
        return x[:0]
    a = max(0, on[0] * win - int(pre * sr))
    b = min(len(x), (on[-1] + 1) * win)
    y = x[a:b].copy()
    if maxlen:
        y = y[: int(maxlen * sr)]
    f = min(len(y), int(fade * sr))
    if f > 0:
        y[-f:] *= np.linspace(1, 0, f) ** 2
    y[: min(len(y), 32)] *= np.linspace(0, 1, min(len(y), 32))
    return y


def onsets(x, rel_db=-18, gap=0.25, sr=SR, win=256):
    """Start samples of events whose level jumps above peak+rel_db after a quiet gap."""
    e = env_db(x, win)
    th = e.max() + rel_db
    res, last = [], -1e9
    for i in range(1, len(e)):
        if e[i] > th and e[i - 1] <= th and (i * win - last) > gap * sr:
            # back up to the true start of the transient
            j = i
            while j > 0 and e[j - 1] > th - 25 and (i - j) < 8:
                j -= 1
            res.append(j * win)
            last = i * win
    return res


def slices(x, maxlen=1.5, rel_db=-18, gap=0.25, floor_db=-48, min_peak_rel=None, sr=SR):
    """Split a take with several events into one array per event."""
    st = onsets(x, rel_db, gap, sr)
    out = []
    peak_all = np.abs(x).max() + 1e-9
    for i, s in enumerate(st):
        e = st[i + 1] if i + 1 < len(st) else len(x)
        seg = x[s: min(e, s + int(maxlen * sr))]
        if min_peak_rel is not None and np.abs(seg).max() < peak_all * min_peak_rel:
            continue
        seg = trim(seg, floor_db=floor_db, maxlen=maxlen, sr=sr)
        if len(seg) > 0.03 * sr:
            out.append(seg)
    return out


def peak_norm(x, db=-1.0):
    p = np.abs(x).max()
    return x * (10 ** (db / 20) / p) if p > 0 else x


def rms_norm(x, db=-20.0):
    r = np.sqrt(np.mean(x ** 2)) + 1e-12
    y = x * (10 ** (db / 20) / r)
    p = np.abs(y).max()
    return y * (0.95 / p) if p > 0.95 else y


def biquad(x, kind, f, q=0.707, sr=SR):
    w = 2 * np.pi * f / sr
    c, s = np.cos(w), np.sin(w)
    al = s / (2 * q)
    if kind == 'lp':
        b = [(1 - c) / 2, 1 - c, (1 - c) / 2]
    else:
        b = [(1 + c) / 2, -(1 + c), (1 + c) / 2]
    a = [1 + al, -2 * c, 1 - al]
    b = [v / a[0] for v in b]
    a1, a2 = a[1] / a[0], a[2] / a[0]
    y = np.zeros_like(x)
    x1 = x2 = y1 = y2 = 0.0
    for i in range(len(x)):  # small files only; beds use ffmpeg filters instead
        x0 = x[i]
        y0 = b[0] * x0 + b[1] * x1 + b[2] * x2 - a1 * y1 - a2 * y2
        x2, x1, y2, y1 = x1, x0, y1, y0
        y[i] = y0
    return y


def loopify(x, xf=1.5, sr=SR):
    """Equal-power crossfade of the tail into the head, so the file loops without a click."""
    n = int(xf * sr)
    if len(x) < 3 * n:
        n = len(x) // 4
    head, tail = x[:n], x[-n:]
    t = np.linspace(0, np.pi / 2, n)
    mixed = tail * np.cos(t) + head * np.sin(t)
    return np.concatenate([mixed, x[n:-n]])


def encode(x, name, sr=SR, q=2, ffilter=None):
    os.makedirs(OUT, exist_ok=True)
    with tempfile.NamedTemporaryFile(suffix='.f32', delete=False) as f:
        f.write(x.astype(np.float32).tobytes())
        tmp = f.name
    cmd = ['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', tmp]
    if ffilter:
        cmd += ['-af', ffilter]
    cmd += ['-ar', str(sr), '-c:a', 'libvorbis', '-q:a', str(q), f'{OUT}/{name}.ogg']
    subprocess.run(cmd, check=True)
    os.unlink(tmp)
    return f'sfx/{name}.ogg'


# ---- sources ---------------------------------------------------------------------
FIRE = os.path.join(RAW, 'fire/Prepared SFX Library')
SFX100 = os.path.join(RAW, '100-CC0-SFX_0')
SRC = os.path.expanduser('~/sop/games/raj-assets-src/snd')
extra = {}
mf = os.path.join(EXTRA, 'manifest.json')
if os.path.exists(mf):
    for e in json.load(open(mf)):
        extra.setdefault(e['key'], []).append(e)


def ex(key):
    return [e['file'] for e in extra.get(key, []) if os.path.exists(e['file'])]


bank = {}
credits_used = {}  # source label -> True


def add(key, arrs, src, lic='CC0', sr=SR, q=2, norm='peak', db=-1.0, limit=None, ffilter=None):
    files = bank.setdefault(key, {'files': [], 'lic': lic, 'src': []})['files']
    for x in arrs[: limit or len(arrs)]:
        if len(x) < 0.02 * SR:
            continue
        y = peak_norm(x, db) if norm == 'peak' else rms_norm(x, db)
        files.append(encode(y, f'{key}_{len(files) + 1}', sr=sr, q=q, ffilter=ffilter))
    if src not in bank[key]['src']:
        bank[key]['src'].append(src)
    credits_used[src] = True


def from_files(paths, **kw):
    return [trim(load(p), **kw) for p in paths]


# weapons: The Free Firearm Sound Library (CC0), one file per take, several shots per take
def shots(rel, n, maxlen, **kw):
    out = []
    for r in rel:
        out += slices(load(os.path.join(FIRE, r)), maxlen=maxlen, rel_db=-14, gap=0.6, min_peak_rel=0.5, **kw)
    return out[:n]


FF = 'The Free Firearm Sound Library (OpenGameArt, CC0)'
add('shot_revolver', shots(['Smith & Wesson 642/V_27P.wav', 'Smith & Wesson 642/V_22P.wav'], 4, 1.4), FF, limit=4)
add('shot_pistol', shots(['1911/A_42P.wav', '1911/A_34P.wav'], 4, 1.4), FF, limit=4)
add('shot_rifle', shots(['1917/B_24P.wav', 'Mosin Nagant/M_21P.wav', '1917/B_16P.wav'], 4, 2.2), FF, limit=4)
add('shot_tommy', shots(['Carl Gustav M45/G_31P.wav', 'Carl Gustav M45/G_20P.wav'], 4, 0.7), FF, limit=4)
add('shot_shotgun', shots(['Model 12/K_22P.wav', 'Model 12/K_17P.wav'], 3, 1.8), FF, limit=3)
add('shot_far', [biquad(s, 'lp', 1800) for s in shots(['1917/B_16P.wav', 'Mosin Nagant/M_26P.wav'], 3, 2.6)], FF, limit=3)

# melee and bodies
P = 'qubodup Punch (OpenGameArt, CC0)'
punches = from_files(sorted(glob.glob(f'{RAW}/qubodupPunch/qubodupPunch/*.ogg')))
add('punch', punches, P)
add('punch_hard', [np.concatenate([p, np.zeros(10)]) for p in punches[::2]] + from_files([f'{SFX100}/hit_03.ogg', f'{SFX100}/hit_04.ogg']), P)
SW = 'Swishes (OpenGameArt, CC0)'
sw = from_files(sorted(glob.glob(f'{RAW}/swishes/swishes/*.wav')))
add('swing', sw[:7], SW)
add('whoosh', [s for s in sw[7:]], SW)
S100 = '100 CC0 SFX (OpenGameArt, CC0)'
hurt = slices(load(f'{SRC}/ManHurt.ogg'), maxlen=1.2, rel_db=-20, gap=0.3)
add('hurt', hurt[:5], 'Man hurt (OpenGameArt, CC0)', sr=32000)

# world impacts
add('metal', from_files([f'{SFX100}/metal_0{i}.ogg' for i in (1, 4, 6, 8)]), S100)
add('splash', from_files([f'{SFX100}/splash_01.ogg', f'{SFX100}/splash_02.ogg']), S100)
add('coin', from_files([f'{SRC}/coin_drop.ogg'], maxlen=1.2), 'Coin drop (OpenGameArt, CC0)')
add('ui_alarm', from_files([f'{SFX100}/bell_03.ogg'], maxlen=1.2), S100)
add('steam_whistle', from_files([f'{SRC}/steamwhistle_0.wav']), 'Steam whistle (OpenGameArt, CC0)', sr=32000)
if os.path.exists(f'{SFX100}/explosion.ogg'):
    add('boom', from_files([f'{SFX100}/explosion.ogg']), S100)

# footsteps: Fantozzi stone and sand, plus the extra surfaces
FZ = "Fantozzi's Footsteps (OpenGameArt, CC0)"
add('step_stone', from_files(sorted(glob.glob(f'{RAW}/Fantozzi-footsteps/Fantozzi-footsteps/ogg/Fantozzi-Stone*.ogg'))), FZ, q=1)
add('step_dirt', from_files(sorted(glob.glob(f'{RAW}/Fantozzi-footsteps/Fantozzi-footsteps/ogg/Fantozzi-Sand*.ogg'))), FZ, q=1)

# rain bed: the CC0 rain loop pack
rain = load(f'{RAW}/Rain OGG/1.ogg')
add('amb_rain', [loopify(rain[: 24 * SR])], 'Rain loops (OpenGameArt, CC0)', sr=32000, q=0, norm='rms', db=-18)
birds = load(f'{SRC}/birds-isaiah658_0.ogg')
add('amb_birds', [loopify(birds)], 'Ambient bird sounds by isaiah658 (OpenGameArt, CC0)', sr=32000, q=0, norm='rms', db=-22)

# ---- the extra CC0 downloads (manifest from the sourcing pass) -------------------------
K_RPG = os.path.join(EXTRA, 'kenney_rpg/OGG')
K_UI = os.path.join(EXTRA, 'kenney_interface')
KR = 'Kenney RPG Audio (kenney.nl, CC0)'
KI = 'Kenney Interface Sounds (kenney.nl, CC0)'


def kui(name):
    return glob.glob(f'{K_UI}/**/{name}', recursive=True)[0]


def fs(key, frag):
    """(path, credit label) of a sourced file whose name contains frag."""
    for e in extra.get(key, []):
        if frag in os.path.basename(e['file']):
            name = e['title'] if f" by {e['author']}" in e['title'] else f"{e['title']} by {e['author']}"
            return e['file'], f"{name} ({e['source_url']}, CC0)"
    raise KeyError(f'{key}/{frag}')


def env_rms(x, win):
    n = len(x) // win
    return np.sqrt(np.mean(x[: n * win].reshape(n, win) ** 2, axis=1) + 1e-12)


def steady(x, secs, sr=SR):
    """The window of secs seconds whose loudness varies least (for engine loops)."""
    w = int(0.25 * sr)
    e = env_rms(x, w)
    k = int(secs * sr / w)
    med = np.median(e)
    best, bi = 1e9, 0
    for i in range(0, max(1, len(e) - k)):
        seg = e[i: i + k]
        if seg.mean() < med * 0.6:
            continue
        sc = seg.std() / (seg.mean() + 1e-9)
        if sc < best:
            best, bi = sc, i
    return x[bi * w: bi * w + int(secs * sr)]


def calm(x, secs, sr=SR):
    """The stretch with the fewest loud events (keeps modern horns and motorbikes out of beds)."""
    w = int(0.05 * sr)
    e = env_rms(x, w)
    k = int(secs * sr / w)
    best, bi = 1e9, 0
    for i in range(0, max(1, len(e) - k), 4):
        seg = e[i: i + k]
        sc = np.percentile(seg, 99) / (np.median(seg) + 1e-9)
        if sc < best:
            best, bi = sc, i
    return x[bi * w: bi * w + int(secs * sr)]


def peaks(x, secs, n, sr=SR):
    """The n non-overlapping windows of secs with the strongest foreground (vendor shouts)."""
    w = int(0.05 * sr)
    e = env_rms(x, w)
    k = int(secs * sr / w)
    bg = np.median(e)
    sc = np.array([e[i: i + k].max() / bg for i in range(len(e) - k)])
    out, used = [], np.zeros(len(e), bool)
    for i in np.argsort(-sc):
        if used[max(0, i - k): i + k].any():
            continue
        used[i: i + k] = True
        out.append(trim(x[i * w: i * w + int(secs * sr)], floor_db=-30, fade=0.15))
        if len(out) >= n:
            break
    return out


def bed(key, frag, secs, src_key, ff=None, db=-20, sr=22050, q=0):
    path, lab = fs(src_key, frag)
    add(key, [loopify(calm(load(path), secs + 1.5), 1.5)], lab, sr=sr, q=q, norm='rms', db=db, ffilter=ff)


def oneshots(key, src_key, frag, n=1, maxlen=3.0, rel_db=-20, gap=0.3, floor_db=-45, sr=SR, q=2, ff=None, whole=False):
    path, lab = fs(src_key, frag)
    x = load(path)
    arrs = [trim(x, floor_db=floor_db, maxlen=maxlen, fade=0.2)] if whole else slices(x, maxlen=maxlen, rel_db=rel_db, gap=gap, floor_db=floor_db)
    add(key, arrs[:n], lab, sr=sr, q=q, ffilter=ff)


# Kenney packs: foley, doors, reload clicks, interface
add('reload', from_files([f'{K_RPG}/metalLatch.ogg', f'{K_RPG}/beltHandle1.ogg', f'{K_RPG}/beltHandle2.ogg', f'{K_RPG}/metalClick.ogg']), KR)
add('dryfire', from_files([f'{K_RPG}/metalClick.ogg']), KR)
add('door', from_files([f'{K_RPG}/doorClose_{i}.ogg' for i in (1, 2, 3, 4)] + [f'{K_RPG}/doorOpen_{i}.ogg' for i in (1, 2)]), KR)
add('cloth', from_files([f'{K_RPG}/cloth{i}.ogg' for i in (1, 2, 3, 4)]), KR)
add('coin', from_files([f'{K_RPG}/handleCoins.ogg', f'{K_RPG}/handleCoins2.ogg']), KR)
add('ui_click', from_files([kui('select_001.ogg'), kui('switch_002.ogg')]), KI)
add('ui_pickup', from_files([kui('confirmation_001.ogg')]), KI)
add('step_wood', from_files([f'{K_RPG}/footstep0{i}.ogg' for i in range(0, 6)]), KR, q=1)

# freesound CC0 (HQ previews), one source at a time so each gets its credit line
for frag in ('fs417994', 'fs504626', 'fs257928', 'fs82027'):
    oneshots('bodyfall', 'bodyfall', frag, whole=True, maxlen=1.2)
add('glass', from_files([f'{SFX100}/glass_04.ogg', f'{SFX100}/glass_05.ogg']), S100)
for frag in ('fs221528', 'fs244238', 'fs212698', 'fs448004'):
    oneshots('glass', 'glass_break', frag, whole=True, maxlen=2.2)
for frag in ('fs66780', 'fs536777', 'fs164472'):
    oneshots('wood', 'wood_break', frag, whole=True, maxlen=1.4)
for frag in ('fs237375', 'fs592388', 'fs151624', 'fs40158'):
    oneshots('crash', 'car_crash', frag, whole=True, maxlen=2.6)
for frag in ('fs235968', 'fs255111'):
    oneshots('boom', 'explosion', frag, whole=True, maxlen=4.5, sr=32000)
for frag in ('fs244053', 'fs193170', 'fs399656'):
    oneshots('thunder', 'thunder', frag, whole=True, maxlen=9, sr=22050, q=0)
for frag in ('fs469701', 'fs22890'):
    oneshots('pour', 'pour', frag, whole=True, maxlen=3.2, sr=32000)
oneshots('cloth', 'cloth', 'fs19291', n=2, maxlen=0.8)
# footsteps by surface, sliced out of walking takes
oneshots('step_wood', 'foot_wood', 'fs19292', n=4, maxlen=0.45, rel_db=-16, gap=0.25, q=1)
oneshots('step_grass', 'foot_grass', 'fs206030', n=6, maxlen=0.5, rel_db=-16, gap=0.25, q=1)
oneshots('step_grass', 'foot_grass', 'fs411148', n=3, maxlen=0.35, rel_db=-16, gap=0.15, q=1)
oneshots('step_water', 'foot_water', 'fs531566', n=5, maxlen=0.6, rel_db=-16, gap=0.3, q=1)
oneshots('step_water', 'foot_water', 'fs106395', n=3, maxlen=0.6, rel_db=-16, gap=0.3, q=1)
oneshots('step_dirt', 'foot_mud', 'fs231317', n=4, maxlen=0.5, rel_db=-16, gap=0.3, q=1)
oneshots('step_stone', 'foot_concrete', 'fs459964', n=4, maxlen=0.45, rel_db=-16, gap=0.25, q=1)
oneshots('hoof', 'hooves', 'fs182504', n=8, maxlen=0.28, rel_db=-14, gap=0.12, q=1)
# vehicles: engine loops from the steadiest stretch, horns and bells
for key, src_key, frag, ff in (('eng_car', 'car_engine', 'fs686742', 'highpass=f=40'), ('eng_lorry', 'lorry_engine', 'fs128160', 'highpass=f=30'),
                               ('eng_tram', 'tram', 'fs25824', 'lowpass=f=3000'), ('eng_boat', 'boat_engine', 'fs35499', 'highpass=f=40')):
    path, lab = fs(src_key, frag)
    add(key, [loopify(steady(load(path), 5.5), 0.6)], lab, sr=32000, q=1, norm='rms', db=-16, ffilter=ff)
oneshots('horn', 'horn_car', 'fs480002', n=1, maxlen=2.2, rel_db=-14, gap=1.0)
oneshots('horn', 'horn_car', 'fs461944', whole=True, maxlen=1.0)
oneshots('horn', 'horn_car', 'fs468441', n=2, maxlen=0.6, rel_db=-14, gap=0.3)
oneshots('horn', 'horn_car', 'fs88465', whole=True, maxlen=1.0)
oneshots('bike_bell', 'bicycle_bell', 'fs81875', whole=True, maxlen=1.6)
oneshots('bike_bell', 'bicycle_bell', 'fs330956', n=3, maxlen=1.2, rel_db=-14, gap=0.8)
oneshots('tram_bell', 'tram_bell', 'fs497561', n=2, maxlen=1.8, rel_db=-14, gap=1.0)
oneshots('tram_bell', 'tram_bell', 'fs543825', whole=True, maxlen=2.5)
oneshots('ship_horn', 'ship_horn', 'fs261847', whole=True, maxlen=3.6, sr=22050, q=0)
oneshots('ship_horn', 'ship_horn', 'fs64601', whole=True, maxlen=6, sr=22050, q=0)
oneshots('whinny', 'horse_whinny', 'fs149024', n=1, maxlen=3, rel_db=-14, gap=1.5, sr=32000)
oneshots('whinny', 'horse_whinny', 'fs269571', n=1, maxlen=1.5, rel_db=-14, gap=1.0, sr=32000)
oneshots('whistle', 'police_whistle', 'fs846254', n=3, maxlen=1.6, rel_db=-14, gap=0.5)
oneshots('whistle', 'police_whistle', 'fs466801', n=1, maxlen=2.0, rel_db=-14, gap=1.0)
# people
path, lab = fs('crowd_shout', 'fs101871')
add('shout', peaks(load(path), 2.0, 3), lab, sr=32000, q=1)
path, lab = fs('crowd_shout', 'fs491405')
add('shout', peaks(load(path), 2.5, 2), lab, sr=32000, q=1)
path, lab = fs('crowd_murmur', 'fs450730')
add('vendor', peaks(load(path), 2.2, 5), lab, sr=32000, q=1)
# animals and the temple
oneshots('crow', 'crows', 'fs361470', whole=True, maxlen=0.8)
oneshots('crow', 'crows', 'fs386768', n=3, maxlen=1.6, rel_db=-12, gap=1.0, sr=32000)
oneshots('crow', 'crows', 'fs404687', n=2, maxlen=1.6, rel_db=-12, gap=1.0, sr=32000)
oneshots('dog', 'dog_bark', 'fs386766', whole=True, maxlen=2.6, sr=32000)
oneshots('dog', 'dog_bark', 'fs163459', whole=True, maxlen=1.2, sr=32000)
oneshots('dog', 'dog_bark', 'fs337101', n=3, maxlen=1.4, rel_db=-12, gap=1.0, sr=32000)
oneshots('cow', 'cow_moo', 'fs59245', whole=True, maxlen=1.8, sr=32000)
oneshots('cow', 'cow_moo', 'fs177253', n=3, maxlen=2.6, rel_db=-14, gap=2.0, sr=32000)
for frag in ('fs263115', 'fs410343'):
    oneshots('tiger', 'tiger_roar', frag, n=1, maxlen=4.5, rel_db=-14, gap=3.0, sr=32000)
oneshots('temple_bell', 'temple_bells', 'fs876449', n=4, maxlen=2.4, rel_db=-14, gap=0.25, sr=32000)
oneshots('temple_bell', 'temple_bells', 'fs274316', n=3, maxlen=2.4, rel_db=-14, gap=0.8, sr=32000)
oneshots('temple_bell', 'temple_bells', 'fs668647', n=1, maxlen=3.5, rel_db=-14, gap=3.0, sr=32000)
oneshots('conch', 'conch', 'fs746592', whole=True, maxlen=6, sr=32000, q=1)
oneshots('conch', 'conch', 'fs78974', whole=True, maxlen=6, sr=32000, q=1)
for frag in ('fs172446', 'fs728135'):
    path, lab = fs('dhaak', frag)
    add('dhaak', [trim(steady(load(path), 7.0), floor_db=-60, fade=0.6)], lab, sr=32000, q=0)
# ambience beds: 24 s loops from the calmest stretch
bed('amb_crowd', 'fs450730', 24, 'crowd_murmur', db=-20)
bed('amb_crowd', 'fs195651', 24, 'crowd_murmur', db=-20)
bed('amb_traffic', 'fs509181', 24, 'city_street', ff='lowpass=f=900', db=-22)
bed('amb_river', 'fs318064', 24, 'river_water', db=-22)
bed('amb_birds', 'fs398607', 24, 'jungle_day', db=-22)
bed('amb_jungle', 'fs423711', 24, 'jungle_day', db=-20)
bed('amb_night', 'fs175020', 24, 'jungle_night', db=-24)
bed('amb_night', 'fs32655', 24, 'jungle_night', db=-24)

# Park Street at night: the jazz station heard through a club wall
if os.path.exists('assets/audio/music/radio_jazz.ogg'):
    add('amb_jazz', [loopify(load('assets/audio/music/radio_jazz.ogg'), 1.0)], 'RAJ generated score (CC0)', sr=22050, q=-1, norm='rms', db=-22, ffilter='lowpass=f=1400,highpass=f=120')

total = sum(os.path.getsize(os.path.join('assets/audio', f)) for k in bank for f in bank[k]['files'])
music = sum(os.path.getsize(p) for p in glob.glob('assets/audio/music/*.ogg'))
meta = {'sounds': {k: {'files': v['files'], 'lic': v['lic']} for k, v in sorted(bank.items())}, 'musicLic': 'CC0', 'bytes': total + music,
        'sources': {k: v['src'] for k, v in sorted(bank.items())}}
json.dump(meta, open('assets/audio/bank.json', 'w'), indent=1)
print(f'{len(bank)} keys, {sum(len(v["files"]) for v in bank.values())} files, sfx {total / 1048576:.2f} MB + music {music / 1048576:.2f} MB')
for k, v in sorted(bank.items()):
    print(f'  {k:16} {len(v["files"])}')

# credits: rewrite the audio section of assets/CREDITS.md between its markers
by_src = {}
for k, v in sorted(bank.items()):
    for s in v['src']:
        by_src.setdefault(s, []).append(k)
lines = ['<!-- audio:start -->', '## Audio (assets/audio/)', '',
         'All sounds are CC0 (public domain dedication). Recordings were trimmed, sliced, mixed to mono,',
         'normalised and re-encoded as Ogg Vorbis by `src/audio/build/sfx.py`. Freesound items are the',
         "site's public HQ previews of CC0 sounds. Music in `assets/audio/music/` is synthesised by",
         '`src/audio/build/music.mjs` (our own code, CC0).', '']
for s in sorted(by_src):
    lines.append(f'- {s}: {", ".join(by_src[s])}')
lines.append('<!-- audio:end -->')
cpath = 'assets/CREDITS.md'
cur = open(cpath).read() if os.path.exists(cpath) else '# Asset credits\n'
if '<!-- audio:start -->' in cur:
    a, b = cur.index('<!-- audio:start -->'), cur.index('<!-- audio:end -->') + len('<!-- audio:end -->')
    cur = cur[:a] + '\n'.join(lines) + cur[b:]
else:
    cur = cur.rstrip('\n') + '\n\n' + '\n'.join(lines) + '\n'
open(cpath, 'w').write(cur)
