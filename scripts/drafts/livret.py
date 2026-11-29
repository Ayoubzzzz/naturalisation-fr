"""Builds the Livret reader (content/livret/index.json + <id>.md) as revision sheets.

Each sheet is written from the Livret du citoyen 2026, page by page: the facts are the
explanations of the questions whose cited source falls on that page, so every line can be
traced to a page. It is a study aid, not a copy of the Livret: the official text is the PDF.
Run after build.py: python3 scripts/drafts/livret.py
"""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))

P1, P2, P3, P4, P5 = ("Partie 1 · Principes et valeurs de la République", "Partie 2 · Système institutionnel et politique",
                      "Partie 3 · Droits et devoirs des citoyens", "Partie 4 · Histoire, géographie et culture",
                      "Partie 5 · Vivre dans la société française")
CHAPTERS = [
 ("devise-symboles", P1, "La devise et les symboles de la République", 6, 9,
  "Liberté, Égalité, Fraternité : la devise, le drapeau, La Marseillaise, Marianne, le 14 juillet et les autres symboles.",
  ["La devise de la République est « Liberté, Égalité, Fraternité ».",
   "Le drapeau est bleu, blanc, rouge ; l'hymne national est La Marseillaise (Rouget de Lisle, 1792).",
   "Marianne est la représentation symbolique de la République.",
   "La fête nationale a lieu chaque 14 juillet depuis 1880."]),
 ("principes", P1, "Les principes de la République", 10, 14,
  "Une République indivisible, laïque, démocratique et sociale : la laïcité, l'égalité et le refus des discriminations.",
  ["La laïcité garantit la liberté de croire ou de ne pas croire et impose la neutralité de l'État.",
   "Le blasphème n'est pas un délit ; la diffamation, l'injure et l'appel à la haine sont interdits.",
   "Les agents publics ne peuvent pas montrer leur religion au travail ; les usagers le peuvent.",
   "À l'école publique, les signes religieux ostensibles sont interdits aux élèves (loi du 15 mars 2004)."]),
 ("democratie", P2, "Démocratie et État de droit", 16, 18,
  "Le Président, le Gouvernement, le Parlement, la justice et la séparation des pouvoirs.",
  ["Le Président de la République est élu pour 5 ans au suffrage universel direct.",
   "Le Parlement est composé de l'Assemblée nationale et du Sénat ; il vote la loi.",
   "Le pouvoir est séparé entre l'exécutif, le législatif et le judiciaire."]),
 ("organisation-territoriale", P2, "Organisation territoriale et Union européenne", 19, 23,
  "Communes, départements, régions, outre-mer, et la place de la France dans l'Union européenne.",
  ["La France compte 18 régions (13 en métropole, 5 en outre-mer) et 101 départements.",
   "Mayotte est le département le plus récent (2011).",
   "L'Union européenne est créée en 1992 (traité de Maastricht) ; l'euro circule depuis 2002."]),
 ("droits-fondamentaux", P3, "Les droits fondamentaux", 25, 31,
  "Les grands textes (DDHC, Préambule de 1946, Charte de l'environnement), les libertés et la protection des droits.",
  ["Les droits fondamentaux sont protégés par la Constitution et ses textes associés.",
   "La liberté de recourir à l'IVG est garantie par la Constitution depuis le 8 mars 2024.",
   "L'aide juridictionnelle et le Défenseur des droits aident à faire valoir ses droits."]),
 ("devoirs", P3, "Les obligations et devoirs des citoyens", 32, 36,
  "Respecter la loi, payer ses impôts, participer à la défense et à la vie démocratique.",
  ["Toute personne majeure doit déclarer ses revenus et payer ses impôts.",
   "Le citoyen a le devoir de concourir à la défense nationale et de participer aux jurys d'assises.",
   "Chacun doit contribuer à la protection de l'environnement (Charte de 2004)."]),
 ("histoire", P4, "Principales périodes et personnages", 38, 48,
  "De la monarchie à la Ve République : les dates et les personnes à connaître.",
  ["14 juillet 1789 : prise de la Bastille, début de la Révolution.",
   "1848 : abolition de l'esclavage ; 1881-1882 : école gratuite, laïque et obligatoire.",
   "18 juin 1940 : appel du général de Gaulle ; 8 mai 1945 : fin de la guerre en Europe.",
   "1958 : Constitution de la Ve République ; 1981 : abolition de la peine de mort."]),
 ("geographie", P4, "Territoire et géographie", 49, 52,
  "Population, villes, montagnes, fleuves, côtes et territoires d'outre-mer.",
  ["La France compte 68,6 millions d'habitants en 2025.",
   "Le Mont-Blanc (4 810 m) est la plus haute montagne de France et d'Europe.",
   "La Seine traverse Paris ; le Rhône traverse Lyon."]),
 ("culture", P4, "La culture et le patrimoine", 53, 60,
  "Musées, monuments, artistes, écrivains, fêtes et gastronomie.",
  ["La Joconde est au Louvre ; la tour Eiffel date de l'Exposition universelle de 1889.",
   "Grands noms : Victor Hugo, Molière, Monet, Rodin, Debussy, Marie Curie.",
   "Le 1er mai est la fête du Travail ; les Journées du patrimoine ont lieu en septembre."]),
 ("vie-quotidienne", P5, "La vie quotidienne", 62, 69,
  "Se loger, se déplacer, s'assurer, vivre ensemble, l'environnement, la santé et les numéros d'urgence.",
  ["Le locataire peut peindre ses murs ; pour d'autres travaux, il demande l'accord du propriétaire.",
   "Tous les résidents doivent être inscrits à l'Assurance Maladie ; la carte Vitale justifie ces droits.",
   "Numéros d'urgence : 15 SAMU, 17 police, 18 pompiers, 112 européen, 3919 violences conjugales."]),
 ("travail", P5, "Travailler en France", 70, 72,
  "Le droit du travail, le contrat, la recherche d'emploi, la création d'entreprise et l'emploi public.",
  ["La durée légale du travail est de 35 heures par semaine ; le SMIC est le salaire horaire minimum.",
   "Le conseil de prud'hommes juge les litiges entre employeur et salarié.",
   "Chacun peut créer son entreprise, sans avoir besoin d'être français."]),
 ("vie-familiale", P5, "La vie familiale", 73, 76,
  "Le mariage, les droits des parents et des enfants, l'école et le numérique.",
  ["Seul le mariage civil en mairie est reconnu par la loi ; la polygamie est interdite.",
   "Une naissance se déclare à l'état civil dans les 5 jours.",
   "L'instruction est obligatoire de 3 à 16 ans ; les châtiments corporels sont interdits."]),
]

