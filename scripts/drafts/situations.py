# Custom "mise en situation" questions. The official list has none, so these are
# written for practice only, in the spirit of the exam. Always origin "custom".
from common import s, L, CH, C, P

PV, DD, VF = "principes-valeurs", "droits-devoirs", "vivre-en-france"

s("c-001", PV, "Votre collègue refuse de travailler avec une femme cheffe d'équipe parce qu'elle est une femme. Que lui dites-vous ?",
  "Que l'égalité entre les femmes et les hommes est un principe de la République", ["Qu'il a raison si sa religion l'interdit", "Qu'il peut demander à changer de cheffe pour ce motif", "Que c'est une affaire privée sans règle"],
  "L'égalité entre les femmes et les hommes est un principe de la République. Refuser l'autorité d'une personne à cause de son sexe est une discrimination.",
  [L(6, "L'égalité entre les femmes et les hommes est inscrite dans le préambule de la Constitution depuis 1946")])
s("c-002", PV, "Une élève veut porter un voile dans son école publique. Que prévoit la loi ?",
  "Les signes religieux ostensibles sont interdits aux élèves des écoles, collèges et lycées publics", ["C'est autorisé partout", "C'est autorisé si les parents signent un accord", "C'est interdit dans la rue aussi"],
  "La loi de 2004 interdit aux élèves des écoles, collèges et lycées publics de porter des signes religieux ostensibles. Dans la rue, chacun peut porter des signes religieux (sauf dissimulation du visage).",
  [L(13, "comme le prévoit la loi du 15 mars 2004, il est interdit de porter un signe ou un vêtement qui montre sa religion de manière ostensible")])
s("c-003", PV, "Un agent de mairie au guichet porte un signe religieux visible. Est-ce permis ?",
  "Non, les agents publics doivent respecter la neutralité religieuse", ["Oui, c'est sa liberté", "Oui, si le signe est petit", "Seulement le vendredi"],
  "La laïcité impose la neutralité aux agents publics dans l'exercice de leurs fonctions. Les usagers, eux, peuvent porter des signes religieux.",
  [L(13, "Pour garantir la neutralité de l'État, les agents publics ne peuvent pas montrer leur religion ou leurs opinons au travail.")])
s("c-004", PV, "Votre voisin dit qu'on n'a pas le droit de critiquer une religion en France. A-t-il raison ?",
  "Non, critiquer une religion est permis, mais insulter ou appeler à la haine contre des personnes est interdit", ["Oui, le blasphème est un délit", "Oui, sauf pour les journalistes", "Non, et on peut aussi insulter les croyants"],
  "La liberté d'expression permet de critiquer les religions (le blasphème n'est pas un délit en France). En revanche, les injures ou l'incitation à la haine contre des personnes en raison de leur religion sont punies.",
  [L(11, "En France, ce n'est pas un délit. Chacun a le droit de critiquer ou de se moquer d'une religion"), L(12, "La liberté d'expression connaît des limites, mais celles-ci ne concernent pas le blasphème.")])
s("c-005", PV, "Lors d'un dîner, un ami affirme que les hommes doivent décider pour leur épouse. Que dit la loi française ?",
  "Les époux ont les mêmes droits et devoirs", ["Le mari décide seul pour la famille", "La femme doit obtenir l'accord du mari pour travailler", "Cela dépend de la religion du couple"],
  "En France, les femmes et les hommes sont égaux en droits. Dans le mariage, les époux ont les mêmes droits et les mêmes devoirs.",
  [P("alinéa 3")], "Préambule 1946 al. 3 : « La loi garantit à la femme, dans tous les domaines, des droits égaux à ceux de l'homme ».")
s("c-006", PV, "Un restaurant refuse de vous servir à cause de votre origine. Que pouvez-vous faire ?",
  "Saisir le Défenseur des droits ou porter plainte pour discrimination", ["Rien, le patron choisit ses clients", "Vous venger sur la terrasse", "Seulement écrire un avis en ligne"],
  "Refuser un service en raison de l'origine est une discrimination punie par la loi. On peut porter plainte ou saisir le Défenseur des droits, qui intervient en cas de discrimination.",
  [L(30, "Le Défenseur des droits : autorité administrative indépendante, créée en 2011, qui intervient en cas de litige avec une administration, de discrimination ou d'atteinte aux droits.")])
