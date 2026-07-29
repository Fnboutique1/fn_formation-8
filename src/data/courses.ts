export interface WeekPlan {
  week: number;
  title: string;
  classes: string[];
  assignment: string;
}

export interface CourseData {
  id: string;
  slug: string;
  key: string; // translation key prefix, e.g. 'course.a1'
  level: string;
  price: number; // in EUR
  image: string;
  demoVideoId: string;
  objective: { bn: string; fr: string };
  duration: { bn: string; fr: string };
  weeks: { bn: WeekPlan[]; fr: WeekPlan[] };
  // Real Bunny.net video IDs for each recorded lesson, keyed by the lesson's
  // stable id ("<courseId>-w<week>-l<classIndex>", see getFlatLessons below).
  // Empty until the instructor uploads a recording and adds its ID here --
  // the student learning page shows "video coming soon" for any lesson
  // without an entry, it never invents a placeholder video.
  lessonVideoIds?: Record<string, string>;
}

export interface FlatVideoLesson {
  id: string;
  week: number;
  weekTitle: string;
  title: string;
  type: 'video';
  videoId?: string;
}

export interface FlatAssignment {
  id: string;
  week: number;
  weekTitle: string;
  title: string;
  type: 'assignment';
  text: string;
}

export type FlatLessonItem = FlatVideoLesson | FlatAssignment;

// Note: student counts, ratings and reviews are NOT stored here anymore.
// They are fetched live from Supabase (see src/lib/reviews.ts) so the
// numbers shown on the site are always real - tied to actual paid
// purchases and actual reviews left by students - never placeholder data.
//
// The weekly curriculum below is real, level-specific content (not
// auto-generated placeholders) -- 16 weeks x 3 video lessons/week + one
// weekly assignment, structured Sounds -> Words -> Sentences -> Grammar ->
// Communication -> Exam Mastery, with weeks 10-16 fully DELF-exam-focused.

const a1Weeks: WeekPlan[] = [
  { week: 1, title: 'বর্ণমালা ও প্রথম উচ্চারণ', classes: ['ফরাসি বর্ণমালা ও ইংরেজির পার্থক্য — উচ্চারণ', 'স্বরবর্ণ ও অ্যাক্সেন্ট চিহ্ন (é, è, ê, ë, ç)', 'জোরে বানান করা (Épeler) — নাম ও শব্দ বানান অনুশীলন'], assignment: 'বর্ণমালা ডিকটেশন + ১০টি শব্দ বানান রেকর্ড করুন' },
  { week: 2, title: 'সংখ্যা ও সিলেবল', classes: ['সংখ্যা ০-২০ — উচ্চারণ ও মুখস্থ করার কৌশল', 'সংখ্যা ২০-১০০ — ফরাসি গণনার যুক্তি', 'সিলেবল বিভাজন ও ছন্দ — liaison-এর পরিচিতি'], assignment: 'সংখ্যা ডিকটেশন + ফোন নম্বর ও বয়স বলার অনুশীলন' },
  { week: 3, title: 'শুভেচ্ছা, আর্টিকেল ও পরিচিতি', classes: ["শুভেচ্ছা ও ভদ্রতা — bonjour, salut, comment ça va", 'নির্দিষ্ট ও অনির্দিষ্ট আর্টিকেল — le/la/les, un/une/des', "নিজের পরিচয় দেওয়া — je m'appelle, j'habite à"], assignment: '১ মিনিটের সেলফ-ইন্ট্রোডাকশন রেকর্ড করুন' },
  { week: 4, title: 'বর্তমান কালের ভিত্তি', classes: ['Être ও Avoir — সবচেয়ে গুরুত্বপূর্ণ দুটি ক্রিয়া', '-ER শেষ হওয়া নিয়মিত ক্রিয়া — parler, aimer, habiter', 'সহজ বাক্য গঠন — subject + verb + object, ne...pas'], assignment: 'কনজুগেশন ওয়ার্কশিট + ১০টি মৌলিক বাক্য লিখুন' },
  { week: 5, title: 'গুরুত্বপূর্ণ মোডাল ক্রিয়া', classes: ['Vouloir (চাওয়া) — কনজুগেশন ও ব্যবহার', 'Pouvoir (পারা) — কনজুগেশন ও ভদ্র অনুরোধ', 'Devoir (করতে হবে) — কনজুগেশন ও বাধ্যবাধকতা'], assignment: 'vouloir/pouvoir/devoir ব্যবহার করে রোলপ্লে ডায়ালগ' },
  { week: 6, title: 'প্রশ্ন, বিশেষণ ও বর্ণনা', classes: ['প্রশ্ন করা — est-ce que, ইনভার্শন, প্রশ্নবোধক শব্দ', 'বিশেষণের লিঙ্গ ও বচন নিয়ম', 'মানুষ ও বস্তুর বর্ণনা — শারীরিক ও ব্যক্তিত্ব'], assignment: 'পরিবারের একজন সদস্যকে বর্ণনা করে লিখুন ও বলুন' },
  { week: 7, title: 'Passé Composé', classes: ['Avoir দিয়ে Passé Composé — গঠন ও নিয়মিত ক্রিয়া', 'Être দিয়ে Passé Composé — বিশেষ ক্রিয়াসমূহ', 'গতকালের কথা বলা — অতীত দিনের বর্ণনা অনুশীলন'], assignment: 'Passé Composé ব্যবহার করে "গতকাল" নিয়ে লিখুন' },
  { week: 8, title: 'ভবিষ্যৎ কাল', classes: ['Futur Proche (aller + infinitive) — পরিকল্পনা', 'Futur Simple — গঠন ও গুরুত্বপূর্ণ ব্যতিক্রম', 'বর্তমান, অতীত ও ভবিষ্যতের মিশ্র অনুশীলন'], assignment: 'সপ্তাহান্তের পরিকল্পনা ও গত সপ্তাহান্ত নিয়ে লিখুন' },
  { week: 9, title: 'উন্নত উচ্চারণ ও দৈনন্দিন অভিব্যক্তি', classes: ['Liaison, নাসাল সাউন্ড ও ইনটোনেশন', 'প্রচলিত অভিব্যক্তি ও ইডিয়ম', 'মূল শব্দভাণ্ডার — পরিবার, খাবার, সময়, আবহাওয়া'], assignment: 'শব্দভাণ্ডার কুইজ + উচ্চারণ সেলফ-রেকর্ডিং' },
  { week: 10, title: 'DELF A1 পরীক্ষার কাঠামো ও Reading', classes: ['DELF A1 পরীক্ষার কাঠামো — ৪টি অংশ, সময়, স্কোরিং', 'Reading কৌশল — ছোট টেক্সট ও বিজ্ঞাপন', 'Reading অনুশীলন — নমুনা প্রশ্ন সমাধান'], assignment: 'সময়ভিত্তিক Reading Comprehension অনুশীলন' },
  { week: 11, title: "Listening (Compréhension de l'Oral)", classes: ['Listening কৌশল — ঘোষণা ও সংক্ষিপ্ত সংলাপ', 'Listening অনুশীলন — সংখ্যা, সময়, নির্দেশনা', 'সম্পূর্ণ Listening নমুনা সমাধান'], assignment: 'সময়ভিত্তিক Listening Comprehension অনুশীলন' },
  { week: 12, title: 'Writing (Production Écrite)', classes: ['Writing Task ১ — ফর্ম পূরণ ও সংক্ষিপ্ত বার্তা', 'Writing Task ২ — চিঠি/পোস্টকার্ড/ইমেইল লেখা', 'সাধারণ ভুল ও স্কোরিং মানদণ্ড'], assignment: 'সম্পূর্ণ Writing পরীক্ষার নমুনা উত্তর লিখুন (সময়ভিত্তিক)' },
  { week: 13, title: 'Speaking (Production Orale)', classes: ['Part ১ — সেলফ-ইন্ট্রোডাকশন সাক্ষাৎকার', 'Part ২ — প্রশ্নোত্তর বিনিময়', 'Part ৩ — রোলপ্লে সিমুলেশন'], assignment: 'সম্পূর্ণ Speaking পরীক্ষার সিমুলেশন রেকর্ড করুন' },
  { week: 14, title: 'Mock Test ১ (সম্পূর্ণ সিমুলেশন)', classes: ['পূর্ণাঙ্গ মক পরীক্ষা — Reading + Listening (সময়ভিত্তিক)', 'পূর্ণাঙ্গ মক পরীক্ষা — Writing (সময়ভিত্তিক)', 'মক পরীক্ষা পর্যালোচনা — সাধারণ ভুলত্রুটি'], assignment: 'অফিসিয়াল DELF গ্রেডিং অনুযায়ী নিজের উত্তর মূল্যায়ন করুন' },
  { week: 15, title: 'Mock Test ২ (সম্পূর্ণ সিমুলেশন)', classes: ['পূর্ণাঙ্গ Speaking সিমুলেশন + ফিডব্যাক', 'দুর্বল জায়গাভিত্তিক পর্যালোচনা', 'পরীক্ষার দিনের কৌশল ও সময় ব্যবস্থাপনা'], assignment: 'দ্বিতীয় সম্পূর্ণ লিখিত মক টেস্ট (সময়ভিত্তিক)' },
  { week: 16, title: 'চূড়ান্ত Mock Test ও কোর্স সমাপ্তি', classes: ['চূড়ান্ত পূর্ণাঙ্গ মক পরীক্ষা (৪টি অংশ, সময়ভিত্তিক)', 'চূড়ান্ত সংশোধন ও ব্যক্তিগত ফিডব্যাক সেশন', 'পরীক্ষার দিনের চেকলিস্ট ও আত্মবিশ্বাস তৈরি'], assignment: 'চূড়ান্ত সেলফ-অ্যাসেসমেন্ট ও প্রস্তুতি চেকলিস্ট' },
];