qs = json.load(open(os.path.join(ROOT, "content", "questions", "questions.json"), encoding="utf-8"))
index = []
for id, part, title, start, end, intro, keys in CHAPTERS:
    by_page, linked = {}, []
    for q in qs:
        pages = [s["page"] for s in q["sources"] if s.get("doc") == "livret-2026" and start <= s["page"] <= end]
        if not pages: continue
        linked.append(q["id"])
        why = q["explanation"]
        bucket = by_page.setdefault(min(pages), [])
        if why not in bucket: bucket.append(why)
    md = [intro, "",
          "*Fiche de révision rédigée à partir du Livret du citoyen 2026. Le texte officiel fait foi : en cas de doute, consultez la page indiquée du PDF.*", ""]
    for page in sorted(by_page):
        md += [f"## Page {page}", ""] + [f"- {w}" for w in by_page[page]] + [""]
    with open(os.path.join(ROOT, "content", "livret", f"{id}.md"), "w", encoding="utf-8") as f:
        f.write("\n".join(md))
    index.append({"id": id, "part": part, "title": title, "keyPoints": keys, "linkedQuestionIds": linked,
                  "source": {"doc": "livret-2026", "pageStart": start, "pageEnd": end}})
with open(os.path.join(ROOT, "content", "livret", "index.json"), "w", encoding="utf-8") as f:
    json.dump(index, f, ensure_ascii=False, indent=1); f.write("\n")
print({c["id"]: len(c["linkedQuestionIds"]) for c in index})
