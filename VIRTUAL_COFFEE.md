# Virtual Coffee ☕

> **Un CV qu'on ne lit pas : on s'assied en face.**
> Café 3D interactif servi sur <https://ndashiz.be/virtualcoffee/> — on est assis
> à la table de Simon Goffin, on lit son CV, on le repose — et il raconte,
> section par section, à voix haute. Les cinq sections du CV
> entendues, un second palier s'ouvre : la personne derrière le CV.

---

## 1. Le concept

Une page de CV classique dit « voilà ce que j'ai fait ». Virtual Coffee dit
« installez-vous, je vous raconte ». Le déplacement est double :

- **Le support** : au lieu d'un PDF, un lieu. Un petit café en 3D, chaleureux,
  vivant, dans lequel le visiteur est physiquement assis face au candidat.
- **La voix** : au lieu de puces à lire, des sections **parlées** — écrites par
  Simon, plus longues et plus personnelles que le texte du CV.

Le site est aussi sa propre démonstration : Simon est Product Manager et
revendique de construire avec l'IA — le café est l'exhibit A, et il en parle
lui-même dans « How I built this », au second palier.

**Anglais uniquement** : les scripts n'existent qu'en anglais. La narration est
rendue hors ligne par Kokoro (voix `bm_george`) à partir de ces mêmes textes —
les mots sont de Simon, la voix non, et la carte d'accueil le dit sur sa face avant.

## 2. Ce qu'on peut y faire

**Trois stories avant la porte** (Simon, 26 décembre 2026 : « comme une story sur
Instagram »). Après l'écran de chargement, à chaque visite, le café montre
ce qu'on peut y faire, en trois scènes d'une dizaine de secondes : marcher
(« Walk around »), ouvrir ce qui porte un point doré (« Open what you like »),
poser une question à Simon (« Ask me anything »). Elles s'enchaînent seules ;
on touche à droite pour la suivante, à gauche pour la précédente, on laisse le
doigt pour arrêter ; « Next », « Back », pause et « Skip » disent la même chose,
et les flèches, Espace et Échap aussi. Ce ne sont pas des vidéos : la carte est
une fenêtre sur le vrai café, avec le visiteur qui entrera ensuite. Sans son.
Sur ordinateur, le cadre prend presque toute la fenêtre et on ne voit rien
autour (Simon, le même jour : « élargis l'écran de démo ») ; sur téléphone, il
prend tout l'écran. **Un téléphone a ses propres consignes** : toucher le sol
pour marcher, glisser un doigt pour regarder, en écarter deux pour zoomer. Le
geste montré porte son nom (« Tap », « Slide » ; « Click », « Hold and drag »).
Elles mènent à la carte d'accueil, dont « How the café works » les rejoue. Qui
revient les revoit (Simon, 27 décembre 2026 : « toujours le tuto ») ; « Skip » les
passe d'un geste. Recharger la page en pleine conversation les montre aussi, et
elles ramènent à la chaise, là où on en était. En mouvement réduit : une seule image fixe,
les questions, parce qu'on y est assis dès l'entrée.

**La carte d'accueil dit qui, quoi, et par où entrer** (lot « clarté »,
2026-12-22) : Simon Goffin, Product Manager en banque privée ; ce café est
son CV ; deux cartes qui annoncent ce qu'on y gagne et combien de temps ça
prend. « **Sit down with me** » : le personnage entre côté porte et **marche
seul jusqu'à la chaise** — une flèche, un tap sur le sol ou « Let me walk »
reprend la main à tout moment. « **Explore the café** » : la salle est à
vous et **rien ne bouge tant que vous ne bougez pas**. Dessous, « **Just the
resume (PDF)** » pour qui n'a que trente secondes. Debout, deux façons de le déplacer, **les
flèches** ou **un tap sur le sol** — la seule dont dispose un téléphone.
En pied de carte, « *Developed by La Goffinerie* » renvoie vers
lagoffinerie.be, le studio qui a construit le café ; dans la salle, une
affiche du studio est accrochée au mur du fond entre la télé HENRY et le
menu, là où regarde la chaise (« Like this café? We built it. ») — un clic
l'ouvre en grand, avec un bouton « Visit lagoffinerie.be ».

**Le parcours est accroché aux murs** (lot 2, 2026-12-22). À côté de
l'armoire, un panneau « Work experience » porte trois vitrines, Nagelmackers
(depuis 2026), Degroof Petercam et EY ; l'armoire s'ouvre, une fiche par diplôme ou certification :
ce que c'est, ce que Simon en a retiré. Un **point doré** signale ce qui
s'ouvre et disparaît une fois lu ; la bulle annonce le contenu (« My job today:
the CRM at Nagelmackers ») ; la barre du bas compte (« 4 of 12
discovered »). Chaque fiche finit par « **Ask Simon about this** » : le
visiteur s'assoit et Simon parle de ce sujet-là.

Pourquoi deux boutons : il n'y en avait qu'un, « Take a seat », et il
n'asseyait personne — il vous posait debout dans l'entrée. Qui vient de
cliquer « Take a seat » croit s'être assis : il regarde la salle, ne
cherche jamais de chaise, et repart sans la conversation pour laquelle la
page existe. Le pilote automatique, retiré en août parce qu'un personnage
qui part tout seul répond à l'invitation à votre place, ne revient que
**sur demande** — c'est alors la réponse que vous avez choisie.

Simon vous accueille de l'autre bout de la salle, et l'accueil est un seul
enregistrement **découpé en trois** à ses propres silences (`welcome_hi`,
`welcome_chair`, `welcome_tour`) pour pouvoir le rejouer dans un autre
ordre : bonjour, **puis où est la chaise** (« the chair with the green
cushion is yours »), et seulement ensuite la visite, réenregistrée à part le
2026-12-22 avec la même voix : elle dit que le café est son CV, que la vitrine
porte ses diplômes, le panneau d'à côté ses postes et les journaux ses soirées. La fin d'une longue réplique est la
partie qu'on n'écoute déjà plus. Sur le chemin assis, il ne dit que
bonjour. Si **quarante secondes** passent debout sans trouver la chaise,
le bouton « **☕ Talk to Simon** » se met à battre et il redit la phrase
de la chaise. La pastille **?** en haut à droite est le mode d'emploi
complet, à tout moment — et, debout, une porte de plus vers la table.

**La barre du bas** (`#dock`) montre à tout moment ce qu'on peut faire, sous
forme de boutons qui le font : debout, *Talk to Simon · Show me around ·
Resume*, et un bouton doré *Open: …* devant ce qui s'ouvre ; à table,
*Explore the café · See the resume* ; pendant qu'il parle, *Skip*. *Show me
around* vous emmène d'un objet à l'autre, les cadres qui parlent de Simon
d'abord. Son **nom flotte au-dessus de sa tête** tant que vous êtes debout.