const a1WeeksFr: WeekPlan[] = [
  { week: 1, title: 'Alphabet et premiers sons', classes: ["L'alphabet français vs anglais — prononciation", 'Voyelles et accents (é, è, ê, ë, ç)', 'Épeler à voix haute — nom et mots'], assignment: "Dictée de l'alphabet + enregistrez-vous épelant 10 mots" },
  { week: 2, title: 'Nombres et syllabes', classes: ['Nombres 0-20 — prononciation et mémorisation', 'Nombres 20-100 — logique du comptage français', 'Syllabes et rythme — introduction à la liaison'], assignment: "Dictée de nombres + pratique âge/numéro de téléphone" },
  { week: 3, title: 'Salutations, articles et identité', classes: ['Salutations et politesse — bonjour, salut, ça va', 'Articles définis et indéfinis — le/la/les, un/une/des', "Se présenter — je m'appelle, j'habite à"], assignment: "Enregistrez une présentation d'1 minute" },
  { week: 4, title: 'Bases du présent', classes: ['Être et avoir — les deux verbes essentiels', 'Verbes réguliers en -ER — parler, aimer, habiter', 'Construire des phrases simples — ne...pas'], assignment: 'Fiche de conjugaison + 10 phrases simples' },
  { week: 5, title: 'Verbes modaux essentiels', classes: ['Vouloir — conjugaison et usage', 'Pouvoir — conjugaison et demandes polies', 'Devoir — conjugaison et obligation'], assignment: 'Dialogue de jeu de rôle avec vouloir/pouvoir/devoir' },
  { week: 6, title: 'Questions, adjectifs et description', classes: ['Poser des questions — est-ce que, inversion', 'Accord des adjectifs — masculin/féminin/pluriel', 'Décrire une personne ou un objet'], assignment: 'Décrivez un membre de votre famille (écrit + oral)' },
  { week: 7, title: 'Passé composé', classes: ['Passé composé avec avoir — formation', 'Passé composé avec être — verbes particuliers', "Raconter sa journée d'hier"], assignment: 'Écrivez sur "hier" en utilisant le passé composé' },
  { week: 8, title: 'Les temps du futur', classes: ['Futur proche (aller + infinitif) — projets', 'Futur simple — formation et exceptions', 'Pratique mixte présent/passé/futur'], assignment: 'Écrivez vos projets de week-end et le week-end dernier' },
  { week: 9, title: 'Prononciation avancée et expressions', classes: ['Liaison, sons nasaux et intonation', 'Expressions courantes pour débutants', 'Vocabulaire clé — famille, nourriture, temps'], assignment: "Quiz de vocabulaire + auto-enregistrement de prononciation" },
  { week: 10, title: 'Format DELF A1 et lecture', classes: ["Comprendre le format de l'examen DELF A1", 'Stratégie de lecture — textes courts et annonces', 'Exercice de lecture — exemple guidé'], assignment: 'Exercice de compréhension écrite chronométré' },
  { week: 11, title: "Écoute (Compréhension de l'Oral)", classes: ["Stratégie d'écoute — annonces et dialogues courts", "Pratique d'écoute — nombres, heures, instructions", "Exercice d'écoute complet guidé"], assignment: 'Exercice de compréhension orale chronométré' },
  { week: 12, title: 'Production écrite', classes: ['Tâche 1 — remplir un formulaire, message simple', 'Tâche 2 — carte postale ou email court', 'Erreurs courantes et critères de notation'], assignment: "Réponse complète à un sujet d'examen (chronométré)" },
  { week: 13, title: 'Production orale', classes: ['Partie 1 — entretien de présentation', 'Partie 2 — échange de questions-réponses', 'Partie 3 — simulation de jeu de rôle'], assignment: "Enregistrez une simulation complète d'oral" },
  { week: 14, title: 'Examen blanc 1 (simulation complète)', classes: ['Examen blanc — lecture + écoute (chronométré)', 'Examen blanc — production écrite (chronométré)', 'Correction — erreurs fréquentes'], assignment: "Auto-évaluation selon les critères officiels DELF" },
  { week: 15, title: 'Examen blanc 2 (simulation complète)', classes: ['Simulation orale complète + feedback', 'Révision ciblée des points faibles', "Stratégie du jour de l'examen"], assignment: 'Deuxième examen blanc écrit complet, chronométré' },
  { week: 16, title: 'Examen blanc final et bilan du cours', classes: ['Examen blanc final (4 parties, chronométré)', 'Correction finale et feedback individuel', 'Checklist du jour J et dernières questions'], assignment: 'Auto-évaluation finale et checklist de préparation' },
];

