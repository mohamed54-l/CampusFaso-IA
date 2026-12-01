import type { KnowledgeBase } from "../types/knowledge";

export const HERO_CAMPUS_IMAGE = "/src/assets/images/hero_campus_ouaga_1796090452314.jpg";
export const GUIDE_LAPTOP_IMAGE = "/src/assets/images/guide_student_laptop_1796090451814.jpg";
export const HOUSING_IMAGE = "/src/assets/images/life_campus_housing_1796090451730.jpg";
export const LIBRARY_STUDY_IMAGE = "/src/assets/images/life_library_study_1796090452212.jpg";

export const DEFAULT_KNOWLEDGE_BASE: KnowledgeBase = {
  campaignTitle: "Campagne universitaire 2026-2027",
  disclaimer:
    "CampusFaso AI est un assistant indépendant d'information et d'orientation destiné aux bacheliers et étudiants du Burkina Faso. Le dépôt officiel des dossiers, les paiements et le suivi administratif s'effectuent exclusivement sur https://campusfaso.bf/.",
  rubriques: [
    {
      id: "orientations",
      indexLabel: "01. Orientations & Compte",
      title: "Orientations / Procédures d'orientation",
      shortDesc: "Créer son espace candidat (« Ouvrir mon compte »), déposer ses choix et suivre son dossier.",
      purpose:
        "Sous la tutelle du MESRSI, la Direction Générale de l'Enseignement Supérieur (DGES) pilote les orientations vers les universités publiques et privées du Burkina Faso via ce module.",
      steps: [
        "Cliquez sur « Ouvrir mon compte » sur campusfaso.bf avec votre numéro PV du Bac et une adresse email active.",
        "Complétez vos informations personnelles, votre série du Bac et téléversez les pièces demandées.",
        "Formulez vos vœux de filières selon votre série et validez votre dossier dans les délais de votre session.",
        "Suivez l'état d'avancement et les résultats d'orientation directement depuis votre tableau de bord.",
      ],
      targetUrl: "https://campusfaso.bf/",
      ctaLabel: "Ouvrir mon compte sur campusfaso.bf",
      featuredImage: GUIDE_LAPTOP_IMAGE,
    },
    {
      id: "filieres",
      indexLabel: "02. Trouver une filière",
      title: "Trouver une filière",
      shortDesc: "Explorer les offres de formation des universités publiques et privées selon sa série du Bac.",
      purpose:
        "Permet aux nouveaux et anciens bacheliers de consulter les licences, DUT, BTS et formations spécialisées accessibles en fonction de leur série (A, C, D, E, F, G, H, Bac Pro).",
      steps: [
        "Sélectionnez votre série de Baccalauréat pour filtrer uniquement les formations éligibles.",
        "Comparez les universités d'accueil (Joseph Ki-Zerbo, Nazi Boni, Norbert Zongo, Thomas Sankara, Lédéa Bernard Ouédraogo, etc.) et les établissements privés reconnus.",
        "Notez les conditions spécifiques (moyenne minimale, entretien, test ou capacité d'accueil) avant de classer vos vœux.",
      ],
      targetUrl: "https://campusfaso.bf/",
      ctaLabel: "Consulter les filières",
    },
    {
      id: "candidature",
      indexLabel: "03. Candidature & Liste",
      title: "Candidature et Liste candidature",
      shortDesc: "Soumettre sa candidature en ligne, vérifier sa présence sur les listes et procéder au paiement.",
      purpose:
        "Centralise le dépôt des candidatures par session (anciens bacheliers, 1ère session, 2ème session, bacheliers étrangers) ainsi que la consultation des listes publiées par la DGES.",
      steps: [
        "Vérifiez la période d'ouverture correspondant à votre profil (nouveau bachelier 1ère/2ème session, ancien bachelier ou étranger).",
        "Validez vos choix dans l'ordre de préférence et conservez votre récépissé de candidature.",
        "Consultez la rubrique « Liste candidature » et réglez les frais de dossier uniquement via les canaux indiqués sur campusfaso.bf.",
      ],
      targetUrl: "https://campusfaso.bf/",
      ctaLabel: "Accéder aux candidatures",
    },
    {
      id: "hebergement",
      indexLabel: "04. Hébergement",
      title: "Hébergement universitaire",
      shortDesc: "Formuler une demande de logement en cité universitaire et suivre l'attribution.",
      purpose:
        "Facilite la demande d'accès aux cités universitaires publiques gérées en lien avec le CENOU pour les étudiants orientés remplissant les critères sociaux et académiques.",
      steps: [
        "Assurez-vous d'avoir un compte actif et une orientation ou inscription universitaire validée.",
        "Renseignez le formulaire d'hébergement avec les pièces justificatives requises pendant la fenêtre d'ouverture.",
        "Vérifiez les listes d'attribution publiées sur la plateforme officielle.",
      ],
      targetUrl: "https://campusfaso.bf/",
      ctaLabel: "Voir la rubrique Hébergement",
    },
    {
      id: "ordinateur",
      indexLabel: "05. Ordinateur-Étudiant",
      title: "Un étudiant un ordinateur",
      shortDesc: "Accéder au programme national d'équipement informatique subventionné pour les étudiants.",
      purpose:
        "Permet aux étudiants régulièrement inscrits de déposer une demande pour acquérir un ordinateur portable dans le cadre du programme gouvernemental « Un étudiant, un ordinateur ».",
      steps: [
        "Connectez-vous à votre espace CampusFaso et ouvrez la rubrique Ordinateur-Étudiant.",
        "Vérifiez les critères d'éligibilité et les modalités de contribution affichés pour la campagne en cours.",
        "Soumettez votre demande avec votre attestation d'inscription universitaire et votre pièce d'identité.",
      ],
      targetUrl: "https://campusfaso.bf/",
      ctaLabel: "Découvrir le programme",
    },
    {
      id: "idh-frsit",
      indexLabel: "06. IDH & FRSIT",
      title: "IDH et FRSIT",
      shortDesc: "Suivre les initiatives dédiées au développement humain, à la recherche et à l'innovation.",
      purpose:
        "Donne accès aux informations institutionnelles du MESRSI concernant les indicateurs de développement humain (IDH) et le Forum National de la Recherche Scientifique et des Innovations Technologiques (FRSIT).",
      steps: [
        "Consultez les appels à projets, expositions scientifiques et concours d'innovation portés par le MESRSI.",
        "Informez-vous sur les opportunités de valorisation des travaux étudiants et de recherche appliquée.",
      ],
      targetUrl: "https://campusfaso.bf/",
      ctaLabel: "Explorer IDH & FRSIT",
    },
    {
      id: "guide-faq",
      indexLabel: "07. Guide & FAQ",
      title: "Guide d'utilisation et FAQ officielle",
      shortDesc: "Consulter les manuels pas-à-pas et réponses officielles aux incidents courants.",
      purpose:
        "Met à disposition les guides PDF/vidéo officiels et les réponses de l'équipe technique CampusFaso en cas de blocage de compte ou d'erreur de saisie.",
      steps: [
        "Consultez d'abord le Guide officiel avant toute validation définitive de vos vœux.",
        "En cas de blocage technique persistant, contactez le Numéro Vert 80 00 13 80 ou écrivez à orientation@campusfaso.bf.",
      ],
      targetUrl: "https://campusfaso.bf/",
      ctaLabel: "Consulter le Guide",
    },
    {
      id: "connexion",
      indexLabel: "08. Connexion",
      title: "Connexion à l'espace candidat",
      shortDesc: "Accéder à son compte existant pour modifier ses choix, payer ou télécharger son attestation.",
      purpose:
        "Porte d'entrée sécurisée pour tous les bacheliers et étudiants ayant déjà créé un compte sur la plateforme officielle.",
      steps: [
        "Munissez-vous de votre identifiant (email ou INE/numéro de dossier) et de votre mot de passe personnel.",
        "Utilisez la fonction de récupération par email si vous avez oublié vos accès, sans créer de compte en double.",
      ],
      targetUrl: "https://campusfaso.bf/",
      ctaLabel: "Se connecter sur campusfaso.bf",
    },
  ],
  campaignDates: [
    {
      id: "date-anciens",
      session: "Anciens bacheliers",
      label: "Demandes d'orientation (nationaux et étrangers)",
      period: "25/06 au 20/07/2026 (selon bandeau campusfaso.bf)",
      audience: "Bacheliers des sessions antérieures",
      status: "À confirmer sur campusfaso.bf",
      note: "Vérifiez les communiqués sur campusfaso.bf en cas d'extension ou de nouvelle session.",
    },
    {
      id: "date-1ere-session",
      session: "Nouveaux bacheliers — 1ère Session",
      label: "Demandes d'orientation, paiement et résultats",
      period: "Dépôt : 19–26/07 & 01–03/09/2026 · Paiement : 04–10/09/2026 · Résultats : 10–13/09/2026",
      audience: "Nouveaux bacheliers (universités publiques et privées)",
      status: "À confirmer sur campusfaso.bf",
      note: "Dates issues du bandeau Campagne 2026-2027 sur campusfaso.bf ; confirmez toujours sur le portail.",
    },
    {
      id: "date-2eme-session",
      session: "Nouveaux bacheliers — 2ème Session",
      label: "Demandes d'orientation, résultats et paiement",
      period: "Dépôt : 11–18/09/2026 · Paiement : 20–27/09/2026",
      audience: "Candidats de la deuxième session",
      status: "À confirmer sur campusfaso.bf",
      note: "Consultez la date exacte de publication des résultats directement sur campusfaso.bf.",
    },
    {
      id: "date-services-vie",
      session: "Hébergement & Ordinateur-Étudiant",
      label: "Campagnes d'hébergement CENOU et programme Un étudiant un ordinateur",
      period: "Ouverture après confirmation des inscriptions universitaires",
      audience: "Étudiants régulièrement inscrits au Burkina Faso",
      status: "À venir",
      note: "Conservez votre attestation d'inscription et vos pièces d'identité numérisées.",
    },
  ],
  articles: [
    {
      id: "art-arriver-univ",
      theme: "Arriver à l'université",
      title: "Préparer son dossier d'orientation et réussir sa rentrée LMD",
      summary:
        "De l'obtention du relevé de notes du Bac jusqu'à l'inscription administrative et pédagogique dans les universités publiques et privées du Burkina Faso.",
      readingMinutes: 5,
      steps: [
        "Rassemblez en version numérique nette (PDF ou JPEG lisible) votre CNIB ou passeport, votre relevé de notes/attestation du Bac et votre extrait d'acte de naissance.",
        "Créez un seul compte sur campusfaso.bf avec une adresse email personnelle dont vous maîtrisez le mot de passe.",
        "Une fois votre attestation d'orientation obtenue auprès de la DGES, finalisez rapidement votre inscription administrative puis pédagogique dans votre UFR ou institut d'accueil.",
        "Familiarisez-vous avec le système LMD (Licence-Master-Doctorat), les Unités d'Enseignement (UE) et le calcul des crédits semestriels.",
      ],
      checklist: [
        "Attestation de succès ou relevé de notes du Baccalauréat",
        "CNIB, passeport ou carte consulaire en cours de validité",
        "Extrait d'acte de naissance",
        "Photos d'identité récentes",
        "Adresse email personnelle active et numéro de téléphone joignable",
      ],
      officialUrls: [
        { label: "Portail officiel CampusFaso", url: "https://campusfaso.bf/" },
        { label: "MESRSI Burkina Faso", url: "https://mesrsi.gov.bf/" },
      ],
      imageUrl: LIBRARY_STUDY_IMAGE,
      updatedAt: "2026-11-30",
    },
    {
      id: "art-logement",
      theme: "Logement",
      title: "Hébergement universitaire : demander une cité ou trouver un logement sûr",
      summary:
        "Comment déposer une demande d'hébergement via CampusFaso et anticiper votre installation à Ouagadougou, Bobo-Dioulasso, Koudougou, Ouahigouya ou Dori.",
      readingMinutes: 4,
      steps: [
        "Consultez la rubrique « Hébergement » sur campusfaso.bf dès l'ouverture officielle de la campagne de logement.",
        "Préparez votre attestation d'inscription universitaire et les justificatifs sociaux demandés.",
        "Si vous cherchez un logement privé hors campus, privilégiez la proximité des lignes de transport ou du campus et vérifiez toujours le contrat de bail avec un proche.",
      ],
      checklist: [
        "Attestation d'orientation ou d'inscription universitaire de l'année en cours",
        "Copie de la CNIB",
        "Justificatifs de situation sociale ou de provenance géographique",
      ],
      officialUrls: [
        { label: "Rubrique Hébergement sur CampusFaso", url: "https://campusfaso.bf/" },
      ],
      imageUrl: HOUSING_IMAGE,
      updatedAt: "2026-11-30",
    },
    {
      id: "art-aides-bourses",
      theme: "Aides & Bourses",
      title: "Bourses, aides et prêt FONER : comprendre vos options de financement",
      summary:
        "Panorama clair des soutiens financiers accessibles aux étudiants burkinabè : prêt et aide FONER, bourses nationales et orientation du CIOSPB.",
      readingMinutes: 5,
      steps: [
        "Consultez le site officiel du FONER (foner.bf) pour connaître les conditions d'éligibilité aux aides et prêts étudiants, ainsi que le calendrier des dépôts de dossiers.",
        "Vérifiez auprès du CIOSPB (ciospb.bf) les appels à candidatures pour les bourses nationales ou de coopération.",
        "Gardez toujours une copie de votre relevé d'inscription et de votre emploi du temps universitaire à jour.",
      ],
      checklist: [
        "Certificat ou attestation d'inscription universitaire",
        "Relevés de notes académiques précédents (pour renouvellement ou prêt)",
        "Pièce d'identité nationale (CNIB)",
        "Fiche de demande signée selon les directives du FONER ou du CIOSPB",
      ],
      officialUrls: [
        { label: "Site officiel du FONER", url: "https://foner.bf/" },
        { label: "Site officiel du CIOSPB", url: "https://ciospb.bf/" },
      ],
      updatedAt: "2026-11-30",
    },
    {
      id: "art-equipement",
      theme: "Équipement",
      title: "Programme Un étudiant un ordinateur et boîte à outils numérique",
      summary:
        "Tout savoir sur l'initiative Ordinateur-Étudiant sur CampusFaso et comment s'équiper efficacement pour suivre ses cours et recherches.",
      readingMinutes: 3,
      steps: [
        "Accédez à la rubrique « Ordinateur-Étudiant » depuis votre compte campusfaso.bf lorsque la session de commande est ouverte.",
        "Vérifiez votre éligibilité, le modèle proposé et les modalités officielles de paiement et de retrait.",
        "Sauvegardez systématiquement vos cours, TP et mémoires sur un espace cloud ou disque externe sécurisé.",
      ],
      checklist: [
        "Compte CampusFaso vérifié",
        "Carte d'étudiant ou attestation d'inscription en cours",
        "Pièce d'identité (CNIB ou passeport)",
      ],
      officialUrls: [
        { label: "Programme Ordinateur-Étudiant", url: "https://campusfaso.bf/" },
      ],
      imageUrl: GUIDE_LAPTOP_IMAGE,
      updatedAt: "2026-11-30",
    },
    {
      id: "art-organisation",
      theme: "Organisation des études",
      title: "Choisir sa filière selon sa série du Bac et réussir son année universitaire",
      summary:
        "Méthode concrète pour aligner série du Bac, débouchés professionnels et choix de vœux sur CampusFaso, puis organiser son travail dès la 1ère semaine.",
      readingMinutes: 6,
      steps: [
        "Utilisez la rubrique « Trouver une filière » sur campusfaso.bf pour lister uniquement les parcours compatibles avec votre série (A, C, D, E, F, G, H ou Bac Pro).",
        "Équilibrez vos choix : placez une filière très sélective en vœu 1 si vous y tenez, mais sécurisez toujours des filières cohérentes avec votre moyenne et vos points forts aux vœux suivants.",
        "Dès la rentrée, repérez votre bibliothèque universitaire, les travaux dirigés (TD) obligatoires et formez un petit groupe de révision régulier.",
      ],
      checklist: [
        "Analyse de vos notes dans les matières dominantes de votre série",
        "Vérification des débouchés et de la localisation de l'université",
        "Planification hebdomadaire cours + TD + révisions en bibliothèque",
      ],
      officialUrls: [
        { label: "Trouver une filière sur CampusFaso", url: "https://campusfaso.bf/" },
        { label: "CIOSPB — Information et orientation", url: "https://ciospb.bf/" },
      ],
      updatedAt: "2026-11-30",
    },
  ],
  faqs: [
    {
      id: "faq-1",
      category: "Compte & Connexion",
      question: "Comment ouvrir mon compte sur CampusFaso ?",
      answer:
        "Rendez-vous sur https://campusfaso.bf/ puis cliquez sur « Ouvrir mon compte ». Utilisez une adresse email personnelle active et saisissez exactement les informations figurant sur votre attestation ou relevé du Baccalauréat. Évitez de créer plusieurs comptes pour un même candidat.",
      officialLink: "https://campusfaso.bf/",
      updatedAt: "2026-11-30",
    },
    {
      id: "faq-2",
      category: "Orientation & DGES",
      question: "Quelle est la différence entre CampusFaso AI et campusfaso.bf ?",
      answer:
        "CampusFaso AI est un assistant indépendant d'information et d'orientation conçu pour répondre rapidement à vos questions sur les démarches et la vie estudiantine. Le dépôt officiel des candidatures, les paiements et la gestion des orientations restent exclusivement assurés par la plateforme officielle https://campusfaso.bf/ sous l'autorité du MESRSI et de la DGES.",
      officialLink: "https://campusfaso.bf/",
      updatedAt: "2026-11-30",
    },
    {
      id: "faq-3",
      category: "Filières & Choix",
      question: "Comment savoir à quelles filières ma série du Bac me donne droit ?",
      answer:
        "Utilisez la rubrique « Trouver une filière » sur https://campusfaso.bf/. Elle affiche les formations publiques et privées accessibles selon votre série du Baccalauréat et précise les éventuelles conditions spécifiques d'admission.",
      officialLink: "https://campusfaso.bf/",
      updatedAt: "2026-11-30",
    },
    {
      id: "faq-4",
      category: "Dates & Paiements",
      question: "Où vérifier les dates exactes et les montants officiels des frais ?",
      answer:
        "Les dates précises d'ouverture/clôture des sessions (1ère session, 2ème session, anciens bacheliers, bacheliers étrangers) ainsi que les montants et modalités de paiement sont publiés exclusivement par communiqué officiel sur https://campusfaso.bf/. En cas de doute, appelez le Numéro Vert 80 00 13 80.",
      officialLink: "https://campusfaso.bf/",
      updatedAt: "2026-11-30",
    },
    {
      id: "faq-5",
      category: "Bacheliers étrangers",
      question: "Un titulaire d'un Baccalauréat étranger peut-il candidater sur CampusFaso ?",
      answer:
        "Oui, CampusFaso prévoit une procédure dédiée aux bacheliers étrangers souhaitant intégrer l'enseignement supérieur au Burkina Faso. Consultez les pièces d'équivalence et les délais spécifiques dans les communiqués sur https://campusfaso.bf/ ou contactez orientation@campusfaso.bf.",
      officialLink: "https://campusfaso.bf/",
      updatedAt: "2026-11-30",
    },
    {
      id: "faq-6",
      category: "Hébergement & Équipement",
      question: "Comment demander un logement universitaire ou un ordinateur-étudiant ?",
      answer:
        "Connectez-vous à votre compte sur https://campusfaso.bf/ et accédez aux rubriques dédiées « Hébergement » ou « Ordinateur-Étudiant » dès l'annonce de l'ouverture des campagnes correspondantes.",
      officialLink: "https://campusfaso.bf/",
      updatedAt: "2026-11-30",
    },
  ],
  contacts: {
    phones: ["(+226) 07 38 69 69", "(+226) 52 36 69 71"],
    tollFree: "80 00 13 80",
    tollFreeHours: "Jours ouvrables, de 8h00 à 18h00",
    emails: ["orientation@campusfaso.bf", "campusfaso@gmail.com"],
    socials: [
      { label: "Facebook", handle: "CampusFaso Officiel", url: "https://www.facebook.com/" },
      { label: "Twitter / X", handle: "@CampusFaso", url: "https://x.com/" },
      { label: "YouTube", handle: "CampusFaso TV", url: "https://www.youtube.com/" },
      { label: "LinkedIn", handle: "CampusFaso", url: "https://www.linkedin.com/" },
      { label: "Instagram", handle: "@campusfaso", url: "https://www.instagram.com/" },
    ],
    institutions: [
      {
        name: "CampusFaso",
        role: "Portail officiel unique d'orientation et services étudiants",
        url: "https://campusfaso.bf/",
      },
      {
        name: "MESRSI",
        role: "Ministère de l'Enseignement Supérieur, de la Recherche Scientifique et de l'Innovation",
        url: "https://mesrsi.gov.bf/",
      },
      {
        name: "MENAPLN",
        role: "Ministère de l'Éducation Nationale",
        url: "https://mena.gouv.bf/",
      },
      {
        name: "CIOSPB",
        role: "Centre National de l'Information, de l'Orientation Scolaire et Professionnelle, et des Bourses",
        url: "https://ciospb.bf/",
      },
      {
        name: "FONER",
        role: "Fonds National pour l'Éducation et la Recherche",
        url: "https://foner.bf/",
      },
    ],
  },
};
