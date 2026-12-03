// Dictionnaire des plats et aliments courants, pour comprendre un repas écrit « en gros ».
// Valeurs pour une portion « normale » (assiette d'un adulte), toutes ESTIMÉES :
//   leg = portions de légumes et fruits (≈ 80-100 g, repère « 5 par jour »)
//   pro = portions de protéines (viande, poisson, œufs, légumineuses, laitages riches)
//   fec = portions de féculents (pâtes, riz, pain, pommes de terre…)
//   suc = grammes de SUCRE AJOUTÉ (pas le sucre naturel des fruits et du lait)
//   kcal = calories
// Sources d'ordre de grandeur : table Ciqual (ANSES), repères PNNS. On arrondit volontairement.
//
// Format d'une ligne : ['mot|synonyme|…', leg, pro, fec, suc, kcal, options]
// options : 'u' = se compte à l'unité (« 2 œufs »), 'D' = sens dessert (si écrit dans le champ dessert),
//           'P' = sens salé (champ entrée / plat), 'R' = indique un repas pris dehors.

export type Row = [string, number, number, number, number, number, string?];

export const FOODS: Row[] = [
  // ——— Féculents ———
  ['pâtes|pâte|spaghetti|spaghettis|penne|coquillette|tagliatelle|fusilli|macaroni|farfalle|linguine', 0, 0, 1, 0, 400],
  ['riz|riz blanc|riz complet|riz basmati', 0, 0, 1, 0, 380],
  ['semoule', 0, 0, 1, 0, 350],
  ['boulgour|blé|ebly', 0, 0, 1, 0, 350],
  ['quinoa', 0, 0.3, 1, 0, 350],
  ['pomme de terre|pommes de terre|patate|patates|pdt', 0, 0, 1, 0, 250],
  ['pomme de terre sautée|pommes sautées|potatoes|potatoe|pomme de terre au four', 0, 0, 1, 0, 380],
  ['purée|écrasé de pomme de terre', 0, 0, 1, 0, 280],
  ['frites|frite', 0, 0, 1, 0, 450],
  ['patate douce', 0.5, 0, 0.7, 0, 250],
  ['gnocchi|gnocchis', 0, 0, 1, 0, 420],
  ['nouilles|nouille|ramen|vermicelle|vermicelles', 0, 0, 1, 0, 400],
  ['polenta', 0, 0, 1, 0, 320],
  ['pain|baguette|pain complet|pain aux céréales|tartine|tartines', 0, 0, 0.5, 0, 180],
  ['pain de mie', 0, 0, 0.5, 2, 160],
  ['biscotte|biscottes', 0, 0, 0.3, 1, 80, 'u'],
  ['tortilla|wrap|galette de blé|pita|naan', 0, 0, 0.7, 0, 260],
  ['galette de sarrasin|galette complète|galette', 0, 0.7, 0.8, 0, 500, 'P'],
  ['ravioli|raviolis|tortellini|ravioles', 0, 0.3, 1, 0, 450],
  ['maïs', 0.5, 0, 0.5, 0, 140],
  ['flocons d\'avoine|avoine|porridge', 0, 0.2, 0.8, 0, 260],
  ['muesli', 0, 0.2, 0.7, 6, 260],
  ['granola', 0, 0.2, 0.7, 10, 300],
  ['céréales|cereales|corn flakes|cornflakes', 0, 0, 0.7, 8, 220],
  ['céréales chocolatées|chocapic|miel pops|trésor|coco pops', 0, 0, 0.7, 14, 240],
  ['pancake|pancakes', 0, 0.2, 0.5, 6, 260],
  ['chips', 0, 0, 0.4, 0, 250],

  // ——— Légumineuses (protéines + féculents) ———
  ['lentilles|lentille|dahl|dal', 0, 0.8, 0.7, 0, 330],
  ['pois chiches|pois chiche|houmous|hummus', 0, 0.6, 0.5, 0, 280],
  ['haricots rouges|haricot rouge|haricots blancs|haricot blanc|flageolets|fèves', 0, 0.7, 0.7, 0, 300],

  // ——— Viandes, poissons, œufs ———
  ['poulet|blanc de poulet|filet de poulet|cuisse de poulet|aiguillettes de poulet', 0, 1, 0, 0, 250],
  ['dinde|escalope de dinde', 0, 1, 0, 0, 220],
  ['escalope', 0, 1, 0, 0, 230],
  ['boeuf|bœuf|rôti de boeuf|bavette|entrecôte|viande rouge', 0, 1, 0, 0, 290],
  ['steak|steak haché|steaks hachés|viande hachée|haché', 0, 1, 0, 0, 260],
  ['porc|côte de porc|filet mignon|rôti de porc', 0, 1, 0, 0, 280],
  ['veau|agneau|canard|lapin', 0, 1, 0, 0, 280],
  ['viande', 0, 1, 0, 0, 270],
  ['jambon|jambon blanc|jambon cru', 0, 0.6, 0, 0, 120],
  ['lardons|lardon|bacon', 0, 0.4, 0, 0, 180],
  ['saucisse|saucisses|merguez|chipolata|chipolatas|knacki|knackis', 0, 0.8, 0, 0, 320],
  ['chorizo|saucisson|salami|rillettes', 0, 0.3, 0, 0, 200],
  ['cordon bleu|cordon-bleu', 0, 0.8, 0.3, 0, 360],
  ['nuggets|nugget|tenders', 0, 0.8, 0.4, 0, 330],
  ['poisson|poisson blanc|cabillaud|colin|merlu|lieu|filet de poisson|truite|daurade|bar', 0, 1, 0, 0, 190],
  ['poisson pané|poissons panés|fish|fish and chips', 0, 0.8, 0.4, 0, 320],
  ['saumon|pavé de saumon|saumon fumé', 0, 1, 0, 0, 290],
  ['thon', 0, 1, 0, 0, 180],
  ['sardines|sardine|maquereau|maquereaux', 0, 1, 0, 0, 230],
  ['crevettes|crevette|fruits de mer|moules|calamars', 0, 0.8, 0, 0, 150],
  ['surimi', 0, 0.4, 0.1, 2, 110],
  ['oeuf|œuf|oeufs|œufs|oeuf dur|oeufs durs|oeuf au plat|oeufs au plat|oeufs brouillés|oeuf à la coque', 0, 0.5, 0, 0, 85, 'u'],
  ['omelette', 0, 1, 0, 0, 300],
  ['tofu|tempeh|seitan', 0, 1, 0, 0, 190],
  ['falafel|falafels', 0, 0.6, 0.4, 0, 330],
  ['steak végétal|galette végétale|steak de soja', 0, 0.8, 0.2, 1, 220],

  // ——— Laitages et fromages ———
  ['fromage|camembert|comté|emmental|gruyère|cheddar|brie|raclette fromage|reblochon|roquefort', 0, 0.4, 0, 0, 130],
  ['mozzarella|burrata', 0, 0.5, 0, 0, 220],
  ['feta|chèvre|ricotta', 0, 0.4, 0, 0, 150],
  ['parmesan|fromage râpé|râpé', 0, 0.2, 0, 0, 80],
  ['yaourt|yaourt nature|yogourt|yoghourt', 0, 0.3, 0, 0, 70, 'u'],
  ['yaourt aux fruits|yaourt sucré|yaourt à boire|petit suisse aux fruits|yaourt vanille|yaourt à la vanille', 0, 0.3, 0, 10, 120, 'u'],
  ['fromage blanc|faisselle|petit suisse|petits suisses', 0, 0.5, 0, 0, 110],
  ['skyr', 0, 0.7, 0, 0, 100],
  ['lait', 0, 0.3, 0, 0, 110],
  ['lait chocolaté|chocolat chaud|cacao|nesquik|lait au chocolat', 0, 0.3, 0, 14, 190],

  // ——— Légumes ———
  ['légumes|légume|légumes verts|légumes du soleil|légumes rôtis|légumes vapeur|légumes sautés', 1, 0, 0, 0, 60],
  ['poêlée de légumes|poêlée|wok de légumes|légumes au wok', 1.5, 0, 0, 0, 150],
  ['courgette|courgettes', 1, 0, 0, 0, 40],
  ['tomate|tomates|tomates cerises|tomate cerise', 1, 0, 0, 0, 30],
  ['poivron|poivrons', 1, 0, 0, 0, 40],
  ['carotte|carottes|carottes râpées', 1, 0, 0, 0, 50],
  ['brocoli|brocolis', 1, 0, 0, 0, 40],
  ['chou-fleur|chou fleur|chou|choux|chou rouge|choux de bruxelles|chou kale', 1, 0, 0, 0, 40],
  ['haricots verts|haricot vert', 1, 0, 0, 0, 40],
  ['épinards|épinard', 1, 0, 0, 0, 40],
  ['aubergine|aubergines', 1, 0, 0, 0, 50],
  ['champignon|champignons', 1, 0, 0, 0, 30],
  ['poireau|poireaux|fenouil|céleri|navet|navets|panais', 1, 0, 0, 0, 40],
  ['courge|potiron|butternut|potimarron', 1, 0, 0, 0, 50],
  ['concombre|radis|endive|endives|betterave|betteraves|asperges|asperge|artichaut|petits pois carottes', 1, 0, 0, 0, 40],
  ['petits pois|petit pois|pois', 0.7, 0.2, 0.3, 0, 90],
  ['salade|salade verte|laitue|mâche|roquette|jeunes pousses|batavia|feuille de chêne', 0.7, 0, 0, 0, 20, 'P'],
  ['crudités|crudité|assiette de crudités', 1, 0, 0, 0, 70],
  ['oignon|oignons|échalote|ail', 0.3, 0, 0, 0, 20],
  ['avocat|guacamole', 0.5, 0, 0, 0, 200],
  ['olives|olive', 0.2, 0, 0, 0, 80],
  ['soupe|velouté|potage|gaspacho|soupe de légumes', 1.5, 0, 0, 0, 150],
  ['ratatouille|piperade|caponata', 2, 0, 0, 0, 150],

  // ——— Fruits ———
  ['fruit|fruits|fruit frais|fruits frais', 1, 0, 0, 0, 70],
  ['pomme|pommes', 1, 0, 0, 0, 80, 'u'],
  ['banane|bananes', 1, 0, 0, 0, 100, 'u'],
  ['orange|oranges|pamplemousse', 1, 0, 0, 0, 70, 'u'],
  ['clémentine|clémentines|mandarine|mandarines|kiwi|kiwis|abricot|abricots|prune|prunes|figue|figues', 0.5, 0, 0, 0, 40, 'u'],
  ['poire|poires|pêche|pêches|nectarine|nectarines', 1, 0, 0, 0, 70, 'u'],
  ['fraises|fraise|framboises|framboise|myrtilles|myrtille|fruits rouges|cerises|cerise|raisin|raisins', 1, 0, 0, 0, 60],
  ['ananas|mangue|melon|pastèque|papaye|litchis|grenade', 1, 0, 0, 0, 70],
  ['compote|compote de pommes|purée de fruits|pom\'potes|pompote', 0.7, 0, 0, 8, 90, 'u'],
  ['compote sans sucre ajouté|compote sans sucres ajoutés|compote sans sucre', 0.8, 0, 0, 0, 70, 'u'],
  ['salade de fruits', 1.5, 0, 0, 5, 120],
  ['jus|jus d\'orange|jus de pomme|jus de fruits|jus de fruit|jus pressé|pur jus', 0.5, 0, 0, 0, 110],
  ['nectar|jus de fruits sucré|boisson aux fruits|oasis|tropico', 0.2, 0, 0, 25, 130],
  ['smoothie', 1, 0, 0, 0, 180],
  ['fruits secs|raisins secs|dattes|abricots secs|pruneaux', 0.5, 0, 0, 0, 120],
  ['amandes|noix|noisettes|cacahuètes|noix de cajou|oléagineux', 0, 0.3, 0, 0, 180],

  // ——— Sauces, matières grasses, garnitures ———
  ['pesto', 0, 0.2, 0, 0, 160],
  ['sauce tomate|coulis de tomate|tomates concassées|sauce napolitaine|arrabbiata|arrabiata', 0.5, 0, 0, 2, 70],
  ['bolognaise|bolo|sauce bolognaise', 0.3, 0.8, 0, 2, 260],
  ['carbonara|carbo', 0, 0.6, 0, 0, 340],
  ['crème|crème fraîche|sauce à la crème|sauce crème', 0, 0, 0, 0, 150],
  ['beurre', 0, 0, 0, 0, 100],
  ['huile|huile d\'olive', 0, 0, 0, 0, 90],
  ['mayonnaise|mayo|sauce blanche|sauce algérienne|sauce samouraï|sauce burger', 0, 0, 0, 1, 150],
  ['ketchup', 0, 0, 0, 5, 30],
  ['sauce barbecue|barbecue|sauce bbq|sauce aigre-douce|sauce sucrée salée', 0, 0, 0, 8, 60],
  ['sauce soja|moutarde|vinaigre|épices|curry en poudre|herbes', 0, 0, 0, 0, 10],
  ['vinaigrette', 0, 0, 0, 0, 100],
  ['sauce curry|lait de coco', 0, 0, 0, 0, 160],
  ['beurre de cacahuète|beurre de cacahuètes|purée d\'amande', 0, 0.3, 0, 0, 180],
  ['pâte à tartiner|nutella', 0, 0, 0, 11, 160],
  ['confiture', 0, 0, 0, 9, 50],
  ['miel|sirop d\'érable|sirop d\'agave', 0, 0, 0, 10, 50],
  ['sucre|sucres|morceau de sucre|cuillère de sucre', 0, 0, 0, 5, 20, 'u'],
  ['sirop|sirop de grenadine|sirop de menthe', 0, 0, 0, 15, 60],

  // ——— Plats complets (valeurs pour une assiette normale) ———
  ['pizza|pizzas', 0.5, 0.6, 1.5, 3, 850, 'u'],
  ['burger|hamburger|cheeseburger|big mac|whopper', 0.3, 1, 1, 6, 600, 'u'],
  ['kebab|döner|doner|grec', 0.5, 1, 1, 0, 800, 'R'],
  ['tacos|french tacos|o\'tacos', 0.3, 1, 1.5, 0, 1000, 'R'],
  ['mcdo|mcdonald\'s|mcdonalds|menu mcdo|kfc|burger king|quick|fast food|fast-food|menu burger', 0.2, 1, 2, 35, 1100, 'R'],
  ['sandwich|sandwichs|panini|bagel|club sandwich', 0.2, 0.4, 1, 1, 420],
  ['jambon beurre|jambon-beurre', 0, 0.6, 1, 0, 400],
  ['croque monsieur|croque-monsieur|croque', 0, 0.7, 0.8, 1, 450],
  ['quiche|quiche lorraine|tarte salée|tarte|tarte aux légumes|feuilleté', 0.3, 0.6, 0.6, 0, 500, 'P'],
  ['lasagnes|lasagne|cannellonis|cannelloni', 0.3, 0.8, 1, 2, 650],
  ['gratin dauphinois', 0, 0.2, 1, 0, 420],
  ['gratin|gratiné', 0, 0.3, 0, 0, 200],
  ['hachis parmentier|parmentier', 0.2, 0.8, 1, 0, 550],
  ['couscous', 1, 1, 1, 0, 750],
  ['paella', 0.5, 1, 1, 0, 650],
  ['chili|chili con carne|chili sin carne', 0.5, 1, 0.5, 2, 480],
  ['curry|poulet curry|poulet coco|tikka masala|korma', 0.5, 0.8, 0, 2, 380],
  ['risotto', 0, 0.2, 1, 0, 550],
  ['poke|poke bowl|pokebowl|buddha bowl|bowl', 0.8, 1, 1, 3, 650],
  ['sushis|sushi|makis|maki|california|california rolls|japonais', 0.2, 0.6, 1, 4, 550, 'R'],
  ['riz cantonais|riz sauté|nouilles sautées|pad thaï|pad thai|bami|nasi goreng', 0.4, 0.5, 1, 4, 600],
  ['wok', 0.7, 0.5, 0, 2, 260],
  ['tartiflette|raclette|fondue|croziflette', 0, 0.8, 1, 0, 950],
  ['blanquette|bourguignon|boeuf bourguignon|pot-au-feu|pot au feu|navarin|daube|carbonnade', 0.5, 1, 0.2, 0, 450],
  ['poulet basquaise|tajine|tagine|colombo|ragoût|mafé|rougail', 1, 1, 0, 1, 450],
  ['moussaka', 1, 0.8, 0.2, 0, 500],
  ['mac and cheese|mac & cheese|gratin de pâtes', 0, 0.5, 1, 0, 650],
  ['salade composée|salade niçoise|salade césar|salade cesar|salade grecque', 1, 0.8, 0.3, 1, 480],
  ['taboulé|taboule', 0.5, 0, 0.8, 0, 300],
  ['nems|nem|samoussas|samoussa|rouleaux de printemps|bouchées vapeur|dim sum|gyoza|gyozas', 0.2, 0.3, 0.3, 1, 250],
  ['plat préparé|plat cuisiné|plat tout prêt|micro-ondable', 0.3, 0.7, 0.8, 3, 500],
  ['crêpe salée|crêpes salées', 0, 0.5, 0.6, 0, 400],

  // ——— Desserts et douceurs (sucre ajouté estimé) ———
  ['gâteau|gateau|part de gâteau|gâteau maison|quatre-quarts|cake|marbré', 0, 0.1, 0.3, 20, 320, 'u'],
  ['gâteau au chocolat|fondant|fondant au chocolat|moelleux au chocolat|brownie|brownies', 0, 0.1, 0.2, 24, 370, 'u'],
  ['banana bread', 0.3, 0.1, 0.3, 10, 260, 'u'],
  ['banana bread peu sucré|banana bread maison', 0.3, 0.1, 0.3, 6, 240, 'u'],
  ['cookie|cookies', 0, 0, 0.1, 10, 160, 'u'],
  ['biscuit|biscuits|petit beurre|petits beurres|prince|bn|pépito|granola biscuit|sablé|sablés', 0, 0, 0.1, 5, 70, 'u'],
  ['madeleine|madeleines|financier|financiers', 0, 0, 0.1, 7, 110, 'u'],
  ['muffin|muffins|donut|donuts|beignet|beignets', 0, 0, 0.3, 20, 340, 'u'],
  ['tarte aux pommes|tarte aux fruits|tarte aux fraises|tarte au citron|tarte tatin|tarte', 0.3, 0.1, 0.3, 18, 300, 'D'],
  ['crumble|clafoutis', 0.5, 0.1, 0.2, 15, 280],
  ['tiramisu|cheesecake|forêt noire|fraisier|mille-feuille|millefeuille|éclair|eclair|paris-brest|religieuse|pâtisserie|patisserie|macaron|macarons', 0, 0.1, 0.2, 22, 350],
  ['mousse au chocolat|crème dessert|danette|liégeois|flan|crème caramel|île flottante|riz au lait|semoule au lait|panna cotta|crème brûlée', 0, 0.2, 0.1, 16, 200, 'u'],
  ['glace|glaces|crème glacée|sorbet|magnum|cornetto|esquimau', 0, 0.1, 0, 18, 200, 'u'],
  ['crêpe|crêpes|crêpe sucrée|crêpes sucrées', 0, 0.1, 0.4, 8, 220, 'uD'],
  ['crêpe|crêpes', 0, 0.2, 0.5, 0, 200, 'uP'],
  ['gaufre|gaufres', 0, 0.1, 0.4, 10, 280, 'u'],
  ['galette des rois|frangipane', 0, 0.1, 0.4, 20, 400],
  ['chocolat|carré de chocolat|carrés de chocolat|tablette de chocolat|barre chocolatée|kinder|twix|mars|snickers|kitkat|bounty|m&m\'s', 0, 0, 0, 12, 160],
  ['chocolat noir', 0, 0, 0, 6, 120],
  ['bonbons|bonbon|haribo|confiserie|dragibus|fraises tagada|chewing-gum', 0, 0, 0, 20, 100],
  ['pain au chocolat|pains au chocolat|chocolatine|chocolatines', 0, 0, 0.5, 10, 280, 'u'],
  ['croissant|croissants', 0, 0, 0.5, 5, 230, 'u'],
  ['pain au raisin|pains aux raisins|chausson aux pommes|brioche|viennoiserie|viennoiseries|pain au lait|pains au lait', 0, 0, 0.5, 10, 280, 'u'],
  ['barre de céréales|barres de céréales|barre céréales', 0, 0, 0.3, 9, 120, 'u'],
  ['barre protéinée|barre de protéines|whey|shaker|protéines en poudre', 0, 0.8, 0, 3, 180, 'u'],

  // ——— Boissons ———
  ['soda|sodas|coca|coca-cola|cola|pepsi|fanta|sprite|orangina|schweppes|ice tea|icetea|lipton|limonade|7up|canette|red bull|monster|boisson énergisante', 0, 0, 0, 35, 140, 'u'],
  ['coca zéro|coca zero|zéro|zero|light|sans sucre|pepsi max|coca light', 0, 0, 0, 0, 1],
  ['café|cafe|thé|tisane|infusion|eau|eau gazeuse|expresso|espresso', 0, 0, 0, 0, 1],
  ['café sucré|thé sucré', 0, 0, 0, 5, 20],
  ['cappuccino|latte|café au lait|café latte', 0, 0.2, 0, 0, 100],
  ['bière|bières|vin|cidre|apéro|cocktail', 0, 0, 0, 0, 150, 'u'],
];