const a2Weeks: WeekPlan[] = [
  { week: 1, title: 'A1 ভিত্তি ঝালাই ও নতুন কাঠামো', classes: ['Passé composé বনাম Imparfait — পার্থক্য পুনর্বিবেচনা', 'Reflexive/Pronominal ক্রিয়া (se lever, se laver)', 'Comparatif ও Superlatif (plus...que, le plus)'], assignment: 'নিজের একটি সাধারণ দিন বর্ণনা করে অনুচ্ছেদ লিখুন' },
  { week: 2, title: 'সর্বনাম ও সংযোগ শব্দ', classes: ['Object pronoun — me, te, le, la, les', 'Indirect object pronoun — lui, leur', 'Relative pronoun — qui, que, où'], assignment: 'সর্বনাম ব্যবহার করে ৫টি বাক্য পুনর্লিখন' },
  { week: 3, title: 'ভদ্র অনুরোধ ও Conditionnel', classes: ['Conditionnel présent — je voudrais, pourriez-vous', 'বুকিং ও অনুরোধ করা', 'প্রয়োজন বা সমস্যা প্রকাশ করা'], assignment: 'রেস্টুরেন্ট/হোটেল বুকিং রোলপ্লে রেকর্ড করুন' },
  { week: 4, title: 'কাজ ও দৈনন্দিন রুটিন', classes: ['কর্মজীবন সংক্রান্ত শব্দভাণ্ডার', 'সময়সূচী ও দায়িত্ব নিয়ে কথা বলা', 'ঘরের কাজ ও রুটিন'], assignment: 'নিজের সাপ্তাহিক রুটিন নিয়ে লিখুন' },
  { week: 5, title: 'স্বাস্থ্য ও সমস্যার বর্ণনা', classes: ['ডাক্তারের কাছে — উপসর্গ ও চিকিৎসা শব্দভাণ্ডার', 'ব্যথা প্রকাশ ও পরামর্শ চাওয়া', 'জরুরি অবস্থা ও প্রয়োজনীয় নম্বর'], assignment: 'ডাক্তারের সাথে কথোপকথন রোলপ্লে রেকর্ড করুন' },
  { week: 6, title: 'অবসর ও শখ', classes: ['অবসর ও বেড়ানো সংক্রান্ত শব্দভাণ্ডার', 'আমন্ত্রণ জানানো/গ্রহণ-প্রত্যাখ্যান করা', 'প্রিয় শখ নিয়ে কথা বলা'], assignment: 'বন্ধুকে আমন্ত্রণ জানিয়ে বার্তা লিখুন' },
  { week: 7, title: 'অতীত বর্ণনা গভীরভাবে', classes: ['Imparfait — বর্ণনা ও অভ্যাস', 'Passé composé ও Imparfait একসাথে ব্যবহার', 'শৈশবের স্মৃতি বর্ণনা'], assignment: 'শৈশবের একটি স্মৃতি নিয়ে অনুচ্ছেদ লিখুন' },
  { week: 8, title: 'মতামত প্রকাশ', classes: ['সহজ মতামত প্রকাশ — je pense que, à mon avis', 'ভদ্রভাবে সম্মতি/অসম্মতি জানানো', 'দুটি ধারণা তুলনা করা'], assignment: 'একটি বিষয়ে নিজের মতামত লিখে জমা দিন' },
  { week: 9, title: 'পরিকল্পনা ও ভবিষ্যৎ', classes: ['ভবিষ্যৎ পরিকল্পনা বর্ণনা (futur proche/simple পুনর্বিবেচনা)', 'ব্যক্তিগত লক্ষ্য নিয়ে কথা বলা', 'ভ্রমণ সংক্রান্ত শব্দভাণ্ডার'], assignment: 'ভবিষ্যতের একটি পরিকল্পনা নিয়ে লিখুন' },
  { week: 10, title: 'DELF A2 কাঠামো ও Listening', classes: ['DELF A2 পরীক্ষার ফরম্যাট ও স্কোরিং', 'Listening কৌশল — ঘোষণা ও সংক্ষিপ্ত সংলাপ', 'সময়ভিত্তিক Listening অনুশীলন'], assignment: 'Listening মক অনুশীলন সম্পন্ন করুন' },
  { week: 11, title: 'Reading (Compréhension des Écrits)', classes: ['Reading কৌশল — তথ্যভিত্তিক ছোট টেক্সট', 'নির্দেশনা ও লিখিত ঘোষণা বোঝা', 'সময়ভিত্তিক Reading অনুশীলন'], assignment: 'Reading মক অনুশীলন সম্পন্ন করুন' },
  { week: 12, title: 'Writing Task ১ (বর্ণনা/ঘটনা)', classes: ['অতীত ঘটনা বর্ণনা (চিঠি/ডায়েরি)', 'স্পষ্ট বর্ণনামূলক টেক্সট গঠন', 'Writing-এ সাধারণ ভুল'], assignment: 'সম্পূর্ণ Writing Task ১ লিখুন (সময়ভিত্তিক)' },
  { week: 13, title: 'Writing Task ২ (প্রতিক্রিয়া)', classes: ['আমন্ত্রণ/বার্তার উত্তর দেওয়া', 'সহজভাবে লিখিত মতামত দেওয়া', 'গঠন ও সংগতি পর্যালোচনা'], assignment: 'Writing Task ২ সম্পূর্ণ করুন (সময়ভিত্তিক)' },
  { week: 14, title: 'Speaking (সাক্ষাৎকার ও বিনিময়)', classes: ['Part ১ — Entretien dirigé (নিজের সম্পর্কে)', 'Part ২ — Monologue suivi (একটি অভিজ্ঞতা বর্ণনা)', 'Part ৩ — Interaction অনুশীলন (রোলপ্লে)'], assignment: 'সম্পূর্ণ Speaking সিমুলেশন রেকর্ড করুন' },
  { week: 15, title: 'Mock Test সম্পূর্ণ (৪ অংশ)', classes: ['Mock complet — Listening + Reading (সময়ভিত্তিক)', 'Mock complet — Writing (সময়ভিত্তিক)', 'পর্যালোচনা ও ব্যক্তিগত ফিডব্যাক'], assignment: 'সম্পূর্ণ মক টেস্ট নিজে মূল্যায়ন করুন' },
  { week: 16, title: 'চূড়ান্ত প্রস্তুতি ও পর্যালোচনা', classes: ['সাধারণ পর্যালোচনা — মূল ব্যাকরণ ও শব্দভাণ্ডার', 'চূড়ান্ত Speaking সিমুলেশন + ফিডব্যাক', 'পরীক্ষার দিনের পরামর্শ ও চাপ ব্যবস্থাপনা'], assignment: 'চূড়ান্ত সেলফ-অ্যাসেসমেন্ট ও প্রস্তুতি চেকলিস্ট' },
];

