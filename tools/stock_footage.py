"""tools/stock_footage.py — find, review and download free stock clips (Pexels) for the real-footage shots.

  python tools/stock_footage.py search   --project projects/<slug> --slot f01 --query "coral reef wide" [--n 8] [--min 4]
  python tools/stock_footage.py review   --project projects/<slug>                 # builds input/footage/review.html (+ review.png)
  python tools/stock_footage.py download --project projects/<slug> --pick f01:3,f02:1 [--quality 1080]

search    writes candidates for one footage slot to input/footage/candidates.json (no video is downloaded yet).
review    builds a page with every slot's candidates: numbered previews, title, length, creator, licence, so the
          user can watch and choose. A PNG contact sheet is written next to it for chat.
download  downloads ONLY the clips the user picked (slot:number), saves them as input/footage/<slot>_<slug>.mp4,
          and appends the credit line to input/footage/credits.txt.
Nothing is downloaded without an explicit --pick from the user. Pexels videos are free to use (no attribution
required); we still credit the creator on screen, Depth-Theory style.
"""
import argparse, html, json, os, re, sys, urllib.parse, urllib.request

UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'

def fetch(url, binary=False, timeout=40):
    req = urllib.request.Request(url, headers={'User-Agent': UA, 'Accept-Language': 'en-US,en;q=0.9'})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        data = r.read()
    return data if binary else data.decode('utf-8', 'replace')

def pexels_search(query, n=8, min_dur=3, orientation='landscape'):
    url = 'https://www.pexels.com/search/videos/' + urllib.parse.quote(query) + '/' + ('?orientation=' + orientation if orientation else '')
    page = fetch(url)
    m = re.search(r'<script id="__NEXT_DATA__"[^>]*>(.*?)</script>', page, re.S)
    if not m:
        sys.exit('Pexels page format changed (no __NEXT_DATA__); search in the browser instead.')
    items = json.loads(m.group(1))['props']['pageProps']['initialData']['data']
    out = []
    for it in items:
        a = it.get('attributes', {}); v = a.get('video') or {}
        if (a.get('duration') or 0) < min_dur: continue
        files = sorted([f for f in v.get('video_files', []) if f.get('file_type') == 'video/mp4'], key=lambda f: f.get('height') or 0)
        best = {h: next((f for f in files if (f.get('height') or 0) >= h), None) for h in (720, 1080)}
        u = a.get('user') or {}
        out.append({'id': a.get('id') or it.get('id'), 'title': a.get('title') or a.get('slug', ''), 'duration': a.get('duration'),
                    'width': a.get('width'), 'height': a.get('height'), 'creator': ' '.join(x for x in (u.get('first_name'), u.get('last_name')) if x).strip() or u.get('username', ''),
                    'page': f"https://www.pexels.com/video/{a.get('slug', '')}-{a.get('id')}/", 'preview': v.get('preview_src'), 'thumb': (v.get('thumbnail') or {}).get('medium'),
                    'file720': (best[720] or {}).get('link'), 'file1080': (best[1080] or {}).get('link'), 'license': 'Pexels License (free to use, attribution not required)'})
        if len(out) >= n: break
    return out

def load(p, default):
    return json.load(open(p, encoding='utf-8')) if os.path.exists(p) else default

def main():
    ap = argparse.ArgumentParser(); sub = ap.add_subparsers(dest='cmd', required=True)
    s = sub.add_parser('search'); s.add_argument('--project', required=True); s.add_argument('--slot', required=True); s.add_argument('--query', required=True)
    s.add_argument('--n', type=int, default=8); s.add_argument('--min', type=float, default=3); s.add_argument('--note', default='')
    r = sub.add_parser('review'); r.add_argument('--project', required=True)
    d = sub.add_parser('download'); d.add_argument('--project', required=True); d.add_argument('--pick', required=True); d.add_argument('--quality', default='1080')
    a = ap.parse_args()
    fdir = os.path.join(a.project, 'input', 'footage'); os.makedirs(fdir, exist_ok=True); cpath = os.path.join(fdir, 'candidates.json')
    cands = load(cpath, {})
    if a.cmd == 'search':
        res = pexels_search(a.query, a.n, a.min)
        cands[a.slot] = {'query': a.query, 'note': a.note, 'results': res}
        json.dump(cands, open(cpath, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
        print(f'{a.slot}: {len(res)} candidates for "{a.query}"')
        for i, c in enumerate(res, 1): print(f'  {i}. {c["title"][:60]}  ·  {c["duration"]} s  ·  {c["creator"]}')
    elif a.cmd == 'review':
        cards = []
        for slot, blk in cands.items():
            cells = ''.join(f'<figure><video src="{html.escape(c["preview"] or "")}" poster="{html.escape(c["thumb"] or "")}" muted loop autoplay playsinline></video>'
                            f'<figcaption><b>{slot}:{i}</b> {html.escape(c["title"][:70])}<br>{c["duration"]} s · {html.escape(c["creator"])} · <a href="{c["page"]}">page</a></figcaption></figure>'
                            for i, c in enumerate(blk['results'], 1))
            cards.append(f'<section><h2>{slot} — "{html.escape(blk["query"])}"</h2><p>{html.escape(blk.get("note", ""))}</p><div class="grid">{cells}</div></section>')
        page = ('<!doctype html><meta charset="utf-8"><title>Footage review</title><style>body{font:14px system-ui;background:#0b1218;color:#e8eef0;margin:24px}'
                'h2{margin:28px 0 4px}.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}figure{margin:0}video{width:100%;border-radius:6px;background:#000}'
                'figcaption{font-size:12px;opacity:.9;margin-top:4px}a{color:#7fd4ff}</style><h1>Stock footage review</h1>'
                '<p>Reply with the picks as <b>slot:number</b> (e.g. f01:3, f02:1), or "none" for a slot to keep it animated.</p>' + ''.join(cards))
        out = os.path.join(fdir, 'review.html'); open(out, 'w', encoding='utf-8').write(page); print('wrote', out)
        thumbs = [(slot, i, c) for slot, blk in cands.items() for i, c in enumerate(blk['results'], 1)]
        json.dump([{'label': f'{slot}:{i}  {c["duration"]}s  {c["title"][:34]}', 'thumb': c['thumb']} for slot, i, c in thumbs], open(os.path.join(fdir, 'review_thumbs.json'), 'w', encoding='utf-8'))
        print('next: node tools/footage_sheet.mjs --project', a.project, ' (PNG contact sheet for chat)')
    else:
        credits = os.path.join(fdir, 'credits.txt'); log = []
        for pk in a.pick.split(','):
            slot, num = pk.strip().split(':'); c = cands[slot]['results'][int(num) - 1]
            url = c['file1080'] if a.quality == '1080' and c['file1080'] else c['file720'] or c['file1080']
            name = f'{slot}_{re.sub(r"[^a-z0-9]+", "-", c["title"].lower()).strip("-")[:40]}.mp4'
            open(os.path.join(fdir, name), 'wb').write(fetch(url, binary=True, timeout=180))
            line = f'{name}  ·  "{c["title"]}" by {c["creator"]}  ·  {c["page"]}  ·  {c["license"]}'
            open(credits, 'a', encoding='utf-8').write(line + '\n'); log.append(line); print('downloaded', name)
        print(f'{len(log)} clip(s) saved to {fdir}; credits appended to credits.txt')

if __name__ == '__main__':
    main()