Sur le chemin « explorer », **les flèches sont à vous** (WASD physique aussi — ZQSD sur un AZERTY,
déplacement relatif à l'écran), **caméra à la troisième personne** dans son
dos. La chaise libre porte une **balise** : anneau au sol, flèche qui flotte
au-dessus, colonne de lumière visible d'un bout à l'autre de la salle — et si
vous lui tournez le dos, un curseur en bord d'écran pointe vers elle. Entrez
dans l'anneau et **l'entretien démarre** : la feuille monte en quasi plein
écran et il parle par-dessus tout de suite (`seated`) — sa réplique est la
légende de ce que vous êtes en train de lire, *« a resume only tells you what I
did, not how, or why »*. La feuille redescend toute seule quand il a fini — ou
dès un clic à côté d'elle — et c'est là que la **boîte de dialogue** s'ouvre.
La pastille Skip et `espace` l'écourtent aussi. L'anneau dessiné au sol a exactement le rayon du
déclencheur (`SEAT_TRIGGER`) — ce que vous voyez est ce dans quoi il faut
entrer. Collisions : chaque table et ses chaises (lues sur la maquette, `tableBlockers` ; saisies à la main pour la carte
d'avant le 15 août, elles ne couvraient plus les tables 1, 3 et 4), armoire à trophées (lue sur la maquette elle aussi),
comptoir, bar de fenêtre (jusqu'au bout de son plateau, lu sur la maquette lui aussi) — et Simon. Un tap mène au point
atteignable le plus proche de l'endroit touché, par un trajet planifié autour des meubles
(grille de 5 cm, `tapPlan`) : un coin n'est passé que si la ligne suivante est libre depuis
là où il se trouve, et bloqué une seconde par quelqu'un, il replanifie en le contournant —
ou renonce aussitôt s'il n'y a pas d'autre passage. Sous `prefers-reduced-motion`, pas de marche : déjà assis, accueil
immédiat.

**La caméra est une vraie caméra de jeu.** Elle se tient derrière et
au-dessus, assez reculée pour montrer la salle, et :

- **orbite librement** — glissez à la souris (ou au doigt) pour tourner
  autour du personnage, molette pour rapprocher ou reculer ;
- **se recentre toute seule** dans son dos après une seconde sans regard, en
  dérive amortie, jamais d'un coup, quand il va vers un point touché ou suit le
  pilote ; sous les flèches elle reste tranquille, sauf dos à un mur, ou
  lentement quand il marche longtemps de côté ;
- **traîne** derrière ses virages : le cadre a du poids au lieu d'être soudé
  aux épaules, et un coup de souris relâché en pleine course continue sur son
  élan avant de s'éteindre ;
- **recule et s'ouvre** quand il sprinte (Maj) ;
- **se rapproche** quand un mur, le comptoir ou le frigo passe entre l'objectif
  et lui — et prend de la hauteur en même temps, parce qu'un plan d'épaule à
  1,25 m n'est plus qu'une nuque.

Le déplacement est **relatif à la caméra** : « en avant » veut dire « loin de
l'objectif », pas « au nord ». La direction est **prise quand la touche
s'enfonce** : ce que la caméra tourne d'elle-même ensuite ne la change pas, ce que
la main du joueur tourne, si. Sans cela les deux se courent après : « en
arrière » veut dire « vers l'objectif », le personnage se retourne, la caméra
repasse dans son dos, « en arrière » change de sens, et tout tourne sans fin
(vu par Simon le 24/12/2026 : 950° en quatre secondes). Le recentrage vise
**strictement le plein dos**. Contrepartie assumée : le café est un décor habillé pour être vu depuis
la chaise du client, donc en tournant franchement l'objectif on finit par
apercevoir les coulisses.

**Le son se coupe** (la pastille haut-droite, ou touche `M`, choix
mémorisé). Pas via `audioEl.muted` : la bouche de Simon est pilotée par
l'amplitude réelle du mp3 via un `AnalyserNode`, donc couper l'élément lui
figerait la mâchoire. Un `GainNode` maître est placé **après** l'analyseur —
en muet il parle toujours, sous-titres compris, on ne l'entend simplement pas.

| Action | Résultat |
|---|---|
| « Sit down with me » (carte d'accueil) | Il entre et marche seul jusqu'à la chaise ; une flèche, un tap ou « Let me walk » reprend la main |
| « Explore the café » (carte d'accueil) | La salle est à vous ; Simon dit d'abord où est la chaise, puis vous invite à flâner |
| Pastille **?** (en haut à droite) · `Échap` pour la refermer | Le mode d'emploi complet, à tout moment — et debout, « Take me to the chair » |
| « Just the resume (PDF) » (carte d'accueil) | Le PDF, sans entrer |
| « How the café works » (carte d'accueil) | Rejoue les trois stories de l'arrivée |
| « 🔎 Show me around », puis « Next stop » (barre du bas, debout) | Il vous emmène devant le prochain objet à ouvrir et la caméra se tourne vers lui |
| « 📄 Resume » (barre du bas, debout) | Le CV en texte, avec le lien vers le PDF |
| « ☕ Talk to Simon » (barre du bas, debout) | Il vous emmène à la chaise, d'où que vous soyez ; après 40 s debout sans s'être assis, le bouton bat et Simon redit où elle est |
| Flèches / WASD (pendant la marche) | Vous pilotez votre personnage jusqu'à la chaise |
| Clic / tap sur le sol | Il marche jusqu'au point visé (la seule commande d'un mobile) |
| Glisser à la souris · molette · `Maj` | Tourner la caméra · reculer · sprinter |
| Pastille 🔊 ou touche `M` | Coupe / rétablit la voix (mémorisé) |
| Touche `0` (l'outro) | …et le café ferme : Florence vient vous le dire, la salle se vide |
| Feuille en plein écran | Il la commente ; elle redescend quand il a fini — ou dès un clic à côté d'elle, ou sur sa croix ✕ — et la boîte s'ouvre |
| Survoler le CV sur la table | La feuille se soulève, la mise au point se tire dessus (rack focus) |
| Une section de la boîte (ou touches `1`–`5`) | Simon la raconte, sous-titres à l'écran, letterbox cinéma ; entendue en entier, elle garde un point vert |
| Une section déjà entendue | *« Ah, you weren't listening »* (`reclick`), puis il la rejoue en entier |
| Les cinq entendues | Second palier : off the clock, l'IA, pourquoi la banque, comment j'ai construit ça — plus l'outro |
| Cliquer Simon | La section « off the clock » (deux bières sur la table), une fois le palier ouvert |
| L'outro (ou touche `0`) | Il conclut, puis le café ferme (le lien LinkedIn, lui, est là depuis la première option) |
| Bouton ⏭ Skip (barre du bas) ou `espace` | Le fait taire — la section reste alors non entendue |
| « 📄 See the resume » (barre du bas) / « ⬇ Download the resume » / « in — LinkedIn » (sous la boîte) | Dès la première option, même pendant qu'il parle : la feuille remonte (au doigt, c'est la visionneuse plein écran qui s'ouvre — voir plus bas), le CV se télécharge (le **PDF**, `CV_Simon_Goffin_2026.pdf`), ou le profil s'ouvre |
| « 🚶 Explore the café » (barre du bas, à table) | Il se lève (même animation qu'à l'assise, jouée à l'envers) et la salle est à vous ; l'anneau se rallume, et en revenant s'asseoir la boîte rouvre telle quelle — sections validées, palier, outro compris |
| Les tables de la vitrine | Deux clients épisodiques entrent par la porte, s'installent aux tables du devant et repartent — les chaises de la vitrine ne sont plus jamais toutes vides bien longtemps |
| Florence | Elle prépare le café, puis le porte elle-même, plateau en main, à qui vient de s'asseoir — posé **devant** le client, pas au milieu de la table — et revient débarrasser la tasse quand la place se libère. Le serveur, lui, tient la caisse (27 décembre 2026) |
| Le jukebox du mur avant | La fête : on met un disque, Simon se lève, appelle la salle, monte sur sa table, et tout le monde danse sur le temps du morceau ; sa voix garde toujours la priorité (ducking), aller lui parler termine la fête, le son suit la distance au meuble |
| Version texte (sans WebGL, café fermé, ou lien d'évitement au clavier) | Le CV complet, accessible et indexable — sa croix ✕, `Échap` ou un clic dans la marge sombre la referment. La pastille qui l'ouvrait a disparu du café : la feuille sur la table et « See the resume » font le travail |

Sur mobile, la boîte devient un panneau en bas d'écran, sur deux colonnes. Et
« See the resume » n'y remonte pas la feuille : une A4 cadrée dans un téléphone,
c'est 5 px de corps de texte, et la boîte de dialogue — pleine largeur en bas —
en couvre le tiers inférieur. Au doigt, le bouton ouvre donc le CV dans la
visionneuse des journaux : page entière, corps à 17 px, qui se déplace sous le
doigt, et au-dessus de la boîte au lieu d'être dessous. La feuille 3D, elle,
remonte toujours quand on s'assoit, sur tous les appareils.

**Un rechargement ne coûte rien.** La visite tient dans `sessionStorage` — un
onglet, effacée à sa fermeture. Si la page revient (un téléphone qui vide un
onglet d'arrière-plan, la raison habituelle du « laissé dix minutes, ça
recommence à l'entrée »), on se retrouve directement à table : points verts,
palier débloqué, outro. Ni accueil, ni marche, ni monologue — et volontairement
aucun son, puisqu'un rechargement n'apporte aucun geste utilisateur : c'est la
première section cliquée qui rallume la voix.

## 3. Le décor vit

Le fond n'est pas un tableau : c'est un café en activité, et chaque personnage
a sa propre horloge interne (jamais deux animations synchrones).

- **Un trio en pleine discussion** — vraie conversation : un locuteur à la fois
  (tours de 3 à 9 s, jamais deux fois le même), gestes de parole du locuteur,
  hochements de tête des auditeurs, changements de posture, éclats de rire
  collectifs légèrement décalés entre eux.
- **Florence tient le bar** (depuis le 27 décembre 2026) — sa tête, ses cheveux longs
  châtain-miel, son col roulé écru et ses médailles dorées sont à elle seule ; son nom
  est en haut du menu et devant sa phrase de fermeture. Elle sourit franchement quand
  elle sert ou qu'elle voit entrer quelqu'un. Boucle lisible en cinq temps : moudre → tasser
  (deux pressions franches) → extraction (il se redresse, essuie le comptoir,
  balaie la salle du regard) → **fait glisser la tasse** sur le comptoir →
  range, consulte, salue.
- **Weiyi, sur son laptop, au comptoir** (depuis le 30 décembre 2026) — son visage,
  ses cheveux noirs séparés au milieu, ses lunettes rondes, sa chaîne et sa veste
  noire sont à lui seul. Il tape (avec de vraies pauses de
  réflexion), lève les yeux, main au menton, s'étire. L'écran éclaire son
  visage, et la tasse que le barista fait glisser arrive jusqu'à lui.
- **Une cliente qui boit, au bar de la fenêtre** — gorgée en quatre phases
  (saisir, porter, boire, reposer), la tasse suit sa main.
- **Un lecteur, un tabouret plus loin** — à contre-jour de la fenêtre, tourne
  une page toutes les ~40 secondes.
- **Un visiteur épisodique** — entre côté porte, vient lire la carte devant le
  bar, repart. Jamais de demi-tour sur place : il sort comme les gens
  sortent.
- **Tout le monde regarde** — système de regard « les yeux mènent, la tête
  suit », clignement des paupières déclenché par les changements de fixation,
  respiration permanente. L'horloge murale est à l'heure réelle.
- **Et surtout, on se regarde.** Simon avait des pupilles peintes droit devant
  qui ne bougeaient jamais : dès qu'il tournait la tête, son regard partait
  dans le vide — fuyant, sur la seule page où il doit vous regarder. Il vise
  maintenant votre avatar, la tête prend les 35 premiers degrés et **les yeux
  font le reste**. L'invité assis, lui, soutient le regard de Simon au lieu de
  repartir en balayage libre, avec un coup d'œil au CV toutes les ~9 s — ce
  que fait quelqu'un qui écoute. Le balayage aléatoire des figurants a été
  affaibli dans la foulée : toute la salle vérifiait les coins.

**Les coupures de presse ont sauté — puis trois sont revenues, vraies.** Les
cinq cuites dans la carte (trois sur le mur avant, deux repeintes au fond)
racontaient des titres inventés — un café tapissé de manchettes sur son patron,
ça se lit comme de la vantardise. La règle n'a jamais été « pas de presse »,
c'était « pas de presse inventée » : au mur avant pendent désormais,
chacune sous sa lampe à tableau, quatre unes du **Daily Salfari** (`drawArticle()`, même homonymie
douteuse que l'employé du mois) — l'immeuble retapé seul en deux ans
(électricité, plomberie, maçonnerie), le premier triathlon après un an de
préparation, le studio web + IA en indépendant complémentaire, et le mandat de
syndic bénévole de sa propre copropriété (ACP Roodebeek, trois propriétaires,
quatre lots : travaux, appels de provisions, normes légales). Chacune dans un
cadre de chêne à passe-partout ivoire, avec son illustration à l'encre, lisible en zoom
comme tout ce qui s'accroche à un mur — et **une flèche de chaque côté passe
à l'article suivant** sans qu'il faille retourner au mur.
Reste aussi le petit cadre : **« Employee of the Month — Tonio Salfari »**,
décerné pour services rendus derrière un comptoir où personne ne l'a jamais vu.
Peint en canvas comme la carte (`drawEotm()`), repeint sur `VC.fontsReady`.

**Deux télés, un seul flux : HENRY TV** — depuis le 2026-09-29 un vrai petit
plateau en 3D rendu dans une texture : une présentatrice issue de la chaîne
des vrais personnages (blazer bordeaux, bureau laqué, éclairage trois
points), qui parle, cligne des yeux et baisse le regard vers ses notes ; un
écran derrière elle avec un graphique de bourse qui se trace, ou une vraie
scène — le PDG de NdaBank en costume anthracite et cravate, au pupitre en
noyer devant le mur de logos bleu marine, micros de presse et flashs ; les
drapeaux européens devant une façade de verre ; une salle des marchés de
nuit. Pour ces trois sujets, la régie coupe sur l'image plein écran au milieu
du sujet, puis revient à la présentatrice, comme au journal. La petite au-dessus du bout du
comptoir, entre la toile et la carte — depuis la chaise, elle tombe juste
par-dessus l'épaule de Simon ; la grande sur le pan vert nu à droite du frigo,
sous l'étagère à bocaux, là où la salle sonnait creux. Son coupé, bug de chaîne
en haut à gauche, présentateur qui articule, ticker qui défile, et **six sujets
en boucle de huit secondes** — soit une « vidéo » de 48 s, ce que la barre du
lecteur mesure vraiment.

Le conducteur est **en anglais**, comme le reste de la page. Trois sujets sont
la cote, et **la cote ne contient que ce que Simon a donné** (MSCI World,
semi-conducteurs, ATOS) plus l'euro/dollar : un indice inventé sur un écran
qu'on montre reste un indice inventé. Les trois autres portent une image plutôt
qu'un graphe — la couronne d'étoiles européennes barrée d'**AMLR** pour le
dossier PSD3, une carte mot-clé pour l'émission IA du soir, et pour la sanction
NdaBank **le PDG en costume au pupitre**, main levée, en plein discours, devant
le fond répété de sa propre banque. C'est là que la boucle se referme : Tonio
Salfari est aussi la plaque du mois à deux murs d'écart, et son graphe est le
seul qui descend. Un canvas 512×288 repeint 15 fois par seconde
(`drawTV()`), en matériau non éclairé : un écran est une source, il ne doit pas
s'éteindre avec la salle.

**Et on peut lire tout ça.** Un écran ou un cadre accroché à deux mètres de
haut, ça reste « un écran » et « un cadre » — jamais des mots. Approchez-vous et
une bulle le dit (`updateReadHint()`, 3,4 m) ; un clic ou un tap le décroche.
`openZoom()` **rejoue le peintre à 2×** dans un canvas plein écran au lieu
d'agrandir la texture du mur, donc le ticker est réellement lisible, et la télé
continue d'émettre pendant la lecture — avec **une seconde de connexion au
direct** puis la barre de progression, position dans la boucle et titre du sujet
en cours. Le retour est une grosse flèche « Back to the café » — Échap et un
clic hors cadre marchent aussi, mais une croix de 24 px dans un coin n'est pas
une sortie sur téléphone.

**Le piège du cadre.** L'image et la face avant du cadre étaient à 1 mm l'une de
l'autre : à distance de salle ça *z-fight*, le cadre gagne par plaques et
l'image se lit comme recadrée. `polygonOffset` sur le cadre et 7 mm de recul
pour la dalle — même correctif sur le cadre du mois.

**Une porte de toilettes** sur le seul pan de mur-fenêtre sans fenêtre
(z 2,35→3,94) : vantail affleurant en chêne, cadre bronze fin, tirant
bronze vertical et pictogramme sur un rond de bronze. La
plante qui occupait ce coin a été déplacée le long du mur avant par le
préprocesseur — une porte derrière un ficus n'est pas une porte.

**Et il y a un jukebox — et une fête.** Sur le mur avant, entre les
unes du Daily Salfari et la plante : un meuble en noyer et laiton brossé à arche lumineuse, repéré
et cliqué comme la plaque ou les télés (même bulle, même tap), mais qui
ouvre un lecteur au lieu d'une image. On choisit un morceau et la page prend
la caméra une quinzaine de secondes (2026-12-27, `PARTY`) : **Simon** lève les
yeux de son café, se lève, fait signe à la salle — « Hey, people! It's time for
some music! » — **monte sur sa table**, une chaussure puis l'autre, et sur le
temps où le morceau décolle, coupe : **toute la salle danse déjà**, lui
au-dessus. Trois plans (la salle, lui vu du sol, les visages vus d'entre ses
pieds), puis le visiteur reprend les touches, sur la piste, et ça dure autant
que la musique. « Skip », Échap, Espace ou Entrée passent le film, pas la fête.
En mouvement réduit, ou pour un disque mis depuis la chaise : la musique, sans film.

**On change de chanson à tout moment**, film compris (même jour) : en haut à
gauche, précédent, le titre, suivant, et les quatre disques sous le titre, tant
qu'un disque est à l'antenne. Le nouveau entre là où en est l'image
(`PARTY.from`) : avant la coupe, aussi loin de son propre décollage que le film
l'est de la coupe ; pendant la danse, moins d'une mesure avant ce décollage, qui
tombe donc sur leur mesure suivante. L'ancien morceau s'entend jusqu'à l'arrivée
du nouveau, et la phrase de Simon n'est pas coupée.

**Le film est monté sur le morceau** : chaque piste porte `grid` (où tombe le
temps, un chiffre tous les huit temps, mesuré sur le master, parce qu'un morceau
joué dérive de toute règle) et `kick` (le moment où il décolle). Le disque part
5,2 s avant, sous sa voix, et chaque coupe est à un nombre entier de temps.
**La danse est faite de mouvements** (`DANCE`) : des endroits où vont les pieds et
les mains, atteints SUR le temps. Neuf mouvements, des phrases de huit temps ; une
phrase sur deux, toute la salle fait celui de Simon avec lui. Cinq habitués autour
de la table, les autres dansent là où ils sont, derrière le bar ou sur leur
tabouret. **Personne ne marche jusqu'à sa place** : ils y sont quand l'image
revient, et la fin est un battement de noir, chacun exactement où il était et
Simon sur sa chaise avec son café.

C'était une silent disco jusque-là, un casque sans fil sur chaque tête : il n'y en
a plus un seul (Simon, même jour).

La musique faiblit avec la distance de la caméra au meuble (plancher à 25 %,
jamais coupée), la voix de Simon l'écrase quand elle joue déjà (duck à 20 %,
relâché 500 ms après la réplique) ; dans l'autre sens c'est une coupure, pas un
duck : **lancer la musique pendant qu'il parle l'arrête net**, comme la pilule
skip — le clic est la réponse du visiteur, et seul un vrai geste le fait
(l'enchaînement automatique en fin de piste ne le fait jamais taire, et ne
relance pas le film). Et **aller parler à Simon termine la fête en entier** — la
table est le territoire de la voix, et il est dessus : chacun retrouve exactement
la position et l'orientation enregistrées à l'init de la scène, la musique
s'éteint en fondu. `node test/fete.test.js` vérifie les coupes, le retour, l'allure
de la danse et les places. Quatre pistes, toutes des chansons de Simon fournies en
master fini — « Balance Sheet Heart », « The Verdict Is The Prod »,
« Arbitrage », « It's the PO » — qui remplacent les trois rendus de
`preprocess_music.py` (toujours dans l'historique git, le script reste
comme partition). Le temps de chacune est mesuré sur l'audio parce que les
danseurs le lisent ; quand la maille des attaques et la structure d'accents
divergent d'une octave, la foule danse le temps ressenti. Et ça se voit
qu'une piste joue : **un CD tourne dans le dôme vitré du meuble** tant que
la musique est à l'antenne — reflets asymétriques exprès, un disque
parfaitement radial tournerait invisiblement — et ralentit en fondu à la
pause au lieu de geler ; le panneau porte le même disque en CSS, animé par
le même état. Pendant qu'une piste joue, les trois suspensions du comptoir
passent en **gélatines de boîte de nuit** — trois roues de teinte décalées
d'un tiers de tour, l'intensité sur le niveau réel de la piste, la lumière
chaude s'effaçant aux deux tiers, les globes opalins prenant eux-mêmes la
couleur, et les réglettes de l'armoire à trophées avec trois lavages
muraux sur les unes, sur la même roue un demi-tour plus loin. Pendant la fête
ces lampes viennent au-dessus de la piste, le jour baisse de moitié, et le spot
de la table passe devant Simon, le seul visage qui garde sa couleur. La sortie du HUD est un bouton en
toutes lettres (« ⏏ Stop the music ») plutôt qu'un pictogramme à deviner.
Sonde console : `__jukebox()`.

**Et dehors, ça bouge.** Toutes les ~30 s un avion traverse la baie, entre la
plaque peinte (x = −3,9) et le mur (x = −3,25) : ce sont les jambages de la baie
qui le font entrer et sortir du champ, aucun fondu. Une fois sur quatre ce n'est
pas un avion mais une petite silhouette à cape, sept secondes, et vous n'êtes
jamais tout à fait sûr de l'avoir vue.

**Et à la fin, on ferme.** Quand Simon termine l'outro, la salle fait ce que
fait un café en fin de service : le barista sort de derrière son comptoir,
vient jusqu'à la table, lâche la phrase de toutes les fermetures — *« Excuse
me — we're closing now. »* — et les habitués s'en vont un par un vers la
porte, en décalé (une salle qui se vide au pas cadencé, c'est un exercice
d'évacuation). C'est **du décor et rien d'autre** : Simon reste, la boîte de
dialogue reste ouverte, les sections se rejouent. Vider la page, c'est le travail de
`closeCafe()` — le bar fermé à distance — et ce n'est pas celui-ci.

## 4. Le rendu

Look visé : « jeu AAA stylisé » — l'objectif de caméra et l'étalonnage font le
travail, les personnages restent volontairement stylisés (pas de vallée de
l'étrange sur une page de recrutement).

- **Pipeline de post-traitement** écrit à la main, inline, zéro dépendance :
  rendu HDR → bloom soft-knee → profondeur de champ (bokeh hexagonal) →
  composite fusionné (aberration chromatique, halation, étalonnage,
  vignette) → FXAA → passe finale à la taille de l'écran (agrandissement,
  netteté, grain, dithering — voir « Passe netteté », 2026-12-18).
  L'étalonnage de jour est passé du lavis « Los
  Santos » (désaturé, noirs bleutés levés) au grade **cleanDay** — « des
  couleurs nettes » : pente quasi neutre, noirs posés, saturation > 1,
  brouillard réduit de moitié, aberration/grain/bloom fortement baissés,
  netteté relevée —, puis, avec la passe de design 2026, au grade
  **atelier** : pente quasi neutre, contraste doux, effets réduits à ce que fait
  un bon objectif, sur une courbe ACES ajustée (Hill). La nuit du café
  fermé garde son grade « vinewoodNight », réexposé pour cette courbe. Depuis le 2026-12-22 le contraste porte sur la
  luminance (voir « Audit de l'environnement, lot 1 »).
- **Éclairage** : environnement IBL (les métaux réfléchissent enfin — la
  machine à café est en inox, pas en béton), contraste chaud/froid (fenêtre
  froide, pratiques chaudes), ombres nettes, brouillard atmosphérique.
- **Matière** : table en lames de bois vernies (clearcoat), briques au bon
  ratio avec crasse en bas de mur, normal maps dérivées automatiquement des
  textures procédurales, ombres de contact sous chaque objet.
- **Caméra** : **fixe**, un ≈ 30 mm (fov 40) à 1,32 m, par-dessus l'épaule
  du visiteur, Simon à droite du centre et la carte entière dans le cadre ;
  objectif **à décentrement** (caméra de niveau, verticales droites),
  respiration imperceptible. Pas de plans de coupe (choix délibéré). Pendant qu'il parle :
  letterbox + sous-titres façon jeu vidéo. La feuille survolée vient à la
  rencontre de la caméra (elle serait illisible sinon).
- **Voix** : mp3 enregistrés ; la bouche de Simon est synchronisée à
  l'amplitude réelle de l'audio (AnalyserNode), pas à un métronome.

Trois paliers de qualité auto-détectés (mobile → effets réduits), sonde de
framerate, et `prefers-reduced-motion` respecté partout (caméra immobile,
grain figé, figurants calmes).

## 5. L'accessibilité n'est pas une option

- Le **CV texte** (`#cv-text`) est du markup statique complet : lecteurs
  d'écran, clavier, crawlers, visiteurs sans WebGL — tous ont tout.
- Les sections parlées sont **sous-titrées** (répartition au prorata sur la
  durée du mp3 ; la synthèse vocale de secours sous-titre phrase par phrase).
- Navigation clavier complète : `1`–`5` (les sections du CV), `6`–`9` (le
  second palier, une fois ouvert), `0` (l'outro), `espace` (le faire taire, ou
  reposer la feuille), `M` (couper le son), `Échap`.
- Si la 3D échoue (pas de WebGL, driver, three.js absent), le CV texte
  **devient** la page — le shell `VC` vit dans un script séparé précisément
  pour survivre à la mort de la scène.

## 6. Sous le capot

```
index.html          Tout : markup, CSS, shell VC, ping, scène 3D (~3 400 lignes)
cafe.obj.txt        Le café lui-même — vrai modèle 3D, ~95 k triangles
                    (5,1 Mo bruts, ~980 Ko sur le fil)
tex/*.png           13 étiquettes cuites — armoire à trophées, diplômes, van (376 Ko)
people.bin          Les corps du cast, vêtements et cheveux compris — un maillage
                    skinné par personne, deux niveaux de détail (~1,1 Mo)
people/             Le pipeline Blender hors ligne qui écrit people.bin
coiffures.bin       Les cheveux de tous sauf Simon, en mèches, avec les sourcils et la barbe
                    longue (665 Ko), fabriqués par people/coiffures/ ; sans lui, les
                    anciennes coiffures (?cheveux=anciens les montre)
vetements.bin       Les vêtements coupés sur patron (1,9 Mo) et plis.webp, leurs plis
                    debout et assis (198 Ko, 80 Ko au téléphone)
tetes.bin           Une tête par habitué (420 Ko) et peaux.jpg, le grain de quatre peaux
                    (52 Ko), fabriqués par people/tetes/ à partir de sources CC0 ; sans
                    eux, l'ancienne tête commune (?tetes=anciennes la montre)
tenues.bin          Sept vêtements de plus pour ceux qui ne sont pas des habitués
                    (2,0 Mo), sans image à eux, chargés une fois la salle ouverte
mains.bin           Les mains, avec ongles et trois os par doigt : d'homme, de femme et
                    de Simon (98 Ko), et mains.jpg, leur peau (73 Ko), fabriqués par
                    people/mains/ à partir de sources CC0 ; sans eux, les anciennes
                    mains (?mains=anciennes les montre)
simon.bin           Le corps propre de Simon, veste et cheveux compris (1,1 Mo), avec
                    simon-peau et simon-relief .webp (moitié plus petits en -1k pour
                    le téléphone), fabriqués par people/simon/ à partir de sources CC0
person.obj          Corps segmentés retirés (USE_PERSON_MESH=false, jamais chargés)
three.min.js        three.js r134, vendorisé
fonts/*.woff2       Space Grotesk · Inter · Caveat, auto-hébergées
audio/en/*.mp3      La voix de Simon, une piste par clip (15 clés, cf. README)
audio/en/v1/*.mp3   Les enregistrements v1, retirés du circuit — jamais chargés
audio/music/*       Les quatre pistes du jukebox — les chansons de Simon,
                    chargées paresseusement (rien avant le premier play)
preprocess_music.py Un mini-DAW numpy + afconvert (AAC 128k) — la partition des
                    trois pistes d'origine qu'elles remplacent (vivantes dans git)
og.jpg              Carte de partage 1200×630
```

**Les personnages sont de vrais corps (2026-09).** Tout le monde dans la salle —
le cast, les figurants, l'invité et Simon — est désormais **un seul corps
continu et skinné** et non plus un empilement de capsules. `people.bin` porte la
FinalBaseMesh re-posée dans la pose de repos du rig et pondérée par chaleur
**sur les noms d'articulations du rig lui-même** : un `THREE.Skeleton` se lie
directement aux `THREE.Group` que `buildPerson()` fabrique déjà. Toutes les
couches de comportement, `applyPose()` et ses `LIMITS`, les assises et les
accessoires pilotent les mêmes articulations : rien de la façon dont les gens
bougent n'a été réécrit. Les capsules sont toujours construites d'abord et
remplacées à l'arrivée du fichier (`realizeRig()`) ; si le téléchargement
échoue, l'ancien cast reste en place.

- **Habillés, pas peints.** T-shirt, chemise, pull, blazer, pantalon,
  chaussures et tablier de bistrot sont des coques taillées dans le corps hors
  ligne : ourlets tirés au cordeau, tissu qui tombe de la poitrine et des
  omoplates au lieu de coller dessous, manches qui s'effilent. Les faces du
  corps couvertes par un vêtement sont retirées au chargement, et corps +
  vêtements + cheveux fusionnent en **un seul appel de rendu par personne**
  (une trentaine pour une capsule).
- **Visages.** Les yeux de la tête de base sont ouverts ; de vrais globes
  tournent dans les orbites, sous des paupières supérieures posées sur l'iris
  qui suivent un regard vers le bas. Sourcils, cils, lèvres, barbe et barbe
  naissante, duvet de la ligne d'implantation et rides sont peints, personne
  par personne, sur un canevas projeté autour de la tête. Huit coupes de
  cheveux, chacune une coque qui s'amincit jusqu'à rien à la ligne
  d'implantation.
- **Une tête qui tourne d'un bloc** (audit des visages, 2026-12-21). Les
  poids du fichier partageaient le visage entre le cou et la tête : un coup
  d'œil le tordait. À 45°, les sourcils avaient tourné de 41° et le menton
  de 19°, les globes sortaient de 11 mm de leurs orbites et les cheveux
  décollaient de 10 mm du crâne. Les poids sont réécrits à la lecture du
  fichier (`rigidSkull()`) : tout ce qui est au-dessus d'un plan allant du
  dessous de la mâchoire à la nuque appartient à la tête, et c'est le cou qui
  plie en dessous. La tête tourne désormais autour du haut du cou et non du
  milieu du front, le lacet avant le tangage, et prend l'essentiel d'un
  regard : les yeux ne restent plus bloqués dans leurs coins.
  `node test/visage.test.js` skinne sept poses sur le vrai `people.bin` et
  échoue si sourcils, yeux, nez, bouche et menton cessent de tourner
  ensemble.
  Une tête rigide montre aussi trois fois plus de chaque pose écrite pour
  l'ancienne : les têtes baissées ont été reprises. Un regard vers le bas
  donne 18° à la tête au plus, l'homme au portable est à 21° au lieu de 33°,
  et cou plus tête ne dépassent jamais 29° — le même test vérifie qu'à cette
  limite aucune partie du menton n'est derrière la peau ou le tissu.
- **Un visage pour chacun** (audit des visages, lot 8, 2026-12-21).
  Seuls Simon et les personnages de la télévision avaient une
  expression ; les seize autres partageaient le même visage neutre, celui
  du modèle. Chacun démarre maintenant sur une expression de repos — la
  barista sourit, l'homme au portable fronce les sourcils devant son
  écran, les trois debout près du bar écoutent chacun à sa façon — et
  les figurants tirent la leur d'un petit lot, la même à chaque visite.
- **Des peaux foncées qui restent brunes dans l'ombre** (audit des
  visages, lot 7, 2026-12-21). Les deux peaux les plus foncées de la
  salle viraient au rouge-noir dès que la lumière baissait : la moitié à
  l'ombre d'un visage perdait ses yeux et sa bouche. Un brun foncé est
  très rouge en lumière linéaire, et la courbe de tons creuse l'écart
  dans le sombre. La couleur finale de la peau est maintenant ramenée
  vers un brun de même clarté, d'autant plus que la peau est foncée et
  la lumière faible ; les peaux claires ne changent pas.
- **Des tempes sans ligne** (audit des visages, lot 6, 2026-12-21).
  Chaque tête à cheveux courts portait un triangle gris sur la tempe,
  coupé à l'horizontale à hauteur du sourcil, et un rectangle plus pâle à
  côté. Deux causes : la teinte du cuir chevelu était bornée par des
  hauteurs fixes au lieu de suivre la coiffure, et la brillance de la peau
  s'allumait le long d'une ligne horizontale. La teinte va maintenant là
  où des cheveux couvrent la peau et y poussent — une seule table
  d'implantation, partagée avec la peinture du visage — et s'estompe au
  bord ; la brillance s'estompe aussi.
- **Une barbe qui est une barbe** (audit des visages, lot 5, 2026-12-21).
  Le visage est peint sur une toile enroulée autour de la tête. La barbe
  était faite de points flous et de poils plus fins qu'un texel dans un
  contour net : des taches, avec un bord de masque. C'est maintenant une
  densité qui s'estompe sur 8 mm, un fond uni sous des poils moins
  nombreux et plus longs posés sur le vrai rayon de la tête, avec une
  ouverture en forme de bouche et une moustache de la largeur de la lèvre.
  La toile est deux fois plus fine sur ordinateur, le shader ne peint plus
  rien au-delà de son bord et n'efface plus la peinture sur toutes les
  surfaces tournées vers le haut ou le bas.
- **Un cou qui tourne sur la colonne** (audit des visages, lot 4,
  2026-12-21). L'articulation `neck` du fichier est 3,5 cm en avant du cou
  qu'elle fait bouger : une tête tournée de 45° glissait de 14 mm sur le
  côté, hors de l'axe des épaules, et une tête qui se baissait montait. Le
  cou tourne maintenant autour de `NECK_PIVOT`, sur l'axe vertical de la
  tête, à la base du cou : un regard fait tourner la tête sur place, une
  tête baissée avance. Simon et la télévision donnent au cou la même part
  d'une rotation que la salle (0,45). `node test/visage.test.js` contrôle
  les deux, avec l'articulation du fichier comme témoin.
- **Des yeux dans une orbite fermée** (audit des visages, lot 3,
  2026-12-21). L'ouverture découpée pour chaque œil est plus large que le
  globe qui est derrière : par le coin interne on voyait la pièce à travers
  la tête, un éclat blanc à côté de l'iris. Un éventail de triangles, du
  bord de la découpe au centre du globe, la referme (`socketFloor`), dans
  l'ombre d'un coin d'œil. La paupière supérieure ne part plus de côté avec
  l'œil, les deux yeux convergent sur ce qu'ils regardent (3,7° entre eux à
  un mètre), le clignement d'un figurant se ferme en 80 ms et se rouvre en
  150, et un iris est le même à chaque chargement. `node
  test/visage.test.js` contrôle que le bord est fermé, la paupière, la
  convergence et le clignement.
- **Qui ils sont.** `fem` et `heavy` sont des champs de déplacement appliqués
  au corps, aux vêtements, aux cheveux et aux articulations à la fois (épaules,
  taille, hanches, poitrine, mâchoire, arcade, nez, lèvres ; ventre et
  membres). La taille raccourcit le haut du corps et ne passe **jamais** par
  `root.scale` (voir CLAUDE.md). La fiche du cast — qui porte quoi, quelle
  coupe, quelle barbe — c'est `REAL_TOPS` / `REAL_HAIR` / `REAL_BEARD` /
  `REAL_TRAITS`.
- **Simon** est lui aussi un vrai corps, assis à sa table, les mains posées
  par une petite résolution d'IK, en blazer marine avec les lunettes rondes
  écaille, la moustache et le petit bouc de la photo. Les anciennes poignées
  de tête, d'yeux et de bouche sont relues sur lui à chaque image
  (`mapSimon()`), et sa voix ouvre une vraie bouche.
- **Coût.** Un `MeshStandardMaterial` par personne (programme partagé) avec un
  `onBeforeCompile` pour la peinture, le micro-relief de la peau et des tissus
  et le reflet des cheveux. LOD1 au-delà de 6 m (tête, cou et mains comme
  le LOD0, le reste à ~35 %), et partout sur les appareils tactiles sauf
  Simon. Appels de rendu 772 → 319
  (bureau), triangles 242 k → ~435 k dans la passe principale.

**Le cast capsule a eu sa passe d'anatomie** (2026-08-22) : des **mains à
cinq doigts** (paume, quatre doigts, un pouce — géométries partagées par les
neuf personnages et moins chères que la boule qu'elles remplacent), des
**oreilles** (de profil, tout le monde était un œuf, et c'est l'angle où la
caméra passe sa vie), des **épaules soudées au corps** — une coupole de
deltoïde enterre son bord interne dans le torse, l'emmanchure rentrée d'un
centimètre — et **un cou qu'on voit** : le pad de trapèze s'arrêtait à un
centimètre et demi sous le crâne, ce qui donne une tête posée directement sur
les épaules. Simon a eu le même traitement : col descendu, tête remontée à
1,67 (`SIMON_HEAD_Y`, autour de quoi la boucle d'animation la fait respirer). Pas plus — à .198 le torse (qui s'évase à .205 à
l'ourlet) avalait le bras entier : de face, plus personne n'avait de bras.
Attaché, oui ; absorbé, non. Enfin **la moitié du café est féminine**
(`fem`) : cheveux longs tombant sur la nuque, et la silhouette que demande la
fiche morphologique — épaules/hanches 1,45 chez l'homme, 0,92 chez la femme,
lui qui s'affine à la taille, elle qui s'évase à la hanche. Cheveux détachés
veut dire oreilles couvertes (pas dessinées du tout, plutôt que dessinées et
traversant les mèches), et la masse passe **derrière** la gorge, pour que le
cou se lise devant les cheveux.

**[`ANATOMIE.md`](ANATOMIE.md) fait foi** — deux fiches morphologiques et cent
critères d'articulation — et ce n'est pas de la doc décorative : la table
`LIMITS` encode ces critères et s'applique dans `applyPose()`, le seul endroit
où toutes les poses atterrissent. Un coude ne s'hyperétend pas, un genou ne
plie pas à l'envers, une charnière ne plie pas de côté, et rien ne tourne à
plus de 300°/s — quoi qu'écrive une gesticulation ajoutée plus tard. Ce garde-
fou existe parce que l'inverse avait déjà échoué : la pose de repos de Simon
tenait un coude à +.5, avant-bras replié à l'envers hors du bras, pendant des
mois sans que personne le voie.

La pose de frappe est **résolue, pas estimée** : cinématique inverse à deux
segments sur les vrais chiffres (épaule à 1,335, clavier à 1,231 et .50 devant,
bras .30, avant-bras .25) — les poignets tombent sur les touches, là où les
angles choisis à la main les laissaient 12 cm trop bas et pointés dans le
vide.
Le passant et l'invité tirent leur genre au sort avec le reste du vestiaire
dans `reskin()`. Et **l'horloge du mur tourne** — heure locale du visiteur,
trotteuse comprise, au lieu d'être figée à l'heure du chargement.

**Les corps `person.obj` sont RETIRÉS** (`USE_PERSON_MESH=false` dans la
scène) : à côté du cast capsule, les corps segmentés faisaient mannequins en
loques — « ils ne ressemblent à rien » (Simon, 2026-08-12). Les capsules sont
restées le look jusqu'aux vrais corps continus décrits plus haut (elles restent
le repli si `people.bin` ne se charge pas). Tout
le pipeline de swap reste dans le fichier et l'asset dans le repo pour un
futur mesh mieux découpé : FinalBaseMesh décimée à ~10 k triangles, découpée
hors-ligne en quinze segments exportés **dans le repère local de
l'articulation du rig qui les porte** — le swap retire le cylindre sous
l'articulation et pose le segment au même endroit, et tout le système de vie
(regards, tours de parole, gorgées, marche, `reskin()`) pilote l'un ou
l'autre corps sans une ligne changée. Remettre le flag à `true` pour
réessayer.

**Le décor est un modèle, plus une reconstruction.** `cafe.obj.txt` (murs,
devanture vitrée avec porte et enseignes, comptoir noyer + marbre, machine à
laiton, caisse à touches, vitrine, frigo à sodas et sandwichs, cinq tables, bar
de fenêtre, suspensions, plante, paillasson — habillés depuis autrement par la
passe de design, §6 bis) est prétraité hors-ligne en
**coordonnées monde définitives** : la table T1 devient celle de Simon (plateau
élargi ×1,5 pour la feuille, chaise pivotée face caméra, plateau exactement à
y = 0,8025 — la hauteur que tous les ancrages existants supposent) et carte
décalée hors de la tête de Simon. La scène le parse elle-même (~60 lignes — pas
d'`OBJLoader` dans le build r134, pas besoin : le fichier est notre propre
sortie) et fusionne les faces par matériau : ~55 draw calls pour tout le café.
Les 72 `usemtl` français du modèle (`chene_sol`, `laiton`, `marbre`,
`platre_vert`…) ne sont plus qu'un point de départ depuis la passe de design :
le chargeur réattribue chaque objet au matériau de son RÔLE (`REMAT`), écarte
ce que le nouveau mobilier remplace (`HIDE`) et garde la boîte englobante de
tout ce qu'il reconstruit (`CAPTURE` → `CAFE.boxes`) — la carte des prix est
repeinte par `drawMenu()`, face CLOSED comprise, et les trois ampoules
restent des meshes séparés pour que la fermeture puisse en éteindre deux. Si le
fetch échoue : la salle disparaît mais table, Simon et feuille sont
procéduraux — la conversation survit sur un parquet nu.

**Le `.txt` n'est pas une coquille.** Pages sert le `.obj` en
`application/x-tgif`, un type que le CDN refuse de compresser : l'ancien modèle
partait entier, 1,35 Mo. En `text/plain` le même fichier gzippe à mieux que
5:1 — un modèle presque quatre fois plus gros arrive donc **plus léger** que
celui qu'il remplace (~980 Ko contre 1,35 Mo). Le loader fait un `fetch` et
parse du texte ; l'extension ne lui dit rien.

**Ce que la carte de 2026-08-14 a apporté.** Un **mur avant** — invisible
jusqu'ici parce que le modèle ne le construisait pas — avec l'armoire à
trophées de Simon (PSPO, PSM I, Dynamics 365, Azure, le diplôme Solvay, Le
Wagon) ; et un **vrai dehors** derrière la devanture : trottoir, parking marqué,
van « ICE CUBE », voiture, lampadaires et une lisière d'arbres. Les étiquettes
de l'armoire sont des PNG cuits sous `tex/` (elles portent des intitulés
décernés et des marques éditeur, qu'aucun peintre procédural ne réinventera) ;
le reste du décor reste procédural.

Le préprocesseur ne se contente plus de rejouer les trois gestes de mise en
scène : il **jette** les trois articles encadrés du mur avant (`DROP_NAMES`),
**remet d'équerre les huit roues** — l'export les monte de profil, disques dans
le plan y/z alors que les deux véhicules roulent selon x —, **recopie le
lettrage ICE CUBE sur les portes arrière** du van (la carte ne lettre que les
flancs, et depuis la salle c'est l'arrière qu'on voit : il est garé nez dehors)
et **déplace la plante** du coin avant-gauche vers le mur avant, pour libérer le
seul pan de mur où une porte de toilettes tient. Il **clone** enfin la
camionnette une place de parking plus loin, pour une deuxième boîte —
*BravoReno, votre électricien avec qui le courant passe* — avec son propre
matériau de lettrage, que la scène peint (`drawBravo()`). La sélection se
fait par **boîte englobante** et non par groupe : à l'export, tout le dehors
est un seul groupe, et une primitive ne compte que si elle tient
**entièrement** dans la boîte — c'est ce qui garde les 8 000 triangles
d'asphalte hors du clone.

**Le van a un livreur — et il livre EN SALLE** (2026-08-23). Sur une
boucle lente (~55 s, dont l'essentiel portes fermées — le flanc reste une
affiche lisible), le livreur ICE CUBE surgit de derrière la cabine, ouvre
les deux battants arrière — devenus de vraies portes, coupées sur la
couture ICE|CUBE, chacune emportant sa moitié du décalque —, prend deux
sacs de glaçons siglés au seuil, traverse le parking, monte la bordure puis
le seuil (la fonction de sol connaît les trois niveaux), pousse le battant
du café de l'épaule — mains prises — et porte la charge à travers la salle
jusqu'au bout EST du comptoir, par le couloir déjà tracé pour le barista.
Les sacs se posent au sol à l'entrée de l'allée de service, contre le
frigo : le corps du comptoir les cache à la salle, et ce qui se lit est le
geste — il se penche derrière le bar, il se relève les mains vides. Le
barista se tourne pour regarder la livraison atterrir, les clients y
jettent un œil (le livreur pèse plus lourd que la fenêtre dans la loterie
des regards), le passant cède la porte tant que la tournée l'occupe, et la
paire livrée reste au sol jusqu'au réassort du cycle suivant, hors champ.
Le retour est ce qui rend le personnage crédible : mains vides, bras
ballants en opposition, foulée ample, +18 % d'allure, menton levé — contre
l'aller chargé (refait le 29 décembre 2026) : buste un peu vers l'avant, bras
à l'aplomb des épaules, sacs droits et à plat contre les jambes, pieds plus
écartés, genoux souples, pas plus courts, regard à quatre mètres. Il est en
t-shirt rouille et short sombre, casquette à l'envers, large d'épaules, la
barbe le long de la mâchoire. Une demi-seconde d'arrêt au van, il
repousse les deux battants, puis regagne la cabine par le nez. Derrière les
portes, la scène construit la soute que la carte n'a jamais eue (la face
arrière de la caisse fermée est retirée au chargement) : parois sombres,
plancher alu clair, palette entamée, et une réglette 6500 K au linteau — la
seule lumière froide d'une scène chaude, et c'est elle qui dit « frigo ».
Une marque, trois supports : le logo CUBE de Simon (`tex/logo_cube.webp`) est imprimé dans son t-shirt, poitrine et
dos, sur 28 cm, et sur les sacs ; le van
garde son PNG cuit.

Autour de la tournée, le dehors a grandi (2026-08-23, Simon aux manettes
depuis la chaise) : les trois véhicules sont **regarés sur la grille des
lignes** qu'ils chevauchaient (corrigé dans le préprocesseur ET dans l'OBJ
livré) ; le fond peint derrière la baie est devenu **sa vraie skyline** —
une maison Big Four et les deux banques dont le café parle déjà, *NdaBank
Private Wealth* et *HENRY Investment Bank*, noms en plaques taillées pour
survivre à la vitre ; et **l'homme volant s'arrête** désormais : il entre,
se pose devant la baie, y flotte un temps à regarder la salle — la loterie
des regards laisse le bar de fenêtre le surprendre — puis repart dans son
sens. La carte d'accueil énonce enfin les vraies règles : le cercle jaune
est où l'entretien commence, et le café cache le reste — approchez-vous des
objets, une bulle dit ce qu'ils savent faire. À l'intérieur, l'écran du
client au comptoir fait tourner LazyPO (board de sprint, burndown), et les
deux faces de l'enseigne VIRTUAL COFFEE comme le bandeau de l'armoire à
trophées se lisent enfin à l'endroit — le canvas de l'enseigne était peint
en miroir pour ses deux quads, le PNG du bandeau stocké tourné de 180°.

Les PNG d'étiquettes se chargent avec **`flipY=false`**, et c'est tout le
piège : l'exportateur écrit du glTF, où `v=0` est le HAUT de l'image, et il
concilie ça avec three.js en retournant les pixels à l'écriture — les fichiers
sont donc stockés à l'envers. Une texture canvas sur les mêmes UV (la carte,
l'enseigne de porte) sort à l'endroit parce que ses pixels n'ont jamais été
retournés ; passer un PNG pré-retourné dans le même réglage par défaut le pose
sur la tête. Couper `flipY` annule le retournement de l'exportateur au lieu de
le répéter.

**Contraintes assumées** : vanilla JS, aucun build, aucun bundler, aucun CDN
(tout est vendorisé — vie privée du visiteur + déterminisme des polices peintes
en canvas). Trois `<script>` étanches : le shell `VC` (survit à tout), le ping
`VCPing` (compteur de visites minimal et respectueux — pas de cookie, pas d'IP,
GPC/DNT honorés — et interrupteur « bar fermé » pilotable depuis Jarvis), puis
la scène.

**Le café peut fermer** : si l'interrupteur distant répond `{"open":false}`,
la salle se vide, deux globes s'éteignent, la carte passe côté « CLOSED », une
lumière de nuit remplace celle du jour et les réverbères s'allument —
et le CV texte reste servi, parce que le CV est le but de la page. Toute panne
du ping laisse le café **ouvert**.

## 6 bis. La passe de design 2026 — « l'Atelier »

Le café parlait cinq langues à la fois (laiton de bistrot, tapis de diner,
poutres rustiques, vitrine d'entreprise, caisse de musée) ; il n'en parle plus
qu'une : le **minimalisme chaud bruxellois**. Le dossier complet, espace par
espace, est [`DIRECTION_ARTISTIQUE_2026.md`](DIRECTION_ARTISTIQUE_2026.md).
La règle : l'**architecture** est claire et minérale (chaux, chêne clair,
travertin), **tout ce qui se déplace** est sombre et chaud (noyer, bronze noirci,
cuir cognac), et **un seul mur** — le fond du bar, derrière Simon — est olive
profond, parce qu'un visage se lit sur un fond sombre.

- **Rien n'a bougé** : chaises, tables, tabourets, globes et plante sont
  reconstruits sur les boîtes englobantes du modèle, jamais sur des
  coordonnées tapées — assises 0,503, tabourets 0,8051, plateaux 0,8025, tous
  mesurés dans la page. Aucune route à ré-auditer.
- **Une lumière dont on voit la source** : globes opalins au-dessus du bar, un
  grand au-dessus de la table de Simon (le spot est dedans), corniche
  lumineuse sur le mur olive, lampe à tableau sur chaque une, socle du
  comptoir rétroéclairé ; le reste est **cuit** dans des light maps peintes au
  canvas.
- **Le rendu** : environnement qui est une maquette de la nouvelle salle (il
  fait la lumière de rebond), environnement propre pour la rue, dôme de ciel,
  ACES ajusté (Hill), grade `atelier`, SSAO sur le profil « high ».
- **Retirés** : le tapis rond, le ventilateur, le néon, les deux affiches, les
  appliques laiton, la caisse enregistreuse, l'ardoise (devenue une carte
  typographiée, côté CLOSED compris). **Ajoutés** : un radeau de lattes de
  chêne, une grande toile, un strelitzia, une tablette de caisse.
- **Coût** : 771 appels de rendu contre 758 et 238 k triangles contre 215 k sur
  ordinateur ; 489 / 214 k contre 476 / 189 k sur téléphone, où les grandes
  textures et les light maps sont peintes à demi-résolution.

### Audit DA, phase 1 (2026-09-29)

Les gains rapides de l'audit de direction artistique en dix axes :

- **Cadrage** : ≈ 30 mm au lieu de ≈ 21 mm (fov 40), caméra à 1,32 m, Simon
  à droite du centre, carte entière ; objectif à décentrement
  (`setViewOffset`) pour des verticales droites. Arrêt de Superman re-mesuré
  depuis ce plan : inchangé (13 articulations sur 13 visibles).
- **Deux globes encadrent la carte** au lieu de trois qui la coupaient
  (`BAR_GLOBES` : les deux seules places libres entre la télé et la carte,
  depuis toutes les caméras de jeu).
- **Vapeur** : un ruban de fumée au lieu de cinq sphères.
- **Machine à espresso retournée** (les groupes côté barista, `MACHINE_TURN`
  dans le parseur), inox brossé, tasses sur le chauffe-tasses, plaque en
  laiton côté salle.
- **Viennoiseries** : un vrai croissant roulé (`croissantGeo`) dans
  l'assiette de Simon, la vitrine du comptoir garnie de croissants et de
  pains au chocolat.
- **Frigo** : intérieur anthracite, LED dans le cadre et sous chaque
  clayette, jus en bouteille, reflet sur la porte vitrée.
- **Rugosité** : cartes dérivées de la peinture (parquet, travertin, noyer)
  et peintes (cuir, inox) ; globes opalins assombris au bord ; feutre du
  radeau gris chaud, lattes nuancées.
- **La lectrice** du bar de fenêtre se tourne de trois quarts vers la salle.
- **Coût** (plan de jeu, 1440×810) : 292 appels de rendu contre 333, 770 k
  triangles contre 747 k, une lumière de moins ; téléphone 257 / 591 k contre
  269 / 564 k.

### Audit DA, phase 2 (2026-09-29)

- **Lumière cuite** : sol, plafond et quatre murs portent une lumière
  calculée dans Blender Cycles à partir de la géométrie, des matériaux et des
  lumières de la page (six light maps JPG, 169 Ko). Éclairage mixte : le
  ciel, la corniche, les LED, les écrans et le rebond des lumières temps réel
  sont cuits ; les lumières temps réel gardent leur éclairage direct et leurs
  ombres. Pour recuire : [`gi/tools/README.md`](gi/tools/README.md).
- **Reflets** : la salle cuite est photographiée dans un cube ; elle éclaire
  tout ce qui n'est pas cuit (personnages, mobilier) et se reflète, avec
  correction de parallaxe, dans le parquet et toutes les vitres.
- **Chanfreins** sur le plan du comptoir, le bar de fenêtre, le socle de la
  vitrine et l'étagère.
- **Traces de vie** : carafes, verres, cuillère, sucre déchiré, tasses d'un
  client parti, miettes, journal, gobelet à emporter, carnet, veste sur une
  chaise, fleurs, parapluies, radiateur en fonte, extincteur, sortie de
  secours, panneau d'affichage et signalétique bilingue, usure du sol.
- **Service** : arrière-bar supprimé et comptoir aminci de 12 cm côté
  barista (couloir de 23–35 cm → 61–69 cm), tabouret devant la caisse retiré,
  « Commandez ici · Bestel hier », « Retrait · Afhalen », point d'eau,
  horaires sur la vitre.
- **Dehors** : une seule météo (soleil de fin d'après-midi à l'ouest, pour la
  rue comme pour la salle), trois passants sur le trottoir du café, des vélos,
  une terrasse, un chevalet.
- **Matières scannées** (CC0, Poly Haven et ambientCG, 1,3 Mo) : chêne,
  noyer, travertin, chaux et cuir prennent le relief, la brillance et le
  détail de vrais scans, fondus dans les couleurs peintes pour que la palette
  ne bouge pas ; le parquet garde son point de Hongrie avec le vrai fil du
  chêne dans chaque lame.
- **Coût** (plan de jeu) : 323 appels de rendu contre 300, 849 k triangles
  contre 829 k ; téléphone 292 / 646 k contre 263 / 625 k.

### Audit DA, phase 3 (2026-09-29)

Avec des outils gratuits seulement (Character Creator, MetaHuman,
Marvelous Designer et la capture de mouvement prévus par l'audit sont
payants) :

- **Yeux** : cornée brillante (clearcoat) sur un iris enfin en sRGB — les
  fenêtres et les globes font le reflet.
- **Peau** : terminateur doux et chaud, zone T plus brillante.
- **Mains** : doigts fléchis au repos ; les paumes de Simon enfin à plat.
- **Cheveux** : racines sombres sur le crâne, contour effiloché.
- **Vêtements** : blazer en laine tissée avec revers et bouton (il était
  rendu comme un gilet côtelé), patte de chemise boutonnée, côtes du tricot
  qui suivent le corps, plis statiques aux coudes, à la taille, sur les
  cuisses et derrière les genoux.
- **Machine à espresso** modélisée : carrosserie inox arrondie sur pieds,
  plateau chauffe-tasses et rambarde, panneau arrière poli qui reflète la
  salle.
- **Pas faits, volontairement** : unités de lumière physiques (tout, cuisson
  comprise, est calibré dans les unités de three.js) et SMAA (le FXAA reste).

### Audit DA, phase 4 (2026-09-29)

- **Budget mobile** : ombres recalculées une image sur trois au téléphone
  (une sur deux sur ordinateur), paupières des personnages lointains
  masquées, petits objets sans ombre au téléphone, traces de vie fusionnées :
  de 298 à ~185 appels de rendu par image au téléphone.
- **Le son de la salle**, entièrement synthétisé : fond de salle, rue
  derrière la vitre, murmure de conversations, et le comptoir calé sur la
  barista (moulin, porte-filtre, pompe, vapeur, tasse servie), clochette de
  la porte, voitures, tasses posées. *Retiré de la page le lendemain (voir
  ci-dessous) : il ne sert plus qu'au film-annonce.*
- **Film-annonce et image de partage** ([`film/`](film/README.md)) : la vraie
  scène filmée image par image, sonorisée avec la même synthèse, montée et
  titrée dans Blender ; `og.jpg` refaite (elle montrait encore les
  personnages-capsules).
- **Pas faits** : capture d'une vraie rue bruxelloise (Gaussian splatting) et
  revue sur photos d'un vrai café — il faut quelqu'un sur place avec un
  appareil.

### Correctifs du 2026-09-30

Quatre retours de Simon sur la prod :

- **« Le livreur n'a pas de bras »** — ni personne au-delà de 6 m. Le corps
  allégé (LOD1, `pp_lod.py`) gardait tête et cou intacts mais décimait TOUT
  le corps à .34, tête simplement pondérée : la tête pèse à elle seule plus
  d'un tiers des triangles, la décimation a donc mangé bras, mains, jambes
  et pieds pour tenir sa cible. Les vêtements cachaient les jambes, un
  t-shirt montrait les avant-bras manquants. La décimation porte désormais
  sur une sélection (tout sauf tête, cou et mains) à .34 de celle-ci —
  corps LOD1 15,9 k → 11,5 k triangles, chaque os mène de nouveau ses
  sommets — et le build échoue si un os perd plus de 85 % des siens.
- **« Le fond du camion a un bug »** : portes ouvertes, une étoile blanche sur
  la cloison (le capot arrière de la nouvelle cabine dans le même plan) et
  un plancher bleu vif 36 cm au-dessus du vrai : le bandeau bas
  (`bandeau_bas.0`) était une boîte pleine sur toute la largeur. Cloison à
  5 cm de la cabine, bandeau sans face supérieure, plancher de charge à
  y .84 au-dessus des roues jumelées comme sur un vrai fourgon caisse, la
  face arrière du bandeau faisant la marche.
- **« Plus de bruit de fond »** : le son de la salle quitte la page (le
  synthétiseur vit dans `film/sound.js`, pour le film seulement) ; la
  sourdine redevient « Mute Simon's voice ».
- **« Latence »** : l'image est limitée par le remplissage. Sur un M4,
  pixelRatio 2 en 1024×768 : 39 i/s, 1,5 : 61, 1 : 105 — environ 8 ms par
  mégapixel. Une fenêtre Retina plein écran (3024×1720) tournait à 24 i/s,
  une image sur dix au-delà de 80 ms, et une page limitée par le GPU met ses
  images en file : les gestes s'affichaient en retard. La chaîne de rendu
  tourne maintenant à une échelle du canevas choisie par un **régulateur de
  résolution** d'après le débit mesuré (plancher 45 i/s, paliers
  .85/.72/.61/.52 — neuf paliers depuis le 2026-12-18 —, jamais sous un
  pixel par pixel CSS, un palier raté à la montée n'est jamais retenté) ;
  la dernière passe agrandit dans le canevas, qui ne change jamais de
  taille (le redimensionner gelait la page 0,6 à 1,1 s).
  Même fenêtre : 24 → 48 i/s, images au-delà de 100 ms 24 → 2 en 20 s.
  `?fullres` le coupe, l'automatisation aussi (`navigator.webdriver`), et
  `film.js` / `cdp.js` le passent. L'habillage de la TV ne reconstruit plus
  15 fois par seconde des mipmaps qu'il ne lit jamais. Seule exception, le
  CV levé pour être lu (`resPin`, 2026-10-05, « le CV est trop flou ») :
  pleine échelle, pas de FXAA, ni barillet ni aberration chromatique, biais
  de mipmap −0,5 sur la feuille, feuille d'équerre avec l'objectif — gradient
  moyen du corps de texte 8,7 au palier le plus bas, 34,8 maintenant.

### Passe netteté (2026-12-18)

Premier lot de l'audit graphique de décembre (les 100 pistes). Constat :
sur un écran Retina le régulateur tient l'image entre .52 et .72, et à ces
échelles elle sortait molle, parce que c'était le FXAA qui l'agrandissait.

- **La fin de chaîne est refaite** : composite → FXAA à la résolution du
  régulateur → une passe finale, la seule à la taille de l'écran, qui
  agrandit (Catmull-Rom, cinq lectures), renforce la netteté (le limiteur
  RCAS de FSR : jamais de halo, la valeur ne sort pas de son voisinage) et
  pose le grain. La netteté monte quand l'échelle baisse.
- **Le FXAA est remplacé** par la variante qui suit les arêtes. L'ancien
  hachait les lettres du menu, et c'est le grain qui le cachait : grain
  coupé, l'ancienne chaîne montre les mêmes encoches.
- **Grain en bruit bleu**, à la trame de l'écran et non plus à celle du
  régulateur, deux octaves, ajouté en lumière linéaire comme avant (la nuit
  en dépend : c'est lui qui décolle les meubles du sol noir). Le même bruit
  sert de tramage.
- **Bloom sur six niveaux** au lieu de quatre, pondérés pour garder la même
  énergie, et une **halation** chaude tirée des niveaux larges.
- **Le régulateur a neuf paliers** (15 % de pixels d'écart au lieu de 28 %)
  puis deux paliers d'effets en dernier recours : occlusion coupée, puis
  bokeh coupé. Résolution d'abord, sur mesure : la salle éclairée coûte
  2 ms par mégapixel, toute la chaîne de post un quart de cela.
- **La taille de la fenêtre ne choisit plus le profil.** « low » était
  donné à toute fenêtre de moins de 700 px de haut, une fois, au
  chargement : un portable 13 pouces passait sa visite sans occlusion ni
  profondeur de champ. « low » = tactile ou pas de texture de profondeur.
- Coût, M4, plan assis, images enchaînées, canevas 2880×1800 : environ
  +0,3 ms par image aux échelles .52 à .72, +1,2 ms à pleine échelle.
- Écartés après vérification : l'anticrénelage spéculaire (three r134 le
  fait déjà sur les normales géométriques), le niveau de détail des lattes
  et l'épaisseur minimale des pieds (plus de défaut visible à .52 une fois
  la chaîne refaite), la table d'étalonnage 3D (le CDL de l'Atelier porte
  déjà ombres froides et hautes lumières chaudes).

### Passe budget (2026-12-18)

Deuxième lot de l'audit graphique : retrouver du temps d'image pour payer
la suite. Mesuré d'abord, sur M4, plan assis, canevas 2880×1800 ; trois des
six pistes de l'audit ne valaient rien et ne sont pas faites.

- **Plus d'à-coups de compilation.** La précompilation existante compilait
  les mauvaises variantes (three indexe un programme sur la cible de rendu
  liée au moment où on le demande) : 25 programmes morts au chargement, et
  les vrais compilés à la première apparition — 40 à 70 ms d'image figée
  quand passaient la moto, le héros ou un panneau, et à chaque nouveau
  sujet du journal télévisé (le PDG : sept programmes d'un coup). Tout est
  maintenant compilé derrière l'écran de réveil, contre la bonne cible ;
  le nombre de programmes passe d'environ 200 à 120 et ne bouge plus de la
  visite (accueil, assise, conversation, poursuite, jukebox, CV).
- **Tri d'avant en arrière** des objets opaques : image identique au pixel
  près, 0,7 ms de moins.
- **Le détail des vêtements suit la taille du pixel** : pores, mailles et
  trame ne sont plus calculés quand un pixel couvre plus de 3 mm de tissu.
  C'était du bruit (moiré sur un pull à trois mètres, fourmillement sur un
  tee-shirt au fond) ; 0,25 ms de moins.
- Ensemble : 7,9 → 7,2 ms par image à l'échelle .52, 12,4 → 11,3 à .72 —
  la passe netteté (+0,3 ms) est remboursée deux à trois fois.
- **Mesuré et écarté** : le studio télé (0,07 ms par image, et un écran est
  dans le plan assis de toute façon), les ombres en deux couches (les deux
  cartes coûtent 0,35 ms en tout), l'animation des figurants à 30 Hz
  (0,07 ms pour toute la salle), les appels de rendu (240 à 280, déjà sous
  la cible de 350).
- **Les deux vrais postes restants, non traités** (travail sur les
  modèles) : les seize figurants coûtent 2,3 ms sur 10,4 — leurs triangles,
  13 à 20 000 chacun pour quelques dizaines de pixels de haut — et la rue,
  270 000 triangles vus par la baie contre 74 000 pour la salle (0,5 à
  0,9 ms).
- Reste connu : de nuit, la fermeture recompile une cinquantaine de
  programmes (au chargement) et la première poursuite en compile cinq.

### Troisième niveau de détail : essayé, mesuré, retiré (2026-12-20)

Suite de la passe budget, sur le premier des deux postes restants. Le
LOD2 n'est pas dans le site ; ce qui reste, c'est ce qu'il a appris.

- **Ce qui a été construit.** Au-delà de 6 m, les figurants portaient les
  vêtements et les cheveux du LOD1 sur un second corps allégé (5 200
  triangles contre 11 500 ; tête décimée cette fois, en symétrie,
  garde-fou des os respecté). Une personne : 20 000 / 13 000 / 7 500
  triangles aux LOD0 / 1 / 2.
- **Invisible à 6 m**, vérifié sur des recadrages au pixel près du plan
  assis, aux échelles 1 et .61 : quelques pixels à la lisière des cheveux.
  À 5 m et 4,5 m le changement se voyait.
- **Gain nul.** 45 000 triangles de moins par image en moyenne
  (538 000 → 506 000 ; 1 018 000 → 959 000 quand une carte d'ombre est
  redessinée) pour **moins de 0,1 ms** à l'échelle .61 comme à l'échelle 1
  — indiscernable de zéro en mesure appariée (l'ancien contre lui-même
  donne le même écart) — contre 92 Ko de plus à télécharger. Retiré.
- **Ce que ça corrige ci-dessus** : cacher tous les corps des figurants
  rend 1,5 ms à .61 et 2,9 ms à l'échelle 1. Environ 0,7 ms vient de
  leurs triangles, quelle que soit l'échelle (0,19 ms pour 100 000,
  cartes d'ombre comprises) ; le reste vient de leurs pixels et grandit
  avec elle (0,8 ms à .61, 2,2 à l'échelle 1).
- Au passage : `people/build_all.sh` s'arrêtait en silence avant l'export
  et continuait après une étape en échec (corrigé), et l'archive du
  maillage source n'est plus dans Téléchargements (voir
  `people/README.md`).

### Le shader des personnages, mesuré jusqu'à l'os (2026-12-20)

Suite directe de l'essai LOD2 : après les triangles, les pixels.

- **Ce que coûte un pixel de personnage.** Tout ce qui porte le matériau
  des personnages (Simon compris) couvre 15 % du plan assis et coûte
  1,65 ms sur 9,6 à l'échelle .61 (3,6 sur 21 à l'échelle 1) : lumières
  directes 0,7, reflet de la salle 0,55, micro-relief et plis 0,33,
  liseré de la baie et duvet 0,2. Les deux premiers postes sont
  l'éclairage physique de three.js, le même que paie chaque pixel
  éclairé de la salle : un pixel de personnage coûte à peu près ce que
  coûte un pixel de table.
- **Deux gaspillages retirés, image identique au pixel près** aux
  échelles .61 et 1. Un personnage ne reçoit jamais d'ombre, mais chacun
  de ses pixels filtrait quand même les deux cartes d'ombre pour jeter le
  résultat ; et le bruit du pli du coude était calculé sur tout le tissu.
  Gain : 0,23 ± 0,06 ms par image à .61, 0,28 ± 0,07 à l'échelle 1 (M4,
  plan assis, 2880×1800, séries appariées, l'ancien contre lui-même à
  zéro).
- **Mesuré et laissé** : les cheveux dans leur propre programme (0,1 à
  0,5 ms de plus, même image, mais il faut dédoubler le matériau pour
  l'homme volant, le motard et les gens de la télé) ; et quatre idées qui
  ne valent rien (0,00 à 0,05 ms).
- **Pas mesuré** : le même gaspillage d'ombre existe sur les autres
  matériaux de la salle qui ne reçoivent pas d'ombre.

### Passe lumière (2026-12-20)

Troisième lot de l'audit graphique (points 14 à 30). Chaque point a d'abord
été regardé sur l'image d'aujourd'hui : la moitié était déjà faite ou ne
se voyait pas, et n'a pas été touchée.

- **Les peaux sombres gardent leur forme.** Les teints les plus foncés de
  la distribution sortaient en silhouette noire partout où le soleil
  n'arrivait pas : nuque, avant-bras, un visage entier à contre-jour. La
  peau reçoit maintenant un reflet rasant (celui qui modèle un bras, quelle
  que soit sa couleur) et sa lumière de rebond ne descend plus sous un
  plancher. En plein soleil rien ne change.
- **Un liseré côté baie.** Qui se trouve entre la caméra et la vitre a un
  fil de lumière sur le bord tourné vers elle : cheveux, épaule, manche.
  Aucune lumière ajoutée ; éteint à la fermeture.
- **Le soleil passe par un arbre.** La nappe de soleil au fond de la salle
  porte l'ombre douce d'un feuillage, qui se balance lentement. Dessinée
  dans l'espace de la lumière, sans texture ; immobile sous
  `prefers-reduced-motion`. Peu visible depuis la chaise, davantage quand
  on tourne dans la salle.
- **Les habitués ont retrouvé leur ombre au sol.** Les ombres de contact
  des personnages étaient masquées avec celles du mobilier dès que la
  lumière cuite du sol se chargeait ; elles restent, plus légères que
  celles des tables.
- **La lueur des télés suit l'image** : teinte et intensité par type de
  sujet (plateau, PDG, Europe, programme du soir, publicité blanche),
  mesurées une fois sur le rendu du journal, avec un fondu aux changements.

Coût : sous le bruit de mesure (8,98 ms avec, 8,89 sans, échelle .61, M4,
plan assis, machine chargée). Vérifié dans l'aperçu : bureau, nuit,
téléphone émulé, aucune erreur console, compte de programmes stable.
Pas vérifié : un vrai téléphone, le balancement vu en mouvement sur un
écran visible.

Regardé et laissé : les cartes de lumière en double résolution (elles sont
déjà lisses, il n'y a pas de bord dur à gagner), les globes et les ampoules
du jukebox (dégradé, centre chaud et chenillard existaient), la carte
d'ombre de la clé (déjà 1,6 mm par texel sur la table). Pas faits :
l'occlusion cuite dans le mobilier, les sondes d'ambiance, les ombres
teintées, la corniche, l'occlusion des reflets et sa teinte. Les
poussières en suspension restent retirées (décision de Simon).

### Passe interface (2026-12-21)

Huitième et dernier lot de l'audit graphique (points 85 à 94).

- **Plus aucun flou CSS au-dessus de la 3D (89).** Il y en avait neuf
  (plaque, pastilles, boutons de section, passer, jukebox, carte
  d'accueil…). Chacun fait re-flouter au navigateur ce qui est derrière à
  chaque image, puisque le canvas est redessiné à chaque image. Les fonds
  sont teintés un peu plus sombre à la place. Seule différence visible :
  derrière la carte d'accueil, la salle est assombrie mais nette, là où
  elle était floue.
- **Sous-titres sur une plaque (88).** Blanc sur le papier blanc du CV
  levé, la piste était illisible ; elle a un fond sombre arrondi.
- **Les deux consignes manuscrites sur une plaque (86).** La consigne du
  bas et « Pick a section… » étaient posées à nu sur l'image.
- **La plaque de titre s'efface une fois assis (90).** Elle tombait sur le
  globe et son câble dans le plan assis. Elle revient dès qu'on se lève.
- **Micro-interactions (94).** Les boutons répondent à la pression, la
  carte d'accueil apparaît élément par élément (rien sous
  `prefers-reduced-motion`).

Laissés : la palette marine et or (85) et les emojis (87, une trentaine
dans les textes de trois langues) sont des choix d'identité, à décider avec
Simon ; l'écran de réveil (93) vient d'être refait dans un autre lot ;
l'état « déjà vu » des sections (92) existait, et le menu s'efface quand
Simon parle, donc un indicateur de voix n'y serait pas vu ; la pastille en
bas à gauche (91) est le badge d'équipage, qu'aucun visiteur ne voit. Pas
fait : le mot en cours surligné dans les sous-titres (88), faute de minutage
par mot.

Vérifié dans l'aperçu : bureau, fenêtre étroite, téléphone émulé, aucune
erreur console. Pas vérifié : un vrai téléphone, le français et le
néerlandais (plaques plus longues), le gain de fluidité, non mesuré.

### Passe extérieur (2026-12-21)

Septième lot de l'audit graphique (points 79 à 84). Le lot est petit : la
rue avait déjà presque tout ce que l'audit demandait.

- **Le « phare » allumé en plein jour (81).** Une boule blanche baveuse
  flottait au-dessus de la rue, près du panneau 30. Ce n'était ni un phare
  ni un réverbère : c'était le reflet miroir d'une lampe d'appoint de la
  salle (sans luminaire) sur la vitre de la baie, en deux couches. Elle se
  déplaçait avec la caméra, ce qui l'a trahie. La couche de reflet ne prend
  plus cet éclat, la vitre en garde un petit, plafonné. Les vraies lampes
  de la salle restent visibles dans la vitre : elles viennent de la photo
  de la salle, pas de cet éclat.
- **Marquages usés (80).** La peinture de la chaussée est usée par plaques.

Essayé puis retiré : **l'asphalte plus brillant dans ses taches (80)**. La
baie regarde vers le soleil bas, et toute zone un peu lisse renvoie une
nappe blanche qui délave la route et mange les marquages.

Déjà en place, donc laissés : vitres des façades qui prennent le ciel,
corniches, soubassements et balcons (79) ; reflets de la rue sur les
carrosseries (81) ; balancement du feuillage (82) ; nuages (83), que la
chaise ne voit de toute façon pas, les façades remplissant la baie. Pas
fait : la variante saisonnière (84), dont le contenu est à choisir avec
Simon.

Coût : rien de plus par image (un terme en moins sur les vitres, un bruit
sur les seuls marquages). Vérifié dans l'aperçu : bureau, nuit, téléphone
émulé, aucune erreur console. Pas vérifié : un vrai téléphone.

### Passe cadrage (2026-12-21)

Sixième lot de l'audit graphique (points 71 à 78). Rien ici ne touche à la
chaîne de rendu ; le coût par image est nul.

- **Téléphone (72).** Le haut de l'écran était du plafond (18 %), et la
  table, les tasses et le CV tombaient sous les boutons des rubriques. Le
  plan vise plus bas (1,06 → 0,74 m) et l'objectif se resserre (66° → 62°) :
  plafond 8 %, tête de Simon à 31 % (au lieu de 40), table entre 49 et
  58 %, juste au-dessus des boutons. La caméra ne bouge pas : c'est un
  décalage du cadre.
- **Balise de la chaise (76).** L'anneau, la flèche et la colonne étaient
  crème à côté d'une étiquette dorée (une couleur lue comme linéaire) : ils
  ont l'or de l'étiquette. La colonne a un cœur et s'efface vers le haut, le
  coussin a son halo, et l'étiquette ne grossit plus quand on s'approche.
- **Objets à ouvrir (77).** Le document du mur sous la souris allume son
  bord (sur téléphone, celui que nomme l'étiquette). L'étiquette de texte
  reste : elle dit ce que le clic fait.
- **Bandes noires (78).** Mesurées sur la largeur dès que la fenêtre est en
  paysage : 8,7 % de la hauteur en 16:9, 7,8 % en 16:10, 6,5 % en 4:3, au
  lieu de 9 % partout. Le téléphone tenu droit garde 9 %.

Laissés, avec la raison :

- **Resserrer le plan assis du bureau (71)** : déjà fait le 2026-09-29
  (objectif de 40°). Plus serré, l'ardoise du menu, qui se lit d'ici, sort
  du cadre, et la poursuite se mesure depuis ce plan.
- **Travelling pendant que Simon parle (73)** : le plan fixe, sans
  changement de focale, est une demande de Simon. À ne faire que s'il le
  redemande.
- **Plan d'ouverture (74)** et **bascule de mise au point (75)** : déjà en
  place (la marche jusqu'à la chaise glisse vers le plan assis ; la feuille
  prend le point au survol et à la lecture).

Vérifié dans l'aperçu : bureau, nuit, téléphone émulé, aucune erreur
console, aucun programme de plus au survol. Pas vérifié : un vrai
téléphone, ni un téléphone tenu couché.

### Passe personnages (2026-12-20)

Cinquième lot de l'audit graphique (points 49 à 70). Contrainte tenue :
rien de ce lot ne coûte une image, tout est calculé une fois, à l'habillage.

- **Les hauts ne montrent plus les muscles.** Les vêtements du fichier sont
  le corps nu repoussé vers l'extérieur : deltoïdes et omoplates se lisaient
  sous une chemise, en plein milieu du plan assis. Chaque haut est éclairé
  avec les normales d'une copie détendue de lui-même ; sa forme ne bouge
  pas. (Déplacer les sommets a été essayé d'abord : les ourlets rentraient
  sous le pantalon et faisaient des trous.)
- **Ombres de contact cuites dans la couleur** : le cou dans son col, le
  poignet dans sa manche, la chemise sous le revers de Simon, le pantalon
  sous l'ourlet, le flanc contre le bras, la gorge sous la mâchoire.
- **Fin de l'œil blanc.** Une paupière baissée (la cliente qui regarde dans
  sa tasse) était plus claire que l'orbite peinte autour et se lisait comme
  un œil sans iris. La paupière et le blanc de l'œil sont ombrés.
- **L'écharpe** est une bande d'étoffe enroulée deux fois, plus un boudin.

Coût : zéro par image (mêmes matériaux, mêmes programmes). Au chargement,
habiller six personnes aux deux niveaux de détail passe de 26,8 à 44,3 ms
sur M4, soit environ 3 ms par personne, plus 3 ms une fois à la lecture du
fichier. Vérifié dans l'aperçu : bureau, nuit, téléphone émulé, aucune
erreur console. Pas vérifié : un vrai téléphone, et le passage d'un niveau
de détail à l'autre à 6 m, image contre image.

Déjà en place, donc laissés : respiration, saccades des yeux, dents, cils,
rougeur des joues, du nez et des oreilles, trame des tissus. Pas faits :
l'épaisseur réelle des manches et des épaules (il faut reconstruire
people.bin), les cheveux (nattes et queues de cheval en argile), les
lunettes de Simon, les poses de doigts, la pose assise de Simon, les pieds
qui patinent (changement de déplacement, donc audit des trajets), le fondu
entre niveaux de détail.

### Passe matières (2026-12-20)

Quatrième lot de l'audit graphique (points 31 à 48). Même méthode : chaque
matière regardée sur l'image d'aujourd'hui, et seulement ce qui se voit.

- **Le verre est du verre.** La carafe et les verres étaient un corps blanc
  à 22 % d'opacité, éclairé comme du plâtre : au soleil, des bouteilles de
  lait. Le verre n'a plus de couleur propre ; il s'épaissit vers la
  silhouette, son bord est cerné de sombre, et ses éclats gardent toute
  leur force. L'eau se lit dedans. Même chose au comptoir.
- **Les vitres n'ont plus de voile.** Les carreaux (baies, porte, vitrine
  des viennoiseries) portaient 6 % d'un blanc que le soleil éclairait comme
  une surface. Leur reflet est une couche à part, qui existait déjà ; il ne
  reste que le gris du verre.
- **Le noyer est calme.** Le veinage zébré du plateau venait de la couleur
  du scan, superposée trop fort ; elle est presque divisée par deux. Le
  relief et le satiné gardent tout le grain.
- **Le café de Simon a une crema** : noir au centre, un anneau clair au
  bord, et la tasse un émail qui prend le globe en reflet.
- **Les tissus ont un duvet.** Un tricot ou une toile vus de profil
  accrochent la lumière de la salle : le bord d'une manche est un peu plus
  clair, deux fois plus sur la laine. C'est ce qui manquait pour que les
  vêtements cessent de paraître moulés.

Coût : sous le bruit de mesure (comparaison dans la même page, avec et
sans le verre, avec et sans le duvet : 17,1 / 17,3 / 17,2 ms, et 1,9 ms
d'écart entre deux passes identiques — la machine était chargée, le
chiffre absolu ne vaut rien). Vérifié dans l'aperçu : bureau, nuit,
téléphone émulé, aucune erreur console, compte de programmes stable (119).
Pas vérifié : un vrai téléphone.

Regardé et laissé : le travertin (déjà veiné), l'inox de la machine,
l'assise cannée des chaises, la vapeur (le ruban tient). Pas faits : les
reflets rasants du parquet, le strelitzia, la chaux, le lettrage des
camionnettes, la vitrophanie de la porte (un voile blanc à hauteur d'yeux
quand on la regarde de près — à reprendre), la feuille de CV, et les
textures compressées (KTX2 demande une dépendance).

Au passage, un défaut de la passe lumière corrigé et mis en ligne le même
jour (c3ebf4d) : le feuillage tachait le mur de la devanture ; il s'arrête
au linteau de la baie.

### Audit de l'environnement, lot 1 (2026-12-22)

Dix-sept points sur cent cinquante : l'image finale et les défauts visibles.

- **Contraste sur la luminance.** L'ancien, canal par canal, coupait les
  ombres : 7,5 % de noir pur dans la vue assise, 18,3 % la nuit, et un sol
  dont l'ombre virait au rouge. Les deux sont à 0. Grade `atelier` :
  contraste 1,16, saturation 1,08 ; nuit : exposition 1,5, saturation 1,12.
- **Grain proportionnel à la lumière** : il piquetait les objets noirs.
- **Murs et plafond** : plus de stries (l'occlusion lisait entre deux
  texels) ni de lignes blanches dans les coins (bord des cartes de lumière).
  Les deux plans de lumière en travers de la baie sont retirés.
- **Tables** : le CV est à plat et ne traverse plus le plateau, la tasse du
  visiteur est à côté, les miettes sont dorées.
- **Arbres** : verts, et non plus crème à contre-jour.
- **Vues de référence** : `tools/vues`, à lancer avant et après tout
  changement de lumière, de grade ou de matière.

Coût : 26,0 → 26,3 ms assis, rien ailleurs. Restent à Simon : la taille du
CV (88 cm) et la couleur de la nuit.

### Audit de l'environnement, lot 2 (2026-12-22)

Onze points : la lumière directe et les ombres.

- **Le soleil n'entre que par la baie.** Il traversait les murs et éclairait
  les deux tiers de la salle. Il est maintenant plus fort (0,72 → 1,9) mais
  tenu à l'ouverture ; la lumière de rebond est relevée pour compenser
  (lumière cuite × 1,25, ambiance 0,30 → 0,38). La rue ne change pas.
- **Des ombres qui s'adoucissent en s'éloignant de l'objet**, au bureau.
  Nettes au contact, dissoutes plus loin : les arcs isolés sous les chaises
  et les tabourets ont disparu. Le téléphone garde l'ancien filtre.
- **Le verre ne projette plus une ombre de bois** : une ombre pâle avec un
  point clair au centre. Au passage, le verre du visiteur et la carafe
  dépassaient du plateau ; ils sont posés dessus.
- **Globes opalins** : le volume se lit, le haut est plus sombre, le halo est
  chaud et non plus jaune-vert.
- **Lampe de la carte** : un faisceau, plus fort en haut ; il baisse à la
  fermeture. **Télés** : leur lueur touche le mur et l'étagère voisins.

Coût : +0,4 ms assis, +0,5 ms côté rue (3200 × 1800, M4). Pas vérifié : un
vrai téléphone, le balancement du feuillage en mouvement.

### Audit de l'environnement, lot 3 (2026-12-22)

Vingt-deux points : l'architecture et le mobilier.

- **Le fil du bois suit la planche** : dossiers, chants de table, bar de la
  fenêtre, lattes du plafond. La table est tournée d'une pièce, la ligne noire
  sous le plateau a disparu ; les montants des chaises ne dépassent plus.
- **Des assises qui ont servi** : creux de 4 à 7 mm, cuir lustré au centre,
  passepoil et couture, trois variantes. Patins noirs sous tous les pieds.
  Quatre chaises sont légèrement de travers, comme on les laisse.
- **L'armoire aux diplômes** : fond en planches de chêne, tablettes de verre à
  tranche verte, LED cachées dont on ne voit que la lumière. Elle suit
  toujours la fermeture et le disco.
- **Le jukebox** : le dôme est ouvert, le disque tourne au fond, les ampoules
  ont leur douille.
- **Le second œuvre** : plinthe profilée sur les quatre murs, parcloses et
  joints aux vitres, seuil en laiton, cadre du paillasson, charnières,
  serrure et ferme-porte, prises et interrupteurs, détecteur de fumée,
  bouches d'extraction, trappe.

Coût : environ +0,2 ms assis, +0,3 ms côté rue (3200 × 1800, M4). Pas fait :
la butée de la porte d'entrée (elle serait sur le trajet du livreur). La
lumière cuite n'est pas refaite (lot 6). Pas vérifié : un vrai téléphone.

### Audit de l'environnement, lot 4 (2026-12-22)

Vingt-six points sur vingt-sept : le bar et les petits objets.

- **La table de Simon** : tasse à lèvre fine, pied et anse raccordée,
  soucoupe ronde, vraie cuillère, bâtonnet de sucre déchiré, croissant
  feuilleté avec ses miettes, CV légèrement bombé avec son ombre de contact,
  ménisque et croissant de lumière sous les verres, vapeur aux bords
  irréguliers.
- **Les autres tables** : fonds de café séché, serviette froissée, journal en
  colonnes (titre inventé, « Le Petit Matin »), trois fleurs, un manteau avec
  ses manches et son col.
- **Le frigo** : canettes étiquetées, sandwichs, salades, jus, prix par
  étagère, intérieur fermé, enseigne éclairée, grille d'aération. Aucune
  lumière ajoutée : la matière porte son propre éclairage.
- **Derrière le bar** : moulin avec ses grains et sa bague, dos de la machine
  (ouïes, vis, câble, arrivée d'eau), plaque lisible, poste de la barista
  (rince-pichet, pichets, tasseur, bac à marc, torchon), bocaux remplis à
  bouchon de liège.
- **La vitrine** : pièces toutes différentes, un vide par plateau, papier,
  étiquettes, pince.

Tout l'imprimé tient sur un seul atlas (`PRINTS`). Coût : 203 → 212 appels de dessin,
509 000 → 573 000 triangles en vue assise ; en temps, moins que ce que la
mesure sait distinguer (±1 ms ce jour-là, moyenne vers +0,3 ms). Fait en partie : la
réfraction du fond dans l'eau (point 88), jugée imperceptible. Pas fait : la
taille du CV (point 76), décision de Simon. Pas vérifié : un vrai téléphone.

### Audit de l'environnement, lot 5 (2026-12-22)

Douze points : les matières.

- **Les murs** : des coups de brosse larges et croisés à la place des taches,
  un relief de taloche visible même dans la lumière cuite, des traces
  seulement au pied et dans les angles. Simon a gardé les teintes d'origine,
  nettoyées, plutôt qu'un jeu plus clair et plus chaud.
- **Le parquet** : chaque lame a son ton et sa brillance, les joints sont fins
  et interrompus, l'usure suit les vrais trajets des clients et du serveur.
- **Le bronze** reflète enfin la salle ; **l'inox** est brossé sans bandes.
- **Le travertin** passe du dessus au chant sans rupture, avec quelques pores.
- **Les cannelures** du comptoir gardent leur ombre de loin.
- **Charte de gris** dans le banc (`tools/vues/albedo.js`) : trois blancs
  impossibles ramenés sous 0,85.

La lumière cuite n'est pas refaite (lot 6). Pas vérifié : un vrai téléphone.

### Audit de l'environnement, lot 6 (2026-12-22)

Treize points : la lumière cuite, recalculée une seule fois, une fois le
mobilier des lots 3 et 4 en place.

- **Le calcul** : débruité, sol plus fin de moitié, une échelle par carte
  pour que les zones sombres ne montrent plus de paliers. Deux erreurs
  corrigées : les lampes étaient enfermées dans leurs globes opaques (leur
  rebond manquait), et les télévisions éclairaient deux fois.
- **Le mobilier** lit 840 sondes de lumière : une chaise sous la table est
  sombre, la même près de la vitrine est claire.
- **La façade du comptoir** reçoit le rebond du sol et l'ombre du plateau.
- **La nuit** a son propre calcul : frigo, vitrine, juke-box et rue, au lieu
  des cartes de jour baissées. Chargé seulement à la fermeture.
- **L'inox** reflète une photo prise devant la machine.
- **Le plafond** a sa propre peinture, presque unie.

Poids : 272 Ko de cartes (169 avant), et 199 Ko de plus seulement si le bar
est fermé. Temps d'image contre le lot 5 : environ +0,6 ms assis, rien côté
rue (bruit de +/-2 ms). Appels de dessin inchangés (210).

En partie : les reflets en 512 pixels (point 26), que three.js r134 ramène
à 256 de toute façon. Pas vérifié : un vrai téléphone.

### Audit de l'environnement, lot 7 (2026-12-22)

Vingt points, la rue vue du café, et trois défauts signalés par Simon.

- **Les trois défauts** : le panneau « sortie de secours » est posé sur le
  battant et tourne avec lui ; les feux de la camionnette de glaçons sont
  vissés à ses portes ; le chevalet « KOFFIE CAFÉ » était ouvert vers le
  haut, il est remis en A.
- **La lumière** : un seul soleil au lieu de deux, et ses ombres (arbres,
  immeubles, voitures, potelets), calculées une seule fois au chargement.
  La rue est plus claire que la salle ; la salle n'a pas changé.
- **La vitre** ne voile plus la rue de jour : ni gris laiteux, ni rayures du
  lattis, ni ronds des globes. La nuit, elle reste un miroir.
- **Le sol** : dalles toutes différentes, joints creux, bordure en éléments
  d'un mètre, abaissée au passage, caniveau, deux avaloirs, une plaque, une
  tranchée rebouchée. Le bitume reste mat.
- **Les façades** : fenêtres en retrait de 15 cm, pièces, rideaux, stores et
  plantes tirés fenêtre par fenêtre ; vitrines par commerce ; coulures et
  pieds de mur salis ; bureaux allumés çà et là.
- **Les objets** : descentes d'eau, sonnettes, boîtes aux lettres, lucarnes,
  antennes, corbeilles, armoire technique, feuilles mortes.

Temps d'image contre le lot 6, dans les deux ordres : rien de mesurable
assis ; +2 à +3 ms quand la rue remplit l'image (5,2 millions de pixels), à
reprendre au lot 10. Appels de dessin : 211 (210 avant).

En partie : l'écart salle/rue mesuré à l'image est d'environ un diaphragme,
le bas de la fourchette de l'audit. Les passants n'ont pas d'ombre portée,
seulement leur ombre de contact. Pas vérifié : un vrai téléphone.

### Audit de l'environnement, lot 8 (2026-12-22)

Treize points : les arbres, les véhicules et le mobilier de la rue.

- **Les arbres** : des rameaux répartis le long des branches au lieu de
  boules, la lumière qui traverse les feuilles, plus de moignons, une écorce
  en plaques avec du relief, un pied élargi dans une grille en fonte.
- **Les voitures** : carrosseries redessinées (ligne de caisse, passages de
  roue, arêtes), vitres sombres avec les sièges visibles derrière, blocs
  optiques encastrés, calandre, essuie-glaces, jantes. Les carrés noirs des
  montants ont disparu : c'étaient des mailles mal triées. La voiture de
  police de la poursuite a la même carrosserie.
- **Les vélos** : pneus, jantes et rayons séparés, chaîne, pédales,
  garde-boue, béquille, vraie selle, panier tressé.
- **La terrasse** : noyer, assises tressées, fonte noire ; un cendrier et la
  carte du jour sur chaque table.
- **Les mâts** du parking : affinés, sur une embase, avec trappe et
  autocollants.
- **Les camionnettes** : joints et rivets, charnières, caoutchoucs, vrais
  feux, salissure basse. Le mouvement des portes n'a pas changé.

Temps d'image contre le lot 7, dans les deux ordres : +0,5 à +0,8 ms assis,
+0,5 à +2 ms quand la rue remplit l'image, à reprendre au lot 10. Appels de
dessin inchangés (211), 710 000 triangles (592 000 avant).

Pas vérifié : un vrai téléphone.

### Audit de l'environnement, lot 10 (2026-12-22)

Performance et image finale, dernier lot de l'audit (le lot 9, la nuit, est
annulé).

- **Temps d'image** : la vitrine et toute la rue calculaient les quinze
  lumières de la salle, qui ne les atteignent pas. Mesuré dans les deux
  ordres contre la version précédente (M4, 5,2 Mpx) : 26,2 → 23,2 ms assis,
  27,4 → 17,9 ms en regardant la rue.
- **Le halo des lampes** : il n'existait pas. Chaque niveau effaçait le
  précédent, il n'en restait qu'un voile à 0,005. Réparé, réservé le jour aux
  lampes de la salle : la rue en plein soleil et la feuille du CV en sont
  tenues à l'écart.
- **Netteté** : plus de liseré clair le long des cadres sombres, plus de
  frange colorée le jour, les points lumineux restent des disques dans le flou.
- **Voitures** : deux niveaux de détail selon la distance, 644 000 triangles
  affichés (710 000 avant).
- **Téléphone** : 131 Mo de textures (158 avant), en dessinant plus petits le
  menu et les cadres, qui s'ouvrent en grand au toucher.

Essayé et retiré : les reflets de contact au sol (1,5 ms, invisibles à dose
réaliste). Écarté : KTX2, qui ne s'applique pas à des images dessinées par le
code. Pas fait : un second niveau pour les vélos, ils sont tous proches. Pas
vérifié : un vrai téléphone.

### Audit des personnages, lot 1 (2026-12-23)

Vingt-six réparations visibles, toutes dans `index.html` : `people.bin` n'a pas
bougé, tout est refait à la lecture du fichier.

- **Vêtements** (`tidyClothes`) : ourlets coupés sur une seule ligne, encolures
  et manches lissées et tenues à distance de la peau, cols qui suivent le cou,
  pantalons jusqu'à la chaussure, tablier entier avec ceinture et nœud. Ce
  qu'une veste ou un tablier couvre n'est plus dessiné. Les tirets blancs sur
  les plis venaient de `step()` dans la hauteur du tissu.
- **Cheveux** : mèches, reflet moins fort, ligne du front irrégulière. Le noir le
  plus sombre est un brun très foncé, sinon la tête était un trou dans l'image.
- **Peau et yeux** : peaux claires un peu baissées (le visage de la dame à
  l'écharpe était brûlé jusqu'à 68 % à la fenêtre, moins de 1 % maintenant),
  cheveux et yeux tirés selon la peau, jamais d'yeux gris.
- **Objets et vie** : livre ouvert tenu à deux mains et pages tournées, écharpe
  en deux tours, branches de lunettes derrière l'oreille, respiration.
- **Couleurs des tissus** : Simon a comparé les couleurs linéarisées (plus
  sombres) et les actuelles, et garde les actuelles.

Temps d'image inchangé (24 ms assis, M4, 3200 × 1800), environ 55 ms de plus au
chargement. Contrôles : `test/vetements.test.js` et la planche
`tools/vues/personnages.js`.

### Audit des personnages, lot 2 : postures et contacts (2026-12-23)

Onze points de l'audit. Avant, une pose était une liste d'angles, et un angle ne
sait pas où se trouve le comptoir. Maintenant une pose est une liste d'endroits :
ce poignet sur ce bois, cette semelle sur ce barreau (`contactLayer`, un calcul
direct à deux os, sans itération).

- **Simon** : une main posée près du CV, l'autre autour de sa tasse, rapprochée
  de lui. Il se penche un peu en écoutant, et sa main libre accompagne la parole.
- **La baie** : la dame tient sa tasse et la porte à ses lèvres, l'autre main sur
  la cuisse ou sur le bois. Les deux du bout du bar s'y accoudent.
- **Le portable** : avant-bras posés, poignets droits, puis menton dans la main,
  gorgée ou étirement.
- **Debout** : six poses, toujours le poids sur une jambe, le buste tourné vers
  celui qui parle, sans bouger les pieds.
- **Les clients** s'assoient et se relèvent en une seconde. Avant, ils tombaient
  d'un coup sur la chaise, les pieds 30 cm sous le plancher.
- **Vêtements** : la peau et la chemise ne percent plus quand un bras avance.

Coût : 0,03 ms par image. Aucun trajet, aucune place, aucune vitesse n'a changé.
Contrôles : `test/appuis.test.js` et la planche `tools/vues/appuis.js`.

### Audit des personnages, lot 3 : peau et lumière (2026-12-23)

Dix-sept points de l'audit. Avant, une peau était une couleur unie, éclairée
partout de la même façon, et personne ne recevait d'ombre.

- **La peau** : un grain fin, le front, le nez et les lèvres qui brillent un peu,
  les joues mates. Le front tire vers le jaune, les joues et le nez vers le
  rouge, une barbe rasée vers le bleu. Les oreilles rougissent à contre-jour.
- **Les peaux foncées** se lisent d'abord par leurs reflets. Elles ne
  s'éclaircissent que tournées vers la baie.
- **La lumière du lieu** : chacun reçoit celle de l'endroit où il se trouve (les
  sondes qui éclairaient déjà les meubles). La baie redevient la lumière
  principale : un côté du visage plus clair que l'autre.
- **Les ombres** : le menton sur le cou, les cheveux sur le front, l'intérieur
  des cols, des manches et des ourlets. La table renvoie sa couleur chaude.
- **Les contacts** : une ombre par talon, par avant-pied et par main posée, qui
  s'efface quand le pied ou la main se lève.

Mesures, sur place : peaux claires 160 à 219 sur 255, peaux foncées 62 à 118
selon le côté où elles regardent, moins de 1 % de peau brûlée. Rapport entre les deux joues : 1,2 à 2,3 (1,3 pour
Simon), jusqu'à 2,6 de profil ; l'audit visait 2 à 3.
Coût : 0,9 ms par image sur 13 (Mac M4). Les couleurs des vêtements n'ont pas
changé. Contrôles : `test/peau.test.js` et `tools/vues/personnages.js`.

### Audit des personnages, lot 4 : un corps à Simon (2026-12-23)

Essai sur Simon seul, validé par lui le 23 décembre 2026.

- **Le corps** : un modèle libre (MakeHuman, CC0), réglé sur sa photo. Un vrai
  crâne, des oreilles, un cou, des mains avec des doigts et des ongles.
- **Le visage** : sa peau vient d'une photo libre remise à sa teinte. Moustache
  et bouc pleins, coiffure d'avant posée sur le nouveau crâne, yeux bruns.
  Les paupières se ferment vraiment et la bouche a un intérieur.
- **Les vêtements** : la veste est tombée sur lui par simulation, assis. Col,
  revers, boutons, poignets, plis. Les couleurs n'ont pas changé.
- **La main droite** tient la tasse sans tremper dans le café.

Poids : 1,6 Mo sur ordinateur, 1,3 Mo sur téléphone, chargés après l'arrivée.
Coût : 0,6 à 1,1 ms par image assis, 1,4 à 1,6 ms à un mètre (Mac M4, pleine
résolution). `?simon=ancien` montre l'ancien, qui reste le secours si le fichier
n'arrive pas. Simon veut le garder : ne pas retirer son code. Contrôle : `test/simon.test.js`.

### Audit des personnages, lot 5 : cheveux, sourcils et barbe (2026-12-23)

Pour tout le monde sauf Simon, dont rien ne change.

- **De vraies mèches** : tout le monde portait la même coupe au bol. Chaque
  coiffure est faite de mèches qui partent du crâne et retombent sur le cou et
  les épaules : cheveux longs, carré, queue de cheval, chignon.
- **Trois coupes courtes distinctes** : courte, en dégradé, rasée. La nuque et
  le tour des oreilles ne sont plus nus.
- **Les sourcils** : des poils plus fins, dans leur sens, avec un léger relief.
- **La barbe** s'estompe sur un à deux centimètres et rejoint les pattes.

Poids : 555 Ko de plus, chargés avec les personnages. Coût : environ 0,4 ms par
image. `?cheveux=anciens` montre les anciennes, qui restent le secours.
Contrôle : `test/cheveux.test.js`.

### Audit des personnages, lot 6 : les visages et les yeux (2026-12-24)

Pour tout le monde sauf Simon, dont rien ne change.

- **Neuf têtes** : tout le monde portait le même visage. Chaque habitué a
  maintenant le sien : nez, bouche, mâchoire, oreilles, âge, légère asymétrie.
  Un passant est le mélange de deux habitués.
- **Les yeux** : un vrai globe derrière de vraies paupières qui se ferment, des
  cils, un iris plus fin. Le trait dessiné et les coins noirs ont disparu.
- **La bouche** : deux lèvres qui s'ouvrent sur un intérieur sombre.
- **La peau** : le grain de quatre photos libres, selon l'âge et le teint.
- **Les expressions** : sourire, sourcils, parole et clignement vérifiés.
- **Les cheveux ras** sur peau foncée ne tirent plus vers le vert.

La télévision et le jeu gardent leurs visages d'avant.
Poids : 580 Ko de plus, chargés avec les personnages. Coût : 0,3 à 0,6 ms par
image. `?tetes=anciennes` montre les anciennes, qui restent le secours.
Contrôle : `test/tetes.test.js`.

### Audit des personnages, lot 7 : vêtements et chaussures (2026-12-24)

De vrais patrons à la place d'un corps repeint. T-shirt, pull, chemise et
pantalon sont coupés autour du corps avec de l'aisance, puis lâchés comme du
tissu dans Blender, une fois debout, une fois assis ; leurs plis sont dans
`plis.webp` et passent de l'un à l'autre selon l'angle des coudes, des hanches
et des genoux. Cousus dessus : col à pied et pointes ouvert d'un bouton,
poignets, patte et boutons (de corne sur la chemise noire), bord-côte,
ceinture, passants, boucle, poches, braguette, ourlets rentrés. Quatre paires :
baskets de toile, derbys, bottines, mocassins, avec semelle, talon, lacets et
un pli de marche dans le cuir. Le tablier du serveur est noué dans le dos,
celui de la barista a une bavette, une poche et un torchon. L'écharpe fait deux
tours, avec des franges. Le jean se distingue du chino : fil ocre, trame
blanche, genoux passés.

Les couleurs n'ont pas bougé, à la demande de Simon. Mesuré sur les pixels des
vêtements de dix personnes, de face, de trois quarts et de dos : hauts 11 % plus
clairs en moyenne (les tabliers couvrent mieux ; sans eux, 3 %), pantalons 2 %.
Il a reçu le pantalon et les derbys ; veste, chemise, visage et cheveux sont
les siens, au bit près, et `?simon=ancien` n'a pas changé d'un point.

Coût, M4, plan assis, lot 6 contre lot 7 dans la même série : 15,8 ms et
17,2 ms, soit 1,3 ms de plus, dont 0,4 pour l'image des plis. Poids : 2,1 Mo de
plus au premier chargement. `?vetements=anciens`, ou un fichier absent, rend
les anciens vêtements à l'identique (vérifié point par point). Pas vérifié : un
vrai téléphone. Reste : un pli un peu froissé sous l'aisselle quand le bras est
levé, et le bord du tablier qu'une cuisse effleure au plus grand du pas.

### Audit des personnages, lot 8 : les mains (2026-12-24)

Pour tout le monde, Simon compris. Les anciennes étaient d'une seule pièce,
sans ongles, pliées une fois pour toutes.

- **La main** : ongles avec leur reflet, jointures, plis des doigts, lignes de
  la paume, veines et taches sur les mains âgées. Une forme d'homme, une de
  femme, et celle de Simon avec sa propre peau. 2 900 triangles de près, 720 de
  loin.
- **Les doigts** : trois articulations chacun. Ils se posent sur l'objet
  lui-même : la page cherche où chaque doigt touche la table, le clavier, la
  tasse, le livre, la cuisse ou l'autre bras, et l'arrête là.
- **Les gestes** : repos, clavier (un doigt frappe à la fois), tasse, livre et
  page tournée, table, poche, comptoir, plateau, menton, mains dans le dos. La
  barista salue d'un signe de la main quand un client entre.
- **Les poignets** : la main rejoint l'avant-bras sans raccord visible, et les
  manches n'ont plus de peau qui dépasse.

Mesuré par `test/mains.test.js` avec la vraie peau : sur une table, 3 mm d'air
au plus et 1 mm d'enfoncement ; sur une tasse, le pouce et trois à quatre doigts
touchent, 3 mm d'enfoncement au plus (la chair s'écrase d'autant).

Coût, M4, plan assis, lot 7 contre lot 8 : 17,4 ms et 17,5 ms, aucune
différence mesurable. Poids : 171 Ko de plus au premier chargement.
`?mains=anciennes`, ou un fichier absent, rend les anciennes mains. Pas
vérifié : un vrai téléphone. Reste : la télévision et le jeu gardent leurs
mains d'avant.

### Audit des personnages, lot 9 : marche et visages en mouvement (2026-12-24)

Pour toute la salle, le visiteur et les passants ; les visages aussi pour Simon,
dont la moustache, le bouc et les cheveux n'ont pas changé.

- **La marche** : un pied reste où il se pose jusqu'à ce qu'il reparte (talon,
  plante, pointe, chaussure qui se plie). Le bassin passe au-dessus de la jambe
  qui porte et descend entre deux pas, les épaules tournent à l'inverse des
  hanches, chacun a son balancement. On regarde où l'on va avant de partir, on
  démarre, on tourne et on s'arrête en faisant des pas.
- **La main et la hanche** : elle traversait la hanche à chaque pas (signalé par
  Simon). Elle en fait maintenant le tour, d'après les vêtements portés.
- **Les visages** : huit mouvements de plus (nez, paupière du bas, sourcils qui
  se rapprochent, narines, menton, fossettes) avec les plis qui vont avec, et
  les muscles du cou quand la tête tourne. Celui qui parle bouge les lèvres et
  appuie ses mots d'un des quinze gestes ; les autres regardent ses yeux, sa
  bouche, puis ailleurs, acquiescent, sourient. La salle lève les yeux quand
  quelqu'un entre. Simon écoute avec son visage.
- **Ce qui pend** : queue de cheval, cheveux longs, carré, mèches de Simon,
  tabliers, bas des hauts et écharpe suivent avec un léger retard. Le tablier se
  pose sur la cuisse qui se lève.

Corrigé au passage : des dents placées trop haut, invisibles bouche ouverte ;
un masque clair et une bande brune sur certains visages ; l'intérieur de la joue
de Simon, visible au coin de sa bouche quand il parle.

Mesuré par `test/marche.test.js` : le pied d'appui bouge de 0,3 mm au plus
(objectif : 1 cm), la main reste à 12 mm au moins de la hanche ; sans la
correction elle y entrait de 21 mm.

Coût, M4, plan assis, lot 8 contre lot 9 : 17,5 ms et 17,4 ms, aucune
différence mesurable. Pas vérifié : un vrai téléphone. Pas fait : l'essai d'un
mouvement enregistré sur un acteur (point 161), qui demande un téléchargement.

### Audit des personnages, lot 10 : population, rue et mesures (2026-12-24)

Dernier lot de l'audit. Les couleurs des neuf habitués n'ont pas changé.

- **Vingt tenues complètes** pour l'invité, les clients de passage et les
  passants : polo, sweat à capuche, surchemise, manteau, robe, jupe, pantalon
  large et short en plus, avec rayures, carreaux et chevrons. Deux personnes
  visibles n'ont jamais la même tenue, et presque jamais la même coiffure.
- **Des corps et des âges** : quatre carrures, de 19 à 76 ans. L'âge se voit au
  dos, à la taille, aux cheveux et au pas. Cinq démarches : normale, pressée,
  flâneuse, âgée, chargée.
- **Des affaires** : montres, bagues, boucles d'oreilles, lunettes, casquette,
  bonnet, téléphone, cabas, sac à dos, sac en papier. Un manteau et un cartable
  attendent au comptoir.
- **Les habitués** : surchemise ouverte pour le jeune collègue, lunettes pour le
  télétravailleur et l'habituée du matin, pantalon de travail et grosses bottes
  pour le livreur. Une fiche par personne est proposée à Simon.
- **La rue** : les passants ont une ombre au sol et sur le mur du café, dans le
  sens du soleil.
- **La télévision** : la présentatrice a un vrai visage, un vrai col et une
  lumière plus douce ; l'homme volant a une tête.

Chargement en trois temps : Simon, les habitués, puis la rue une personne à la
fois. `tenues.bin` (2,0 Mo) ne part qu'ensuite ; s'il manque, chacun garde les
vêtements du lot 7. Un changement de tenue se fait en deux images au lieu d'une.

Mesuré sur ce Mac (M4, 2400 × 1350, plan sur le comptoir, tout le monde), chaque
image comparée à la même sans les gens : 1,6 ms au lot 1, 6,0 au lot 9, 4,7 au
lot 10. L'objectif de l'audit (1,5 ms de plus que le lot 1) **n'est pas tenu : il
y a 3,1 ms de plus**. Aucun bloc ne domine : même sans aucune lumière, le tissu ne
rendrait qu'environ 1 ms. Aller plus loin enlèverait de l'image. Téléphone :
45 Mo de textures pour les gens, contre 21 au lot 1 et 49 au lot 9 (plafond de
l'audit : 25 de plus, tenu).

`test/population.test.js` tire quelques milliers de personnes et vérifie les
tenues, les âges, les couleurs et le poids. Pas vérifié : un vrai téléphone. Pas
fait : un corps de femme distinct (point 177) et le mouvement enregistré (point
161), qui demandent un téléchargement ; la laisse et le parapluie des passants.

### Pieds, demi-tours et caméra (2026-12-24)

Trois défauts relevés par Simon sur la version en ligne, en jouant aux flèches.

- **Pieds trop grands.** Une chaussure faisait 32 cm sur 14 pour quelqu'un
  de 1,75 m. Elle fait 28 sur 11, pour tout le monde, Simon compris ; la cheville
  ne bouge pas.
- **Jambes qui se croisent.** Il tournait plus vite que ses pieds : de gauche à
  droite, un pied restait loin derrière et le bassin descendait le chercher,
  jusqu'au grand écart. Un demi-tour se fait maintenant du côté du pied arrière,
  sur les deux semelles ; un autre virage attend un pas ; le talon se lève au
  lieu que le bassin plonge. Contre une chaise, il s'arrête au lieu de marcher sur
  place, penché en arrière.
- **Caméra folle.** Elle tournait sans fin quand il marchait vers elle : voir « La
  caméra est une vraie caméra de jeu ».

Mesuré, mêmes touches avant et après (gauche/droite toutes les 0,5 s, 60 images
par seconde) : pieds croisés de 57 % des images à moins de 1 %, bassin de 33 cm
plus bas à 6. « En arrière » tenu quatre secondes au milieu de la salle : la
caméra tournait de 950°, elle fait une seule fois le tour qu'il faut quand
elle touche la vitrine. Un demi-tour prend environ 0,1 s de plus. Tests :
`test/marche.test.js`, `test/camera.test.js` (nouveau) ;
`tools/vues/visite.js` rejoue les touches. Pas vérifié : un vrai téléphone.

### Personne devant l'objectif (2026-12-24, audit du dialogue, lot 1)

Simon : « dans ces scènes-là on ne voit pas d'autres personnages passer devant le
champ de la caméra ». La caméra de l'entretien est à 50 cm de deux chaises de la
table du fond : chaque client qui s'y asseyait passait devant, et le serveur aussi.

- **Un couloir de vue** va de l'objectif aux deux visages. Une chaise dont le trajet
  le coupe est fermée dès que le visiteur approche (3,5 m) : pas de client, pas de
  café à y porter. Celui qui était en route fait demi-tour ou prend l'autre table ;
  celui qui y est déjà, hors cadre, attend que le visiteur se lève.
- **Personne ne fixe l'objectif** tant que le visiteur est à table.
- **Pendant que Simon parle**, l'homme au portable ne s'étire plus, le trio fait des
  gestes deux fois plus petits et rit après, le livreur attend dehors, la
  course-poursuite attend un silence, un seul passant à la fois est à la fenêtre, la
  télévision baisse d'un cinquième et ne passe pas la publicité.
- **La lectrice** change de tabouret pendant qu'on marche vers la table.
- **La chaise libre** de la table de Simon est poussée de 20 cm dessous.
- **Un défaut corrigé au passage** : le serveur restait jusqu'à douze secondes devant
  une table au lieu d'une et demie. Deux minuteries portaient le même nom depuis le
  lot 2 de l'audit des personnages.

Mesuré sur 40 minutes simulées à table, plan actuel : 165 s avec quelqu'un devant,
maintenant 0. Sur 60 arrivées à la table : 59 s, maintenant 0. Les six cadres essayés
pour la suite sont à 0 aussi, sauf « deux » : jusqu'à 1 s en 40 minutes, le serveur
qui contourne un client frôle l'objectif. Ce cadre a été reculé au lot 2. Tests : `test/champ.test.js` (nouveau) ;
`tools/vues/champ.js` rejoue les quarante minutes. Pas vérifié : un vrai téléphone.

### Un premier vrai échange, sur les langues (2026-12-24, audit du dialogue, lot 2)

Simon : « à chaque fois qu'on clique sur une question on voit les deux personnages
discuter ensemble ». Un seul sujet pour juger, « Languages » (les autres : lot 3, plus bas).

- **Le bouton est une phrase du visiteur** (« So, which languages do you actually work
  in? »), le mot du CV reste en petit à droite. Au clic, la phrase quitte le menu et
  devient son sous-titre ; il la dit, avec la bouche et la main ; Simon écoute, répond,
  est relancé, réfléchit avant le néerlandais. Six répliques, 38 secondes.
- **Le texte de Simon ne change pas** : son enregistrement est coupé en trois dans ses
  propres pauses, sans réencodage.
- **Trois cadres fixes** (`duo`, `overV`, `overS`), les deux personnes dans chacun, coupes
  franches, aucun zoom. On choisit sa question dans le cadre à deux, menu en bas.
- **Les silences sont écrits** dans le script (`SCENES`) et tenus : 0,35 s avant une
  réponse facile, 0,9 s avant la difficile, 0,8 s à la fin avant le retour du menu.
- **Son coupé**, le nom devant le sous-titre et sa place à l'écran disent qui parle.
- **La table** : le visiteur est 8 cm plus près, avant-bras posés, sa tasse à portée de
  main ; la carafe et le stylo ont changé de place.
- **Un défaut corrigé au passage** : une piste pouvait se terminer deux fois et faire
  sauter la suivante, dans les monologues aussi.
- `?solo` rend l'ancien entretien, pour comparer.

Mesuré, scène jouée en vrai : écart avec les silences écrits de 0 à 8 ms (Chrome) ;
40 minutes simulées et 24 arrivées, 0 s avec quelqu'un devant dans les quatre cadres ;
image de 13,3 à 16,4 ms selon le cadre, 14,9 à 15,5 pour le lot 1. WebKit joue les six
répliques après un seul clic. Téléphone tenu droit et mouvement réduit : même échange,
cadre de l'entretien. Tests : `test/scene.test.js` (nouveau) ; `tools/vues/scene.mjs`
rejoue la scène.

**Les voix du visiteur** (2026-12-25) : une femme et un homme, faites par Kokoro comme
celle de Simon mais avec d'autres voix (`bf_emma`, `bm_daniel`), au même niveau à
l'oreille (écart d'un demi-décibel). Les deux questions courtes, « And Dutch? » et
« Ten years? », descendaient comme des affirmations : leur mélodie a été relevée. Un
vrai silence d'un tiers de seconde sépare les deux phrases d'une même réplique. **Les
sous-titres** comptent maintenant le souffle de chaque point : dans l'échange, la
deuxième phrase s'affichait jusqu'à une demi-seconde trop tôt, elle est à moins de
0,2 s ; dans les monologues, l'écart moyen passe de 0,48 à 0,44 s.

Pas vérifié : un vrai téléphone. Connu : dans le cadre à deux,
la tête du client du bar est juste à côté de celle de Simon.

### Tous les sujets à deux, avec de l'humour (2026-12-25, audit du dialogue, lot 3)

Simon : « propose les dialogues sur bases de ce que tu connais en ajoutant de l'humour
et ajuste la caméra en fonction de qui parle ».

- **Dix échanges au lieu de neuf monologues et un au revoir** : quatre ou cinq questions
  du visiteur, dont une qui dérange, et une question de Simon à la fin. De 38 à 63
  secondes, contre 27 à 191 pour les monologues. La réponse du visiteur est tirée parmi
  trois et change la fois suivante ; la laisser choisir est le lot 6.
- **L'humour part du vrai** : le croissant décoratif, le café qu'on ne peut pas boire, la
  chaise « version one », les étages « in the backlog ». Aucun événement inventé.
- **La caméra montre toujours celui qui parle**, et se tourne vers lui dans le silence,
  0,25 s après le dernier mot de l'autre. Deux cadres en plus, `soloV` et `soloS` : une
  personne, à mi-corps. Le téléphone tenu droit a maintenant la caméra qui suit, une
  personne à la fois ; le mouvement réduit garde le cadre de l'entretien.
- **Le poste chez Degroof Petercam est au passé** dans la voix. Le CV et le panneau du
  mur ont suivi le 2026-12-26 : poste terminé, Simon est product owner du CRM chez
  Nagelmackers. Le PDF se refait avec `python3 tools/cv/cv.py`, à partir de `const CV`.
- **Les textes et les voix sont liés** : `test/talk-lines.json` dit quel texte est dans
  quel fichier, et `test/scene.test.js` refuse une réplique changée sans sa voix.
- **Le menu à dix sujets** : ce qui a été entendu redevient un mot, sinon la liste
  couvrait la table et les trois derniers passaient sous les liens sur un téléphone.
- **Un défaut corrigé** : cliquer « Why banking », qui se trouve devant la veste de Simon
  dans le menu en bande, lançait « Off the clock », la réponse au clic sur Simon.

- **Un retard corrigé dans WebKit** (Safari, DuckDuckGo sur Mac, tous les iPhone) : chaque
  voix sortait 0,6 s après la bouche. Un silence écrit 0,35 s durait 1 s. Les répliques
  sont maintenant décodées en mémoire et partent à l'instant voulu (`Take`).

Mesuré, chaque sujet joué en vrai dans Chrome : écart avec les silences écrits de 0 à
21 ms, plan le plus court 1,1 s, 40 minutes simulées et 24 arrivées sans personne devant
dans les six cadres. WebKit : silences entendus à 0,12 s près au pire. Pas vérifié : un
vrai téléphone, l'avis d'une oreille humaine.

### La conversation répond au visiteur (2026-12-26, audit du dialogue, lots 4 à 8)

- **Voix (lot 4).** 226 répliques, dites plus vite ou plus lentement selon l'intention. Le
  début de chaque phrase est mesuré dans le fichier : sous-titre, visage et mains y sont
  calés (de 0 à 20 ms). Chacun vient un peu de son côté, et celui qui écoute murmure.
- **Jeu (lot 5).** Sept gestes accrochés à un mot, quatre expressions de plus, un regard
  sur le CV quand on en parle, une ligne du CV qui s'éclaire. Celui qui écoute réagit
  avant la fin de la phrase.
- **Choix (lot 6).** L'accueil est un échange ; ce qui amène le visiteur règle l'ordre des
  questions. Trois au plus à l'écran, avec la suite du sujet en premier. Trois réponses
  possibles quand Simon demande quelque chose ; sans réponse, le personnage choisit après
  7 s. « Next », « Stop », « You were saying? ». Simon remarque une hésitation, un départ,
  un retour. La conversation peut se relire (« What was said »). Rien de tout cela n'est
  envoyé : la mémoire est celle de l'onglet.
- **Cadres et lumière (lot 7).** Un visage foncé se lisait mal devant la vitrine : son
  renvoi de lumière monte un peu dans ses plans. Un premier réglage, plus fort, éclaircissait
  la peau elle-même ; il a été écarté. Un échange se termine sur le plan à deux, où les
  questions reviennent.
- **Téléphone et confort (lot 8).** Sans le son, la question reste au-dessus de la réponse
  et un silence s'écrit « … ». Animations réduites : le plan à deux, sans une coupe. Un
  bouton qui vient d'apparaître refuse l'appui pendant 0,28 s.

Écarté, et pourquoi : boire le café ou manger le croissant (le texte dit qu'ils sont
décoratifs), le stylo, l'écho de la salle, une version courte de chaque sujet, une voix
pour réagir à « Stop » (un regard suffit). Les compteurs de Jarvis ne connaissent pas
encore les nouvelles questions. Pas vérifié : un vrai téléphone, une oreille humaine.

### Le visage suit la parole (2026-10-01)

Jusqu'ici la voix ne bougeait qu'une chose : une mâchoire, à proportion du
volume de l'enregistrement. Désormais c'est **la phrase** — et la voix qui la
dit, quand il y en a une — qui conduit tout le visage. Le module s'appelle
`FACE` (section « FACE DIRECTION » d'`index.html`) : un **performer** par
visage qui parle — Simon, la présentatrice de HENRY TV, le PDG sur son mur.
Chaque image, il transforme la ligne en une **pose** (un nombre par paramètre :
`jaw round wide press lowerUp upperUp · cornerL/R browL/R furrow cheek squint ·
gazeX/Y headX/Y/Z`, plus la paupière `lid` qui en découle), en trois couches
additionnées, chacune à sa vitesse :

- **L'affect — par phrase.** Chaque phrase est classée par ce qu'elle dit
  (`LEX`, un lexique pondéré : accueil, enthousiasme, question/analyse,
  explication, annonce, humour, inquiétude ; une phrase longue sans indice est
  *attentive*, une courte *professionnelle*) et reçoit la pose correspondante
  d'`EXPR`, secouée de ±14 % pour que deux phrases ne portent jamais le même
  visage, fondue en ≈0,3 s et relâchée en ≈0,8 s — un sourire arrive plus vite
  qu'il ne part. L'intention seconde teinte la première. Le visage de repos de
  la personne (`base` : le sourire facile de Simon, le neutre professionnel de
  la présentatrice) transparaît à chaque instant.
- **La parole — par phonème.** Le texte est lu en visèmes par règles
  (`wordVisemes` : les digrammes d'abord — *th sh ch ph wh oo ou ee ai oa oi
  igh* — puis lettre à lettre ; `VIS` fait correspondre 14 formes aux
  curseurs de la bouche), chacun avec une durée, les pauses sur la
  ponctuation. Avec un enregistrement, l'enveloppe et le spectre de la voix
  (quatre bandes sur l'`AnalyserNode` déjà câblé) décident **de l'ouverture et
  du moment** — la bouche reste donc toujours synchrone — et le texte décide
  **de la forme** : arrondie sur *oo*, fermée sur *m b p*, dents sur la lèvre
  pour *f v*, une sifflante resserre et découvre les dents. Enregistrement et
  script dérivent à chaque respiration : chaque attaque après une vraie pause
  ramène le curseur du texte vers la pause la plus proche du script
  (`realign`, ±1 s au plus). Sans enregistrement — voix du navigateur, ou la
  télé — les visèmes tournent sur une horloge calibrée sur les quinze mp3
  (`RATE` 8,6 unités/s), et les événements `boundary` de la voix du
  navigateur marquent le mot en cours. Sur les mots accentués
  (`pickEmphasis` : après un intensif, les nombres, les MAJUSCULES, le dernier
  mot plein avant une pause — un sur trois au plus) la tête et les sourcils
  **battent la mesure** (`BEATS` : hochement, éclair de sourcils, inclinaison,
  avancée, dénégation — choisis selon le sens de la phrase, jamais deux fois
  le même de suite) ; une phrase qui réfléchit regarde ailleurs, en haut et
  de côté, et revient avec un clignement.
- **Le micro — toujours.** Clignements toutes les ≈3,4 s en parlant / 4,6 s
  en écoutant, fermeture en 70 ms, ouverture en 130, un double de temps en
  temps, un sur beaucoup de fins de phrase ; saccades entre les yeux de
  l'interlocuteur ; une lente dérive de la tête et des sourcils (`fbm1`) ; un
  petit hochement « je vous écoute » toutes les dix secondes environ.

La pose atteint le corps par trois adaptateurs. **La peau bouge dans le vertex
shader** (`FACE_VERT` dans `realShader`) : la tête n'a ni os de mâchoire ni
blend shapes, la déformation se fait donc dans l'espace de repos, avant le
skinning, là où vivent la peinture et les poids. `dressGeometry` calcule deux
attributs depuis la tête de base et les repères mêmes de paintFace — `faceW`
(mâchoire, lèvre supérieure, lèvre inférieure, « pas de visage ») et `faceX`
(signés par côté : commissure, sourcil interne, sourcil externe, joue). La
mâchoire est une charnière sous l'oreille : la mandibule tourne (7,5° pour un
« ah » plein), la lèvre inférieure descend plus que le menton, comme en vrai.
Les curseurs sont trois uniforms `vec4` sur le matériau de chaque personne
(`uFaceA/B/C`, écrits par `applyRig`). **La cavité** (`applyMouth`) garde son
bord haut sur la ligne des lèvres et son bord bas sur la lèvre que la
charnière a descendue ; les dents gardent leur hauteur et n'apparaissent que
quand il y a la place. **Les yeux** (`applyEyes`) prennent la paupière
(clignement + plissement de l'expression ; −0,08 = yeux écarquillés) et les
décalages du regard sur les groupes d'yeux. Les articulations tête/cou restent
à l'appelant : le `mapSimon` de Simon et la boucle d'animation (sa logique de
regard vers le visiteur est intacte ; le performer ajoute ses hochements,
tours et inclinaisons par-dessus), le `tvRender` de la télé.

La présentatrice **lit la dépêche** — le titre, puis le chapeau (`tvLine`) —
sur l'horloge du segment (`src.at`) : la sanction se lit avec inquiétude,
l'émission du soir avec un sourire ; elle baisse les yeux sur ses notes les
0,8 dernières secondes de chaque sujet. Le PDG dit sa déclaration
(`TV_CEO_LINE`) pendant le sien. Choisir une section fait acquiescer Simon
(`react("acknowledge")`, sourcils levés et hochement) avant la ligne.

**Étendre.** Une émotion = une ligne dans `EXPR` (et une dans `LEX` si le
texte doit la trouver ; `FACE.define(nom, pose, regex, poids)` fait les deux) ;
un battement = une entrée dans `BEATS` ; un nouveau visage parlant = `new
FACE.Performer(id, {base, motion, expr})` plus les trois `apply*`.
`performer.force(pose)` tient une pose à la main pour le réglage et les
captures. Sous `prefers-reduced-motion`, la tête et les regards ailleurs sont
coupés (`motion` 0) ; les lèvres et les clignements restent, sinon l'homme ne
parle pas.

## 6 ter. La rue (2026-09-28)

Le dehors lisait comme un écran, pour trois raisons, toutes supprimées :

- **le plan lointain de la caméra était à 25 m** : la rue et tout ce qui
  suivait n'étaient jamais dessinés, et le ciel (des hex bruts lus comme
  linéaires, donc presque blancs) bouchait le trou. `camera.far` passe à 450 ;
  le ciel est un vrai dégradé linéaire, avec le halo du soleil et une couche
  de cumulus qui dérive et se fond dans la brume à l'horizon ;
- **la baie ouest donnait sur une plaque peinte** à 65 cm de la vitre. Elle
  donne maintenant sur une vraie rue à 30 km/h — trottoir, potelets, deux
  jeunes platanes, voitures garées des deux côtés, passage piéton, panneaux —
  et, à 24 m, une rangée de façades bruxelloises : **BIG FOUR**, **NdaBank
  Private Wealth**, une maison de maître blanche, une boulangerie, **HENRY
  Investment Bank**, coupée par une rue transversale, les tours au-delà ;
- **le parking était dans une clairière.** Forêt, glissière et herbe sont
  retirées au chargement (`HIDE`) ; en face, une seconde rangée de maisons
  (une pharmacie et sa croix verte, une brasserie…), et deux îlots ferment
  les côtés du parking.

Comment c'est fait (bloc `THE STREET` d'`index.html`) : **un seul shader
peint toutes les façades** (travées, appuis, châssis et petits bois, rideaux,
briques ou joints de pierre qui s'effacent par axe avant d'aliaser, suie,
vitrines, murs-rideaux, fenêtres allumées la nuit) à partir de huit nombres
par bâtiment — une quarantaine de bâtiments en un seul appel de rendu ; la
rue a **son propre soleil et sa propre brume**, injectés dans ses matériaux
(`streetInject()`) plutôt qu'une lumière de scène qui aurait rééclairé la
salle ; les **voitures sont lissées** à partir d'une silhouette, d'un plan et
d'un « tumblehome » (vernis, vitres teintées, jantes, joints de portes,
plaques belges, ombre de contact) ; les arbres sont des **platanes** à
l'écorce marbrée ; la **profondeur de champ** adoucit ce qui est loin derrière
la vitre ; les camionnettes gardent les caisses du modèle (le livreur est
calé sur leurs portes) et gagnent pare-chocs marchepied, plaques, bavettes,
châssis, baguettes, rails de toit et rétroviseurs. Depuis le 2026-09-29,
tout ce qui est devant la caisse est une **vraie cabine de fourgon**
(pare-brise incliné, capot court, portière vitrée, calandre, pare-chocs
enveloppant, optiques), sur roues arrière jumelées, avec carénage de toit,
passages de roue découpés dans la jupe de la caisse, montants et rail en
alu, et la quincaillerie des portes arrière (charnières, barres de
fermeture, poignée, joint) — qui pivote avec les battants du van ICE CUBE.

**Le menu** est agrandi (2,75 × 1,12 m, de la tête de Simon à l'horloge, de
la machine à 10 cm sous le soffite), en trois colonnes, avec sa propre
applique : il est éclairé comme la salle au lieu de briller tout seul.

**L'homme volant est un homme** : construit par la chaîne des vrais
personnages, 1,88 m, la combinaison peinte au pixel sur le vrai corps, une
cape en tissu qui flotte d'autant plus qu'il va vite, éclairé par le soleil de
la rue. Il survole la rue ouest à trois ou quatre mètres, passe derrière les
jeunes platanes du trottoir, s'arrête au milieu de la rue là où le plan
principal voit à travers la baie, regarde dedans pendant que le comptoir le
regarde, et repart ; son ombre traverse la chaussée. Son point d'arrêt est
**mesuré** : des rayons lancés depuis le plan principal vers treize de ses
articulations, sur une grille de positions — à l'ancien arrêt, un montant de
la baie le coupait en deux ; à x −10,2 / z −12,5 rien ne le masque.

**La course-poursuite** (Simon, 2026-10-05 : « un mec qui fait un wheeling en
moto suivi d'une voiture de police avec des gyrophares »). Toutes les deux à
trois minutes — la première 25 à 40 s après qu'on s'est assis — une roadster
orange descend la rue ouest sur sa roue arrière à ~55 km/h, nez levé de 25 à
35° autour du point de contact arrière, la roue avant ne retouchant le sol
qu'une fois, là où la chaise ne voit pas — et devant le café elle freine
jusqu'à rouler au pas (15 km/h voie lointaine, 13 voie proche), wheeling lent
tenu un peu plus haut, passe devant la baie puis repart pleine charge ; le pilote est un vrai corps
(blouson de cuir noir, jean, casque intégral blanc), assis en arrière, bras
tendus vers le guidon. Une break de police bruxelloise suit à 1,7–2,3 s, sur le même profil de
vitesse (elle ne peut jamais la rattraper, et au pas son nez reste à une
longueur de voiture de la moto) :
blanche, damier bleu et jaune fluo, POLICE sur les portes avant et POLITIE à
l'arrière, deux gyrophares bleus sur une barre de toit dont les réflecteurs
tournent à 2,5 tours/s, en opposition de phase — chaque dôme s'allume du côté
où regarde son réflecteur et flashe quand le faisceau passe sur nous, un
faisceau bleu tourne dans l'air (discret de jour, spectaculaire la nuit) et
une bande bleue balaie façades, voitures garées et chaussée — une lumière
injectée dans les seuls matériaux de la rue (`STREET.beacon`), jamais une
lumière three.js : la salle n'est pas rééclairée. Sens alterné, sans aucun
son, rien n'est dessiné entre deux passages ; `?chase` en lance une tout de
suite et les enchaîne (`=far` / `=near` pour une seule voie). Depuis la
chaise, la baie ne montre la chaussée que par une fente entre un montant et
la lectrice sur son tabouret : la berline noire garée (z −9,4 → −19,4) et le
jeune platane sud (z −7,2 → −9,6, désormais derrière l'angle du mur de fond)
la bouchaient ; l'arrêt de Superman est revérifié (18 rayons sur 18 dégagés).
La lectrice était la troisième (Simon, 2026-10-06 : « déplacer la cliente qui
lit au bar lorsque le user est assis ») : pendant qu'on marche vers la
table (depuis le 2026-12-24 ; deux secondes après, avant), elle ferme son livre, descend, longe le bar de deux tabourets jusqu'au
tabouret 8 et se rassied — pour le reste de la visite ; une visite reprise la
trouve déjà là. La chaussée vue de la chaise passe de 137 à 187 px sur
1440x900 (121 → 165 en 1280x800, 259 → 320 en 1920x1080) : c'est tout ce
que la baie offre, le montant et l'angle du mur de fond la bornent désormais.
Soit 7,6 m de voie lointaine et 6,2 de voie proche — une demi-seconde à
55 km/h. D'où le passage au pas (Simon, 2026-10-11) : depuis la chaise, en
1440x900, la moto reste 1,8 s à l'écran et la voiture 3,2 s dans chaque voie
(0,42–0,49 / 0,75–0,88 s à 55 km/h constants) ; 1280x800 pareil (voiture
voie proche 3,0 s), 1920x1080 2,2–2,4 / 3,4 s — mesuré sur des images
rendues, les deux véhicules peints d'une couleur clé. Les roues
tournent selon la distance parcourue (aucun patinage) ; les gyrophares
gardent leurs 2,5 tours/s quelle que soit la vitesse. Audit : son allée passe entre le tabouret 7
(,526) et le visiteur assis (,540), aucune paire sous ,52 sur 2 × 600 s de
scène, le pilote garde ,8 de son nouveau tabouret et assied toujours 506
départs sur 506.
Le plan assis en portrait ne cadre pas la baie : sur un téléphone debout, la
poursuite se voit en marchant, pas depuis la chaise. Coût pendant un passage :
+10 draw calls, +31 k triangles ; zéro entre deux.

**Le jukebox** porte un bandeau LED ambre sous son fronton : « PICK A RECORD »
(les mots du juke-box, pas ceux du joueur — le « cliquer » est dans la
bulle d'aide de l'interface) clignote tant qu'il est au repos, et
« NOW PLAYING » s'affiche fixe une fois la musique lancée (fixe aussi sous
mouvement réduit). Une guirlande de 27 ampoules fait le tour de l'arche et
descend les montants : chenillard de fête foraine au repos (une sur quatre
allumée, qui court), double éclat de toute la guirlande et du néon toutes les
6,5 s, respiration au rythme du morceau pendant la lecture.

**Le menu se lit depuis la chaise** (7,6 m) : les huit cafés de Simon en deux
colonnes, 54 px sur 832 (7,3 cm au mur), chaque blague sur une ligne, la
boulangerie sur une seule ligne dessous, sans pointillés ; un clic l'ouvre en
grand comme la plaque et les journaux.

**Jamais deux fois la même tenue** : le casting tient en dix couleurs écartées
d'au moins ΔE 16 telles qu'affichées ; le portant des figurants n'en partage
aucune ; chaque tirage (passant, clients de la vitre, invité) prend une couleur
à au moins ΔE 12 de tout ce que portent les autres (`pickDistinct()`). Le
serveur passe en chemise noire et long tablier blanc.

**Les visages de loin** : la version allégée des corps (au-delà de 6 m, donc
la plupart des personnages dans le plan principal) garde désormais la tête
et le cou exactement comme de près. Décimée sans symétrie, elle sortait une
joue plus large que l'autre, et un visage asymétrique se lit comme un visage
décalé. L'avion est un vrai
avion, 330 m plus loin et 110 m plus haut.

Coût mesuré : +13 appels de rendu, +31 % de triangles sur ordinateur, +19 %
sur téléphone (les trottoirs lointains y perdent leurs voitures).

## 7. Déploiement

```
git push  →  tests, construction, budget  →  GitHub Pages  →  ndashiz.be/virtualcoffee/
             (.github/workflows/pages.yml, ~2 min, puis ~10 min de cache Cloudflare)
```

Un test rouge ou une page trop lourde arrête la publication : le site reste comme il était.
La source de Pages doit être « GitHub Actions » dans les réglages du dépôt.

**Vitesse (28 décembre 2026).** Un ordinateur qui a déjà vu le café garde les programmes
compilés, et ment sur le temps d'arrivée. Une première visite prenait 20 s dans Chrome et 24 s
dans WebKit ; elle en prend 7 et 8. Un retour passe de 5,7 à 3,4 s et de 7,8 à 4,6 s.
`node tools/perf/visite.mjs --tout` le mesure sur les deux moteurs, première visite comprise, et
échoue si c'est plus lent que les limites notées dans le fichier.

Pas de serveur à redémarrer. Le VPS ne répond qu'à une question (ouvert ou
fermé ?) ; le CV lui-même ne dépend jamais d'une machine personnelle.

En local :

```bash
npx serve -l 4321 .
```

## 8. État et suite

**En prod** : tout ce qui précède — décor `cafe.obj.txt`, personnages en vrais
corps skinnés (`people.bin` ; capsules en repli, `person.obj` débranché),
grade `atelier`, entrée
**pilotable aux flèches** avec caméra à la troisième personne et balise sur la
chaise (ou au clic sur le sol ; l'entretien démarre à l'entrée dans l'anneau),
plan large fixe une fois assis, mute mémorisé, et un vrai contact visuel entre
Simon et son invité.

**Bloqué — Sophia à la caisse** : le package Renderpeople téléchargé
(`41-rp_sophia_animated_003_idling_ue4`) est la variante **UE4** : son FBX ne
contient que l'animation (1 047 courbes, zéro géométrie — vérifié dans le
binaire), le mesh est enfermé dans `rp_sophia_rigged_003_ue4.uasset`,
inexploitable hors Unreal. Il faut re-télécharger le même produit en variante
**FBX standard** (3ds Max/Maya/C4D/Blender) ou OBJ — le pipeline (pose d'idle
figée via Blender headless, décimation, quantification, placement caisse à
(-1.11, 0, -4.33) face +z) est prêt dans `preprocess_person_obj.py` et la
session sait le rejouer. Côté budget, le passage au `.txt` compressé a rendu de
l'air : le décor coûte ~980 Ko sur le fil au lieu de 1,35 Mo, et les étiquettes
376 Ko — la page reste sous le plafond de 8 Mo malgré un modèle trois fois plus
lourd. Prévoir tout de même dif en 768 px et ~12 k triangles.

**Sur la table, non fait** :
- l'ambiance sonore (murmure de salle, babil des conversations, sifflement du
  percolateur) : faite en phase 4, puis **retirée de la page à la demande de
  Simon le 2026-09-30** (« je ne veux plus de bruit de fond ») — ne pas la
  remettre sans lui demander ;
- les cheveux longs (la lectrice) tombent encore comme une capuche, et les
  coupes restent des coques pleines : des mèches à bord alpha feraient mieux ;
- **la fenêtre côté rue est faite** (parking, van, lisière d'arbres derrière la
  devanture), **la fenêtre du mur gauche non** : elle garde le dégradé de ville
  peint. La carte livrait bien une forêt de ce côté-là, élaguée à la demande —
  seuls les arbres côté parking sont embarqués.

**Documents de travail** (non publiés, dans le dossier du projet) :
- `ART_DIRECTION_GTA5.md` — la revue de direction artistique complète ;
- `BRIEF_IA_3D.md` — le brief d'implémentation exhaustif (5 000 lignes) ;
- `preprocess_cafe_glb.py` — **le** prétraitement du décor : lit
  `~/Downloads/cafe.glb` (l'export glTF-binaire de l'outil de mise en scène,
  18,3 Mo, 414 k triangles), aplatit l'arbre de nœuds en monde (1 940 des
  3 789 nœuds portent une rotation ou une échelle : matrice 4×4 complète,
  normales par l'inverse-transposée), élague, re-met T1 en scène, quantifie,
  déduplique et sort `cafe.obj.txt` + les PNG de `tex/`. À relancer à chaque
  réexport ; les ancres monde qu'il imprime sont celles du code de scène.
  Ce qu'il jette, et pourquoi :
  - `moi_au_comptoir` et `moi_assis_table_haute` (90 k triangles) — deux Simon
    cuits en dur, alors que la scène en anime déjà un et pilote tout un cast ;
  - la forêt hors du **cône de la devanture** (229 k triangles sur 280 k) : un
    cône depuis la table de Simon vers les deux montants de la porte, élargi
    ×1,6 pour le débattement de la caméra, borné à 50 m. Ne restent que les
    arbres côté parking, ceux qu'on peut réellement voir ;
- `preprocess_cafe_obj.py` — **périmé**, gardé pour mémoire : il lisait l'ancien
  export Wavefront. L'outil exporte désormais du glTF ;
- `preprocess_person_obj.py` — la découpe qui a produit `person.obj` depuis la
  FinalBaseMesh (`~/Downloads/fdx54mtvuz28-FinalBaseMesh.rar`). Étape amont :
  décimation à ~10 k tris dans Blender headless (importer l'OBJ, TRIANGULATE
  puis DECIMATE, exporter `person_dec.obj` — cinq lignes de bpy). Le script
  détecte entrejambe/cou/axes de bras, affecte les faces par région, et sort
  chaque segment dans le repère local de son articulation (`HUMAN_PARTS` dans
  index.html liste le mapping articulation → segment → slot).

---

*three.js — MIT · Space Grotesk, Inter, Caveat — SIL OFL 1.1 · Voix : Simon
Goffin · Construit en vanilla JS avec une assistance IA, ce qui est un peu le
sujet de la page.*
