import type { Language } from '../types/studio';

const DICTIONARY = {
  en: {
    // Nav
    navHome: 'Home',
    navAbout: 'About',
    navGallery: 'Gallery',
    navPackages: 'Packages',
    navBookCta: 'Book Session',
    navBackPublic: 'Back to Home',

    // Hero
    heroKicker: 'Yaoundé, Cameroon · Photo · Video · Web & Design',
    heroTitle: 'We shoot it. We edit it. We design it. We build it.',
    heroLead:
      'JT Studios is a two-person creative team led by Jack and Ghost. From studio photo shoots and edited cinema films to banners, client portfolios, and websites, everything stays cohesive under one roof.',
    heroPrimaryCta: 'Book a Session',
    heroSecondaryCta: 'About Us & Roles',

    // Proof strip
    stripPhotoLabel: 'Photography',
    stripPhotoValue: 'Shoots & Retouching',
    stripVideoLabel: 'Video Production',
    stripVideoValue: 'Filming & Editing',
    stripDesignLabel: 'Brand & Print',
    stripDesignValue: 'Banners, Flyers & Logos',
    stripWebLabel: 'Web Engineering',
    stripWebValue: 'Websites & Portfolios',

    // Services
    servicesTitle: 'What We Do',
    servicesIntro: 'Five creative disciplines split clearly between our two studio leads.',
    svcPhotoTitle: 'Photo Shoots & Editing',
    svcPhotoDesc: 'Studio portraits, outdoor sessions, and full event photography edited by Jack.',
    svcVideoTitle: 'Video Shooting & Editing',
    svcVideoDesc: 'Event coverage, cinema highlights, and social reels filmed and cut by Jack.',
    svcLogoTitle: 'Logos & Brand Identity',
    svcLogoDesc: 'Distinctive brand marks and visual systems designed by Ghost.',
    svcFlyerTitle: 'Banners & Flyers',
    svcFlyerDesc: 'High-impact event posters, promotional banners, and social graphics by Ghost.',
    svcWebTitle: 'Websites & Portfolios',
    svcWebDesc: 'Custom websites and client portfolio sites engineered from scratch by Ghost.',
    allServicesTitle: 'All Our Services',
    allServicesIntro:
      'Capture, create, edit, inspire — browse our complete catalog of photography, videography, editing, design, and digital services.',

    // About Page
    aboutTitle: 'About JT Studios',
    aboutIntro:
      'JT Studios brings photography, video production, graphic design, and web development together in one studio team in Yaoundé, Cameroon.',
    aboutWhoTitle: 'Who Takes Care of Which Thing',
    aboutWhoSub:
      'Every project has a dedicated specialist responsible from start to finish.',
    jackName: 'Jack',
    jackRole: 'Photography, Photo Editing & Video Editing',
    jackBio:
      'Jack handles everything behind the camera and in the editing suite—studio portraits, outdoor shoots, birthday and event coverage, color grading, and final video edits.',
    ghostName: 'Ghost',
    ghostRole: 'Website Development, Client Portfolios & Banners',
    ghostBio:
      'Ghost handles all digital design and development—building custom websites, creating portfolios for clients, and designing banners, flyers, and brand logos.',
    aboutWhyTitle: 'Why One Studio Team',
    aboutWhyText:
      'Instead of hiring separate freelancers who never talk to each other, Jack shoots and edits your visuals while Ghost builds your banners, flyers, and website around those exact assets.',

    // Gallery Page
    galleryTitle: 'Studio Gallery',
    galleryIntro:
      'Explore our latest photography, edited videos, websites, designs, client portfolios, and banners.',
    filterAll: 'All Work',
    filterPhoto: 'Photos',
    filterVideo: 'Videos',
    filterWebsite: 'Websites',
    filterDesign: 'Designs',
    filterPortfolio: 'Portfolios',
    filterBanner: 'Banners',
    filterOther: 'Other',
    searchPlaceholder: 'Search by client, title, or project...',
    emptyGalleryTitle: 'Studio showcase is being updated',
    emptyGallerySub:
      'New edited photos, videos, websites, designs, and banners will appear here shortly. Reach out if you want to start your own project.',
    emptyGalleryBtn: 'Book a Session',

    // FAQ
    faqTitle: 'Frequently Asked Questions',
    faq1Q: 'How do I start a project or session?',
    faq1A:
      'Pick a package on the Packages page or send us a message on WhatsApp. We confirm availability and next steps the same day.',
    faq2Q: 'How long does editing and delivery take?',
    faq2A:
      'Edited photos and highlight videos are delivered within 7–14 calendar days depending on the package scope.',
    faq3Q: 'Can I request changes on edits or designs?',
    faq3A:
      'Yes. We include review rounds for photo retouching, video pacing, banners, logos, and website layouts.',
    faq4Q: 'How is a booking date confirmed?',
    faq4A:
      'Submitting a request starts the reservation. Birthday, wedding, and event bookings are confirmed on our calendar with a 50% deposit.',
    faq5Q: 'Can Jack and Ghost handle a full launch together?',
    faq5A:
      'Yes. Jack can shoot and edit your photos and promo video while Ghost designs your banners, logo, and website.',

    // Contact
    contactTitle: "Let's Work Together",
    contactIntro: 'Tell us what you are planning and we will respond quickly on WhatsApp.',
    contactName: 'Your name',
    contactNeed: 'What do you need?',
    contactMessage: 'Project details',
    contactMessagePlaceholder: 'Tell us about your shoot, event, banner, or website...',
    contactSend: 'Send on WhatsApp',
    contactLocation: 'Petit Génie Damas, Yaoundé, Cameroon',
    contactHours: 'Mon – Sat, 8:00 AM – 6:00 PM',

    // Booking
    bookingBack: '← Back to Home',
    bookingTitle: 'Packages & Session Booking',
    bookingIntro:
      'Compare our packages in FCFA, check available dates, and send your reservation directly.',
    bookingFormTitle: 'Reserve Your Date',
    bookingSubmit: 'Confirm & Open WhatsApp',
    bookingDepositNote: 'Marriage and birthday bookings require a 50% deposit to secure your date.',
    bookingSavedTitle: 'Booking Request Saved',
    bookingSavedSub:
      'Your request is queued in our studio schedule. Tap below if WhatsApp did not open automatically.',
  },
  fr: {
    navHome: 'Accueil',
    navAbout: 'À propos',
    navGallery: 'Galerie',
    navPackages: 'Tarifs',
    navBookCta: 'Réserver',
    navBackPublic: 'Retour à l’accueil',

    heroKicker: 'Yaoundé, Cameroun · Photo · Vidéo · Web & Design',
    heroTitle: 'Nous tournons. Nous montons. Nous concevons. Nous construisons.',
    heroLead:
      'JT Studios est une équipe créative de deux spécialistes, Jack et Ghost. Des séances photo et montages vidéo jusqu’aux bannières, portfolios clients et sites web, tout reste cohérent.',
    heroPrimaryCta: 'Réserver une séance',
    heroSecondaryCta: 'À propos & Rôles',

    stripPhotoLabel: 'Photographie',
    stripPhotoValue: 'Séances & Retouche',
    stripVideoLabel: 'Production Vidéo',
    stripVideoValue: 'Tournage & Montage',
    stripDesignLabel: 'Identité & Print',
    stripDesignValue: 'Bannières, Flyers & Logos',
    stripWebLabel: 'Développement Web',
    stripWebValue: 'Sites & Portfolios',

    servicesTitle: 'Nos Services',
    servicesIntro: 'Cinq disciplines créatives réparties clairement entre nos deux responsables.',
    svcPhotoTitle: 'Séances Photo & Retouche',
    svcPhotoDesc: 'Portraits en studio, séances en extérieur et événements retouchés par Jack.',
    svcVideoTitle: 'Tournage & Montage Vidéo',
    svcVideoDesc: 'Couverture d’événements, films résumés et reels montés par Jack.',
    svcLogoTitle: 'Logos & Identité',
    svcLogoDesc: 'Des identités visuelles distinctives créées par Ghost.',
    svcFlyerTitle: 'Bannières & Flyers',
    svcFlyerDesc: 'Affiches, bannières promotionnelles et visuels conçus par Ghost.',
    svcWebTitle: 'Sites Web & Portfolios',
    svcWebDesc: 'Sites web sur mesure et portfolios clients développés par Ghost.',
    allServicesTitle: 'Tous Nos Services',
    allServicesIntro:
      'Capturer, créer, monter, inspirer — découvrez l’ensemble de nos prestations en photo, vidéo, montage, design et web.',

    aboutTitle: 'À propos de JT Studios',
    aboutIntro:
      'JT Studios réunit photographie, production vidéo, design graphique et développement web au sein d’une même équipe à Yaoundé, Cameroun.',
    aboutWhoTitle: 'Qui s’occupe de quoi',
    aboutWhoSub: 'Chaque projet est pris en charge par le spécialiste dédié du début à la fin.',
    jackName: 'Jack',
    jackRole: 'Photographie, Retouche Photo & Montage Vidéo',
    jackBio:
      'Jack gère tout ce qui touche à la caméra et au montage : portraits en studio, séances en extérieur, couverture d’anniversaires et événements, étalonnage et montage vidéo final.',
    ghostName: 'Ghost',
    ghostRole: 'Développement Web, Portfolios Clients & Bannières',
    ghostBio:
      'Ghost gère tout le design numérique et le développement : création de sites web, réalisation de portfolios pour les clients, création de bannières, flyers et logos.',
    aboutWhyTitle: 'Pourquoi une seule équipe',
    aboutWhyText:
      'Au lieu de coordonner plusieurs prestataires, Jack capture et monte vos images pendant que Ghost conçoit vos bannières, flyers et votre site web autour de ces mêmes visuels.',

    galleryTitle: 'Galerie du Studio',
    galleryIntro:
      'Découvrez nos dernières photos, vidéos montées, sites web, designs, portfolios clients et bannières.',
    filterAll: 'Tout voir',
    filterPhoto: 'Photos',
    filterVideo: 'Vidéos',
    filterWebsite: 'Sites Web',
    filterDesign: 'Designs',
    filterPortfolio: 'Portfolios',
    filterBanner: 'Bannières',
    filterOther: 'Autres',
    searchPlaceholder: 'Rechercher un client, titre ou projet...',
    emptyGalleryTitle: 'La vitrine du studio est en cours de mise à jour',
    emptyGallerySub:
      'Nos nouvelles photos, vidéos, sites web, designs et bannières seront bientôt publiés ici. Contactez-nous pour lancer votre projet.',
    emptyGalleryBtn: 'Réserver une séance',

    faqTitle: 'Questions Fréquentes',
    faq1Q: 'Comment démarrer un projet ou une séance ?',
    faq1A:
      'Choisissez une formule sur la page Tarifs ou écrivez-nous sur WhatsApp. Nous confirmons la disponibilité le jour même.',
    faq2Q: 'Quel est le délai de livraison après montage ?',
    faq2A:
      'Les photos retouchées et vidéos montées sont livrées sous 7 à 14 jours calendaires selon la formule.',
    faq3Q: 'Puis-je demander des modifications ?',
    faq3A:
      'Oui. Des séries de révisions sont prévues pour la retouche photo, le montage vidéo, les bannières, les logos et les sites web.',
    faq4Q: 'Comment la date est-elle confirmée ?',
    faq4A:
      'L’envoi du formulaire initie la demande. Les mariages, événements et anniversaires sont bloqués après un acompte de 50 %.',
    faq5Q: 'Jack et Ghost peuvent-ils gérer un lancement complet ?',
    faq5A:
      'Oui. Jack réalise et monte vos photos et vidéos pendant que Ghost conçoit vos bannières, logo et site web.',

    contactTitle: 'Travaillons Ensemble',
    contactIntro: 'Présentez-nous votre projet et recevez une réponse rapide sur WhatsApp.',
    contactName: 'Votre nom',
    contactNeed: 'De quoi avez-vous besoin ?',
    contactMessage: 'Détails du projet',
    contactMessagePlaceholder: 'Décrivez votre séance, événement, bannière ou site web...',
    contactSend: 'Envoyer sur WhatsApp',
    contactLocation: 'Petit Génie Damas, Yaoundé, Cameroun',
    contactHours: 'Lun – Sam, 8h00 – 18h00',

    bookingBack: '← Retour à l’accueil',
    bookingTitle: 'Formules & Réservation',
    bookingIntro:
      'Comparez nos tarifs en FCFA, vérifiez les dates disponibles et envoyez votre demande.',
    bookingFormTitle: 'Réserver votre date',
    bookingSubmit: 'Confirmer & Ouvrir WhatsApp',
    bookingDepositNote: 'Un acompte de 50 % confirme les réservations de mariage et d’anniversaire.',
    bookingSavedTitle: 'Demande Enregistrée',
    bookingSavedSub:
      'Votre demande est enregistrée. Cliquez ci-dessous si WhatsApp ne s’est pas ouvert automatiquement.',
  },
} as const;

export type TranslationKey = keyof typeof DICTIONARY.en;

export function t(lang: Language, key: TranslationKey): string {
  return DICTIONARY[lang][key] ?? DICTIONARY.en[key];
}
