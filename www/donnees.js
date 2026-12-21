// Vocabulaire facile, rangé par thème : [français, polonais]
const THEMES = [
  { id: 'bases', nom: 'Les bases', couleur: '#C8102E', icone: '👋', mots: [
    ['Bonjour', 'Dzień dobry'], ['Salut', 'Cześć'], ['Bonsoir', 'Dobry wieczór'], ['Au revoir', 'Do widzenia'],
    ['Merci', 'Dziękuję'], ["S'il vous plaît", 'Proszę'], ['Oui', 'Tak'], ['Non', 'Nie'],
    ['Pardon', 'Przepraszam'], ['Bonne nuit', 'Dobranoc'], ['Comment ça va ?', 'Jak się masz?'], ['Ça va bien', 'Dobrze'] ] },
  { id: 'chiffres', nom: 'Les chiffres', couleur: '#2F6FDB', icone: '🔢', mots: [
    ['un', 'jeden'], ['deux', 'dwa'], ['trois', 'trzy'], ['quatre', 'cztery'], ['cinq', 'pięć'],
    ['six', 'sześć'], ['sept', 'siedem'], ['huit', 'osiem'], ['neuf', 'dziewięć'], ['dix', 'dziesięć'] ] },
  { id: 'famille', nom: 'La famille', couleur: '#D9771E', icone: '👪', mots: [
    ['la mère', 'matka'], ['le père', 'ojciec'], ['maman', 'mama'], ['papa', 'tata'], ['le frère', 'brat'],
    ['la sœur', 'siostra'], ['le fils', 'syn'], ['la fille', 'córka'], ['le mari', 'mąż'], ["l'épouse", 'żona'],
    ['la grand-mère', 'babcia'], ['le grand-père', 'dziadek'], ["l'enfant", 'dziecko'], ['la famille', 'rodzina'] ] },
  { id: 'manger', nom: 'Manger et boire', couleur: '#1F8A5B', icone: '🥖', mots: [
    ['le pain', 'chleb'], ["l'eau", 'woda'], ['le café', 'kawa'], ['le thé', 'herbata'], ['le lait', 'mleko'],
    ['le fromage', 'ser'], ['la pomme', 'jabłko'], ['la soupe', 'zupa'], ['la viande', 'mięso'],
    ['le poisson', 'ryba'], ['la bière', 'piwo'], ['le vin', 'wino'] ] },
  { id: 'maison', nom: 'La maison', couleur: '#8A4FBF', icone: '🏡', mots: [
    ['la maison', 'dom'], ['la porte', 'drzwi'], ['la fenêtre', 'okno'], ['la table', 'stół'], ['la chaise', 'krzesło'],
    ['le lit', 'łóżko'], ['la cuisine', 'kuchnia'], ['la clé', 'klucz'], ['le livre', 'książka'], ['le téléphone', 'telefon'] ] },
  { id: 'couleurs', nom: 'Les couleurs', couleur: '#E0A100', icone: '🎨', mots: [
    ['rouge', 'czerwony'], ['blanc', 'biały'], ['noir', 'czarny'], ['bleu', 'niebieski'], ['vert', 'zielony'],
    ['jaune', 'żółty'], ['gris', 'szary'], ['rose', 'różowy'], ['marron', 'brązowy'], ['orange', 'pomarańczowy'] ] },
  { id: 'verbes', nom: 'Je…', couleur: '#0E8A8A', icone: '🙋', mots: [
    ['je suis', 'jestem'], ["j'ai", 'mam'], ['je veux', 'chcę'], ["j'aime", 'lubię'], ['je parle', 'mówię'],
    ['je comprends', 'rozumiem'], ['je ne comprends pas', 'nie rozumiem'], ['je mange', 'jem'], ['je bois', 'piję'],
    ['je vais (à pied)', 'idę'], ["j'habite", 'mieszkam'], ["je m'appelle", 'nazywam się'] ] },
  { id: 'petits', nom: 'Petits mots', couleur: '#5B6B7F', icone: '🧩', mots: [
    ['je, moi', 'ja'], ['tu', 'ty'], ['il', 'on'], ['elle', 'ona'], ['nous', 'my'], ['et', 'i'], ['aussi', 'też'],
    ['très', 'bardzo'], ['bon', 'dobry'], ['beaucoup', 'dużo'], ['ici', 'tutaj'], ['où', 'gdzie'], ['quoi', 'co'],
    ["aujourd'hui", 'dzisiaj'], ['demain', 'jutro'] ] },
  { id: 'voyage', nom: 'En voyage', couleur: '#B23A6B', icone: '🧳', mots: [
    ['la gare', 'dworzec'], ["l'aéroport", 'lotnisko'], ["l'hôtel", 'hotel'], ['la rue', 'ulica'], ['la ville', 'miasto'],
    ['le billet', 'bilet'], ['à gauche', 'w lewo'], ['à droite', 'w prawo'], ['tout droit', 'prosto'],
    ['Combien ça coûte ?', 'Ile to kosztuje?'] ] }
];

