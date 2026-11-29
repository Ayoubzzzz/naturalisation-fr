from common import q, L, CH, C, P

q("q-039", "Il est nommé par le Président de la République", ["Il est élu par les citoyens", "Il est élu par les maires", "Il est désigné par le Sénat"],
  "Le Président de la République nomme le Premier ministre (article 8 de la Constitution). Le Premier ministre dirige ensuite l'action du Gouvernement.",
  [L(18, "Nomme le Premier ministre"), C("article 8")])
q("q-040", "Un citoyen français majeur qui a obtenu 500 parrainages d'élus", ["Toute personne qui vit en France depuis 5 ans", "Seulement les anciens ministres", "Tout citoyen européen"],
  "Pour être candidat à l'élection présidentielle, il faut être français, majeur, jouir de ses droits civiques et obtenir 500 parrainages d'élus.",
  [L(16, "Seuls les candidats qui ont obtenu 500 parrainages d'élus peuvent se présenter à l'élection présidentielle."), L(14, "ayant au moins 18 ans (majorité civile) et disposant de leurs droits civils et politiques, ont le droit de voter et de se présenter aux élections")])
q("q-041", "Au peuple", ["Au Président de la République", "Au Gouvernement", "Aux juges"],
  "Article 3 de la Constitution : « La souveraineté nationale appartient au peuple qui l'exerce par ses représentants et par la voie du référendum. »",
  [L(14, "« La souveraineté nationale appartient au peuple qui l'exerce par ses représentants et par la voie du référendum. »"), C("article 3")])
q("q-042", "Les conseillers municipaux", ["Les députés", "Les sénateurs", "Le préfet"],
  "Aux élections municipales, les citoyens élisent les conseillers municipaux pour six ans. Le conseil municipal élit ensuite le maire.",
  [L(18, "Communes Maire, conseillers municipaux élus pour 6 ans"), L(19, "Chaque commune est gérée par un maire et un conseil municipal élu pour six ans.")],
  "Vérifier : le Livret dit « maire, conseillers municipaux élus pour 6 ans » ; le maire est élu par le conseil municipal.")
q("q-043", "Obligatoire", ["Interdite aux personnes de plus de 65 ans", "Payante", "Réservée aux personnes qui ont un emploi"],
  "L'inscription sur les listes électorales est obligatoire selon le Code électoral (article L. 9). Elle est nécessaire pour voter ; on peut s'inscrire en ligne ou à la mairie.",
  [L(17, "Être inscrit sur les listes électorales (possibilité de s'inscrire sur internet ou à la mairie de son lieu de résidence)")],
  "Le caractère obligatoire vient de l'article L. 9 du Code électoral, pas du Livret : à confirmer.")
q("q-044", "Avoir la nationalité française", ["Être propriétaire de son logement", "Avoir un emploi", "Parler une langue étrangère"],
  "Pour voter à l'élection présidentielle, il faut être français, avoir au moins 18 ans, ne pas avoir été privé de ses droits civiques et être inscrit sur les listes électorales.",
  [L(17, "Avoir la nationalité française (ou être ressortissant d'un État membre de l'Union européenne pour les élections municipales ou les élections du Parlement européen)")])
q("q-045", "Avoir au moins 18 ans", ["Être né dans la commune", "Être propriétaire dans la commune", "Avoir déjà été élu"],
  "Pour se présenter aux municipales, il faut être majeur et être français ou ressortissant de l'Union européenne, et avoir un lien avec la commune.",
  [L(19, "Les élections municipales permettent aux citoyens français et aux ressortissants de l'Union européenne de voter et de se présenter comme candidats."), L(14, "ayant au moins 18 ans (majorité civile)")],
  "Le lien avec la commune (électeur ou contribuable) vient du Code électoral : à confirmer.")
q("q-046", "Le maire", ["Le préfet", "Le juge", "Le recteur d'académie"],
  "Le maire est élu (par le conseil municipal, lui-même élu par les habitants). Le préfet, le juge et le recteur sont nommés.",
  [L(19, "Chaque commune est gérée par un maire et un conseil municipal élu pour six ans.")])
q("q-047", "Il gère la commune et tient l'état civil (naissances, mariages, décès)", ["Il vote les lois", "Il juge les délits", "Il commande l'armée"],
  "Le maire dirige la commune avec le conseil municipal : écoles primaires, routes communales, activités sportives et culturelles. La commune tient l'état civil et le maire célèbre les mariages.",
  [L(19, "Elles tiennent les registres de l'état civil, c'est-à-dire qu'elles enregistrent les naissances, les mariages, les décès."), L(73, "Le mariage est célébré par le maire ou un adjoint au maire")])
