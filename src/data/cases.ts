import type { CaseStudy, Lang } from './types'
import nooms from '../assets/cases/nooms.webp'
import pinacello from '../assets/cases/pinacello-website.webp'
import ekart from '../assets/cases/ekart.webp'
import healthfactor from '../assets/cases/healthfactor-website.webp'
import olearys from '../assets/cases/olearys.webp'

export const cases: CaseStudy[] = [
  {
    slug: 'pinacello',
    name: 'Pinacello',
    sector: { nl: 'Consumer ecommerce', en: 'Consumer ecommerce' },
    result: { nl: 'ROAS 7,87 over 30 dagen', en: 'ROAS 7.87 over 30 days' },
    status: 'ongoing',
    liveUrl: 'https://www.pinacello.com/',
    liveNote: {
      text: { nl: 'Pinacello maakt ambachtelijke likeuren in Dilbeek, zoals Cococello en IVOIR.', en: 'Pinacello makes craft liqueurs in Dilbeek, Belgium, such as Cococello and IVOIR.' },
      link: { nl: 'Bekijk de likeuren van Pinacello', en: 'See the Pinacello liqueurs' },
    },
    image: pinacello,
    video: '/videos/ads/pinacello-personal.mp4',
    videoPoster: '/images/ads/pinacello-personal.jpg',
    videoCaption: {
      nl: '20 verkopen uit één organische video. We focussen op zelfgemaakte producten.',
      en: '20 sales from one organic video. We focus on self-made products.',
    },
    summary: {
      nl: 'ROAS 7,87 over 30 dagen bij Pinacello. Van bijna geen online omzet naar een vaste inkomstenbron, met campagnes, landingspagina’s en conversie in één ecommerce-verkoopmotor.',
      en: 'ROAS 7.87 over 30 days at Pinacello. From almost no online revenue to a steady income stream, with campaigns, landing pages and conversion in one ecommerce sales engine.',
    },
    situation: {
      nl: 'Pinacello bouwt merkbekendheid op in een consumentenmarkt. De uitdaging is om die aandacht consequent te vertalen naar online verkoop, niet enkel naar bereik.',
      en: 'Pinacello is building brand awareness in a consumer market. The challenge is turning that attention consistently into online sales, not just reach.',
    },
    challenge: {
      nl: 'Bezoekers die via campagnes binnenkomen, hebben een directe, overtuigende route naar aankoop nodig, inclusief het juiste aanbod op het juiste moment.',
      en: 'Visitors arriving through campaigns need a direct, convincing route to purchase, including the right offer at the right moment.',
    },
    role: {
      nl: 'Ik werk aan de ecommerce en digitale groeikant van Pinacello, waaronder campagnes, landingspagina’s, conversie en online verkoop.',
      en: 'I work on the ecommerce and digital growth side of Pinacello, including campaigns, landing pages, conversion and online sales.',
    },
    built: {
      nl: [
        'Ecommerce-strategie',
        'Campagne-landingspagina’s',
        'Meta Ads',
        'Conversiegerichte content',
        'Aanbiedingen en bundels',
        'Retargeting',
        'Online verkoopflow',
      ],
      en: [
        'Ecommerce strategy',
        'Campaign landing pages',
        'Meta Ads',
        'Conversion-focused content',
        'Offers and bundles',
        'Retargeting',
        'Online sales flow',
      ],
    },
    measurement: {
      nl: 'Over 30 dagen haalde Pinacello een ROAS van 7,87, bij een break-even ROAS van 2,86. In de eerste maand groeide de online omzet met 120%.',
      en: 'Over 30 days Pinacello reached a ROAS of 7.87, against a break-even ROAS of 2.86. In the first month online revenue grew by 120%.',
    },
    objective: {
      nl: 'Aandacht voor het merk omzetten in meetbare ecommerce-omzet.',
      en: 'Turning brand attention into measurable ecommerce revenue.',
    },
  },
  {
    slug: 'e-kart',
    name: 'E-Kart',
    sector: { nl: 'Indoor karting · B2C & B2B', en: 'Indoor karting · B2C & B2B' },
    status: 'ongoing',
    image: ekart,
    summary: {
      nl: 'Van zin in een race naar een boeking. Digitale groei voor E-Kart in Gent, met aandacht voor particuliere rijders én zakelijke groepen.',
      en: 'From the thrill of racing to a booking. Digital growth for E-Kart in Ghent, focused on individual drivers and business groups.',
    },
    situation: {
      nl: 'E-Kart brengt indoor karting naar Gent. De digitale groeivraag speelt op twee fronten: consumenten bereiken die willen rijden en bedrijven aanspreken die een groepsactiviteit zoeken.',
      en: 'E-Kart brings indoor karting to Ghent. Digital growth involves two audiences: consumers looking to race and businesses looking for a group activity.',
    },
    challenge: {
      nl: 'Een individuele rijder en een organisator beslissen anders. De ene wil snel weten hoe hij kan rijden; de andere zoekt houvast om een activiteit voor een groep te organiseren. Beide routes moeten naar een duidelijke volgende stap leiden.',
      en: 'An individual driver and an event organiser make different decisions. One wants to know how to race; the other needs clarity to organise a group activity. Both journeys need a clear next step.',
    },
    role: {
      nl: 'Stef werkt aan de digitale groei van E-Kart, aan zowel de B2C- als de B2B-kant. De focus ligt op meer klanten en boekingen.',
      en: 'Stef works on digital growth for E-Kart across B2C and B2B, with a focus on attracting more customers and bookings.',
    },
    builtLabel: { nl: 'Focus van de aanpak', en: 'Focus of the approach' },
    built: {
      nl: ['B2C: de stap van interesse naar een boeking verduidelijken', 'B2B: inspelen op de vragen van groepsorganisatoren', 'Digitale groei verbinden aan klanten en boekingen'],
      en: ['B2C: clarify the path from interest to booking', 'B2B: address the needs of group organisers', 'Connect digital growth to customers and bookings'],
    },
    measurement: {
      nl: 'Het doel is meer klanten en boekingen, met afzonderlijke aandacht voor B2C en B2B. Er zijn voor deze case nog geen gevalideerde resultaatcijfers opgenomen.',
      en: 'The goal is more customers and bookings, with separate attention to B2C and B2B. No validated performance figures are included for this case yet.',
    },
    objective: {
      nl: 'Meer klanten en boekingen voor indoor karting in Gent.',
      en: 'More customers and bookings for indoor karting in Ghent.',
    },
  },
  {
    slug: 'nooms',
    name: 'Nooms',
    sector: { nl: 'Supplementen en ecommerce', en: 'Supplements and ecommerce' },
    result: { nl: 'Pre-sale uitverkocht', en: 'Pre-sale sold out' },
    status: 'ongoing',
    liveUrl: 'https://noomsdaily.com/',
    image: nooms,
    summary: {
      nl: 'Pre-sale via influencer marketing volledig uitverkocht. We werken verder aan een schaalbare digitale route van productontdekking tot herhaalaankoop.',
      en: 'Pre-sale sold out completely via influencer marketing. We are building a scalable digital route from product discovery to repeat purchase.',
    },
    situation: {
      nl: 'Nooms is een opbouwend ecommerce-merk in de supplementenmarkt, met zowel directe verkoop als retail- en B2B-ambities.',
      en: 'Nooms is a growing ecommerce brand in the supplements market, with both direct sales and retail/B2B ambitions.',
    },
    challenge: {
      nl: 'De volledige route, van productontdekking via influencers en campagnes tot eerste aankoop, herhaalaankoop en zakelijke kanalen, moet als één geheel functioneren.',
      en: 'The full route, from product discovery through influencers and campaigns to first purchase, repeat purchase and business channels, needs to function as one whole.',
    },
    role: {
      nl: 'Nooms is mijn eigen bedrijf. Ik bouw het zelf op, met focus op ecommerce, funnels, branding, verkoop en digitale groei.',
      en: 'Nooms is my own company. I’m building it myself, focused on ecommerce, funnels, branding, sales and digital growth.',
    },
    built: {
      nl: [
        'Ecommerce-opzet',
        'Productpositionering',
        'Landingspagina’s',
        'Pre-sale flow',
        'Influencer-funnel',
        'Denkwerk rond abonnementen',
        'Retail- en B2B-strategie',
        'E-mail- en acquisitiestructuur',
      ],
      en: [
        'Ecommerce setup',
        'Product positioning',
        'Landing pages',
        'Pre-sale flow',
        'Influencer funnel',
        'Subscription strategy thinking',
        'Retail and B2B strategy',
        'Email and acquisition structure',
      ],
    },
    measurement: {
      nl: 'De pre-sale, aangedreven door influencer marketing, was volledig uitverkocht. Groei in eerste aankopen en herhaalaankopen wordt gemeten van productontdekking tot klant.',
      en: 'The pre-sale, driven by influencer marketing, sold out completely. Growth in first purchases and repeat purchases is measured from product discovery to customer.',
    },
    objective: {
      nl: 'Een schaalbare digitale route bouwen van productontdekking tot eerste aankoop en herhaalaankoop.',
      en: 'Building a scalable digital route from product discovery to first purchase and repeat purchase.',
    },
  },
  {
    slug: 'healthfactor',
    name: 'Healthfactor',
    sector: { nl: 'Fitness · Persoonlijke videoadvertenties', en: 'Fitness · Personal video ads' },
    status: 'ongoing',
    image: healthfactor,
    video: '/videos/ads/healthfactor-personal.mp4',
    videoPoster: '/images/ads/healthfactor-personal.jpg',
    videoCaption: {
      nl: 'Een persoonlijk verhaal, rechtstreeks vanuit de gym. Bekijk de advertentie voor Healthfactor.',
      en: 'A personal story, straight from the gym. Watch the Healthfactor ad.',
    },
    summary: {
      nl: 'Een gezicht bij de gym. Healthfactor stelt zich voor met een persoonlijke videoadvertentie, gefilmd tussen de toestellen en trainingsplekken.',
      en: 'A face behind the gym. Healthfactor introduces itself through a personal video ad, filmed among the equipment and training spaces.',
    },
    situation: {
      nl: 'Wie een gym kiest, wil ook weten hoe het er aanvoelt. De Healthfactor-video laat de ruimte zien en geeft het woord aan iemand die de kijker persoonlijk aanspreekt.',
      en: 'Choosing a gym also means getting a feel for the place. The Healthfactor video shows the space and lets someone speak directly to the viewer.',
    },
    challenge: {
      nl: 'In een korte video moet duidelijk worden wat iemand kan verwachten. Een vertrouwd gezicht, beelden van de gym en leesbare ondertitels helpen het verhaal over te brengen.',
      en: 'A short video needs to make it clear what someone can expect. A familiar face, footage of the gym and readable subtitles help tell that story.',
    },
    role: {
      nl: 'De persoonlijke advertentie vormt hier het vertrekpunt: rechtstreeks in de camera vertellen, afwisselen met beelden op locatie en de boodschap ondersteunen met ondertitels.',
      en: 'The personal ad is the starting point here: speaking directly to camera, alternating with footage on location and supporting the message with subtitles.',
    },
    builtLabel: { nl: 'Wat je in de advertentie ziet', en: 'What you see in the ad' },
    built: {
      nl: ['Een persoon die de kijker rechtstreeks aanspreekt', 'Beelden uit de gym en verschillende trainingsplekken', 'Een verticale video met ingebouwde ondertitels'],
      en: ['A person speaking directly to the viewer', 'Footage from the gym and different training spaces', 'A vertical video with embedded subtitles'],
    },
    measurement: {
      nl: 'Bij dit soort campagnes kijken we naar aanvragen en kennismakingen, naast videoweergaven en klikken.',
      en: 'For this type of campaign, we look at enquiries and introductory appointments alongside video views and clicks.',
    },
    objective: {
      nl: 'Bezoekers laten kennismaken met de sfeer en de mensen achter Healthfactor.',
      en: 'Introduce viewers to the atmosphere and people behind Healthfactor.',
    },
  },
  {
    slug: 'olearys',
    name: "O'Learys",
    sector: { nl: 'Hospitality en entertainment', en: 'Hospitality and entertainment' },
    status: 'ongoing',
    liveUrl: 'https://olearys.be/gent/nl-be',
    image: olearys,
    summary: {
      nl: 'De volledige online flow van O’Learys Gent opgezet, van advertenties en landingspagina’s tot funnels en e-mailmarketing, met aparte trajecten voor B2C-bezoekers en B2B-organisatoren.',
      en: 'The full online flow of O’Learys Ghent set up, from ads and landing pages to funnels and email marketing, with separate paths for B2C visitors and B2B organisers.',
    },
    situation: {
      nl: 'O’Learys biedt een breed aanbod aan activiteiten, arrangementen en doelgroepen, van een avondje bowling met vrienden tot een volledig bedrijfsevent. Die breedte is een sterkte, maar maakt het ook lastig voor een bezoeker om snel de juiste keuze te maken.',
      en: 'O’Learys offers a wide range of activities, packages and audiences, from a night of bowling with friends to a full corporate event. That breadth is a strength, but it also makes it harder for a visitor to quickly find the right choice.',
    },
    challenge: {
      nl: 'De website bevat veel activiteiten, arrangementen en doelgroepen, maar B2C-bezoekers en zakelijke organisatoren hebben elk een ander beslistraject nodig.',
      en: 'The website contains many activities, packages and audiences, but B2C visitors and business organisers each need a different decision journey.',
    },
    role: {
      nl: 'Ik heb de volledige online flow van O’Learys opgezet, van advertentie tot e-mail: Meta- en Google-campagnes, B2C- en B2B-landingspagina’s, funnels, e-mailmarketing, tracking en conversie.',
      en: 'I set up the full online flow of O’Learys, from ad to email: Meta and Google campaigns, B2C and B2B landing pages, funnels, email marketing, tracking and conversion.',
    },
    built: {
      nl: [
        'B2C landingpagina-structuur',
        'B2B-pagina voor bedrijfsevents',
        'Arrangement- en occasion-flows',
        'Booking- en offerte-CTA’s',
        'Vertrouwenselementen en sociale bewijskracht in de structuur',
        'Afstemming van Meta- en Google-campagnes op de juiste pagina',
        'Trackingstructuur',
        'E-mailflows die boekingen en aanvragen opvolgen',
      ],
      en: [
        'B2C landing-page structure',
        'B2B page for company events',
        'Package and occasion flows',
        'Booking and proposal CTAs',
        'Trust elements and social proof built into the structure',
        'Alignment of Meta and Google campaigns to the right page',
        'Tracking structure',
        'Email flows that follow up bookings and requests',
      ],
    },
    measurement: {
      nl: 'Het doel is meer voltooide boekingen, meer gekwalificeerde B2B-aanvragen en duidelijkere meting van campagne tot omzet. Er zijn voor deze case nog geen gevalideerde resultaatcijfers opgenomen.',
      en: 'The goal is more completed bookings, more qualified B2B enquiries and clearer measurement from campaign to revenue. No validated performance figures are included for this case yet.',
    },
    objective: {
      nl: 'Meer voltooide boekingen, meer gekwalificeerde B2B-aanvragen en duidelijkere meting van campagne tot omzet.',
      en: 'More completed bookings, more qualified B2B enquiries, and clearer measurement from campaign to revenue.',
    },
  },
]

export const getCase = (slug: string) =>
  cases.find((c) => c.slug === slug)

/** What a case shows when it is listed: its published result, otherwise its sector. */
export const caseHeadline = (item: CaseStudy, lang: Lang) => item.result?.[lang] ?? item.sector[lang]
