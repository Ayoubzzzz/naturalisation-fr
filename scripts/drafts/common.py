# Helpers for the drafted answers (run: python3 scripts/drafts/build.py). Drafts only:
# every entry is written with needs_review: true and must be checked by a person.
CONST = "https://www.conseil-constitutionnel.fr/le-bloc-de-constitutionnalite/texte-integral-de-la-constitution-du-4-octobre-1958-en-vigueur"
P46 = "https://www.conseil-constitutionnel.fr/le-bloc-de-constitutionnalite/preambule-de-la-constitution-du-27-octobre-1946"

def L(page, quote, section=None):
    s = {"doc": "livret-2026", "page": page, "quote": quote}
    if section: s["section"] = section
    return s

def CH(page, quote):
    return {"doc": "charte", "page": page, "quote": quote}

def C(article):
    return {"url": CONST, "title": "Constitution du 4 octobre 1958", "section": article}

def P(section):
    return {"url": P46, "title": "Préambule de la Constitution de 1946", "section": section}

# id -> (correct, [3 wrong], explanation, [sources], optional reviewNote)
Q = {}
def q(id, correct, wrong, why, sources, note=None):
    assert len(wrong) == 3, id
    assert id not in Q, id
    Q[id] = (correct, wrong, why, sources, note)

# Custom situation questions (origin "custom"): id -> dict with theme + question text.
S = {}
def s(id, theme, question, correct, wrong, why, sources, note=None):
    assert len(wrong) == 3 and id not in S, id
    S[id] = dict(theme=theme, question=question, correct=correct, wrong=wrong, why=why, sources=sources, note=note)