q("q-049", "À la mairie de son lieu de résidence", ["À la préfecture uniquement", "Au commissariat", "À la poste"],
  "On peut s'inscrire sur les listes électorales sur internet ou à la mairie de son lieu de résidence.",
  [L(17, "possibilité de s'inscrire sur internet ou à la mairie de son lieu de résidence")])
q("q-050", "18 ans", ["16 ans", "21 ans", "25 ans"],
  "Pour voter, il faut être majeur, c'est-à-dire avoir au moins 18 ans. La majorité a été abaissée de 21 à 18 ans en 1974.",
  [L(17, "Être majeur (avoir au moins 18 ans)")])
q("q-051", "Non, mais c'est un devoir civique", ["Oui, sous peine de prison", "Oui, sous peine d'amende", "Oui, mais seulement pour la présidentielle"],
  "Le vote n'est pas obligatoire en France, contrairement à certains pays. C'est un droit et un devoir civique important.",
  [L(34, "Bien que le vote ne soit pas obligatoire en France (contrairement à certains pays), c'est un devoir civique important.")])
q("q-052", "Non, la loi s'impose à tous", ["Oui, si on n'est pas d'accord avec elle", "Oui, si on est élu", "Oui, si on est étranger"],
  "Toute personne vivant en France doit respecter les lois. Dans un État de droit, même l'État respecte la loi. Le juge peut sanctionner celui qui ne la respecte pas.",
  [L(32, "Toute personne vivant en France a l'obligation de respecter les lois en vigueur"), L(16, "un système dans lequel la loi doit être respectée par tous, y compris par l'État.")])
q("q-053", "Ils sont élus par les citoyens au suffrage universel direct", ["Ils sont nommés par le Président", "Ils sont élus par les sénateurs", "Ils sont tirés au sort"],
  "Les 577 députés de l'Assemblée nationale sont élus au suffrage universel direct tous les cinq ans, lors des élections législatives.",
  [L(16, "Les députés (Assemblée nationale), au nombre de 577, sont élus au suffrage universel direct tous les cinq ans lors des élections législatives.")])
q("q-054", "Le Parlement (Assemblée nationale et Sénat)", ["Le Président de la République seul", "Les maires", "Le Conseil constitutionnel"],
  "Le Parlement, composé de l'Assemblée nationale et du Sénat, vote les lois et contrôle le Gouvernement.",
  [L(16, "Le Parlement, composé de l'Assemblée nationale et du Sénat, vote les lois, et contrôle le Gouvernement.")])
q("q-055", "Le pouvoir législatif, le pouvoir exécutif et le pouvoir judiciaire", ["Le pouvoir militaire, religieux et économique", "Le pouvoir des régions, des départements et des communes", "Le pouvoir de la presse, des syndicats et des partis"],
  "Les trois pouvoirs sont le législatif (voter les lois : députés et sénateurs), l'exécutif (mettre en œuvre les lois : gouvernement) et le judiciaire (rendre la justice : les juges).",
  [L(16, "le pouvoir législatif : élaborer et voter des lois (députés et sénateurs) ; le pouvoir exécutif : définir la politique de la Nation et mettre en œuvre les lois (gouvernement) ; le pouvoir judiciaire : rendre la justice (les juges).")])
q("q-056", "Un système où la loi s'applique à tous, y compris à l'État", ["Un État dirigé par des juges", "Un État où le Président fait les lois seul", "Un État où chacun applique sa propre loi"],
  "Dans un État de droit, la loi doit être respectée par tous, y compris par l'État. Il repose sur la protection des libertés, la séparation des pouvoirs et l'indépendance de la justice.",
  [L(16, "La France est une démocratie et un État de droit, c'est-à-dire un système dans lequel la loi doit être respectée par tous, y compris par l'État.")])
q("q-057", "6 ans", ["4 ans", "5 ans", "7 ans"],
  "Le maire et le conseil municipal sont élus pour six ans.",
  [L(19, "Chaque commune est gérée par un maire et un conseil municipal élu pour six ans.")])
q("q-058", "Les députés", ["Les sénateurs", "Le Président de la République", "Les conseillers municipaux"],
  "Les élections législatives servent à élire les 577 députés de l'Assemblée nationale.",
  [L(16, "Les députés (Assemblée nationale), au nombre de 577, sont élus au suffrage universel direct tous les cinq ans lors des élections législatives.")])
