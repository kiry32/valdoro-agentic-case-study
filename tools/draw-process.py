"""Draws the process diagram used in the READMEs:  python tools/draw-process.py"""
from html import escape
from pathlib import Path

W = 900
INK, MUTED = "#1c2733", "#52606d"
GREEN, BLUE, VIOLET, AMBER, GREY = ("#dff3e6", "#2f8f5b"), ("#e1ecfb", "#3a6fb8"), ("#ece5fa", "#7a58b5"), ("#fcefcf", "#b9851c"), ("#eceff2", "#7b8794")

TEXT = {
    "en": {
        "alt": "How it works: from player feedback to both stores",
        "me": ("ME", "Goals, priorities, player feedback"),
        "agent": ("MAIN AGENT", "Plans, writes the code and its tests"),
        "extra": "Extra step, used for the review of 30 December: three more agents",
        "a": ("REVIEWER A", "Simulation, computer opponent"),
        "b": ("REVIEWER B", "Saves, missions, interface"),
        "v": ("VERIFIER", "Gets the claims without the evidence and tries to refute them"),
        "c1": ("AUTOMATIC TESTS", "Is every rule respected?"),
        "c2": ("SIMULATED GAMES", "Computer vs computer"),
        "c3": ("REAL PHONE", "What tests do not see"),
        "ok": ("ME", "I approve, or nothing goes out"),
        "ship": ("MAIN AGENT", "Builds for Android and iPhone, submits to the stores"),
        "out": ("PLAYERS", "App Store and Google Play"),
        "back": "feedback",
    },
    "it": {
        "alt": "Come funziona: dai feedback dei giocatori ai due store",
        "me": ("IO", "Obiettivi, priorità, feedback dei giocatori"),
        "agent": ("AGENTE PRINCIPALE", "Pianifica, scrive il codice e i suoi test"),
        "extra": "Passaggio in più, usato per la revisione del 30 dicembre: altri tre agenti",
        "a": ("REVISORE A", "Simulazione, avversario del computer"),
        "b": ("REVISORE B", "Salvataggi, missioni, interfaccia"),
        "v": ("VERIFICATORE", "Riceve le affermazioni senza le prove e cerca di smentirle"),
        "c1": ("TEST AUTOMATICI", "Ogni regola è rispettata?"),
        "c2": ("PARTITE SIMULATE", "Computer contro computer"),
        "c3": ("TELEFONO VERO", "Ciò che i test non vedono"),
        "ok": ("IO", "Approvo io, altrimenti non esce niente"),
        "ship": ("AGENTE PRINCIPALE", "Crea le build Android e iPhone e le invia agli store"),
        "out": ("GIOCATORI", "App Store e Google Play"),
        "back": "feedback",
    },
}


def draw(t: dict) -> str:
    out = []

    def box(x, y, w, h, color, text):
        fill, edge = color
        cx = x + w / 2
        out.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="10" fill="{fill}" stroke="{edge}" stroke-width="2"/>')
        out.append(f'<text x="{cx}" y="{y + h / 2 - 7}" class="t" fill="{edge}">{escape(text[0])}</text>')
        out.append(f'<text x="{cx}" y="{y + h / 2 + 18}" class="s">{escape(text[1])}</text>')

    def arrow(points):
        out.append(f'<polyline points="{" ".join(f"{x},{y}" for x, y in points)}" fill="none" stroke="{MUTED}" stroke-width="2.5" marker-end="url(#a)"/>')

    mid = 420
    box(90, 30, 660, 76, GREEN, t["me"])
    arrow([(mid, 106), (mid, 136)])
    box(90, 142, 660, 76, BLUE, t["agent"])
    arrow([(mid, 218), (mid, 248)])

    out.append(f'<rect x="50" y="254" width="740" height="262" rx="14" fill="none" stroke="{VIOLET[1]}" stroke-width="2" stroke-dasharray="7 6"/>')
    out.append(f'<text x="{mid}" y="282" class="n">{escape(t["extra"])}</text>')
    box(90, 298, 315, 76, VIOLET, t["a"])
    box(435, 298, 315, 76, VIOLET, t["b"])
    arrow([(247, 374), (247, 412)])
    arrow([(593, 374), (593, 412)])
    box(90, 418, 660, 76, VIOLET, t["v"])

    arrow([(mid, 516), (mid, 546)])
    for i, k in enumerate(("c1", "c2", "c3")):
        box(50 + i * 250, 552, 240, 76, AMBER, t[k])
    arrow([(mid, 628), (mid, 658)])
    box(90, 664, 660, 76, GREEN, t["ok"])
    arrow([(mid, 740), (mid, 770)])
    box(90, 776, 660, 76, BLUE, t["ship"])
    arrow([(mid, 852), (mid, 882)])
    box(90, 888, 660, 76, GREY, t["out"])

    arrow([(750, 926), (840, 926), (840, 68), (756, 68)])
    out.append(f'<text x="862" y="500" class="n" transform="rotate(90 862 500)">{escape(t["back"])}</text>')

    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} 994" width="{W}" height="994" role="img" aria-label="{escape(t["alt"])}">'
        f'<defs><marker id="a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="{MUTED}"/></marker></defs>'
        "<style>text{font-family:-apple-system,'Segoe UI',Helvetica,Arial,sans-serif;text-anchor:middle}"
        f".t{{font-size:17px;font-weight:700;letter-spacing:.5px}}.s{{font-size:17px;fill:{INK}}}.n{{font-size:16px;fill:{MUTED}}}</style>"
        f'<rect width="{W}" height="994" rx="16" fill="#ffffff"/>{"".join(out)}</svg>\n'
    )


for lang, text in TEXT.items():
    path = Path(__file__).parent.parent / "media" / f"process-{lang}.svg"
    path.write_text(draw(text), encoding="utf-8", newline="\n")
    print(path.name)