// Sens des mots dans une phrase (formes conjuguées ou déclinées), pour la traduction mot à mot
const GLOSES = {
  'dzień': 'jour', 'dobry': 'bon', 'dobrze': 'bien', 'wieczór': 'soir', 'do': 'à, jusqu’à', 'widzenia': 'revoir',
  'jak': 'comment', 'się': '(se)', 'masz': 'tu as', 'nie': 'ne… pas / non', 'tak': 'oui', 'proszę': 's’il vous plaît',
  'nazywam': 'j’appelle', 'jest': 'est', 'to': 'ce, ça', 'co': 'quoi', 'mój': 'mon', 'moja': 'ma', 'twój': 'ton',
  'trochę': 'un peu', 'po': 'en (à la manière)', 'polsku': 'polonais', 'we': 'en', 'w': 'dans, en', 'francji': 'France',
  'kawę': 'café', 'wodę': 'eau', 'herbatę': 'thé', 'z': 'avec', 'mlekiem': 'lait', 'brata': 'frère', 'siostrę': 'sœur',
  'jedno': 'un', 'duży': 'grand', 'czerwone': 'rouge', 'bilety': 'billets', 'miasta': 'ville', 'jutra': 'demain',
  'ile': 'combien', 'kosztuje': 'coûte', 'lewo': 'gauche', 'prawo': 'droite', 'ja': 'je, moi', 'też': 'aussi'
};

// Petites phrases : elles s'ouvrent quand tous les mots listés dans « avec » sont appris.
const PHRASES = [
  { fr: 'Bonjour, comment ça va ?', pl: 'Dzień dobry, jak się masz?', avec: ['Dzień dobry', 'Jak się masz?'] },
  { fr: 'Merci, ça va bien.', pl: 'Dziękuję, dobrze.', avec: ['Dziękuję', 'Dobrze'] },
  { fr: 'Bonne nuit, à demain !', pl: 'Dobranoc, do jutra!', avec: ['Dobranoc', 'jutro'] },
  { fr: "Je m'appelle Anne.", pl: 'Nazywam się Anne.', avec: ['nazywam się'] },
  { fr: 'Je ne comprends pas.', pl: 'Nie rozumiem.', avec: ['nie rozumiem'] },
  { fr: 'Je parle un peu polonais.', pl: 'Mówię trochę po polsku.', avec: ['mówię'] },
  { fr: "J'habite en France.", pl: 'Mieszkam we Francji.', avec: ['mieszkam'] },
  { fr: 'Je suis ici.', pl: 'Jestem tutaj.', avec: ['jestem', 'tutaj'] },
  { fr: 'Moi aussi.', pl: 'Ja też.', avec: ['ja', 'też'] },
  { fr: "Qu'est-ce que c'est ?", pl: 'Co to jest?', avec: ['co'] },
  { fr: "Je veux un café, s'il vous plaît.", pl: 'Chcę kawę, proszę.', avec: ['chcę', 'kawa', 'Proszę'] },
  { fr: "J'aime le café.", pl: 'Lubię kawę.', avec: ['lubię', 'kawa'] },
  { fr: "Je bois de l'eau.", pl: 'Piję wodę.', avec: ['piję', 'woda'] },
  { fr: 'Je bois du thé au lait.', pl: 'Piję herbatę z mlekiem.', avec: ['piję', 'herbata', 'mleko'] },
  { fr: "Aujourd'hui, je bois du vin.", pl: 'Dzisiaj piję wino.', avec: ['dzisiaj', 'piję', 'wino'] },
  { fr: 'Je mange du pain et du fromage.', pl: 'Jem chleb i ser.', avec: ['jem', 'chleb', 'i', 'ser'] },
  { fr: "J'ai un frère et une sœur.", pl: 'Mam brata i siostrę.', avec: ['mam', 'brat', 'i', 'siostra'] },
  { fr: "J'ai un enfant.", pl: 'Mam jedno dziecko.', avec: ['mam', 'dziecko', 'jeden'] },
  { fr: 'Ma maman est ici.', pl: 'Moja mama jest tutaj.', avec: ['mama', 'tutaj'] },
  { fr: "C'est ma maison.", pl: 'To jest mój dom.', avec: ['dom'] },
  { fr: 'La maison est très grande.', pl: 'Dom jest bardzo duży.', avec: ['dom', 'bardzo'] },
  { fr: 'La cuisine est ici.', pl: 'Kuchnia jest tutaj.', avec: ['kuchnia', 'tutaj'] },
  { fr: 'Où est la clé ?', pl: 'Gdzie jest klucz?', avec: ['gdzie', 'klucz'] },
  { fr: 'Une pomme rouge.', pl: 'Czerwone jabłko.', avec: ['czerwony', 'jabłko'] },
  { fr: 'Pardon, où est la gare ?', pl: 'Przepraszam, gdzie jest dworzec?', avec: ['Przepraszam', 'gdzie', 'dworzec'] },
  { fr: "Où est l'hôtel ?", pl: 'Gdzie jest hotel?', avec: ['gdzie', 'hotel'] },
  { fr: 'La gare est ici.', pl: 'Dworzec jest tutaj.', avec: ['dworzec', 'tutaj'] },
  { fr: "J'ai deux billets.", pl: 'Mam dwa bilety.', avec: ['mam', 'dwa', 'bilet'] },
  { fr: 'Demain, je vais en ville.', pl: 'Jutro idę do miasta.', avec: ['jutro', 'idę', 'miasto'] }
];