q("q-059", "5 ans", ["4 ans", "6 ans", "7 ans"],
  "Le Président de la République est élu au suffrage universel direct pour cinq ans, renouvelable une fois.",
  [L(16, "est élu au suffrage universel direct pour cinq ans, renouvelables une fois.")])
q("q-060", "5 ans", ["4 ans", "6 ans", "9 ans"],
  "Les députés sont élus tous les cinq ans lors des élections législatives.",
  [L(16, "sont élus au suffrage universel direct tous les cinq ans lors des élections législatives.")])
q("q-061", "6 ans", ["5 ans", "7 ans", "9 ans"],
  "Les 348 sénateurs sont élus au suffrage universel indirect pour un mandat de six ans.",
  [L(16, "Les sénateurs (Sénat), au nombre de 348, sont élus au suffrage universel indirect pour un mandat de six ans.")])
q("q-062", "Le Premier ministre", ["Le président du Sénat", "Le maire de Paris", "Le président du Conseil constitutionnel"],
  "Le Premier ministre dirige l'action du Gouvernement (article 21 de la Constitution).",
  [L(16, "sur proposition du Premier ministre qui en dirige l'action."), C("article 21")])
q("q-063", "Oui, chacun est libre d'adhérer à un parti politique", ["Non, c'est interdit", "Oui, mais seulement aux partis au pouvoir", "Oui, mais seulement après 30 ans"],
  "Tout individu est libre d'adhérer à un parti politique, sans condition. Les partis se forment et exercent leur activité librement.",
  [L(26, "Enfin, tout individu est libre d'adhérer à un parti politique sans condition.")])
q("q-064", "Un juge (la justice)", ["La victime elle-même", "Le maire", "Les voisins"],
  "La justice est rendue par les juges. Elle sanctionne les infractions, comme le vol, par des peines prévues par la loi. Le vol est un délit jugé par le tribunal correctionnel.",
  [L(17, "La justice est rendue par les juges. [...] Elle sanctionne les infractions aux règles de droit par des peines prévues par la loi"), L(32, "Les auteurs de délit sont jugés par le tribunal correctionnel.")])
q("q-065", "Le département", ["La commune", "La région", "L'Union européenne"],
  "Les départements sont responsables notamment des collèges publics. Les communes gèrent les écoles primaires, les régions les lycées.",
  [L(19, "Ils sont notamment responsables des collèges publics")])
q("q-066", "La commune", ["Le département", "La région", "Le ministère de la Santé"],
  "Les communes sont responsables des écoles primaires publiques (maternelles et élémentaires).",
  [L(19, "Les communes sont responsables notamment des écoles primaires publiques (maternelles et élémentaires)")])
q("q-067", "Ils sont élus par le conseil municipal", ["Ils sont nommés par le préfet", "Ils sont nommés par le Président", "Ils sont tirés au sort parmi les habitants"],
  "Les habitants élisent les conseillers municipaux, qui élisent ensuite le maire parmi eux.",
  [L(19, "Chaque commune est gérée par un maire et un conseil municipal élu pour six ans.")],
  "L'élection du maire par le conseil municipal n'est pas écrite telle quelle dans le Livret (Code général des collectivités territoriales) : à confirmer.")
q("q-068", "La région", ["La commune", "Le département", "L'État"],
  "Les régions sont chargées notamment des transports publics, du développement économique, de la formation professionnelle et des lycées.",
  [L(19, "Elles sont chargées notamment des transports publics, du développement économique, de la formation professionnelle")])
q("q-069", "Un référendum ou le vote du Parlement réuni en Congrès", ["Une décision du Premier ministre seul", "Un vote des maires", "Une décision du Conseil constitutionnel"],
  "Les modifications de la Constitution doivent être approuvées par référendum ou par le Parlement réuni en Congrès (article 89).",
  [L(16, "Les modifications de la Constitution doivent être approuvées par référendum ou par le Parlement réuni en Congrès."), C("article 89")])
q("q-070", "Le président du Sénat", ["Le Premier ministre", "Le président de l'Assemblée nationale", "Le plus âgé des ministres"],
  "Si le Président meurt, le président du Sénat le remplace jusqu'à l'élection d'un nouveau président (article 7). C'est arrivé à la mort de Georges Pompidou en 1974.",
  [L(47, "Dans cette situation, le président du Sénat remplace le Président de la République jusqu'à la fin de l'élection présidentielle organisée en urgence."), C("article 7")])