const a2WeeksFr: WeekPlan[] = [
  { week: 1, title: 'Révision A1 et nouvelles structures', classes: ['Passé composé vs imparfait — révision des différences', 'Verbes pronominaux (se lever, se laver)', 'Comparatif et superlatif (plus...que, le plus)'], assignment: 'Décrivez une journée type dans un court paragraphe' },
  { week: 2, title: 'Pronoms et connecteurs', classes: ['Pronoms COD — me, te, le, la, les', 'Pronoms COI — lui, leur', 'Pronoms relatifs simples — qui, que, où'], assignment: 'Réécrivez 5 phrases en utilisant des pronoms' },
  { week: 3, title: 'Politesse et conditionnel', classes: ['Conditionnel présent — je voudrais, pourriez-vous', 'Faire une réservation ou une demande polie', 'Exprimer un besoin ou un problème'], assignment: 'Enregistrez un jeu de rôle de réservation' },
  { week: 4, title: 'Travail et routine quotidienne', classes: ['Vocabulaire du monde professionnel', 'Parler de ses horaires et responsabilités', 'Les tâches ménagères et la routine'], assignment: 'Décrivez votre routine hebdomadaire' },
  { week: 5, title: 'Santé et description de problèmes', classes: ['Chez le médecin — symptômes et vocabulaire', 'Exprimer la douleur et demander conseil', 'Urgences et numéros utiles'], assignment: 'Enregistrez un dialogue chez le médecin' },
  { week: 6, title: 'Loisirs et sorties', classes: ['Vocabulaire des loisirs et sorties', 'Inviter, accepter ou refuser une invitation', 'Parler de ses passe-temps préférés'], assignment: 'Écrivez un message pour inviter un ami' },
  { week: 7, title: 'Approfondir la narration au passé', classes: ['Imparfait — description et habitudes', "Combiner passé composé et imparfait", "Raconter un souvenir d'enfance"], assignment: "Écrivez un paragraphe sur un souvenir d'enfance" },
  { week: 8, title: 'Exprimer une opinion', classes: ['Opinion simple — je pense que, à mon avis', 'Exprimer accord/désaccord poliment', 'Comparer deux idées'], assignment: 'Donnez votre avis par écrit sur un sujet' },
  { week: 9, title: 'Projets et futur', classes: ['Décrire un projet futur (révision futur proche/simple)', 'Parler de ses objectifs personnels', 'Vocabulaire des voyages'], assignment: 'Décrivez un projet futur (voyage ou objectif)' },
  { week: 10, title: 'Format DELF A2 et écoute', classes: ["Format et notation de l'examen DELF A2", "Stratégie d'écoute — annonces et dialogues courts", "Exercice d'écoute chronométré"], assignment: 'Exercice de compréhension orale chronométré' },
  { week: 11, title: 'Compréhension des écrits', classes: ['Stratégie de lecture — textes informatifs courts', 'Comprendre instructions et annonces écrites', 'Exercice de lecture chronométré'], assignment: 'Exercice de compréhension écrite chronométré' },
  { week: 12, title: 'Production écrite - Tâche 1', classes: ['Décrire un événement passé (lettre/journal)', 'Structurer un texte descriptif clair', 'Erreurs fréquentes en production écrite'], assignment: 'Rédigez la tâche 1 complète (chronométré)' },
  { week: 13, title: 'Production écrite - Tâche 2', classes: ['Répondre à une invitation ou un message', "Donner son avis simplement à l'écrit", 'Réviser structure et cohérence'], assignment: 'Rédigez la tâche 2 complète (chronométré)' },
  { week: 14, title: 'Production orale', classes: ['Partie 1 — entretien dirigé', 'Partie 2 — monologue suivi', 'Partie 3 — exercice en interaction'], assignment: 'Enregistrez une simulation orale complète' },
  { week: 15, title: 'Examen blanc complet (4 parties)', classes: ['Examen blanc — écoute + lecture (chronométré)', 'Examen blanc — production écrite (chronométré)', 'Correction et feedback personnalisé'], assignment: 'Auto-évaluez votre examen blanc complet' },
  { week: 16, title: 'Préparation finale et révision', classes: ['Révision générale — grammaire et vocabulaire clés', 'Simulation orale finale avec feedback', "Conseils du jour de l'examen"], assignment: 'Auto-évaluation finale et checklist de préparation' },
];