/** Mots qui indiquent un repas pris dehors (resto, RU, livraison…). */
export const OUTSIDE_WORDS = ['resto', 'restaurant', 'ru', 'resto u', 'cantine', 'self', 'crous', 'livraison', 'uber eats', 'deliveroo', 'traiteur', 'boulangerie', 'cafétéria', 'cafeteria', 'brasserie'];

/** Mots sans valeur nutritive à ignorer. */
export const STOP_WORDS = [
  'a', 'à', 'au', 'aux', 'la', 'le', 'les', 'l', 'de', 'des', 'du', 'd', 'et', 'avec', 'un', 'une', 'en', 'sur', 'puis', 'ou', 'mon', 'ma', 'mes', 'ce', 'cette',
  'assiette', 'assiettes', 'portion', 'portions', 'plat', 'part', 'parts', 'bol', 'tranche', 'tranches', 'morceau', 'morceaux', 'verre', 'verres', 'tasse', 'cuillère', 'cuillères', 'poignée', 'boîte', 'boite', 'paquet', 'sachet', 'pot', 'pots', 'barquette',
  'maison', 'fait', 'faite', 'faits', 'faites', 'home', 'made', 'bien', 'très', 'u', 'y', 's', 'j', 'qu', 'que', 'qui', 'pour', 'par', 'sans', 'chez', 'moi', 'pas', 'encore', 'aussi', 'plus', 'quelques', 'quelque', 'petit-déj', 'déjeuner', 'dîner', 'diner', 'goûter', 'dessert', 'entrée', 'accompagné', 'accompagnée', 'trop', 'peu', 'beaucoup', 'reste', 'restes', 'midi', 'soir', 'matin', 'repas', 'sauce', 'nature', 'frais', 'fraîche', 'fraiche', 'cuit', 'cuits', 'cuite', 'cuites', 'grillé', 'grillée', 'grillés', 'grillées', 'rôti', 'rôtie', 'vapeur', 'poêlé', 'poêlée', 'sauté', 'sautés', 'sautée', 'sautées', 'four', 'surgelé', 'surgelés', 'bio', 'complet', 'complète', 'entier', 'entière',
  'resto', 'restaurant', 'ru', 'cantine', 'self', 'crous', 'livraison', 'uber', 'eats', 'deliveroo', 'traiteur', 'boulangerie', 'cafétéria', 'cafeteria', 'brasserie', 'acheté', 'achetée', 'tout', 'prêt', 'prête', 'menu', 'formule',
];

/** Mots qui changent la taille de la portion. */
export const SIZE_WORDS: Record<string, 'petite' | 'grosse'> = {
  petit: 'petite', petite: 'petite', petits: 'petite', petites: 'petite', légère: 'petite', léger: 'petite', mini: 'petite',
  gros: 'grosse', grosse: 'grosse', grosses: 'grosse', grand: 'grosse', grande: 'grosse', copieux: 'grosse', copieuse: 'grosse', double: 'grosse', énorme: 'grosse', xl: 'grosse', maxi: 'grosse',
};

/** Nombres écrits en lettres. */
export const NUMBER_WORDS: Record<string, number> = { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, demi: 0.5, 'demie': 0.5 };