q("q-071", "Vérifier que les lois respectent la Constitution", ["Voter les lois", "Nommer les ministres", "Juger les crimes"],
  "Le Conseil constitutionnel veille à la conformité des lois avec la Constitution. Il contrôle aussi la régularité des élections nationales.",
  [L(17, "Une institution spécifique, le Conseil constitutionnel, est chargé de veiller à la conformité des lois avec la Constitution.")])
q("q-072", "Avoir la nationalité française", ["Être marié", "Avoir déjà été ministre", "Avoir plus de 40 ans"],
  "Seuls les citoyens français peuvent se présenter à l'élection présidentielle. Il faut aussi avoir au moins 18 ans, ses droits civiques et 500 parrainages d'élus.",
  [L(16, "Seuls les candidats qui ont obtenu 500 parrainages d'élus peuvent se présenter à l'élection présidentielle.")])
q("q-073", "101", ["95", "96", "110"],
  "La France compte 101 départements : 96 en métropole et 5 en outre-mer.",
  [L(19, "La France compte 101 départements, dont 96 en métropole et 5 en outre-mer.")])
q("q-074", "En communes, départements et régions", ["En États fédérés", "En provinces et comtés", "En cantons uniquement"],
  "Les collectivités territoriales sont les communes, les départements, les régions et les collectivités d'outre-mer. L'État y est représenté par les préfets.",
  [L(19, "Il en existe plusieurs niveaux : les communes, les départements, les régions et les collectivités d'outre-mer.")])
q("q-075", "Le préfet", ["Le maire", "Le président du conseil départemental", "Le député"],
  "Dans les territoires, l'État est représenté par les préfets de région et de département.",
  [L(19, "Dans ces territoires, l'État est représenté par les préfets de région et de département")])
q("q-076", "Il est le chef de l'État et des armées, et il nomme le Premier ministre", ["Il vote les lois", "Il dirige les tribunaux", "Il gère les mairies"],
  "Le Président de la République, chef de l'État et des armées, est élu pour cinq ans. Il nomme le Premier ministre et, sur sa proposition, les ministres.",
  [L(16, "Le Président de la République, chef de l'État et des armées, est élu au suffrage universel direct pour cinq ans")])
q("q-077", "Il dirige l'action du Gouvernement", ["Il commande les armées", "Il rend la justice", "Il élit le Président"],
  "Le Premier ministre propose les ministres au Président et dirige l'action du Gouvernement, qui détermine et conduit la politique de la Nation.",
  [L(16, "sur proposition du Premier ministre qui en dirige l'action.")])
q("q-078", "Défendre les droits des personnes face aux administrations et contre les discriminations", ["Défendre les accusés au tribunal", "Voter les lois", "Diriger la police"],
  "Le Défenseur des droits, créé en 2011, intervient en cas de litige avec une administration, de discrimination ou d'atteinte aux droits.",
  [L(30, "Le Défenseur des droits : autorité administrative indépendante, créée en 2011, qui intervient en cas de litige avec une administration, de discrimination ou d'atteinte aux droits.")])
q("q-079", "En 1992", ["En 1957", "En 1979", "En 2002"],
  "La citoyenneté européenne a été créée en 1992 par le traité de Maastricht. Depuis, les citoyens français sont aussi citoyens européens.",
  [L(23, "Depuis 1992, les citoyens français sont aussi citoyens européens.")])
q("q-080", "La Croatie", ["La Roumanie", "La Bulgarie", "La Pologne"],
  "La Croatie est le dernier pays entré dans l'Union européenne, en 2013.",
  [], "Le Livret (carte p. 22) n'est pas lisible par OCR : vérifier sur la carte ou sur europa.eu.")
q("q-081", "Ludwig van Beethoven", ["Wolfgang Amadeus Mozart", "Claude Debussy", "Frédéric Chopin"],
  "L'hymne européen est l'Ode à la joie, extrait de la Neuvième symphonie de Beethoven, adopté en 1985.",
  [L(23, "L'Union européenne a pour hymne l'Ode à la joie, adopté en 1985, extrait de la Neuvième symphonie de Ludwig van Beethoven.")])
q("q-082", "Le 9 mai", ["Le 14 juillet", "Le 1er janvier", "Le 8 mai"],
  "La journée de l'Europe est célébrée le 9 mai, en souvenir de la déclaration de Robert Schuman du 9 mai 1950.",
  [L(23, "la journée de l'Europe est célébrée le 9 mai afin de commémorer la paix et l'unité en Europe.")])
q("q-083", "À Francfort (Allemagne)", ["À Paris", "À Bruxelles", "À Luxembourg"],
  "La Banque centrale européenne a été mise en place le 1er juin 1998 à Francfort, en Allemagne.",
  [L(23, "Création de la Banque centrale européenne (BCE), mise en place le 1er juin 1998 à Francfort (Allemagne)")])