const b1Weeks: WeekPlan[] = [
  { week: 1, title: 'Subjonctif présent ও দৈনন্দিন ব্যবহার', classes: ['Subjonctif গঠন — নিয়মিত ও অনিয়মিত ক্রিয়া', 'il faut que, vouloir que, avoir peur que-এর পর ব্যবহার', 'Subjonctif বনাম Indicatif — অর্থের পার্থক্য'], assignment: 'Subjonctif ব্যবহার করে ১০টি বাক্য লিখুন' },
  { week: 2, title: 'Plus-que-parfait ও অতীতের স্তরবিন্যাস', classes: ['Plus-que-parfait — গঠন ও ব্যবহার', 'Passé composé, imparfait, plus-que-parfait একত্রে', 'জটিল একটি গল্প অতীতে বর্ণনা করা'], assignment: 'তিন ধরনের অতীত কাল ব্যবহার করে একটি গল্প লিখুন' },
  { week: 3, title: 'যৌক্তিক সংযোগ শব্দ ও জটিল বাক্য', classes: ['Connecteurs — cependant, néanmoins, par conséquent', 'যুক্তিমূলক অনুচ্ছেদ গঠন', 'বিমূর্ত শব্দভাণ্ডার সমৃদ্ধকরণ'], assignment: 'সংযোগ শব্দ ব্যবহার করে একটি অনুচ্ছেদ লিখুন' },
  { week: 4, title: 'মতামত জোরালোভাবে প্রকাশ', classes: ['মতামত প্রকাশ ও যুক্তি — je suis convaincu que', 'সূক্ষ্মভাবে মত প্রকাশ — il est vrai que... mais', 'আপত্তির জবাব দেওয়া'], assignment: 'একটি বিষয়ে যুক্তিসহ মতামত লিখুন' },
  { week: 5, title: 'বিতর্ক ও তুলনা', classes: ['একটি বিষয়ে বিতর্ক — পক্ষে-বিপক্ষে যুক্তি', 'ধারণা ও দৃষ্টিভঙ্গি তুলনা করা', 'মৌখিক প্ররোচনার কৌশল'], assignment: 'একটি বিতর্কমূলক বিষয়ে বক্তব্য রেকর্ড করুন' },
  { week: 6, title: 'আনুষ্ঠানিক চিঠি ও অভিযোগ', classes: ['আনুষ্ঠানিক চিঠি লেখা — গঠন ও ভদ্রতা', 'লিখিতভাবে অভিযোগ জানানো', 'প্রশাসনিক চিঠির জবাব দেওয়া'], assignment: 'একটি আনুষ্ঠানিক অভিযোগপত্র লিখুন' },
  { week: 7, title: 'সংবাদপত্র নিবন্ধ', classes: ['সংবাদ নিবন্ধ বোঝা — গঠন ও সুর', 'মূল ভাব ও যুক্তি চিহ্নিত করা', 'একটি নিবন্ধের সারাংশ লেখা'], assignment: 'একটি নিবন্ধ পড়ে সারাংশ লিখুন' },
  { week: 8, title: 'অডিও ডকুমেন্ট', classes: ['রেডিওর প্রকৃত অডিও ডকুমেন্ট বোঝা', 'শোনার সময় মূল তথ্য চিহ্নিত করা', 'শোনার সময় নোট নেওয়া'], assignment: 'একটি অডিও শুনে প্রশ্নের উত্তর দিন' },
  { week: 9, title: 'রেডিও ও সাক্ষাৎকার', classes: ['রেডিও অনুষ্ঠান ও সাক্ষাৎকার — সামগ্রিক বোঝাপড়া', 'তথ্য ও মতামত আলাদা করা', 'একটি অডিও ডকুমেন্টে প্রতিক্রিয়া জানানো'], assignment: 'একটি রেডিও অংশ শুনে প্রতিক্রিয়া লিখুন' },
  { week: 10, title: 'DELF B1 কাঠামো ও Listening', classes: ['DELF B1 পরীক্ষার ফরম্যাট বোঝা', 'Listening কৌশল — দীর্ঘ ডকুমেন্ট', 'সময়ভিত্তিক Listening অনুশীলন'], assignment: 'Listening মক অনুশীলন সম্পন্ন করুন' },
  { week: 11, title: 'Reading (যুক্তিমূলক টেক্সট)', classes: ['Reading কৌশল — দীর্ঘ ও যুক্তিমূলক টেক্সট', 'টেক্সটে থিসিস ও যুক্তি চিহ্নিত করা', 'সময়ভিত্তিক Reading অনুশীলন'], assignment: 'Reading মক অনুশীলন সম্পন্ন করুন' },
  { week: 12, title: 'Writing (essai/lettre)', classes: ['একটি গঠনমূলক মতামত প্রবন্ধ লেখা', 'আনুষ্ঠানিক চিঠি বা নিবন্ধ লেখা', 'Writing-এ স্কোরিং মানদণ্ড'], assignment: 'সম্পূর্ণ Writing Task লিখুন (সময়ভিত্তিক)' },
  { week: 13, title: 'Speaking Partie ১ ও ২', classes: ['Monologue suivi — মতামত উপস্থাপন ও রক্ষা করা', 'বক্তব্য গঠন (ভূমিকা, যুক্তি, উপসংহার)', 'বিচারকের প্রশ্নের জবাব দেওয়া'], assignment: 'Monologue suivi রেকর্ড করুন' },
  { week: 14, title: 'Speaking Partie ৩ (interaction)', classes: ['Interaction অনুশীলন — মতবিরোধ সিমুলেশন', 'মৌখিকভাবে সমাধান নিয়ে আলোচনা', 'অপ্রত্যাশিত পরিস্থিতি সামলানো'], assignment: 'Interaction রোলপ্লে সিমুলেশন রেকর্ড করুন' },
  { week: 15, title: 'Mock Test সম্পূর্ণ', classes: ['Mock complet — Listening + Reading (সময়ভিত্তিক)', 'Mock complet — Writing (সময়ভিত্তিক)', 'বিস্তারিত সংশোধন ও দুর্বল দিক চিহ্নিতকরণ'], assignment: 'সম্পূর্ণ মক টেস্ট মূল্যায়ন করুন' },
  { week: 16, title: 'চূড়ান্ত প্রস্তুতি', classes: ['সাধারণ পর্যালোচনা ও চূড়ান্ত সিমুলেশন', 'ব্যক্তিগত ফিডব্যাক ও চূড়ান্ত পরিকল্পনা', 'পরীক্ষার দিনের পরামর্শ'], assignment: 'চূড়ান্ত চেকলিস্ট ও আত্মবিশ্বাস তৈরি' },
];

