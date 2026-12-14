"""Build i484-ui web fonts (run manually; outputs are committed).

- MOBO (SIL OFL 1.1, FLOP DESIGN / Source Han Sans derivative):
  every glyph split into unicode-range WOFF2 chunks so browsers fetch only
  the chunks a page actually uses. Chunk boundaries come from chunks.json.
- Recursive Patched: Recursive (SIL OFL 1.1) instanced to MONO=1 / CASL=0.4 /
  slnt=0 / CRSV=0 with the wght axis kept variable (300-1000). Renamed
  because it is a modified version.

Usage:
  python3 scripts/build-fonts.py <MOBO-ExtraLight.otf> [other MOBO otf ...]
Requires: fonttools, brotli
"""

import json
import re
import sys
from pathlib import Path

from fontTools import subset
from fontTools.pens.reverseContourPen import ReverseContourPen
from fontTools.pens.t2CharStringPen import T2CharStringPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = Path(__file__).resolve().parent.parent
FONT_DIR = ROOT / "src" / "fonts"
MOBO_DIR = FONT_DIR / "mobo"
MONO_DIR = FONT_DIR / "mono"
CHUNKS_JSON = FONT_DIR / "mobo-chunks.json"
RECURSIVE_DIR = ROOT / "node_modules" / "@fontsource-variable" / "recursive" / "files"

MOBO_FAMILY = "MOBO Patched"

MOBO_WEIGHTS = {
    "extralight": (200, "MOBO-ExtraLight", "ExtraLight"),
    "regular": (400, "MOBO-Regular", "Regular"),
    "semibold": (600, "MOBO-SemiBold", "SemiBold"),
    "bold": (700, "MOBO-Bold", "Bold"),
}

MONO_SUBSETS = {
    "latin": "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    "latin-ext": "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF",
}


def parse_ranges(text: str) -> list[int]:
    codepoints: list[int] = []
    for part in text.split(","):
        token = part.strip().removeprefix("U+")
        if not token:
            continue
        if "-" in token:
            start, end = token.split("-")
            codepoints.extend(range(int(start, 16), int(end, 16) + 1))
        else:
            codepoints.append(int(token, 16))
    return codepoints


def format_ranges(codepoints: list[int]) -> str:
    if not codepoints:
        return ""
    pts = sorted(set(codepoints))
    ranges: list[str] = []
    start = prev = pts[0]
    for cp in pts[1:]:
        if cp == prev + 1:
            prev = cp
        else:
            ranges.append(
                f"U+{start:04X}" if start == prev else f"U+{start:04X}-{prev:04X}"
            )
            start = prev = cp
    ranges.append(f"U+{start:04X}" if start == prev else f"U+{start:04X}-{prev:04X}")
    return ", ".join(ranges)


def split_even(codepoints: list[int], num_chunks: int) -> list[list[int]]:
    pts = sorted(set(codepoints))
    if not pts or num_chunks <= 1:
        return [pts] if pts else []
    base, rem = divmod(len(pts), num_chunks)
    out: list[list[int]] = []
    idx = 0
    for i in range(num_chunks):
        size = base + (1 if i < rem else 0)
        out.append(pts[idx : idx + size])
        idx += size
    return out


