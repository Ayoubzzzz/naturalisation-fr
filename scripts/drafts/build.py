"""Builds content/questions/questions.json and content/exam-blueprint.json from the drafts.

Run: python3 scripts/drafts/build.py && npm run validate
Every entry is a draft (needs_review: true). To mark one as checked, edit questions.json
directly (needs_review: false + reviewedAt), not this script.
"""
import json, os, sys
from datetime import datetime, timezone

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import t1_principes, t2_institutions, t3_droits, t4_histoire, t5_vivre, situations  # noqa: E401,F401
from common import Q, S

now = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.000Z")
out_path = os.path.join(ROOT, "content", "questions", "questions.json")
raw = json.load(open(os.path.join(ROOT, "content", "questions", "raw.json"), encoding="utf-8"))["questions"]

# Keep entries a person already checked (needs_review: false) untouched.
kept = {}
if os.path.exists(out_path):
    for e in json.load(open(out_path, encoding="utf-8")):
        if not e["needs_review"]:
            kept[e["id"]] = e

def entry(base, correct, wrong, why, sources, note):
    e = {**base, "choices": [correct, *wrong], "correctIndex": 0, "explanation": why, "sources": sources,
         "needs_review": True, "reviewedAt": None, "updatedAt": now}
    if note: e["reviewNote"] = note
    return e

out = []
for r in raw:
    if r["id"] in kept:
        out.append(kept[r["id"]]); continue
    if r["id"] not in Q:
        continue  # duplicates (q-048) are merged by the loader
    base = {k: r[k] for k in ("id", "theme", "type", "question", "questionSource")}
    base["origin"] = "official"
    out.append(entry(base, *Q[r["id"]]))
for id, d in S.items():
    if id in kept:
        out.append(kept[id]); continue
    base = {"id": id, "theme": d["theme"], "type": "situation", "question": d["question"], "origin": "custom"}
    out.append(entry(base, d["correct"], d["wrong"], d["why"], d["sources"], d["note"]))

with open(out_path, "w", encoding="utf-8") as f:
    json.dump(out, f, ensure_ascii=False, indent=1); f.write("\n")

# Exam mix. The arrêté du 10 octobre 2025 is not in /sources: this mix is from memory
# and must be checked against Légifrance before needs_review is set to false.
blueprint = {
    "total": 40, "passMark": 32, "durationMinutes": 45,
    "mix": [
        {"theme": "principes-valeurs", "type": "knowledge", "count": 6},
        {"theme": "principes-valeurs", "type": "situation", "count": 5},
        {"theme": "institutions", "type": "knowledge", "count": 6},
        {"theme": "droits-devoirs", "type": "knowledge", "count": 6},
        {"theme": "droits-devoirs", "type": "situation", "count": 5},
        {"theme": "histoire-geo-culture", "type": "knowledge", "count": 8},
        {"theme": "vivre-en-france", "type": "knowledge", "count": 2},
        {"theme": "vivre-en-france", "type": "situation", "count": 2},
    ],
    "sources": [{"url": "https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000052381620",
                 "title": "Arrêté du 10 octobre 2025 (organisation de l'examen civique)"}],
    "needs_review": True,
}
assert sum(m["count"] for m in blueprint["mix"]) == 40
bp_path = os.path.join(ROOT, "content", "exam-blueprint.json")
if os.path.exists(bp_path) and not json.load(open(bp_path, encoding="utf-8"))["needs_review"]:
    print("exam-blueprint.json already checked: left as is")
else:
    with open(bp_path, "w", encoding="utf-8") as f:
        json.dump(blueprint, f, ensure_ascii=False, indent=1); f.write("\n")
print(f"{len(out)} questions written ({len(kept)} checked ones kept)")