const b1WeeksFr: WeekPlan[] = [
  { week: 1, title: 'Subjonctif présent et usage courant', classes: ['Formation du subjonctif — verbes réguliers et irréguliers', 'Emploi après il faut que, vouloir que, avoir peur que', 'Subjonctif vs indicatif — différence de sens'], assignment: '10 phrases utilisant le subjonctif' },
  { week: 2, title: 'Plus-que-parfait et niveaux du passé', classes: ['Plus-que-parfait — formation et emploi', 'Combiner passé composé, imparfait, plus-que-parfait', 'Raconter une histoire complexe au passé'], assignment: 'Une histoire complexe utilisant 3 temps du passé' },
  { week: 3, title: 'Connecteurs logiques et phrases complexes', classes: ['Les connecteurs — cependant, néanmoins, par conséquent', 'Structurer un paragraphe argumentatif', 'Enrichir le vocabulaire abstrait'], assignment: 'Un paragraphe utilisant des connecteurs logiques' },
  { week: 4, title: 'Exprimer une opinion avec force', classes: ['Exprimer et justifier une opinion', 'Nuancer son propos — il est vrai que... mais', 'Répondre à une objection'], assignment: 'Un avis argumenté par écrit' },
  { week: 5, title: 'Débat et comparaison', classes: ['Débattre sur un sujet — pour et contre', 'Comparer des idées et points de vue', "Techniques de persuasion à l'oral"], assignment: 'Enregistrez un discours sur un sujet de débat' },
  { week: 6, title: 'Lettre formelle et réclamation', classes: ['Rédiger une lettre formelle — structure et politesse', 'Faire une réclamation par écrit', 'Répondre à une lettre administrative'], assignment: 'Rédigez une lettre de réclamation formelle' },
  { week: 7, title: 'Article de presse', classes: ['Comprendre un article de presse — structure et ton', 'Identifier idée principale et arguments', 'Résumer un article en quelques phrases'], assignment: 'Lisez un article et rédigez un résumé' },
  { week: 8, title: 'Document audio', classes: ['Comprendre des documents audio authentiques', "Repérer les informations clés à l'écoute", 'Prendre des notes en écoutant'], assignment: 'Écoutez un document et répondez aux questions' },
  { week: 9, title: 'Radio et interviews', classes: ['Émissions radio — compréhension globale', 'Distinguer faits et opinions', 'Réagir à un document oral'], assignment: 'Réagissez par écrit à un extrait radio' },
  { week: 10, title: 'Format DELF B1 et écoute', classes: ["Comprendre le format de l'examen DELF B1", "Stratégie d'écoute — documents longs", "Exercice d'écoute chronométré"], assignment: 'Exercice de compréhension orale chronométré' },
  { week: 11, title: 'Lecture (textes argumentatifs)', classes: ['Stratégie de lecture — textes longs et argumentatifs', 'Identifier thèse et arguments', 'Exercice de lecture chronométré'], assignment: 'Exercice de compréhension écrite chronométré' },
  { week: 12, title: 'Production écrite (essai/lettre)', classes: ["Rédiger un essai d'opinion structuré", 'Rédiger une lettre formelle ou un article', 'Critères de notation en production écrite'], assignment: 'Rédigez la tâche complète (chronométré)' },
  { week: 13, title: 'Production orale Parties 1 et 2', classes: ['Monologue suivi — présenter et défendre une opinion', 'Structurer son discours', 'Répondre aux questions du jury'], assignment: 'Enregistrez un monologue suivi' },
  { week: 14, title: 'Production orale Partie 3', classes: ['Exercice en interaction — simuler un désaccord', "Négocier une solution à l'oral", 'Gérer les imprévus'], assignment: "Enregistrez une simulation d'interaction" },
  { week: 15, title: 'Examen blanc complet', classes: ['Examen blanc — écoute + lecture (chronométré)', 'Examen blanc — production écrite (chronométré)', 'Correction détaillée et points faibles'], assignment: "Auto-évaluez l'examen blanc complet" },
  { week: 16, title: 'Préparation finale', classes: ['Révision générale et simulation finale', 'Feedback individuel et plan de révision', "Conseils du jour de l'examen"], assignment: 'Checklist finale et confiance en soi' },
];

const b2Weeks: WeekPlan[] = [
  { week: 1, title: 'Subjonctif আরও গভীরভাবে', classes: ['সন্দেহ ও অনুভূতি প্রকাশের পর Subjonctif', 'Subjonctif passé — গঠন ও ব্যবহার', 'নিশ্চয়তার মাত্রা অনুযায়ী Subjonctif/Indicatif পরিবর্তন'], assignment: 'সূক্ষ্ম অর্থবহ বাক্য লিখুন Subjonctif ব্যবহার করে' },
  { week: 2, title: 'Passive voice ও Gérondif', classes: ['Passive voice — গঠন ও শৈলীগত ব্যবহার', 'Gérondif — en + participe présent', 'Active থেকে Passive-এ রূপান্তর'], assignment: '৫টি বাক্য active থেকে passive-এ রূপান্তর করুন' },
  { week: 3, title: 'Discours rapporté ও ভাষার রেজিস্টার', classes: ['Discours indirect — বর্তমান ও অতীতে', 'ভাষার রেজিস্টার — familier, courant, soutenu', 'প্রসঙ্গ অনুযায়ী ভাষা পরিবর্তন করা'], assignment: 'একটি সংলাপ discours indirect-এ রূপান্তর করুন' },
  { week: 4, title: 'গঠনমূলক Argumentative Essay', classes: ['থিসিস ও অ্যান্টিথিসিস তৈরি করা', 'উন্নত যৌক্তিক সংযোগ শব্দ ব্যবহার', 'সূক্ষ্ম উপসংহার লেখা'], assignment: 'একটি সম্পূর্ণ argumentative essay লিখুন' },
  { week: 5, title: 'আনুষ্ঠানিক বিতর্ক', classes: ['বিতর্কের কৌশল — concession ও refutation', 'আত্মবিশ্বাসের সাথে অবস্থান রক্ষা করা', 'কূটনৈতিকভাবে মতবিরোধ সামলানো'], assignment: 'একটি আনুষ্ঠানিক বিতর্ক রেকর্ড করুন' },
  { week: 6, title: 'দৃষ্টিভঙ্গি বিশ্লেষণ', classes: ['টেক্সটে পক্ষপাত ও পূর্বধারণা চিহ্নিত করা', 'একই বিষয়ে একাধিক দৃষ্টিভঙ্গি তুলনা', 'সংক্ষিপ্ত সমালোচনামূলক বিশ্লেষণ লেখা'], assignment: 'দুটি ভিন্ন দৃষ্টিভঙ্গি তুলনা করে লিখুন' },
  { week: 7, title: 'সাহিত্যিক টেক্সট', classes: ['সাহিত্যিক অংশ বোঝা — শৈলী ও সুর', 'প্রচলিত অলঙ্কার বিশ্লেষণ', 'সাহিত্যিক টেক্সটে লিখিত প্রতিক্রিয়া'], assignment: 'একটি সাহিত্যিক অংশ পড়ে বিশ্লেষণ লিখুন' },
  { week: 8, title: 'টিভি বিতর্ক ও পেশাদার ডকুমেন্ট', classes: ['টিভি বিতর্ক বোঝা — একাধিক যুক্তি', 'পেশাদার ডকুমেন্ট বোঝা (রিপোর্ট, নোট)', 'একাধিক উৎস থেকে মূল বিষয় সংক্ষেপণ'], assignment: 'একাধিক উৎস থেকে তথ্য সংক্ষেপে লিখুন' },
  { week: 9, title: 'Synthèse de documents', classes: ['Synthesis পদ্ধতি — মূল বিষয় বাছাই', 'সংগতিপূর্ণ synthesis সাজানো', 'অতিরিক্ত পুনরাবৃত্তি বা কপি এড়ানো'], assignment: 'দুটি ডকুমেন্ট থেকে সংক্ষিপ্ত synthesis লিখুন' },
  { week: 10, title: 'DELF B2 কাঠামো ও Listening', classes: ['DELF B2 পরীক্ষার ফরম্যাট বোঝা', 'Listening কৌশল — বক্তৃতা ও বিতর্ক', 'সময়ভিত্তিক Listening অনুশীলন'], assignment: 'Listening মক অনুশীলন সম্পন্ন করুন' },
  { week: 11, title: 'Reading (জটিল টেক্সট)', classes: ['Reading কৌশল — দীর্ঘ ও সূক্ষ্ম টেক্সট', 'অন্তর্নিহিত যুক্তি চিহ্নিত করা', 'সময়ভিত্তিক Reading অনুশীলন'], assignment: 'Reading মক অনুশীলন সম্পন্ন করুন' },
  { week: 12, title: 'Writing (সম্পূর্ণ Argumentative Essay)', classes: ['গঠনমূলক ও সূক্ষ্ম essay লেখা', 'শব্দসংখ্যা ও ভাষার রেজিস্টার মেনে চলা', 'B2 Writing-এ স্কোরিং মানদণ্ড'], assignment: 'সম্পূর্ণ argumentative essay লিখুন (সময়ভিত্তিক)' },
  { week: 13, title: 'Speaking (Monologue ও রক্ষা)', classes: ['জটিল দৃষ্টিভঙ্গি উপস্থাপন ও রক্ষা করা', '১০ মিনিটের মৌখিক যুক্তি গঠন', 'বিচারকের counter-argument-এর জবাব দেওয়া'], assignment: '১০ মিনিটের monologue রেকর্ড করুন' },
  { week: 14, title: 'Speaking (বিচারকের সাথে বিতর্ক)', classes: ['বিচারকের সাথে বিতর্ক সিমুলেশন', 'চাপের মধ্যে অবস্থান রক্ষা ও সূক্ষ্মীকরণ', 'কার্যকরভাবে মৌখিক বিতর্ক শেষ করা'], assignment: 'একটি debate সিমুলেশন রেকর্ড করুন' },
  { week: 15, title: 'Mock Test সম্পূর্ণ', classes: ['Mock complet — Listening + Reading (সময়ভিত্তিক)', 'Mock complet — Writing (সময়ভিত্তিক)', 'বিস্তারিত সংশোধন ও দুর্বল দিক চিহ্নিতকরণ'], assignment: 'সম্পূর্ণ মক টেস্ট মূল্যায়ন করুন' },
  { week: 16, title: 'চূড়ান্ত প্রস্তুতি ও কোর্স সমাপ্তি', classes: ['সাধারণ পর্যালোচনা ও সম্পূর্ণ চূড়ান্ত সিমুলেশন', 'চূড়ান্ত ব্যক্তিগত ফিডব্যাক', 'পরীক্ষার দিনের পরামর্শ ও চাপ ব্যবস্থাপনা'], assignment: 'চূড়ান্ত চেকলিস্ট ও confidence-building সেশন' },
];

