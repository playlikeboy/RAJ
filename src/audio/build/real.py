"""Real-recording pass over RAJ's sound bank: field recordings and period foley from
Freesound (CC0 and CC-BY) and public-domain 78 rpm records from archive.org.

Run AFTER sfx.py (which rewrites bank.json from scratch); this pass merges into it:
  uv run --with numpy python -I src/audio/build/real.py <freesound dir> <radio dir>
<freesound dir> holds fs<id>.ogg previews plus manifest.json (id, title, author, url,
licence), <radio dir> the archive.org 78s plus manifest.json. Needs ffmpeg (libvorbis).

What it does:
  * one-shots: sliced, trimmed, mono, loudness-normalised per category (peak-capped),
    Ogg Vorbis, into assets/audio/rec/<key>_<n>.ogg
  * beds: the calmest stretch (fewest loud events, so modern horns stay out), stereo,
    equal-power crossfaded loop seam, normalised to the loudness of the bed it replaces
  * radio: each station is a chain of 1902-1925 records, mono, band-limited, normalised
  * bank.json: replaced keys lose their old files (deleted if nothing else uses them),
    added keys gain variants; CC-BY material lives in its own keys so streamer mode
    (which only lets CC0/PD through) silences just those
  * assets/CREDITS.md: rewrites the audio section from the merged per-key sources
"""
import glob, json, os, re, shutil, subprocess, sys, tempfile
import numpy as np

SR = 44100
ROOT = 'assets/audio'
OUT = f'{ROOT}/rec'
FS_DIR, RADIO_DIR = sys.argv[1], sys.argv[2]
FS = json.load(open(os.path.join(FS_DIR, 'manifest.json')))
RADIO = json.load(open(os.path.join(RADIO_DIR, 'manifest.json')))
rng = np.random.default_rng(1940)


# ---- decoding and analysis ---------------------------------------------------------------
def load(path, ch=1, sr=SR):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', str(ch), '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype=np.float32).copy()
    return x.reshape(-1, ch) if ch > 1 else x


def mono(x):
    return x.mean(axis=1) if x.ndim == 2 else x


def env_rms(x, win):
    m = mono(x)
    n = len(m) // win
    return np.sqrt(np.mean(m[: n * win].reshape(n, win) ** 2, axis=1) + 1e-12)


def env_db(x, win=256):
    return 20 * np.log10(env_rms(x, win)) if len(x) >= win else np.array([-120.0])


def lufs(x, sr=SR):
    """Integrated loudness (EBU R128) via ffmpeg's ebur128 filter."""
    ch = x.shape[1] if x.ndim == 2 else 1
    with tempfile.NamedTemporaryFile(suffix='.f32', delete=False) as f:
        f.write(x.astype(np.float32).tobytes())
        tmp = f.name
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-f', 'f32le', '-ar', str(sr), '-ac', str(ch), '-i', tmp, '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'], capture_output=True, text=True)
    os.unlink(tmp)
    m = re.findall(r'I:\s+(-?[0-9.]+|-inf) LUFS', r.stderr)
    v = float(m[-1]) if m and m[-1] != '-inf' else -70.0
    return v if v > -69 else 20 * np.log10(np.sqrt(np.mean(mono(x) ** 2)) + 1e-9)


def file_lufs(path):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', path, '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'], capture_output=True, text=True)
    m = re.findall(r'I:\s+(-?[0-9.]+) LUFS', r.stderr)
    return float(m[-1]) if m else None


def trim(x, floor_db=-50, pre=0.004, fade=0.04, maxlen=None, sr=SR):
    win = 256
    e = env_db(x, win)
    on = np.where(e > e.max() + floor_db)[0]
    if len(on) == 0:
        return x[:0]
    a = max(0, on[0] * win - int(pre * sr))
    b = min(len(x), (on[-1] + 1) * win)
    y = x[a:b].copy()
    if maxlen:
        y = y[: int(maxlen * sr)]
    f = min(len(y), int(fade * sr))
    if f > 0:
        y[-f:] = (y[-f:].T * np.linspace(1, 0, f) ** 2).T
    k = min(len(y), 32)
    y[:k] = (y[:k].T * np.linspace(0, 1, k)).T
    return y