q("q-084", "À Bruxelles (Belgique)", ["À Strasbourg", "À Rome", "À Genève"],
  "La Commission européenne, organe exécutif de l'Union, est située à Bruxelles.",
  [L(23, "Création de la Commission européenne, organe exécutif de l'Union européenne situé à Bruxelles (Belgique)")])
q("q-085", "Des députés européens élus par les citoyens de l'Union", ["Les chefs d'État des pays membres", "Les ministres des Affaires étrangères", "Des juges européens"],
  "Tous les cinq ans, les citoyens européens élisent les députés du Parlement européen.",
  [L(23, "Tous les cinq ans, ils élisent les députés du Parlement européen, qui siège à Strasbourg, en France.")])
q("q-086", "Oui, pour les élections locales du pays où ils sont installés", ["Non, jamais", "Oui, pour toutes les élections, y compris présidentielle", "Seulement s'ils ont la double nationalité"],
  "Un citoyen européen installé dans un autre pays de l'Union peut voter aux élections locales de ce pays (en France : municipales et européennes).",
  [L(23, "Dans ce cas, ils peuvent voter aux élections locales du pays dans lequel ils sont installés.")])
q("q-087", "27", ["25", "28", "30"],
  "L'Union européenne compte 27 États membres depuis la sortie du Royaume-Uni en 2020.",
  [L(22, "Aujourd'hui, l'Union compte 27 États membres qui partagent des principes démocratiques.")])
q("q-088", "En 1992", ["En 1957", "En 1951", "En 2002"],
  "Le traité de Maastricht a été signé en 1992. Il crée l'Union européenne.",
  [L(22, "En 1992, avec la signature du traité de Maastricht, l'Union européenne est créée")])
q("q-089", "Le traité de Maastricht", ["Le traité de Versailles", "Le Code civil", "L'édit de Nantes"],
  "Le traité de Maastricht (1992) crée l'Union européenne. Le traité de Rome (1957) avait créé la Communauté économique européenne. Le traité de Versailles a mis fin à la Première Guerre mondiale.",
  [L(22, "En 1992, avec la signature du traité de Maastricht, l'Union européenne est créée et renforce la coopération des États membres.")])
q("q-090", "Le Royaume-Uni", ["La Suisse", "La Norvège", "La Grèce"],
  "En 2020, le Royaume-Uni a quitté l'Union européenne : c'est le Brexit.",
  [L(22, "2020 : Le Royaume-Uni quitte l'Union européenne (Brexit)")])
q("q-091", "Unie dans la diversité", ["Liberté, Égalité, Fraternité", "L'union fait la force", "Paix et prospérité"],
  "La devise de l'Union européenne est « Unie dans la diversité ».",
  [L(23, "La devise de l'Union européenne, adoptée en 2020, est « Unie dans la diversité ».")],
  "Le Livret dit « adoptée en 2020 » (la devise date de 2000) : signaler l'erreur probable à l'éditeur, ne pas reprendre la date dans l'explication.")
q("q-092", "L'Ode à la joie", ["La Marseillaise", "Le Chant des partisans", "L'Internationale"],
  "L'hymne de l'Union européenne est l'Ode à la joie, extrait de la Neuvième symphonie de Beethoven.",
  [L(23, "L'Union européenne a pour hymne l'Ode à la joie")])
q("q-093", "De 12 étoiles dorées en cercle sur un fond bleu", ["De 27 étoiles, une par pays", "De bandes bleue, blanche et rouge", "D'une seule grande étoile jaune"],
  "Le drapeau européen a 12 étoiles, qui symbolisent l'unité et l'harmonie entre les Européens. Leur nombre ne dépend pas du nombre de pays.",
  [L(22, "Le drapeau européen, avec ses 12 étoiles, symbolise l'unité et l'harmonie entre les Européens.")])
q("q-094", "Les citoyens de l'Union européenne", ["Les gouvernements nationaux", "Les maires", "La Commission européenne"],
  "Tous les cinq ans, les citoyens européens élisent eux-mêmes les députés du Parlement européen.",
  [L(23, "Tous les cinq ans, ils élisent les députés du Parlement européen")])
q("q-095", "À Strasbourg (France)", ["À Bruxelles", "À Francfort", "À Paris"],
  "Le Parlement européen siège à Strasbourg, en France.",
  [L(23, "les députés du Parlement européen, qui siège à Strasbourg, en France.")])