const b2WeeksFr: WeekPlan[] = [
  { week: 1, title: 'Le subjonctif approfondi', classes: ['Subjonctif après le doute et le sentiment', 'Subjonctif passé — formation et emploi', 'Alternance subjonctif/indicatif selon la certitude'], assignment: 'Phrases nuancées utilisant le subjonctif' },
  { week: 2, title: 'La voix passive et le gérondif', classes: ['La voix passive — formation et usage stylistique', 'Le gérondif — en + participe présent', 'Transformer des phrases actives en passives'], assignment: 'Transformez 5 phrases actives en passives' },
  { week: 3, title: 'Discours rapporté et registres de langue', classes: ['Le discours indirect — au présent et au passé', 'Les registres de langue — familier, courant, soutenu', 'Adapter son discours selon le contexte'], assignment: 'Transformez un dialogue en discours indirect' },
  { week: 4, title: "L'essai argumentatif structuré", classes: ['Construire une thèse et une antithèse', 'Utiliser des connecteurs logiques avancés', 'Rédiger une conclusion nuancée'], assignment: 'Rédigez un essai argumentatif complet' },
  { week: 5, title: 'Le débat formel', classes: ['Techniques de débat — concession et réfutation', 'Défendre une position avec assurance', 'Gérer un désaccord avec diplomatie'], assignment: 'Enregistrez un débat formel' },
  { week: 6, title: 'Analyser un point de vue', classes: ['Identifier les biais et présupposés dans un texte', 'Comparer plusieurs points de vue', 'Rédiger une analyse critique courte'], assignment: 'Comparez deux points de vue par écrit' },
  { week: 7, title: 'Textes littéraires', classes: ['Comprendre un extrait littéraire — style et ton', 'Analyser les figures de style courantes', "Réagir à un texte littéraire à l'écrit"], assignment: 'Lisez un extrait littéraire et rédigez une analyse' },
  { week: 8, title: 'Débats télévisés et documents professionnels', classes: ['Comprendre un débat télévisé — arguments multiples', 'Comprendre des documents professionnels', 'Synthétiser les points clés de plusieurs sources'], assignment: 'Résumez des informations de plusieurs sources' },
  { week: 9, title: 'Synthèse de documents', classes: ["Méthode de synthèse — sélectionner l'essentiel", 'Organiser une synthèse cohérente', 'Éviter la reformulation excessive'], assignment: 'Rédigez une synthèse de deux documents' },
  { week: 10, title: 'Format DELF B2 et écoute', classes: ["Comprendre le format de l'examen DELF B2", "Stratégie d'écoute — conférences et débats", "Exercice d'écoute chronométré"], assignment: 'Exercice de compréhension orale chronométré' },
  { week: 11, title: 'Lecture (textes complexes)', classes: ['Stratégie de lecture — textes longs et nuancés', "Identifier l'argumentation implicite", 'Exercice de lecture chronométré'], assignment: 'Exercice de compréhension écrite chronométré' },
  { week: 12, title: 'Production écrite (essai complet)', classes: ['Rédiger un essai structuré et nuancé', 'Respecter le nombre de mots et le registre', 'Critères de notation B2'], assignment: 'Rédigez un essai complet (chronométré)' },
  { week: 13, title: 'Production orale (monologue)', classes: ['Présenter et défendre un point de vue complexe', 'Structurer une argumentation orale de 10 min', 'Répondre aux contre-arguments du jury'], assignment: 'Enregistrez un monologue de 10 minutes' },
  { week: 14, title: 'Production orale (débat avec le jury)', classes: ['Simuler un débat avec le jury', 'Nuancer et défendre sa position sous pression', 'Conclure efficacement un débat oral'], assignment: 'Enregistrez une simulation de débat' },
  { week: 15, title: 'Examen blanc complet', classes: ['Examen blanc — écoute + lecture (chronométré)', 'Examen blanc — production écrite (chronométré)', 'Correction détaillée et points faibles'], assignment: "Auto-évaluez l'examen blanc complet" },
  { week: 16, title: 'Préparation finale et bilan', classes: ['Révision générale et simulation finale complète', 'Feedback individuel final', "Conseils du jour de l'examen"], assignment: 'Checklist finale et session de confiance' },
];