def onsets(x, rel_db=-18, gap=0.25, sr=SR, win=256):
    e = env_db(x, win)
    th = e.max() + rel_db
    res, last = [], -1e9
    for i in range(1, len(e)):
        if e[i] > th and e[i - 1] <= th and (i * win - last) > gap * sr:
            j = i
            while j > 0 and e[j - 1] > th - 25 and (i - j) < 8:
                j -= 1
            res.append(j * win)
            last = i * win
    return res


def slices(x, maxlen=1.5, rel_db=-18, gap=0.25, floor_db=-48, min_peak_rel=None, fade=0.04, sr=SR):
    st = onsets(x, rel_db, gap, sr)
    out, peak_all = [], np.abs(x).max() + 1e-9
    for i, s in enumerate(st):
        e = st[i + 1] if i + 1 < len(st) else len(x)
        seg = x[s: min(e, s + int(maxlen * sr))]
        if min_peak_rel is not None and np.abs(seg).max() < peak_all * min_peak_rel:
            continue
        seg = trim(seg, floor_db=floor_db, maxlen=maxlen, fade=fade, sr=sr)
        if len(seg) > 0.03 * sr:
            out.append(seg)
    return out


def calm(x, secs, sr=SR, avoid=()):
    """The stretch with the fewest loud events (p99 / median of a 50 ms envelope)."""
    w = int(0.05 * sr)
    e = env_rms(x, w)
    k = int(secs * sr / w)
    if len(e) <= k:
        return x
    best, bi = 1e9, 0
    for i in range(0, len(e) - k, 4):
        if any(a * sr / w - k < i < b * sr / w for a, b in avoid):
            continue
        seg = e[i: i + k]
        sc = np.percentile(seg, 99) / (np.median(seg) + 1e-9)
        if sc < best:
            best, bi = sc, i
    return x[bi * w: bi * w + int(secs * sr)]


def steady(x, secs, sr=SR):
    """The window whose loudness varies least (engine loops)."""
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


def peaks(x, secs, n, sr=SR, fade=0.15, floor_db=-30):
    """The n non-overlapping windows with the strongest foreground over the background."""
    w = int(0.05 * sr)
    e = env_rms(x, w)
    k = int(secs * sr / w)
    if len(e) <= k:
        return [trim(x, floor_db=floor_db, fade=fade)]
    bg = np.median(e)
    sc = np.array([e[i: i + k].max() / bg for i in range(len(e) - k)])
    out, used = [], np.zeros(len(e), bool)
    for i in np.argsort(-sc):
        if used[max(0, i - k): i + k].any():
            continue
        used[i: i + k] = True
        out.append(trim(x[i * w: i * w + int(secs * sr)], floor_db=floor_db, fade=fade))
        if len(out) >= n:
            break
    return out


def loopify(x, xf=2.0, sr=SR):
    """Equal-power crossfade of the tail into the head so the bed loops without a seam."""
    n = int(xf * sr)
    if len(x) < 3 * n:
        n = len(x) // 4
    t = np.linspace(0, np.pi / 2, n)
    if x.ndim == 2:
        t = t[:, None]
    mixed = x[-n:] * np.cos(t) + x[:n] * np.sin(t)
    return np.concatenate([mixed, x[n:-n]])


def fades(x, a=0.01, b=0.08, sr=SR):
    x = x.copy()
    na, nb = min(len(x), int(a * sr)), min(len(x), int(b * sr))
    x[:na] = (x[:na].T * np.linspace(0, 1, na)).T
    x[-nb:] = (x[-nb:].T * np.linspace(1, 0, nb) ** 2).T
    return x


