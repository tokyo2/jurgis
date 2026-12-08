"""Generate narrator MP3s with ElevenLabs.

Reads every narrated line ({ id: "...", text: "..." }) from story.js and writes
audio/<id>.mp3. Lines whose text hasn't changed since the last run are skipped.

Usage:  python tools/generate_voice.py            (generate new/changed lines)
        python tools/generate_voice.py --force    (regenerate everything)
        python tools/generate_voice.py --only r05 q40
The API key is read from .env (ELEVENLABS_API_KEY=...). Never commit .env.
"""
import hashlib, json, os, re, sys, time, urllib.request, urllib.error

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICE_ID = "wgHvco1wiREKN0BdyVx5"
MODEL = "eleven_multilingual_v2"
SETTINGS = {
    # friendly, slightly playful narrator
    "default": {"stability": 0.42, "similarity_boost": 0.8, "style": 0.35, "use_speaker_boost": True, "speed": 1.12},
    # the reveal: colder, steadier, slower
    # annoyed: when the player skips too fast
    "angry": {"stability": 0.3, "similarity_boost": 0.8, "style": 0.65, "use_speaker_boost": True, "speed": 1.05},
    "reveal": {"stability": 0.78, "similarity_boost": 0.85, "style": 0.05, "use_speaker_boost": True, "speed": 1.0},
}


def load_key():
    key = os.environ.get("ELEVENLABS_API_KEY")
    env = os.path.join(ROOT, ".env")
    if not key and os.path.exists(env):
        for line in open(env, encoding="utf-8"):
            if line.strip().startswith("ELEVENLABS_API_KEY="):
                key = line.split("=", 1)[1].strip().strip('"').strip("'")
    if not key:
        sys.exit("No ELEVENLABS_API_KEY found in .env")
    return key


def load_lines():
    src = open(os.path.join(ROOT, "story.js"), encoding="utf-8").read()
    pat = re.compile(r'\{\s*id:\s*"(\w+)"([^{}]*?)text:\s*"((?:[^"\\]|\\.)*)"([^{}]*)')
    lines, seen = [], set()
    for m in pat.finditer(src):
        lid, pre, text, post = m.groups()
        if lid in seen:
            sys.exit(f"Duplicate id: {lid}")
        seen.add(lid)
        mv = re.search(r'vs:\s*"(\w+)"', pre + post)
        vs = mv.group(1) if mv else "default"
        text = text.replace('\\"', '"')
        lines.append((lid, text, vs))
    return lines


def tts(key, text, vs):
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE_ID}?output_format=mp3_44100_128"
    body = json.dumps({"text": text, "model_id": MODEL, "voice_settings": SETTINGS[vs]}).encode()
    req = urllib.request.Request(url, data=body, method="POST", headers={
        "xi-api-key": key, "Content-Type": "application/json", "Accept": "audio/mpeg"})
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors="ignore")[:300]
            if e.code in (429, 500, 502, 503) and attempt < 3:
                time.sleep(3 * (attempt + 1)); continue
            sys.exit(f"ElevenLabs error {e.code}: {msg}")


def main():
    args = sys.argv[1:]
    force = "--force" in args
    only = set(args[args.index("--only") + 1:]) if "--only" in args else None
    key = load_key()
    out = os.path.join(ROOT, "audio"); os.makedirs(out, exist_ok=True)
    mpath = os.path.join(out, "manifest.json")
    manifest = json.load(open(mpath)) if os.path.exists(mpath) else {}
    lines = load_lines()
    print(f"{len(lines)} narrated lines, {sum(len(t) for _, t, _ in lines)} characters")
    made = 0
    for lid, text, vs in lines:
        if only and lid not in only:
            continue
        h = hashlib.sha1(f"{VOICE_ID}|{MODEL}|{json.dumps(SETTINGS[vs])}|{text}".encode()).hexdigest()
        f = os.path.join(out, f"{lid}.mp3")
        if not force and manifest.get(lid) == h and os.path.exists(f):
            continue
        print(f"  {lid}: {text[:60]}")
        open(f, "wb").write(tts(key, text, vs))
        manifest[lid] = h; made += 1
        json.dump(manifest, open(mpath, "w"), indent=1, sort_keys=True)
    keep = {lid for lid, _, _ in lines}
    for f in os.listdir(out):
        if f.endswith(".mp3") and f[:-4] not in keep:
            os.remove(os.path.join(out, f)); manifest.pop(f[:-4], None); print(f"  removed unused {f}")
    json.dump(manifest, open(mpath, "w"), indent=1, sort_keys=True)
    print(f"Done. {made} file(s) generated.")


if __name__ == "__main__":
    main()