const rawCourses: CourseData[] = [
  {
    id: 'a1',
    slug: 'delf-a1',
    key: 'course.a1',
    level: 'DELF A1',
    price: 59,
    image: 'courses/delf-a1.jpg',
    demoVideoId: 'hf6so7rwny8',
    objective: {
      bn: 'এই কোর্স শেষে আপনি নিজের পরিচয় দিতে, দৈনন্দিন সহজ পরিস্থিতিতে যোগাযোগ করতে এবং প্রচলিত অভিব্যক্তি বুঝতে ও ব্যবহার করতে সক্ষম হবেন। এই কোর্স সরাসরি DELF A1 পরীক্ষায় সাফল্যের জন্য প্রস্তুত করে।',
      fr: "À la fin de ce cours, vous serez capable de vous présenter, de communiquer dans des situations simples de la vie quotidienne, et de comprendre et utiliser des expressions familières et courantes. Ce cours vous prépare directement à réussir l'examen DELF A1.",
    },
    duration: { bn: '১৬ সপ্তাহ', fr: '16 semaines' },
    weeks: { bn: a1Weeks, fr: a1WeeksFr },
  },
  {
    id: 'a2',
    slug: 'delf-a2',
    key: 'course.a2',
    level: 'DELF A2',
    price: 89,
    image: 'courses/delf-a2.jpg',
    demoVideoId: 'b0LWuHgPuvs',
    objective: {
      bn: 'এই কোর্স আপনার ভিত্তি মজবুত করে এবং অতীতের ঘটনা বর্ণনা, দৈনন্দিন পরিস্থিতিতে (স্বাস্থ্য, কাজ, অবসর) নিজের প্রয়োজন প্রকাশ এবং কার্যকরভাবে DELF A2 পরীক্ষার প্রস্তুতি নিতে সাহায্য করে।',
      fr: "Ce cours consolide vos bases et vous permet de décrire des événements passés, d'exprimer vos besoins dans des situations courantes (santé, travail, loisirs) et de vous préparer efficacement à l'examen DELF A2.",
    },
    duration: { bn: '১৬ সপ্তাহ', fr: '16 semaines' },
    weeks: { bn: a2Weeks, fr: a2WeeksFr },
  },
  {
    id: 'b1',
    slug: 'delf-b1',
    key: 'course.b1',
    level: 'DELF B1',
    price: 120,
    image: 'courses/delf-b1.jpg',
    demoVideoId: 'vKP0FN7imj0',
    objective: {
      bn: 'আপনি যুক্তি দিতে, নিজের মতামত ন্যায্যতা প্রমাণ করতে এবং প্রকৃত ডকুমেন্ট (সংবাদপত্র, রেডিও অনুষ্ঠান) বুঝতে শিখবেন। এই স্তর ভ্রমণ বা ফ্রান্সে বেশিরভাগ পরিস্থিতি সামলাতে আপনাকে স্বাবলম্বী করে তোলে।',
      fr: "Vous apprendrez à argumenter, à justifier vos opinions et à comprendre des documents authentiques (articles, émissions radio). Ce niveau vous rend autonome dans la plupart des situations rencontrées en voyage ou en France.",
    },
    duration: { bn: '১৬ সপ্তাহ', fr: '16 semaines' },
    weeks: { bn: b1Weeks, fr: b1WeeksFr },
  },
  {
    id: 'b2',
    slug: 'delf-b2',
    key: 'course.b2',
    level: 'DELF B2',
    price: 150,
    image: 'courses/delf-b2.jpg',
    demoVideoId: 'vKP0FN7imj0',
    objective: {
      bn: 'B2 স্তর আপনাকে জটিল বিষয়ে আত্মবিশ্বাসের সাথে বিতর্ক করতে, বিভিন্ন দৃষ্টিভঙ্গি বিশ্লেষণ করতে এবং সাহিত্যিক বা পেশাদার টেক্সট বুঝতে সক্ষম করে তোলে। উচ্চশিক্ষা বা ফ্রান্সে ক্যারিয়ারের জন্য আদর্শ।',
      fr: "Le niveau B2 vous rend capable de débattre avec assurance sur des sujets complexes, d'analyser des points de vue et de comprendre des textes littéraires ou professionnels. Idéal pour les études supérieures ou une carrière en France.",
    },
    duration: { bn: '১৬ সপ্তাহ', fr: '16 semaines' },
    weeks: { bn: b2Weeks, fr: b2WeeksFr },
  },
];

export const courses: CourseData[] = rawCourses;

export function getCourseBySlug(slug: string) {
  return courses.find((c) => c.slug === slug);
}

export function getLessonsCount(course: CourseData, lang: 'bn' | 'fr'): number {
  return course.weeks[lang].reduce((sum, w) => sum + w.classes.length, 0);
}

// Flattens a course's weekly plan into an ordered list of lessons +
// assignments for the student learning page's sidebar and progress
// tracking. Ids are stable across languages so completion state
// (stored per lesson id in Supabase) doesn't reset when the student
// switches language.
export function getFlatLessons(course: CourseData, lang: 'bn' | 'fr'): FlatLessonItem[] {
  const items: FlatLessonItem[] = [];
  course.weeks[lang].forEach((w) => {
    w.classes.forEach((title, idx) => {
      const id = `${course.id}-w${w.week}-l${idx}`;
      items.push({
        id,
        week: w.week,
        weekTitle: w.title,
        title,
        type: 'video',
        videoId: course.lessonVideoIds?.[id],
      });
    });
    items.push({
      id: `${course.id}-w${w.week}-assignment`,
      week: w.week,
      weekTitle: w.title,
      title: lang === 'bn' ? 'সাপ্তাহিক অ্যাসাইনমেন্ট' : 'Devoir de la semaine',
      type: 'assignment',
      text: w.assignment,
    });
  });
  return items;
}