# ---- encoding ---------------------------------------------------------------------------------
def norm(x, target, peak_db=-1.0):
    """Gain to the target loudness (LUFS), never past peak_db (no limiter, so no pumping)."""
    g = 10 ** ((target - lufs(x)) / 20)
    p = np.abs(x).max() * g
    cap = 10 ** (peak_db / 20)
    if p > cap:
        g *= cap / p
    return x * g


def encode(x, path, sr=SR, q=2, ffilter=None):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    ch = x.shape[1] if x.ndim == 2 else 1
    with tempfile.NamedTemporaryFile(suffix='.f32', delete=False) as f:
        f.write(x.astype(np.float32).tobytes())
        tmp = f.name
    cmd = ['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(ch), '-i', tmp]
    if ffilter:
        cmd += ['-af', ffilter]
    cmd += ['-ar', str(sr), '-c:a', 'libvorbis', '-q:a', str(q), path]
    subprocess.run(cmd, check=True)
    os.unlink(tmp)


# ---- the bank -----------------------------------------------------------------------------------
bank = json.load(open(f'{ROOT}/bank.json'))
S, SRC = bank['sounds'], bank.setdefault('sources', {})
old_files = {f for s in S.values() for f in s['files']}
# re-runs: forget this pass's earlier output (its files are rebuilt below) but keep the
# loudness of the beds it first replaced, so levels do not drift between runs
old_lufs = dict(bank.get('recLufs', {}))
REC_ADDED = bank.get('recSources', {}) if isinstance(bank.get('recSources'), dict) else {}
for k in list(S):
    S[k]['files'] = [f for f in S[k]['files'] if not f.startswith('rec/')]
    SRC[k] = [s for s in SRC.get(k, []) if s not in REC_ADDED.get(k, [])]
    if not S[k]['files'] and not SRC[k]:
        del S[k]
        SRC.pop(k, None)
replaced = set()
NEW_LABELS = {}  # key -> credit labels this pass added
if os.path.isdir(OUT):
    shutil.rmtree(OUT)

LIC_LABEL = {'CC0': 'CC0', 'CC-BY 4.0': 'CC-BY 4.0', 'CC-BY 3.0': 'CC-BY 3.0'}


def fs(sid):
    """(path, credit label, licence) of a downloaded Freesound preview."""
    e = FS[f'fs{sid}']
    name = e['title'] if f" by {e['author']}" in e['title'] else f"{e['title']} by {e['author']}"
    return e['file'], f"{name} ({e['url']}, {LIC_LABEL[e['license']]})", e['license']


def replace(key):
    """Drop the key's current files (remember their loudness so the new ones match)."""
    if key in S and key not in replaced and key not in old_lufs:
        ls = [file_lufs(f'{ROOT}/{f}') for f in S[key]['files']]
        ls = [v for v in ls if v is not None]
        if ls:
            old_lufs[key] = float(np.mean(ls))
        S[key]['files'] = []
        SRC[key] = []
    replaced.add(key)


def add(key, arrs, sid, target, sr=SR, q=2, ffilter=None, peak_db=-1.0, lic=None):
    path, label, l = fs(sid) if not isinstance(sid, tuple) else sid
    lic = lic or ('CC0' if l == 'CC0' else 'CC-BY')
    ent = S.setdefault(key, {'files': [], 'lic': lic})
    if ent['files'] and ent['lic'] != lic:
        raise SystemExit(f'{key}: would mix {ent["lic"]} and {lic} (streamer mode is per key)')
    ent['lic'] = lic
    t = old_lufs.get(key, target)
    for x in arrs:
        if len(x) < 0.03 * SR:
            continue
        n = len([f for f in ent['files'] if f.startswith('rec/')]) + 1
        rel = f'rec/{key}_{n}.ogg'
        encode(norm(x, t, peak_db), f'{ROOT}/{rel}', sr=sr, q=q, ffilter=ffilter)
        ent['files'].append(rel)
    SRC.setdefault(key, [])
    if label not in SRC[key]:
        SRC[key].append(label)
        NEW_LABELS.setdefault(key, []).append(label)


def shots(key, sid, n=4, maxlen=2.0, rel_db=-18, gap=0.3, floor_db=-45, target=-18, sr=SR, q=2, whole=False, ff=None, fade=0.08, rate=None):
    path, _, _ = fs(sid)
    x = load(path)
    arrs = [trim(x, floor_db=floor_db, maxlen=maxlen, fade=max(fade, 0.15))] if whole else slices(x, maxlen=maxlen, rel_db=rel_db, gap=gap, floor_db=floor_db, fade=fade)
    add(key, arrs[:n], sid, target, sr=sr, q=q, ffilter=ff)


def best(key, sid, secs, n, target=-20, sr=32000, q=1, ff=None):
    """Foreground events (calls, shouts, birds) cut out of a field recording."""
    x = load(fs(sid)[0])
    add(key, [fades(p, 0.05, 0.3) for p in peaks(x, secs, n)], sid, target, sr=sr, q=q, ffilter=ff)


def bed(key, sid, secs, target, sr=32000, q=1, ff=None, avoid=(), offset=None):
    """A stereo loop from the calmest stretch of a field recording."""
    x = load(fs(sid)[0], ch=2)
    if offset is not None:
        seg = x[int(offset * SR): int((offset + secs + 2) * SR)]
    else:
        seg = calm(x, secs + 2.0, avoid=avoid)
    add(key, [loopify(seg, 2.0)], sid, target, sr=sr, q=q, ffilter=ff, peak_db=-2.0)


def engine(key, sid, secs, target=-16, ff=None):
    x = load(fs(sid)[0])
    add(key, [loopify(steady(x, secs + 0.6), 0.6)], sid, target, sr=32000, q=1, ffilter=ff)


# ---- radio: public-domain 78s (published 1902-1925) ---------------------------------------
RADIO_CREDITS = []


def rec(frag):
    for k, e in RADIO.items():
        if frag in k:
            return e
    raise KeyError(frag)


def station(name, frags, target=-18.0):
    parts = []
    hiss = (rng.standard_normal(int(1.4 * SR)) * 0.002).astype(np.float32)
    for frag in frags:
        e = rec(frag)
        x = trim(load(e['file']), floor_db=-38, fade=1.2)
        x = fades(x, 0.4, 1.2)
        parts += [norm(x, target, -1.5), hiss]
        who = e['creator'] if isinstance(e['creator'], str) else (e['creator'] or [''])[0]
        side = '' if e['id'].startswith('78_') else f" [{os.path.splitext(e['name'])[0]}]"
        RADIO_CREDITS.append(f"- {e['title']}{side}{(' (' + who + ')') if who else ''}, {e.get('date') or e.get('year_note', '')} ({e['url']}, public domain): radio {name}")
    encode(np.concatenate(parts), f'{ROOT}/music/{name}.ogg', sr=22050, q=0, ffilter='highpass=f=70,lowpass=f=7500')
    return np.concatenate(parts)


# ======== the spec ===========================================================================
# loudness targets (LUFS) per category for new keys; replaced keys keep the old key's level
BED, CALL, BIRD, BELL, FOLEY, VEH = -22, -20, -21, -18, -17, -16

# ---- beds: stereo, 45 s, crossfaded seams -------------------------------------------------------
replace('amb_crowd')                      # Calcutta bazaar voices and vendors
for sid in (450730, 195651, 540916, 434853):
    bed('amb_crowd', sid, 45, BED)
replace('amb_traffic')                    # 1930s traffic: old motors, streetcars, hooves, no modern horns
for sid in (479574, 675037, 675315):
    bed('amb_traffic', sid, 45, BED, ff='lowpass=f=5000')
replace('amb_river')                      # river ghat (boats, voices, bells) and water against hulls
bed('amb_river', 414141, 45, BED)
bed('amb_river', 758858, 45, BED)
bed('amb_river', 480838, 20, BED)
replace('amb_birds')                      # Bengal and north Indian countryside birds
bed('amb_birds', 565439, 45, BED)
bed('amb_birds', 690626, 45, BED)
bed('amb_jungle', 417872, 45, BED)        # added to the existing tropical bed
replace('amb_night')                      # Indian night crickets
bed('amb_night', 482687, 45, BED)
bed('amb_night', 130412, 45, BED)
replace('amb_rain')                       # monsoon rain: a Calcutta evening, a fibre roof, a downpour
bed('amb_rain', 188636, 40, BED, offset=16)
bed('amb_rain', 398581, 45, BED)
bed('amb_rain', 740269, 45, BED)
bed('amb_wind', 438875, 45, -26)          # the optional wind layer (river, maidan, outskirts)
best('thunder_kol', 671465, 8.0, 3, -18)  # a north Kolkata thunderstorm's claps

# ---- people, animals, the temple -----------------------------------------------------------------
for sid in (608760, 608761, 608762, 608763, 608764, 608765, 608766):
    best('vendor_kol', sid, 3.2, 2, CALL)
best('vendor_kol', 548482, 3.5, 2, CALL)
x = load(fs(592301)[0])                   # Durga Puja dhaak, Kolkata
add('dhaak_kol', [fades(x[int(a * SR): int((a + 8) * SR)], 0.3, 1.2) for a in (20, 150, 280)], 592301, -18, sr=32000, q=1)
x = load(fs(257759)[0])
add('dhaak_kol', [fades(x[int(28 * SR): int(38 * SR)], 0.6, 1.5)], 257759, -18, sr=32000, q=1)
shots('rickshaw_bell', 245287, n=4, maxlen=1.2, rel_db=-10, gap=0.5, target=BELL, fade=0.3)
shots('harness_bells', 257914, n=5, maxlen=1.4, rel_db=-8, gap=0.6, target=-22, fade=0.3)
shots('koel', 460466, n=2, maxlen=3.5, rel_db=-12, gap=1.0, target=BIRD, fade=0.3)
best('koel', 506675, 3.0, 4, BIRD)
shots('myna', 338173, whole=True, maxlen=5.5, target=BIRD, sr=32000, q=1)
best('myna', 565439, 2.5, 3, BIRD)
for sid in (715384, 723805):              # azaan from Bengal, heard across rooftops
    x = load(fs(sid)[0])
    add('azaan', [fades(trim(x, floor_db=-40), 1.5, 3.0)], sid, -20, sr=22050, q=0, ffilter='lowpass=f=6000')
shots('temple_bell', 466652, n=3, maxlen=3.0, rel_db=-10, gap=1.5, target=BELL, sr=32000)
shots('toad', 188768, n=4, maxlen=2.5, rel_db=-10, gap=0.8, target=BIRD, sr=32000, q=1)
best('frog', 523906, 2.5, 5, BIRD)
best('crow', 249567, 2.0, 4, BIRD)        # the house crows of Calcutta
shots('crow', 136259, n=3, maxlen=1.6, rel_db=-12, gap=0.8, target=BIRD, sr=32000)
shots('goat', 581240, n=2, maxlen=1.8, rel_db=-12, gap=0.8, target=BIRD, sr=32000)
shots('goat', 683259, whole=True, maxlen=2.5, target=BIRD, sr=32000)
shots('flutter', 532180, whole=True, maxlen=3.0, target=FOLEY, sr=32000)
shots('flutter', 414671, whole=True, maxlen=1.5, target=FOLEY, sr=32000)

# ---- vehicles -------------------------------------------------------------------------------------
shots('horn', 438617, n=4, maxlen=1.5, rel_db=-10, gap=0.5, target=VEH)   # 1930s assorted car horns
shots('horn', 438614, n=2, maxlen=2.0, rel_db=-10, gap=1.0, target=VEH)   # aah-oo-gah
shots('horn', 463593, n=2, maxlen=1.6, rel_db=-10, gap=1.0, target=VEH)   # 1920 klaxon
replace('eng_car')                        # Ford Model T motors
engine('eng_car', 438013, 5.5, ff='highpass=f=35')
engine('eng_car', 675236, 5.5, ff='highpass=f=35')
replace('eng_lorry')                      # old petrol truck and a 1940s army jeep
engine('eng_lorry', 438085, 5.5, ff='highpass=f=30')
engine('eng_lorry', 438106, 5.5, ff='highpass=f=30')
engine('eng_tram', 237501, 6.0, ff='lowpass=f=4000')
engine('eng_boat', 481793, 6.0, ff='highpass=f=35')
shots('hoof', 204961, n=8, maxlen=0.28, rel_db=-14, gap=0.12, target=-20, q=1)
shots('hoof', 631829, n=4, maxlen=0.28, rel_db=-14, gap=0.12, target=-20, q=1)
best('train', 871187, 12.0, 2, -18, sr=32000, q=0)
shots('steam_whistle', 188240, n=2, maxlen=4.0, rel_db=-12, gap=2.0, target=-16, sr=32000)
shots('ship_horn', 840325, whole=True, maxlen=6.0, target=-16, sr=22050, q=0)
engine('skid', 71736, 2.5)

# ---- weapons, fire, foley ---------------------------------------------------------------------------
shots('shot_rifle', 450853, whole=True, maxlen=2.2, target=-10, rel_db=-14)  # Lee-Enfield .303
best('fire', 563766, 5.0, 3, FOLEY)
x = load(fs(483320)[0])
add('fuse', [fades(steady(x, 3.0), 0.05, 0.3)], 483320, FOLEY, sr=32000, q=1)
shots('clay_smash', 399080, n=2, maxlen=1.5, rel_db=-8, gap=0.6, target=FOLEY)   # kulhar on the ground
shots('clay_smash', 810043, whole=True, maxlen=1.5, target=FOLEY)
shots('clay_smash', 675897, n=3, maxlen=1.5, rel_db=-8, gap=0.8, target=FOLEY)
shots('cup_clink', 206145, n=3, maxlen=0.7, rel_db=-12, gap=0.3, target=-20)    # clay pot
shots('cup_clink', 206171, n=2, maxlen=0.7, rel_db=-12, gap=0.3, target=-20)
shots('bat', 594342, n=4, maxlen=0.6, rel_db=-10, gap=0.3, target=FOLEY)
shots('ball', 650982, n=3, maxlen=0.4, rel_db=-12, gap=0.15, target=-20)
shots('carrom', 701280, n=5, maxlen=0.5, rel_db=-16, gap=0.12, target=-20, fade=0.05)  # crokinole discs
shots('carrom', 539854, whole=True, maxlen=0.4, target=-20)

# ---- radio ------------------------------------------------------------------------------------------
DATES = {  # archive.org gives no date for these SIRC transfers; from the labels and catalogue numbers
    '07-track-07_202009': 'Gramophone Co., Calcutta, c. 1902-1910',
    'c_20230811_202308': 'Gramophone Co., c. 1905-1910',
    'hmv-p-3552': 'Gramophone Concert GC 12-13290, c. 1908-1912',
    'hmv-p-26-gc-13870': 'Gramophone Concert GC-13870, c. 1906-1910',
    'beka-grand-1580': 'Beka Grand Record, c. 1906-1910',
    'peara-saheb': 'Gramophone Co., c. 1908-1913',
}
for k, e in RADIO.items():
    if not e.get('date'):
        e['year_note'] = next(v for d, v in DATES.items() if d in k)
station('radio_classical', ['E 2590h multani', 'khayal jaunpuri', 'Malkosh', 'Jankibai of allahabad'])
station('radio_folk', ['Dildar Dulara', 'Khelu Holi', 'tarana-e-milli'])
jazz = station('radio_jazz', ["I'LL SEE YO", 'NAUGHTY MAN', "Where's My Sweetie"])
station('radio_band', ['Imperial Edward', 'Washington Post', 'El Capitan'])
# Park Street at night: the dance band heard through a club wall
replace('amb_jazz')
add('amb_jazz', [loopify(jazz[: int(90 * SR)], 1.0)], ('', 'Park Street Swing station mix (public-domain 78s, see Radio below)', 'PD'), -24, sr=22050, q=-1, ffilter='lowpass=f=1400,highpass=f=120', lic='PD')

# ======== write ==============================================================================
used = {f for s in S.values() for f in s['files']}
for f in sorted(old_files - used):
    p = f'{ROOT}/{f}'
    if os.path.exists(p):
        os.remove(p)
total = sum(os.path.getsize(f'{ROOT}/{f}') for f in used)
music = sum(os.path.getsize(p) for p in glob.glob(f'{ROOT}/music/*.ogg'))
bank['sounds'] = {k: S[k] for k in sorted(S)}
bank['sources'] = {k: SRC[k] for k in sorted(SRC) if k in S}
bank['bytes'] = total + music
bank['recLufs'] = {k: v for k, v in sorted(old_lufs.items()) if k in replaced}
bank['recSources'] = {k: NEW_LABELS[k] for k in sorted(NEW_LABELS) if k in S}
json.dump(bank, open(f'{ROOT}/bank.json', 'w'), indent=1)
print(f'{len(S)} keys, {sum(len(v["files"]) for v in S.values())} files, sfx {total / 1048576:.2f} MB + music {music / 1048576:.2f} MB')

# ---- credits: the audio section, rebuilt from the merged sources -------------------------------------
by_src = {}
for k in sorted(bank['sounds']):
    for s in bank['sources'].get(k, []):
        by_src.setdefault(s, []).append(k)
lines = ['<!-- audio:start -->', '## Audio (assets/audio/)', '',
         'Recordings are CC0 (public domain dedication) unless the line says CC-BY 4.0: those need the',
         'credit given here, and streamer mode silences them. Everything was trimmed, sliced, looped (beds',
         'crossfade their seams), loudness-normalised and re-encoded as Ogg Vorbis by',
         "`src/audio/build/sfx.py` and `src/audio/build/real.py`. Freesound items are the site's public",
         'HQ previews. The score in `assets/audio/music/` is synthesised by `src/audio/build/music.mjs`',
         '(our own code, CC0).', '', '### Sound effects and ambience', '']
for s in sorted(by_src, key=str.lower):
    lines.append(f'- {s}: {", ".join(by_src[s])}')
lines += ['', '### Radio (assets/audio/music/radio_*.ogg)', '',
          'Commercial 78 rpm records published 1902-1925: public domain in India (sound recordings, 60',
          'years from publication) and in the United States (published before 1926); the compositions',
          'are traditional or equally old. Transfers from archive.org (the Great 78 Project and the',
          'Society of Indian Record Collectors uploads), band-limited and loudness-normalised.', '']
lines += RADIO_CREDITS
lines.append('<!-- audio:end -->')
cpath = 'assets/CREDITS.md'
cur = open(cpath).read()
a, b = cur.index('<!-- audio:start -->'), cur.index('<!-- audio:end -->') + len('<!-- audio:end -->')
open(cpath, 'w').write(cur[:a] + '\n'.join(lines) + cur[b:])
for k in sorted(bank['sounds']):
    print(f'  {k:16} {len(bank["sounds"][k]["files"]):3} {bank["sounds"][k]["lic"]}')


