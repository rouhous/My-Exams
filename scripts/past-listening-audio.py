#!/usr/bin/env python3
"""Listening recordings for imported ministry past papers.

Some ministry past-paper PDFs carry the official listening script as text but
no recording. This script reads that official script and records it with the
same British voices the site uses for grades 5-6, in the ministry order:
instructions, then each text twice, with pauses.

Usage:
  python3 scripts/past-listening-audio.py <script.txt> <out-dir> <id-prefix>

<script.txt> is the cleaned text of the listening-script pages (the "Listening
Script 1:" and "Listening Script 2:" sections). Two MP3s are written:
<out-dir>/<id-prefix>-listening1.mp3 and -listening2.mp3.
The recording is our voice reading the official script, never the ministry's
own recording, and the paper page must say so next to the player.
"""
import asyncio, pathlib, re, subprocess, sys, tempfile

import edge_tts

VOICES = {
    'narrator': 'en-GB-SoniaNeural',
    'female': 'en-GB-LibbyNeural',
    'female2': 'en-GB-SoniaNeural',
    'male': 'en-GB-RyanNeural',
    'male2': 'en-GB-ThomasNeural',
}
MALE = {'ali', 'ahmed', 'khalid', 'sultan', 'hamed', 'roger', 'adam', 'salim', 'sami',
        'nasser', 'rashid', 'yousuf', 'faris', 'hamad', 'hassan', 'john', 'tom', 'omar'}
FEMALE = {'sara', 'maria', 'muna', 'nihal', 'ameera', 'reem', 'nada', 'emma', 'layan',
          'maha', 'amani', 'fatma', 'salma', 'mariam', 'dana', 'alya', 'lisa', 'mary'}

BIDI = dict.fromkeys([c for c in range(0x200b, 0x2010)] + [c for c in range(0x202a, 0x202f)]
                     + [c for c in range(0x2066, 0x206a)] + [0x061c])


def clean(s):
    s = s.translate(BIDI)
    s = s.replace('\u2019', "'").replace('\u2018', "'").replace('\u201c', '"').replace('\u201d', '"')
    return re.sub(r'[ \t]+', ' ', s).strip()


def split_parts(text):
    text = clean(text)
    idx = [m.start() for m in re.finditer(r'(?m)^[ \t]*Listening\s+(?:Script\s*)?[12]\b', text, re.I)]
    if len(idx) < 2:
        raise SystemExit('expected two listening scripts in the text')
    return text[idx[0]:idx[1]], text[idx[1]:]


def body_of(part):
    """Drop the 'Listening Script n' label, whether or not it ends with a colon."""
    return re.sub(r'^[ \t]*Listening\s+(?:Script\s*)?\d\s*:?[ \t]*', '', part, count=1, flags=re.I)


def instruction_of(part):
    """The instruction block before the first dialogue."""
    out = []
    for ln in body_of(part).splitlines():
        t = ln.strip()
        if not t:
            if out:
                break
            continue
        if out and re.match(r'^(\d\s*[.)-]|[\w\'.]+(\s+[\w\'.]+)?\s*:)', t):
            break
        out.append(t)
    return clean(' '.join(out))


def utterances(block):
    """Split a dialogue block into (speaker, text), joining wrapped lines."""
    utt = []
    for ln in (l.strip() for l in block.splitlines() if l.strip()):
        m = re.match(r'^([A-Z][\w\'.]*(?:\s+[A-Z][\w\'.]*)?|Speaker\s*\d)\s*:\s*(.*)$', ln)
        if m:
            utt.append([m.group(1), m.group(2)])
        elif utt:
            utt[-1][1] += ' ' + ln
        else:
            utt.append(['Narrator', ln])
    return [(sp, clean(tx)) for sp, tx in utt if tx]


def numbered_dialogues(part):
    """[(number, [(speaker, text), ...]), ...]"""
    chunks = re.split(r'(?m)^\s*(\d)\s*[.)-]\s*', body_of(part))
    return [(chunks[i], utterances(chunks[i + 1])) for i in range(1, len(chunks) - 1, 2)]


def voice_map(speakers):
    used_f = used_m = 0
    m = {}
    for sp in speakers:
        k = sp.lower().replace('speaker ', 'speaker')
        if k in MALE:
            m[sp] = VOICES['male' if used_m == 0 else 'male2']
            used_m += 1
        elif k in FEMALE:
            m[sp] = VOICES['female' if used_f == 0 else 'female2']
            used_f += 1
        else:  # unknown name: alternate, never infer a gender
            if used_f <= used_m:
                m[sp] = VOICES['female']
                used_f += 1
            else:
                m[sp] = VOICES['male']
                used_m += 1
    return m


def sequence(part, first):
    seq = []
    ins = instruction_of(part)
    if ins:
        seq.append(('say', VOICES['narrator'], ins))
    if first:
        rot = ['female', 'male', 'female2', 'male2', 'female']
        for di, (_num, utt) in enumerate(numbered_dialogues(part)):
            vm = voice_map([s for s, _ in utt])
            if utt and all(sp == 'Narrator' for sp, _ in utt):
                # one speaker per numbered text: rotate the voices so the texts
                # sound like different people, as in the ministry recording
                vm = {'Narrator': VOICES[rot[di % len(rot)]]}
            for rep in (1, 2):
                for sp, tx in utt:
                    seq += [('say', vm[sp], tx), ('pause', None, 0.5)]
                seq.append(('pause', None, 2.0 if rep == 1 else 4.0))
    else:
        utt = utterances(body_of(part))
        vm = voice_map([s for s, _ in utt])
        for rep in (1, 2):
            for sp, tx in utt:
                seq += [('say', vm[sp], tx), ('pause', None, 0.5)]
            seq.append(('pause', None, 3.0 if rep == 1 else 2.0))
    return seq


async def render(seq, out_mp3, tmp):
    files = []
    for i, (kind, voice, payload) in enumerate(seq):
        f = tmp / f'{i:03d}.mp3'
        if kind == 'say':
            await edge_tts.Communicate(payload, voice, rate='-8%').save(str(f))
            if f.stat().st_size < 1200:
                raise SystemExit('tiny TTS output: ' + payload[:60])
        else:
            subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-f', 'lavfi', '-i',
                            'anullsrc=channel_layout=mono:sample_rate=24000', '-t', str(payload),
                            '-c:a', 'libmp3lame', '-b:a', '64k', str(f)], check=True)
        files.append(f)
    lst = tmp / 'list.txt'
    lst.write_text(''.join(f"file '{f}'\n" for f in files), encoding='utf-8')
    subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0',
                    '-i', str(lst), '-ac', '1', '-b:a', '64k', str(out_mp3)], check=True)
    dur = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0',
                          str(out_mp3)], capture_output=True, text=True).stdout.strip()
    print(f'{out_mp3.name}  {float(dur):.1f}s  utterances={sum(1 for s in seq if s[0] == "say")}')


async def run(src, outdir, prefix):
    p1, p2 = split_parts(src.read_text(encoding='utf-8'))
    for i, (part, first) in enumerate(((p1, True), (p2, False)), start=1):
        with tempfile.TemporaryDirectory() as d:
            await render(sequence(part, first), outdir / f'{prefix}-listening{i}.mp3', pathlib.Path(d))


def main():
    if len(sys.argv) < 4:
        raise SystemExit(__doc__)
    src, outdir, prefix = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]), sys.argv[3]
    outdir.mkdir(parents=True, exist_ok=True)
    asyncio.run(run(src, outdir, prefix))


if __name__ == '__main__':
    main()