s("c-007", PV, "Le jour du 14 juillet, votre voisine vous demande pourquoi c'est férié. Que répondez-vous ?",
  "C'est la fête nationale, qui rappelle la prise de la Bastille et la fête de la Fédération", ["C'est la fête du Travail", "C'est l'anniversaire du Président", "C'est la fin de la Seconde Guerre mondiale"],
  "Le 14 juillet est la fête nationale depuis 1880. Il rappelle la prise de la Bastille (1789) et la fête de la Fédération (1790).",
  [L(57, "La fête nationale a lieu chaque 14 juillet depuis 1880.")])
s("c-008", PV, "Un parent d'élève veut que la cantine de l'école publique supprime un plat pour tous les enfants pour des raisons religieuses. Qu'est-ce qui est juste ?",
  "L'école publique est laïque : elle n'a pas à imposer à tous des règles religieuses", ["La cantine doit suivre la religion majoritaire", "Le parent peut l'exiger par la loi", "L'école doit fermer la cantine"],
  "L'école publique est laïque et neutre. Elle n'impose aucune règle religieuse à tous les élèves.",
  [L(11, "L'État, les collectivités territoriales et les services publics sont neutres vis-à-vis")], "Citation coupée par l'OCR : la compléter.")
s("c-009", DD, "Vous recevez votre avis d'impôt sur le revenu et vous trouvez le montant trop élevé. Que faites-vous ?",
  "Payer dans les délais et, si besoin, faire une réclamation auprès des services fiscaux", ["Ne pas payer", "Payer la moitié seulement", "Déchirer l'avis"],
  "Payer ses impôts est une obligation. Si l'on conteste un montant, on peut faire une réclamation auprès de l'administration fiscale.",
  [L(34, "il est ainsi obligatoire, chaque année, pour toute personne majeure résidant en France [...] de déclarer l'intégralité de ses revenus et de payer ses impôts."), CH(2, "Chacun a le devoir de contribuer, selon ses capacités financières, aux dépenses de la Nation par le paiement d'impôts et de cotisations sociales.")])
s("c-010", DD, "Vous êtes convoqué(e) comme juré d'assises. Pouvez-vous refuser sans raison ?",
  "Non, c'est un devoir civique et un refus sans motif valable est sanctionné", ["Oui, sans conséquence", "Oui, si vous avez du travail", "Seulement les étrangers peuvent refuser"],
  "Être juré d'assises est un devoir civique. Ne pas se présenter sans motif sérieux peut être puni d'une amende.",
  [CH(2, "le devoir de concourir à la défense nationale ou de participer aux jurys d'assises.")], "La sanction (amende) n'est pas dans le Livret : à vérifier.")
s("c-011", DD, "Vous voyez une personne se faire agresser dans la rue. Que devez-vous faire ?",
  "Lui porter secours sans vous mettre en danger, par exemple en appelant le 17", ["Ne rien faire, ce n'est pas votre affaire", "Filmer et partager la vidéo", "Partir rapidement"],
  "Ne pas porter assistance à une personne en danger est puni par la loi, si l'on pouvait agir sans risque. Appeler le 17 (police) ou le 112 est une façon d'agir.",
  [L(69, "15 17 SAMU Police secours")], "Ajouter la citation sur la non-assistance à personne en danger si le Livret en parle.")
s("c-012", DD, "Votre enfant de 13 ans veut s'inscrire seul sur un réseau social. Que dit la loi ?",
  "Ce n'est pas possible seul avant 15 ans (majorité numérique)", ["C'est autorisé dès 10 ans", "C'est autorisé à tout âge", "C'est interdit jusqu'à 18 ans"],
  "La loi du 7 juillet 2023 a instauré la majorité numérique à 15 ans. Avant cet âge, on ne peut plus s'inscrire seul sur les réseaux sociaux.",
  [L(76, "la loi du 7 juillet 2023 a instauré la majorité numérique à 15 ans. Avant cet âge, s'inscrire seul sur les réseaux sociaux n'est donc plus possible.")])
s("c-013", DD, "Un policier vous interpelle et vous êtes placé(e) en garde à vue. Quel droit avez-vous ?",
  "Être assisté(e) par un avocat et prévenir un proche", ["Rentrer chez vous quand vous voulez", "Refuser de donner votre identité", "Choisir le policier qui vous interroge"],
  "Une personne en garde à vue a notamment le droit d'être assistée par un avocat et de prévenir un proche.",
  [L(29, "par un avocat et de prévenir un proche.")], "Compléter la citation p. 29 (début de phrase coupé à l'OCR).")
