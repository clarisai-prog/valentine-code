#!/usr/bin/env python3
"""
Processa as ilustrações-fonte (imagens/) em sprite-sheets prontos pro Phaser.
- Remove fundo branco (flood-fill das bordas; preserva branco interno como a camisa)
- Detecta frames por colunas vazias (ou divisão forçada p/ frames colados)
- Escala uniforme com NEAREST e empacota em strip (herói = 1 sheet com todas as anims)
- Fatia o tileset em grade fixa; reescala fundos e UI
Uso: python3 scripts/process_art.py
"""
import os
import json
import statistics
import numpy as np
from PIL import Image, ImageDraw

SRC = "imagens"
SENTINEL = (0, 255, 1)


def remove_white_bg(img, thresh=36, near=232):
    rgb = img.convert("RGB")
    w, h = rgb.size
    px = rgb.load()
    seeds = [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1),
             (w // 2, 0), (w // 2, h - 1), (0, h // 2), (w - 1, h // 2),
             (w // 4, 0), (3 * w // 4, 0), (w // 4, h - 1), (3 * w // 4, h - 1)]
    for s in seeds:
        r, g, b = px[s]
        if r >= near and g >= near and b >= near:
            ImageDraw.floodfill(rgb, s, SENTINEL, thresh=thresh)
    arr = np.array(rgb)
    bg = np.all(arr == np.array(SENTINEL), axis=-1)
    rgba = np.dstack([np.array(img.convert("RGBA"))[:, :, :3], np.where(bg, 0, 255).astype(np.uint8)])
    return Image.fromarray(rgba, "RGBA")


def already_transparent(img):
    a = np.array(img.convert("RGBA"))[:, :, 3]
    border = np.concatenate([a[0, :], a[-1, :], a[:, 0], a[:, -1]])
    return (border < 8).mean() > 0.5


def to_rgba(path):
    img = Image.open(path).convert("RGBA")
    return img if already_transparent(img) else remove_white_bg(img)


def autocrop(img):
    a = np.array(img)
    mask = a[:, :, 3] > 8
    if not mask.any():
        return img
    ys, xs = np.where(mask)
    return img.crop((int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))


def _split(content, min_gap, min_len):
    n = len(content)
    spans = []
    i = 0
    while i < n:
        if content[i]:
            start, j, empty, last = i, i, 0, i
            while j < n:
                if content[j]:
                    last, empty = j, 0
                else:
                    empty += 1
                    if empty >= min_gap:
                        break
                j += 1
            spans.append((start, last + 1))
            i = j
        else:
            i += 1
    return [(s, e) for s, e in spans if e - s >= min_len]


def extract_frames(src, force=0, min_gap=16):
    img = autocrop(to_rgba(os.path.join(SRC, src)))
    if force:
        w = img.width
        spans = [(round(i * w / force), round((i + 1) * w / force)) for i in range(force)]
    else:
        spans = _split((np.array(img)[:, :, 3] > 8).any(axis=0), min_gap, 12)
    h = img.height
    return [autocrop(img.crop((s, 0, e, h))) for s, e in spans]


def build_multi(out, jobs, target_h, anchor="bottom", pad=2):
    """jobs: [(anim, src, force)] -> 1 sheet com células uniformes + ranges de frames.

    Normaliza a escala ENTRE grupos: os lotes de IA vêm em tamanhos diferentes (o idle
    veio ~1.6x maior que o walk), então cada grupo é reescalado p/ uma altura de corpo
    de referência comum (mediana das medianas) ANTES do encaixe global em target_h.
    Sem isso o herói incha ao parar e encolhe ao andar."""
    groups = [(n, extract_frames(s, force)) for n, s, force in jobs]
    med = lambda fr: statistics.median([f.height for f in fr])
    ref = statistics.median([med(fr) for _, fr in groups])
    gscale = {n: ref / med(fr) for n, fr in groups}  # iguala a escala entre os lotes
    max_norm = max(f.height * gscale[n] for n, fr in groups for f in fr)
    k = target_h / max_norm  # encaixa o frame mais alto (já normalizado) em target_h
    sgroups = []
    for n, fr in groups:
        s = gscale[n] * k
        sf = [f.resize((max(1, round(f.width * s)), max(1, round(f.height * s))), Image.NEAREST) for f in fr]
        sgroups.append((n, sf))
    cell_w = max(f.width for _, sf in sgroups for f in sf) + pad * 2
    cell_h = target_h + pad * 2
    flat = [f for _, sf in sgroups for f in sf]
    sheet = Image.new("RGBA", (cell_w * len(flat), cell_h), (0, 0, 0, 0))
    anims = {}
    idx = 0
    for n, sf in sgroups:
        start = idx
        for f in sf:
            x = idx * cell_w + (cell_w - f.width) // 2
            y = (cell_h - pad - f.height) if anchor == "bottom" else (cell_h - f.height) // 2
            sheet.paste(f, (x, y), f)
            idx += 1
        anims[n] = [start, idx - 1]
    sheet.save(out)
    return {"frameWidth": cell_w, "frameHeight": cell_h, "frames": idx, "anims": anims}


def build_single(out, src, target_h, anchor="bottom", force=0):
    return build_multi(out, [("default", src, force)], target_h, anchor)


def process_tileset(src, outdir, size=64, cols=6, rows=5):
    img = autocrop(to_rgba(os.path.join(SRC, src)))
    w, h = img.size
    cw, ch = w / cols, h / rows
    os.makedirs(outdir, exist_ok=True)
    for r in range(rows):
        for c in range(cols):
            box = (round(c * cw), round(r * ch), round((c + 1) * cw), round((r + 1) * ch))
            img.crop(box).resize((size, size), Image.NEAREST).save(f"{outdir}/tile_{r * cols + c:02d}.png")
    # nomeia os escolhidos: 0=grama(chão), 2=tijolo(plataforma), 18=terra
    for idx, name in {0: "chao", 2: "plataforma", 18: "terra"}.items():
        Image.open(f"{outdir}/tile_{idx:02d}.png").save(f"{outdir}/{name}.png")
    print(f"  tileset: {cols * rows} tiles ({cols}x{rows}); chao/plataforma/terra nomeados")


def resize_smooth(src, out, target_h=None, target_w=None):
    img = Image.open(os.path.join(SRC, src)).convert("RGBA")
    w, h = img.size
    if target_h:
        target_w = round(w * target_h / h)
    else:
        target_h = round(h * target_w / w)
    img.resize((target_w, target_h), Image.LANCZOS).save(out)
    print(f"  {out}: {target_w}x{target_h}")


def process_buttons(src, outdir, size=96, min_gap=16):
    img = autocrop(to_rgba(os.path.join(SRC, src)))
    a = np.array(img)[:, :, 3] > 8
    rows = _split(a.any(axis=1), min_gap, 30)
    cells = []
    for (y0, y1) in rows:
        for (x0, x1) in _split(a[y0:y1, :].any(axis=0), min_gap, 30):
            cells.append((x0, y0, x1, y1))
    cells.sort(key=lambda c: (c[1] // 60, c[0]))
    os.makedirs(outdir, exist_ok=True)
    for i, name in enumerate(["left", "right", "jump"]):
        if i < len(cells):
            x0, y0, x1, y1 = cells[i]
            autocrop(img.crop((x0, y0, x1, y1))).resize((size, size), Image.NEAREST).save(f"{outdir}/btn_{name}.png")
    print(f"  buttons: {min(len(cells), 3)}")


def solid_tile(src, out, size=64, inset_frac=0.0, crop=None, block=None):
    """Recorta uma fonte em 1 tile SÓLIDO size×size (sem transparência no topo, p/ a
    colisão bater com o visual). `block=i` pega o i-ésimo BLOCO completo (detectado por
    colunas vazias) — evita cortar tijolos no meio. `crop=(x0,x1)` pega uma faixa."""
    img = autocrop(to_rgba(os.path.join(SRC, src)))
    w, h = img.size
    if block is not None:
        cols = (np.array(img)[:, :, 3] > 8).any(axis=0)
        s, e = _split(cols, 6, 20)[block]
        img = img.crop((s, 0, e, h))
    elif crop:
        img = img.crop((round(w * crop[0]), 0, round(w * crop[1]), h))
    elif inset_frac:
        ins = round(min(w, h) * inset_frac)
        img = img.crop((ins, 0, w - ins, h))
    img.resize((size, size), Image.NEAREST).save(out)
    print(f"  solid_tile -> {out}")


# Fontes do herói (sheets soltos em imagens/, combinados em 1 sheet com todas as anims).
HERO = [
    ("idle", "heroi-idle.png", 0),
    ("walk", "heroi-walk.png", 0),
    ("jump", "heroi-jump.png", 0),
    ("throw", "heroi-throw.png", 4),
]

if __name__ == "__main__":
    os.makedirs("public/assets/sprites", exist_ok=True)
    os.makedirs("public/assets/bg", exist_ok=True)
    os.makedirs("public/assets/ui", exist_ok=True)
    os.makedirs("tmp_art_preview", exist_ok=True)
    m = {}
    m["hero"] = build_multi("public/assets/sprites/hero.png", HERO, 64, "bottom")
    m["coin"] = build_single("public/assets/sprites/coin.png", "moeda.png", 30, "center")
    m["heart"] = build_single("public/assets/sprites/heart.png", "coracao-vfx.png", 24, "center")
    m["enemy"] = build_single("public/assets/sprites/enemy.png", "inimigo-walk.png", 44, "bottom")
    m["flag"] = build_single("public/assets/sprites/flag.png", "bandeira.png", 80, "bottom")
    for k, v in m.items():
        print(f"  {k}: {v['frames']}f · {v['frameWidth']}x{v['frameHeight']} · anims={ {a: r for a, r in v['anims'].items()} }")
    # ⚠️ A fonte original do tileset (03_05_44) foi perdida; 'tileset.png' é a grade
    # alternativa. Os índices 0/2/18 (chao/plataforma/terra) foram calibrados p/ a
    # original — CONFERIR o recorte ao re-rodar (ou usar os tiles avulsos tile-*.png).
    process_tileset("tileset.png", "public/assets/sprites/tiles", size=64)
    # Sobrescreve chao/plataforma com tiles sólidos dedicados — o recorte do tileset
    # mestre saía com transparência no topo (herói "flutuava"). Fonte: tile-*.png.
    solid_tile("tile-chao.png", "public/assets/sprites/tiles/chao.png", inset_frac=0.06)
    solid_tile("tile-plataforma.png", "public/assets/sprites/tiles/plataforma.png", block=0)
    resize_smooth("bg-ceu.png", "public/assets/bg/ceu.png", target_h=540)
    resize_smooth("bg-colinas.png", "public/assets/bg/colinas.png", target_h=540)
    resize_smooth("bg-arbustos.png", "public/assets/bg/arbustos.png", target_h=540)
    resize_smooth("ui-logo.png", "public/assets/ui/logo.png", target_w=440)
    resize_smooth("ui-win.png", "public/assets/ui/win.png", target_w=720)
    process_buttons("ui-botoes.png", "public/assets/ui")
    with open("public/assets/sprites/manifest.json", "w") as f:
        json.dump(m, f, indent=2, ensure_ascii=False)
    # cópia do herói combinado p/ inspeção
    Image.open("public/assets/sprites/hero.png").save("tmp_art_preview/hero_combined.png")
    print("OK")