def optimize_chunks(corpus_dirs: list[Path]) -> None:
    """Cluster mobo-chunks.json by usage frequency (62 -> 16 chunks, 100% glyphs preserved).

    Tier 0 (chunk 00): ASCII, kana, symbols, arrows (unchanged; preserves U+2190 patch).
    Tier 1 (chunk 01): Core UI & high-frequency kanji extracted from corpus (~600-750 chars).
    Tier 2 (chunks 02-05): Remaining JIS Level-1 kanji in 4 balanced chunks (~600 chars each).
    Tier 3 (chunks 06-15): Remaining JIS Level-2 & extended glyphs in 10 balanced chunks.
    """
    existing: list[str] = json.loads(CHUNKS_JSON.read_text())
    tier0 = set(parse_ranges(existing[0]))
    jis1 = set()
    for ch in existing[1:22]:
        jis1.update(parse_ranges(ch))
    jis2 = set()
    for ch in existing[22:]:
        jis2.update(parse_ranges(ch))
    all_kanji = (jis1 | jis2) - tier0

    core_used: set[int] = set()
    for base in corpus_dirs:
        files = (
            [base]
            if base.is_file()
            else [
                p
                for p in base.rglob("*")
                if p.is_file() and p.suffix in (".ts", ".tsx", ".css", ".md", ".html")
            ]
        )
        for f in files:
            for ch in f.read_text(errors="ignore"):
                cp = ord(ch)
                if cp in all_kanji:
                    core_used.add(cp)

    rem_jis1 = sorted((jis1 - tier0) - core_used)
    rem_jis2 = sorted((jis2 - tier0) - core_used)

    new_groups: list[list[int]] = [sorted(tier0), sorted(core_used)]
    new_groups.extend(split_even(rem_jis1, 4))
    new_groups.extend(split_even(rem_jis2, 10))
    new_chunks = [format_ranges(g) for g in new_groups if g]
    CHUNKS_JSON.write_text(json.dumps(new_chunks, ensure_ascii=False, indent=2) + "\n")
    total_before = len(tier0 | jis1 | jis2)
    total_after = sum(len(g) for g in new_groups)
    print(
        f"Optimized chunks: {len(existing)} -> {len(new_chunks)} "
        f"(codepoints preserved: {total_after}/{total_before}, core kanji: {len(core_used)})"
    )


def fix_left_arrow(font: TTFont) -> None:
    """Fix MOBO ExtraLight/Regular/SemiBold where U+2190 (cid00737) erroneously contains ↓."""
    cmap = font.getBestCmap()
    left_g = cmap.get(0x2190)
    right_g = cmap.get(0x2192)
    if not (left_g and right_g and "CFF " in font):
        return
    gs = font.getGlyphSet()
    width = font["hmtx"][right_g][0]
    pen = T2CharStringPen(width, gs)
    rev_pen = ReverseContourPen(pen)
    tpen = TransformPen(rev_pen, (-1, 0, 0, 1, width, 0))
    gs[right_g].draw(tpen)
    cs = pen.getCharString()
    cff_top = font["CFF "].cff.topDictIndex[0]
    cs.private = cff_top.CharStrings[left_g].private
    cff_top.CharStrings[left_g] = cs
    font["hmtx"][left_g] = font["hmtx"][right_g]


def subset_chunk(
    src: Path,
    out: Path,
    codepoints: list[int],
    style: str,
    patch_arrow: bool = False,
) -> None:
    options = subset.Options()
    options.flavor = "woff2"
    options.layout_features = ["*"]
    options.name_IDs = ["*"]
    options.name_languages = ["*"]
    options.notdef_outline = True
    options.hinting = False
    font = subset.load_font(str(src), options)
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=codepoints)
    subsetter.subset(font)
    if patch_arrow:
        fix_left_arrow(font)
    rename(font, MOBO_FAMILY, style)
    subset.save_font(font, str(out), options)


def build_mobo(sources: list[Path]) -> None:
    chunks: list[str] = json.loads(CHUNKS_JSON.read_text())
    for src in sources:
        matched = next(
            ((k, style) for k, (_, ps, style) in MOBO_WEIGHTS.items() if src.stem == ps),
            None,
        )
        if matched is None:
            print(f"skip unknown weight: {src.name}")
            continue
        key, style = matched
        for old in MOBO_DIR.glob(f"{key}-*.woff2"):
            old.unlink()
        for index, ranges in enumerate(chunks):
            out = MOBO_DIR / f"{key}-{index:02d}.woff2"
            patch_arrow = index == 0 and key in ("extralight", "regular", "semibold")
            subset_chunk(
                src, out, parse_ranges(ranges), style=style, patch_arrow=patch_arrow
            )
        print(f"MOBO {key}: {len(chunks)} chunks")


def rename(font: TTFont, family: str, style: str = "Regular") -> None:
    name = font["name"]
    ps = re.sub(r"[^A-Za-z0-9]", "", family) + "-" + style
    for record in list(name.names):
        if record.nameID in (1, 2, 3, 4, 6, 16, 17, 21, 22, 25):
            name.removeNames(nameID=record.nameID)
    name.setName(family, 1, 3, 1, 0x409)
    name.setName(style, 2, 3, 1, 0x409)
    name.setName(f"{ps};i484-ui", 3, 3, 1, 0x409)
    name.setName(f"{family} {style}", 4, 3, 1, 0x409)
    name.setName(ps, 6, 3, 1, 0x409)
    name.setName(family, 16, 3, 1, 0x409)
    name.setName(style, 17, 3, 1, 0x409)
    if "fvar" in font:
        name.setName(ps, 25, 3, 1, 0x409)