s("c-014", DD, "Votre conjoint vous frappe. Qui pouvez-vous appeler pour être aidé(e) ?",
  "Le 3919 (violences conjugales) ou le 17 en cas d'urgence", ["Le 115", "Le 3018", "Personne, c'est une affaire de couple"],
  "Le 3919 écoute les victimes de violences conjugales. En cas de danger immédiat, il faut appeler le 17. Les victimes peuvent porter plainte.",
  [L(69, "Les victimes de violence peuvent porter plainte auprès des services de sécurité intérieure (police nationale et gendarmerie nationale) et demander de l'aide auprès d'associations.")])
s("c-015", DD, "Un employeur vous demande votre religion lors d'un entretien d'embauche. Que faire ?",
  "Vous pouvez refuser de répondre : c'est une question discriminatoire", ["Vous devez répondre", "Vous devez montrer un certificat de baptême", "Vous devez mentir"],
  "Aucune discrimination ne peut avoir lieu au travail, notamment liée à la religion. L'employeur ne peut demander que ce qui concerne les compétences (par exemple les diplômes).",
  [L(70, "Dans le cadre professionnel, aucune discrimination ne peut avoir lieu que ce soit envers le genre, la religion ou encore le physique.")])
s("c-016", DD, "Le jour d'une élection, votre ami veut voter à votre place avec votre carte. Est-ce possible ?",
  "Non, mais vous pouvez lui donner une procuration officielle", ["Oui, s'il a votre carte", "Oui, si vous êtes de la même famille", "Non, et la procuration n'existe pas"],
  "Le vote est personnel. Si l'on ne peut pas voter, on peut établir une procuration pour qu'une autre personne vote à sa place.",
  [], "Ajouter la citation du Livret sur le vote par procuration.")
s("c-017", VF, "Vous venez d'emménager et vous ne savez pas comment trier vos déchets. Que faites-vous ?",
  "Je me renseigne auprès de ma commune sur les règles de tri", ["Je mets tout dans la même poubelle", "Je dépose mes déchets dans la rue", "Je les brûle dans le jardin"],
  "Le tri des déchets est organisé par les collectivités et peut varier selon les territoires. Il faut se renseigner dans sa commune et appliquer ces règles.",
  [L(66, "Il est important de prendre connaissance des mesures de tri prévues dans la commune où l'on habite et de les appliquer.")])
s("c-018", VF, "Vous voulez fumer une cigarette à la terrasse couverte d'un café. Est-ce permis ?",
  "Non, il est interdit de fumer dans les terrasses couvertes", ["Oui, sans restriction", "Oui, si le patron accepte", "Oui, après 22 h"],
  "Il est interdit de fumer dans les lieux publics fermés ou couverts, comme les restaurants, les bars et les terrasses couvertes. L'amende est de 135 euros.",
  [L(65, "il est interdit de fumer dans les lieux publics fermés ou couverts, ainsi que dans les espaces intérieurs accueillant du public : gares, restaurants, bars, terrasses couvertes.")])
s("c-019", VF, "Votre enfant est malade le matin et ne peut pas aller à l'école. Que faites-vous ?",
  "Je préviens l'école : l'absence pour raison de santé est acceptée", ["Je ne dis rien", "Je l'envoie quand même", "Je le garde à la maison toute la semaine sans prévenir"],
  "Les absences pour raisons de santé ou familiales sont acceptées par les établissements scolaires. Il faut prévenir l'école.",
  [L(75, "Seules les absences pour raisons de santé ou familiales (mariage, enterrement.) sont acceptées par les établissement scolaires.")])
s("c-020", VF, "Votre voisin fait de la musique très fort tous les soirs tard. Que pouvez-vous faire ?",
  "Lui en parler, puis signaler les nuisances sonores si cela continue", ["Couper son électricité", "Casser sa porte", "Rien, c'est autorisé"],
  "La réglementation prévoit des sanctions en cas de nuisances sonores. Le dialogue est la première étape ; on peut ensuite faire appel à la mairie ou à la police.",
  [L(66, "pour préserver la tranquillité publique, la réglementation prévoit des sanctions en cas de nuisances sonores")])
