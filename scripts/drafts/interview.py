"""Builds content/interview/prompts.json: interview questions with tips, an outline and a model answer.

kind: "personal" (the model answer is a template: replace the [brackets] with your own story),
"opinion" (values: an example of a sincere, well-built answer), "fact" (knowledge: linked to the QCM).
All entries are drafts (needs_review: true). Run: python3 scripts/drafts/interview.py
"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
from common import L, CH

PERSO, MOTIV, VAL, DROITS, VIE, HIST = ("Parcours personnel", "Motivation", "Valeurs de la République",
                                       "Droits et devoirs", "Vie en France", "Histoire et institutions")
P = []
def p(id, cat, kind, question, tips, outline, model, linked=(), sources=()):
    P.append({"id": id, "category": cat, "kind": kind, "question": question, "tips": tips, "sampleAnswerOutline": outline,
              "modelAnswer": model, "linkedQuestionIds": list(linked), "origin": "custom", "needs_review": True, "sources": list(sources)})

p("i-001", PERSO, "personal", "Pouvez-vous vous présenter ?",
  ["Restez simple : nom, âge, situation familiale, métier.", "Parlez calmement, avec vos propres mots.", "Vos réponses doivent correspondre à votre dossier."],
  ["Qui vous êtes", "Depuis quand vous vivez en France", "Votre situation actuelle (travail, famille)"],
  "Je m'appelle [prénom nom], j'ai [âge] ans. Je suis né(e) à [ville], en [pays]. J'habite à [ville] depuis [année]. Je suis [marié(e) / pacsé(e) / célibataire] et j'ai [nombre] enfant(s). Je travaille comme [métier] chez [employeur].")
p("i-002", PERSO, "personal", "Depuis quand vivez-vous en France et pourquoi êtes-vous venu(e) ?",
  ["Donnez les dates principales sans hésiter : relisez votre dossier avant l'entretien.", "Soyez honnête : l'agent a votre dossier sous les yeux."],
  ["Date d'arrivée", "Raison de l'arrivée", "Étapes importantes depuis"],
  "Je suis arrivé(e) en France en [année] pour [mes études / rejoindre ma famille / le travail]. D'abord, j'ai [étape : études, premier emploi…]. Ensuite, [étape suivante]. Aujourd'hui, ma vie est ici : [travail, famille, amis].")
p("i-003", PERSO, "personal", "Quel est votre métier ? Comment se passe votre travail ?",
  ["Décrivez concrètement ce que vous faites.", "Vous pouvez parler de vos projets professionnels."],
  ["Votre poste et votre employeur", "Ce que vous faites au quotidien", "Vos projets"],
  "Je suis [métier] chez [employeur] depuis [année]. Chaque jour, je [tâches principales]. Je travaille avec [collègues, clients]. Ce qui me plaît, c'est [raison]. Plus tard, je voudrais [projet].")
p("i-004", MOTIV, "personal", "Pourquoi souhaitez-vous devenir français(e) ?",
  ["C'est souvent la question la plus importante : préparez-la, mais ne la récitez pas.", "Parlez de votre attachement à la France et à ses valeurs, avec des exemples de votre vie."],
  ["Votre lien avec la France", "Ce que la nationalité représente pour vous", "Un exemple concret"],
  "Je vis en France depuis [nombre] ans et ma vie est ici : [mon travail, ma famille, mes amis]. Je partage les valeurs de la République, la liberté, l'égalité et la fraternité. Par exemple, [exemple personnel : l'école de mes enfants, l'égalité au travail…]. Devenir français(e), c'est pour moi participer pleinement à la vie du pays, avec ses droits, comme voter, et ses devoirs.")
p("i-005", MOTIV, "opinion", "Que représente pour vous la nationalité française ?",
  ["Évitez les réponses purement pratiques (passeport, démarches).", "Parlez des droits et aussi des devoirs du citoyen."],
  ["Des droits (par exemple voter)", "Des devoirs", "Un sentiment d'appartenance"],
  "Pour moi, la nationalité française, c'est appartenir à une communauté de citoyens qui partagent les mêmes valeurs. Cela donne des droits, comme voter et être élu, mais aussi des devoirs : respecter les lois, payer ses impôts, participer à la défense du pays et aux jurys d'assises si on est appelé. C'est aussi un engagement envers la France.",
  sources=[CH(2, "le devoir de concourir à la défense nationale ou de participer aux jurys d'assises.")])
p("i-006", VAL, "fact", "Quelle est la devise de la République ? Que signifie-t-elle pour vous ?",
  ["Révisez ce thème dans le Livret du citoyen 2026.", "Illustrez chaque mot par un exemple de la vie quotidienne."],
  ["Citer la devise", "Expliquer chaque mot simplement", "Un exemple pour chacun"],
  "La devise de la République est « Liberté, Égalité, Fraternité ». La liberté, c'est pouvoir faire tout ce qui ne nuit pas aux autres, par exemple choisir sa religion ou s'exprimer. L'égalité, c'est avoir les mêmes droits, quels que soient son sexe, son origine ou sa religion. La fraternité, c'est la solidarité, par exemple la Sécurité sociale. On voit la devise sur les mairies et les écoles.",
  sources=[L(6, "La devise « Liberté, Égalité, Fraternité »")])
p("i-007", VAL, "opinion", "Que signifie pour vous la laïcité ?",
  ["Révisez la définition dans le Livret du citoyen 2026.", "Donnez un exemple concret (école, services publics)."],
  ["Une définition simple", "Ce que cela garantit", "Un exemple"],
  "La laïcité, c'est la séparation de l'État et des religions, depuis la loi de 1905. L'État est neutre : il ne favorise aucune religion. Chacun est libre de croire ou de ne pas croire, et de pratiquer sa religion dans le respect de la loi. Par exemple, à l'école publique, les élèves ne portent pas de signes religieux ostensibles, et les agents publics ne montrent pas leur religion au travail.",
  sources=[L(13, "comme le prévoit la loi du 15 mars 2004, il est interdit de porter un signe ou un vêtement qui montre sa religion de manière ostensible")])
p("i-008", VAL, "opinion", "Que pensez-vous de l'égalité entre les femmes et les hommes ?",
  ["Répondez avec sincérité et avec des exemples (travail, famille, droits).", "Révisez ce thème dans le Livret du citoyen 2026."],
  ["Votre position", "Ce que dit la loi (voir le Livret)", "Un exemple de votre vie"],
  "Je pense que c'est un principe essentiel. En France, l'égalité entre les femmes et les hommes est inscrite dans la Constitution depuis 1946. Les femmes et les hommes ont les mêmes droits : voter, travailler, choisir leur conjoint, divorcer. Dans ma vie, [exemple : nous partageons les tâches à la maison, ma fille et mon fils ont les mêmes chances].",
  sources=[L(6, "L'égalité entre les femmes et les hommes est inscrite dans le préambule de la Constitution depuis 1946")])
p("i-009", DROITS, "fact", "Pouvez-vous citer des droits et des devoirs du citoyen français ?",
  ["Préparez deux ou trois exemples de chaque.", "La Charte des droits et devoirs du citoyen français est une bonne base."],
  ["Deux ou trois droits", "Deux ou trois devoirs", "Pourquoi ils vont ensemble"],
  "Le citoyen a des droits : voter et être élu, s'exprimer librement, pratiquer sa religion, être protégé par la loi. Il a aussi des devoirs : respecter les lois, payer ses impôts, participer à la défense nationale et aux jurys d'assises. Les droits et les devoirs vont ensemble : on reçoit de la société et on lui donne aussi.",
  sources=[CH(2, "Chacun a le devoir de contribuer, selon ses capacités financières, aux dépenses de la Nation par le paiement d'impôts et de cotisations sociales.")])
p("i-010", VIE, "personal", "Comment vous êtes-vous intégré(e) dans votre quartier ou votre ville ?",
  ["Parlez de votre vie réelle : voisins, associations, école des enfants, sport, bénévolat.", "Il n'y a pas de bonne réponse unique : soyez concret."],
  ["Votre ville", "Vos activités", "Vos relations avec les autres"],
  "J'habite à [ville] depuis [année]. Je connais bien mes voisins, [exemple]. Je fais du [sport / bénévolat] au [club / association]. [Mes enfants vont à l'école du quartier et je participe aux réunions de parents.] J'aime ma ville pour [raison].")
p("i-011", VIE, "personal", "Que faites-vous pendant votre temps libre ?",
  ["C'est l'occasion de montrer votre vie en France : lectures, sorties, visites, activités.", "Si vous avez visité des lieux en France, parlez-en."],
  ["Vos loisirs", "Un lieu que vous avez visité", "Ce qui vous plaît"],
  "Pendant mon temps libre, j'aime [activité]. Le week-end, je [sortie, sport, famille]. L'année dernière, j'ai visité [lieu en France, par exemple le Mont-Saint-Michel] et j'ai aimé [détail].")
p("i-012", VIE, "personal", "Parlez-nous d'un aspect de la culture française qui vous plaît.",
  ["Choisissez un sujet que vous connaissez vraiment (un livre, un film, une région, une fête).", "Mieux vaut un exemple précis qu'une liste."],
  ["Votre choix", "Pourquoi il vous plaît", "Ce que vous en avez appris"],
  "J'aime beaucoup [exemple : la gastronomie, un écrivain comme Victor Hugo, un musée comme le Louvre]. [Ce que c'est en une phrase.] Cela me plaît parce que [raison]. J'ai découvert [détail appris].")
p("i-013", HIST, "fact", "Qui est le Président de la République ? Le Premier ministre ? Le maire de votre commune ?",
  ["Vérifiez les noms juste avant l'entretien, sur des sites officiels : ils peuvent changer.", "Connaissez aussi le nom de votre commune et de votre département."],
  ["Les noms actuels", "Le rôle de chacun en une phrase"],
  "Le Président de la République est [nom, à vérifier sur elysee.fr]. Il est élu pour 5 ans au suffrage universel direct. Le Premier ministre est [nom, à vérifier sur gouvernement.fr] : il dirige le Gouvernement. Le maire de [ma commune] est [nom] : il est élu par le conseil municipal.")
p("i-014", HIST, "fact", "Pouvez-vous citer un événement important de l'histoire de France ?",
  ["Choisissez un événement que vous pouvez expliquer en quelques phrases.", "Révisez la partie histoire du Livret du citoyen 2026."],
  ["L'événement et sa date", "Ce qui s'est passé", "Pourquoi il est important aujourd'hui"],
  "La prise de la Bastille, le 14 juillet 1789. Les Parisiens ont pris cette prison, symbole du pouvoir du roi. C'est le début de la Révolution française, qui a mis fin aux privilèges et a donné la Déclaration des droits de l'homme et du citoyen. C'est pour cela que le 14 juillet est la fête nationale.",
  ["q-143", "q-136"], [L(40, "Le 14 juillet 1789, les Parisiens s'emparent de la Bastille.")])
# New prompts
p("i-015", VAL, "fact", "Quels sont les symboles de la République ?",
  ["Citez-en au moins trois.", "Pour chacun, dites où on le voit."],
  ["Le drapeau", "L'hymne et la devise", "Marianne et le 14 juillet"],
  "Les symboles de la République sont le drapeau bleu, blanc, rouge, l'hymne national La Marseillaise, la devise « Liberté, Égalité, Fraternité », Marianne, qui représente la République, et la fête nationale du 14 juillet. On voit le drapeau et la devise sur les bâtiments publics, et le buste de Marianne dans les mairies.",
  ["q-145", "q-136"], [L(79, "« Marianne » est la représentation symbolique de la République.")])
p("i-016", VAL, "fact", "Pouvez-vous chanter ou réciter le début de La Marseillaise ?",
  ["Entraînez-vous sur la page « La Marseillaise » de ce site.", "Connaître le 1er couplet et le refrain suffit en général."],
  ["Le 1er couplet", "Le refrain", "L'auteur et la date"],
  "Allons enfants de la Patrie, le jour de gloire est arrivé ! Contre nous de la tyrannie, l'étendard sanglant est levé… Aux armes, citoyens, formez vos bataillons, marchons, marchons ! Qu'un sang impur abreuve nos sillons ! Elle a été composée par Rouget de Lisle en 1792.",
  ["q-001", "q-179"], [L(9, "composée par Rouget de Lisle en 1792")])
p("i-017", DROITS, "opinion", "Que feriez-vous si vous étiez victime ou témoin d'une discrimination ?",
  ["Montrez que vous connaissez les recours.", "Restez calme et factuel."],
  ["Ce qu'est une discrimination", "À qui s'adresser", "Votre attitude"],
  "Une discrimination, c'est traiter quelqu'un moins bien à cause de son origine, de son sexe, de sa religion ou de son handicap. C'est interdit par la loi. Je garderais des preuves, puis je pourrais porter plainte à la police ou à la gendarmerie, ou saisir le Défenseur des droits. Si j'étais témoin, je pourrais aider la victime et témoigner.",
  sources=[L(30, "Le Défenseur des droits : autorité administrative indépendante, créée en 2011, qui intervient en cas de litige avec une administration, de discrimination ou d'atteinte aux droits.")])
p("i-018", DROITS, "opinion", "Pourquoi est-il important de voter ?",
  ["Parlez du suffrage universel et de la démocratie.", "Citez les élections que vous connaissez."],
  ["Le vote, un droit et un devoir civique", "Les élections", "Ce que cela change"],
  "Voter permet de choisir nos représentants : le Président, les députés, le maire, les députés européens. C'est la base de la démocratie : le pouvoir vient du peuple. Le vote est libre et secret. Ce n'est pas obligatoire, mais c'est un devoir civique. Les femmes votent en France depuis 1944.",
  ["q-162"], [L(17, "Les femmes françaises n'ont obtenu le droit de vote qu'en avril 1944")])
p("i-019", VAL, "opinion", "Une personne peut-elle critiquer une religion en France ?",
  ["Distinguez la critique d'une religion et l'attaque contre des personnes.", "Révisez le Livret, p. 11-12."],
  ["La liberté d'expression", "Le blasphème", "Les limites"],
  "Oui. En France, le blasphème n'est pas un délit : on a le droit de critiquer ou de se moquer d'une religion. C'est la liberté d'expression. Mais il y a des limites : on ne peut pas insulter ou diffamer des personnes, ni appeler à la haine ou à la violence contre elles à cause de leur religion.",
  sources=[L(11, "En France, ce n'est pas un délit. Chacun a le droit de critiquer ou de se moquer d'une religion")])
p("i-020", VIE, "opinion", "Comment les parents doivent-ils élever leurs enfants selon la loi française ?",
  ["Parlez de l'autorité parentale, de l'école et de l'interdiction des violences.", "Révisez le Livret, p. 74-75."],
  ["L'autorité parentale", "L'école obligatoire", "Pas de violence"],
  "Les deux parents exercent l'autorité parentale : ils doivent protéger l'enfant, veiller à sa santé, à sa sécurité et à son éducation. L'instruction est obligatoire de 3 à 16 ans. Les violences, y compris les châtiments corporels, sont interdites. Les parents associent l'enfant aux décisions qui le concernent, selon son âge.",
  ["q-250", "q-259", "q-248"], [L(74, "L'autorité parentale s'exerce sans violences physiques ou psychologiques.")])
p("i-021", HIST, "fact", "Que s'est-il passé pendant la Seconde Guerre mondiale en France ?",
  ["Citez deux ou trois dates.", "Parlez de la Résistance et de la Libération."],
  ["L'occupation", "La Résistance", "La Libération"],
  "De 1939 à 1945, la France est en guerre contre l'Allemagne nazie. En 1940, elle est occupée. Le 18 juin 1940, le général de Gaulle appelle à la Résistance depuis Londres. Jean Moulin unifie la Résistance. Les nazis exterminent des millions de Juifs : c'est la Shoah. Le débarquement en Normandie a lieu le 6 juin 1944, Paris est libérée le 25 août 1944, et l'Allemagne capitule le 8 mai 1945.",
  ["q-146", "q-140", "q-155", "q-157", "q-147"], [L(44, "Son appel via la radio britannique (BBC), le 18 juin 1940, marque le début de la Résistance.")])
p("i-022", HIST, "fact", "Comment fonctionnent les institutions de la Ve République ?",
  ["Présentez les trois pouvoirs.", "Une phrase par institution suffit."],
  ["Le pouvoir exécutif", "Le pouvoir législatif", "Le pouvoir judiciaire"],
  "La Ve République est née avec la Constitution de 1958. Le pouvoir exécutif est exercé par le Président de la République, élu pour 5 ans, et par le Gouvernement dirigé par le Premier ministre. Le pouvoir législatif appartient au Parlement : l'Assemblée nationale et le Sénat votent les lois. Le pouvoir judiciaire est exercé par les juges, qui sont indépendants.",
  ["q-137", "q-134"], [L(45, "Adoptée par référendum du 28 septembre 1958, la Constitution de la Vème République est promulguée le 4 octobre 1958.")])
p("i-023", HIST, "fact", "Que savez-vous de l'Union européenne ?",
  ["Citez la date de création et un symbole.", "Dites ce que l'UE apporte aux citoyens."],
  ["Sa création", "Ses symboles", "Ce qu'elle apporte"],
  "La construction européenne commence après la guerre, avec la CECA en 1951 et le traité de Rome en 1957 ; la France est un pays fondateur. L'Union européenne est créée en 1992 par le traité de Maastricht. Sa monnaie est l'euro, en circulation depuis 2002. Les citoyens européens peuvent circuler, vivre et travailler dans les autres pays de l'Union. Le Parlement européen siège à Strasbourg.",
  ["q-151", "q-156", "q-164", "q-138"], [L(22, "En 1992, avec la signature du traité de Maastricht, l'Union européenne est créée")])
p("i-024", VIE, "opinion", "Que faites-vous pour l'environnement au quotidien ?",
  ["Donnez des gestes concrets.", "Le Livret cite le tri, l'énergie et les transports."],
  ["Les déchets", "L'énergie", "Les déplacements"],
  "Je trie mes déchets selon les règles de ma commune et je porte les encombrants à la déchèterie. Je fais attention à l'énergie : chauffage à 19 °C, appareils éteints. Pour les trajets courts, je marche ou je prends le vélo ou les transports en commun. Depuis 2004, la Charte de l'environnement fait de la protection de l'environnement un devoir pour chacun.",
  ["q-220"], [L(66, "Il est important de prendre connaissance des mesures de tri prévues dans la commune où l'on habite et de les appliquer.")])
p("i-025", DROITS, "opinion", "Que pensez-vous du fait de payer des impôts ?",
  ["Montrez que vous comprenez à quoi servent les impôts.", "Parlez de la solidarité."],
  ["Une obligation", "À quoi ils servent", "La solidarité"],
  "Payer ses impôts est une obligation : chaque année, il faut déclarer ses revenus. C'est aussi juste, car chacun contribue selon ses moyens. Les impôts financent les services publics pour tous : l'école, les hôpitaux, la police, les routes. C'est une forme de fraternité et de solidarité.",
  ["q-003", "q-004"], [L(34, "de déclarer l'intégralité de ses revenus et de payer ses impôts.")])

out = os.path.join(ROOT, "content", "interview", "prompts.json")
with open(out, "w", encoding="utf-8") as f:
    json.dump(P, f, ensure_ascii=False, indent=1); f.write("\n")
print(len(P), "prompts")