def build_mono() -> None:
    MONO_DIR.mkdir(parents=True, exist_ok=True)
    for old in MONO_DIR.glob("*.woff2"):
        old.unlink()
    for key in MONO_SUBSETS:
        src = RECURSIVE_DIR / f"recursive-{key}-full-normal.woff2"
        font = TTFont(str(src))
        instanced = instancer.instantiateVariableFont(
            font,
            {"MONO": 1, "CASL": 0.4, "slnt": 0, "CRSV": 0, "wght": (300, 1000)},
        )
        rename(instanced, "Recursive Patched")
        instanced.flavor = "woff2"
        out = MONO_DIR / f"recursive-patched-{key}.woff2"
        instanced.save(str(out))
        print(f"Recursive Patched {key}: {out.stat().st_size} bytes")


def write_css() -> None:
    chunks: list[str] = json.loads(CHUNKS_JSON.read_text())
    blocks = [
        "/* ============================================================================",
        " * i484-ui / fonts.css (optional) — generated by scripts/build-fonts.py",
        " * MOBO Patched: SIL OFL 1.1 — modified (subsetted + U+2190 glyph fix)",
        " *   from MOBO (FLOP DESIGN), derived from Source Han Sans",
        " *   (Copyright 2014 Adobe Systems Incorporated). Every glyph, unicode-range",
        " *   chunked so only the chunks a page uses are downloaded.",
        " * Recursive Patched: SIL OFL 1.1 — modified (instanced MONO=1, CASL=0.4) from",
        " *   Recursive (Copyright 2020 The Recursive Project Authors).",
        " * Licenses: ./OFL-MOBO.txt, ./OFL-RECURSIVE.txt",
        " * ============================================================================ */",
        "",
    ]
    for key, (weight, _, _style) in MOBO_WEIGHTS.items():
        for index, ranges in enumerate(chunks):
            blocks.append(
                "@font-face {\n"
                f'  font-family: "{MOBO_FAMILY}";\n'
                "  font-style: normal;\n"
                f"  font-weight: {weight};\n"
                "  font-display: swap;\n"
                f'  src: url("./mobo/{key}-{index:02d}.woff2") format("woff2");\n'
                f"  unicode-range: {ranges};\n"
                "}\n"
            )
    for key, ranges in MONO_SUBSETS.items():
        blocks.append(
            "@font-face {\n"
            '  font-family: "Recursive Patched";\n'
            "  font-style: normal;\n"
            "  font-weight: 300 1000;\n"
            "  font-display: swap;\n"
            f'  src: url("./mono/recursive-patched-{key}.woff2") format("woff2");\n'
            f"  unicode-range: {ranges};\n"
            "}\n"
        )
    (FONT_DIR / "fonts.css").write_text("\n".join(blocks))
    print("fonts.css written")


def extract_chunks_from_legacy(css_path: Path) -> None:
    text = css_path.read_text()
    found: dict[int, str] = {}
    for block in re.findall(r"@font-face\s*{(.*?)}", text, re.S):
        m = re.search(r"regular-(\d+)\.woff2", block)
        r = re.search(r"unicode-range:\s*(.*?);", block, re.S)
        if m and r:
            found[int(m.group(1))] = " ".join(r.group(1).split())
    chunks = [found[i] for i in sorted(found)]
    CHUNKS_JSON.write_text(json.dumps(chunks, ensure_ascii=False, indent=0))
    print(f"chunks.json: {len(chunks)} chunks")


if __name__ == "__main__":
    raw_args = sys.argv[1:]
    do_optimize = "--optimize-chunks" in raw_args
    args = [Path(a) for a in raw_args if not a.startswith("--")]
    legacy = [a for a in args if a.suffix == ".css"]
    if legacy:
        extract_chunks_from_legacy(legacy[0])
    if do_optimize:
        corpus = [
            ROOT / "src",
            ROOT / "playground",
            ROOT / "README.md",
            ROOT.parent / "design-suji" / "src",
        ]
        optimize_chunks([p for p in corpus if p.exists()])
    build_mobo([a for a in args if a.suffix == ".otf"])
    build_mono()
    write_css()
