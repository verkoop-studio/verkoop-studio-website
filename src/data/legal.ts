import type { Bi } from './types'

// Matches the public site as of 1 November 2026. Not a substitute for advice on a client project.
export interface LegalSection {
  title: Bi<string>
  paragraphs: Bi<string[]>
}

export interface LegalDocument {
  path: '/privacy' | '/voorwaarden'
  title: Bi<string>
  description: Bi<string>
  updated: Bi<string>
  notice: Bi<string>
  sections: LegalSection[]
}

export const legalDocuments = {
  privacy: {
    path: '/privacy',
    title: { nl: 'Privacybeleid', en: 'Privacy policy' },
    description: {
      nl: 'Privacybeleid van Verkoop Studio voor bezoekers en aanvragen op verkoop.studio.',
      en: 'Privacy policy of Verkoop Studio for visitors and enquiries on verkoop.studio.',
    },
    updated: { nl: '11 december 2026', en: '11 December 2026' },
    notice: {
      nl: 'Dit beleid gaat over bezoekers van verkoop.studio en over mensen die de studio schrijven. Het is niet het privacybeleid van de klanten van een klant.',
      en: 'This policy covers visitors to verkoop.studio and people who write to the studio. It is not the privacy policy of a client’s own customers.',
    },
    sections: [
      {
        title: { nl: 'Verantwoordelijke', en: 'Who is responsible' },
        paragraphs: {
          nl: [
            'Verkoop Studio is de naam op deze site. De studio werkt vanuit Lochristi. Verantwoordelijke is TanguyDeBee BV, een besloten vennootschap met zetel te Zilverbergstraat 176, 8800 Roeselare, België. Het ondernemingsnummer is 1002.613.972. Het btw-nummer is BE 1002.613.972. De vennootschap is onderworpen aan de btw. Bestuurder is Tanguy De Brabandere. Je bereikt de vennootschap via stef@verkoop.studio.',
            'Het beleid gaat over deze website en over aanvragen aan de studio. Het is niet het privacybeleid van de webshop, het advertentieaccount of het CRM van een klant.',
          ],
          en: [
            'Verkoop Studio is the name on this site. The studio works from Lochristi. The controller is TanguyDeBee BV, a Belgian private limited company, with its registered office at Zilverbergstraat 176, 8800 Roeselare, Belgium. The enterprise number is 1002.613.972. The VAT number is BE 1002.613.972. The company is VAT-registered. The director is Tanguy De Brabandere. You reach the company at stef@verkoop.studio.',
            'The policy is about this website and about enquiries to the studio. It is not the privacy policy of a customer’s shop, ads account or CRM.',
          ],
        },
      },
      {
        title: { nl: 'Contactformulier', en: 'Contact form' },
        paragraphs: {
          nl: [
            'Op /contact zijn naam, e-mailadres, telefoon, doel en uitdaging verplicht. Bedrijf, website, beschikbaar budget, kanalen, timing en een extra notitie zijn optioneel. Meegestuurd worden een inzending-id, een formulier-id, de taal en de campagneherkomst: UTM, de verwijzer, en een LinkedIn-klik-id als die er is. Wanneer ze beschikbaar zijn, gaan ook de client-id en de sessie-id van Google Analytics mee. Een verborgen spamveld telt niet als persoonsgegeven.',
            'Je vraagt zelf om een antwoord en om opvolging van een mogelijke opdracht, vóór een contract. De site zegt dat de studio binnen 24 uur antwoordt per e-mail of telefoon. Resend bewaart het contact in een segment, stuurt een melding aan de studio en een bevestiging aan jou, en start een opvolging tenzij je uitgeschreven bent. Dezelfde aanvraag gaat ook naar het CRM van de studio wanneer die koppeling aanstaat.',
          ],
          en: [
            'On /contact, name, email address, phone, goal and challenge are required. Company, website, available budget, channels, timing and an extra note are optional. A submission id, a form id, the language and the campaign source are sent too: UTM, the referrer, and a LinkedIn click id when there is one. When they are available, the Google Analytics client id and session id go with the enquiry. A hidden spam field does not count as a person’s data.',
            'You ask for an answer and for follow-up on a possible project, before a contract. The site says the studio replies within 24 hours by email or phone. Resend stores the contact in a segment, sends a notification to the studio and a confirmation to you, and starts a follow-up unless you have unsubscribed. The same enquiry also goes to the studio’s CRM when that connection is on.',
          ],
        },
      },
      {
        title: { nl: 'Een gesprek boeken', en: 'Booking a call' },
        paragraphs: {
          nl: [
            'Na een aanvraag, of op /gesprek, kun je zelf een moment kiezen voor een kennismaking. Daarvoor zijn je naam, e-mailadres en telefoonnummer nodig. Om de vrije momenten te tonen leest de site in de agenda van de studio alleen wanneer die bezet is.',
            'Een geboekt gesprek wordt een afspraak in de Google Agenda van de studio, met je naam, e-mailadres en telefoonnummer. Google stuurt je een uitnodiging, met een link naar Google Meet wanneer die er is. Resend stuurt je een bevestiging en, wanneer het gesprek meer dan een dag later valt, de dag ervoor een herinnering. De studio krijgt een melding. Het gesprek komt als notitie in het CRM van de studio wanneer die koppeling aanstaat. Kent Resend je adres al van een aanvraag, dan staat daar ook dat er een gesprek is, zodat de opvolging daar rekening mee houdt.',
            'Met de link in je bevestiging verplaats of annuleer je het gesprek. Die link zet een cookie die één uur blijft, zodat de pagina weet om welk gesprek het gaat. De cookie dient alleen daarvoor.',
          ],
          en: [
            'After an enquiry, or on /gesprek, you can pick a time for an intro call yourself. That needs your name, email address and phone number. To show the free times, the site reads from the studio’s calendar only when it is busy.',
            'A booked call becomes an appointment in the studio’s Google Calendar, with your name, email address and phone number. Google sends you an invitation, with a Google Meet link when there is one. Resend sends you a confirmation and, when the call is more than a day away, a reminder the day before. The studio gets a notification. The call is added as a note in the studio’s CRM when that connection is on. If Resend already knows your address from an enquiry, it also records there that a call exists, so the follow-up takes it into account.',
            'With the link in your confirmation you move or cancel the call. That link sets a cookie that lasts one hour, so the page knows which call it is about. The cookie is used for nothing else.',
          ],
        },
      },
      {
        title: { nl: 'Nieuwsbrief', en: 'Newsletter' },
        paragraphs: {
          nl: [
            'De nieuwsbrief op de site vraagt je e-mailadres, een expliciet vak voor toestemming, en je taal. Resend bewaart dat adres met die toestemming, in een segment.',
            'Dit steunt op je toestemming. Je trekt ze in via stef@verkoop.studio. Via dat adres, en via deze pagina, vraag je ook inzage of verwijdering.',
          ],
          en: [
            'The newsletter on the site asks for your email address, an explicit consent tick, and your language. Resend stores that address with that consent, in a segment.',
            'This relies on your consent. You withdraw it by emailing stef@verkoop.studio. You use that address, and this page, to ask for access or deletion too.',
          ],
        },
      },
      {
        title: { nl: 'Meting', en: 'Measurement' },
        paragraphs: {
          nl: [
            'De site vraagt geen cookietoestemming voordat deze tools starten. Ze dienen om bezoeken, advertenties en paginagebruik te begrijpen. Meta Pixel stuurt een PageView bij het laden, en een Lead-event pas na een bevestigde formulierinzending of een klik op de knop om je aan te melden voor het CRM, zonder contactgegevens. Google Analytics 4 draait op twee properties. Microsoft Clarity start nadat de pagina geladen is. Clarity schermt de chat en de nieuwsbrief af. Het contactformulier niet. Current, het eigen meetscript van de studio op perfomance.verkoop.studio, stuurt bij een lead alleen een formulier-id en de methode.',
            'De FAQ-chat antwoordt in de browser vanuit de pagina’s van de site. Het gesprek wordt niet op de server van de studio bewaard. YouTube-video’s gebruiken het domein youtube-nocookie. De video bovenaan de homepage laadt automatisch en start zonder geluid. De andere video’s op de homepage laden met de pagina. De browser onthoudt de gekozen taal, de campagneherkomst voor een aanvraag, of het nieuwsbriefpaneel is weggeklikt, en een sessievlag zodat dezelfde lead niet twee keer telt.',
          ],
          en: [
            'The site does not ask for cookie consent before these tools run. They are there to understand visits, ads and how pages are used. Meta Pixel sends a PageView on load, and a Lead event only after a confirmed form capture or a click on the button to sign up for the CRM, without contact details. Google Analytics 4 runs on two properties. Microsoft Clarity starts after the page has loaded. Clarity masks the chat and the newsletter. It does not mask the contact form. Current, the studio’s own measurement script at perfomance.verkoop.studio, sends only a form id and the method with a lead.',
            'The FAQ chat answers in the browser from the site’s own pages. The conversation is not stored on the studio’s server. YouTube videos use the youtube-nocookie domain. The video at the top of the homepage loads automatically and starts muted. The other videos on the homepage load with the page. The browser stores the chosen language, the campaign source for an enquiry, whether the newsletter panel was dismissed, and a session flag so the same lead is not counted twice.',
          ],
        },
      },
      {
        title: { nl: 'Bewaren en jouw rechten', en: 'Keeping data and your rights' },
        paragraphs: {
          nl: [
            'Gegevens van een aanvraag blijven bewaard zolang de studio nog opvolgt, en zolang dat nodig is om later een vraag over die aanvraag te beantwoorden. Nieuwsbriefgegevens blijven tot je uitschrijft of om verwijdering vraagt. Meetgegevens blijven volgens de instellingen van die tools.',
            'Verkoop Studio deelt gegevens met Resend voor e-mail en contacten, met het eigen CRM wanneer een formulier gekoppeld is, met Google voor de afspraak en de uitnodiging wanneer je een gesprek boekt, met Meta, Google, Microsoft en Current voor de meting, en met YouTube wanneer een video laadt. Voor inzage, verbetering, verwijdering of bezwaar mail je stef@verkoop.studio. De studio antwoordt op dat verzoek. Je kunt ook een klacht indienen bij de Gegevensbeschermingsautoriteit in België.',
          ],
          en: [
            'Enquiry details are kept while the studio is still following up, and for as long as needed to answer a later question about that request. Newsletter details are kept until you unsubscribe or ask for deletion. Measurement data is kept under the settings of those tools.',
            'Verkoop Studio shares data with Resend for email and contacts, with its own CRM when a form is connected, with Google for the appointment and the invitation when you book a call, with Meta, Google, Microsoft and Current for measurement, and with YouTube when a video loads. For access, correction, deletion or objection you email stef@verkoop.studio. The studio replies to that request. You can also complain to the Gegevensbeschermingsautoriteit in Belgium.',
          ],
        },
      },
    ],
  },
  terms: {
    path: '/voorwaarden',
    title: { nl: 'Algemene voorwaarden', en: 'Terms of service' },
    description: {
      nl: 'Algemene voorwaarden van Verkoop Studio voor werk dat start via verkoop.studio.',
      en: 'Terms of service of Verkoop Studio for work that starts on verkoop.studio.',
    },
    updated: { nl: '1 november 2026', en: '1 November 2026' },
    notice: {
      nl: 'Prijzen op deze site zijn geen contract. Een opdracht start wanneer jij en Verkoop Studio een voorstel allebei aanvaarden.',
      en: 'Prices on this site are not a contract. A job starts when you and Verkoop Studio both accept a proposal.',
    },
    sections: [
      {
        title: { nl: 'Deze pagina', en: 'This page' },
        paragraphs: {
          nl: [
            'Dit zijn de voorwaarden voor werk met Verkoop Studio. De contractpartij is TanguyDeBee BV, zetel Zilverbergstraat 176, 8800 Roeselare, ondernemingsnummer 1002.613.972, btw-nummer BE 1002.613.972. Ze zijn niet de voorwaarden van de klanten van een klant, en ze zijn niet het privacybeleid op /privacy.',
            'De site beschrijft het werk van de studio. Een pagina, een prijs of een pakket is geen bindend aanbod en geen aanvaarde opdracht.',
          ],
          en: [
            'These are the terms for working with Verkoop Studio. The contracting party is TanguyDeBee BV, registered office Zilverbergstraat 176, 8800 Roeselare, enterprise number 1002.613.972, VAT number BE 1002.613.972. They are not the terms of a client’s own customers, and they are not the privacy policy at /privacy.',
            'The site describes the studio’s work. A page, a price or a plan is not a binding offer and not an accepted job.',
          ],
        },
      },
      {
        title: { nl: 'Prijzen', en: 'Prices' },
        paragraphs: {
          nl: [
            'Growth Foundation kost €1.500 per maand voor de volledige aanpak zonder videoshoots. Growth Partner kost €2.500 per maand en voegt videoshoots toe. Growth Department kost €4.000 per maand en voegt volledig social media management toe, inclusief posts voor Instagram en TikTok.',
            'De site zegt niet of btw in die bedragen zit. Advertentiebudget betaal je aan het advertentieplatform, niet aan TanguyDeBee BV als deel van dat bedrag. Websites, webshops, apps en software op maat kunnen aparte projecten zijn. Het sales CRM en het marketingdashboard zitten in een pakket, zonder aparte publieke abonnementsprijs. Scope, advertentiebudget en licenties van derden staan in het voorstel.',
          ],
          en: [
            'Growth Foundation costs €1,500 per month for the full approach without video shoots. Growth Partner costs €2,500 per month and adds video shoots. Growth Department costs €4,000 per month and adds full social media management, including posts for Instagram and TikTok.',
            'The site does not say whether VAT is included in those amounts. Ad spend is paid to the ad platform, not to TanguyDeBee BV as part of that fee. Websites, webshops, apps and custom software can be separate projects. The sales CRM and the marketing dashboard are included in a plan, with no separate public subscription price. Scope, ad budget and third-party licences are set in the proposal.',
          ],
        },
      },
      {
        title: { nl: 'Een opdracht', en: 'A job' },
        paragraphs: {
          nl: [
            'Een opdracht bestaat alleen wanneer jij en Verkoop Studio het voorstel allebei aanvaarden. Het voorstel bepaalt de scope, de prijs, de betaling, de licenties en hoe het werk stopt.',
            'Deze pagina legt geen vervaldag, geen voorschot, geen rente en geen opzegtermijn vast.',
          ],
          en: [
            'A job exists only when you and Verkoop Studio both accept the proposal. The proposal sets the scope, the fee, the payment, the licences and how the work stops.',
            'This page does not set a due date, a deposit, interest or a notice period.',
          ],
        },
      },
      {
        title: { nl: 'Wat jij aanlevert', en: 'What you provide' },
        paragraphs: {
          nl: [
            'Je geeft juiste informatie en de toegang die het werk nodig heeft, zoals advertentieaccounts, de site en tracking, wanneer het voorstel dat zegt.',
            'Werk dat voor jou gemaakt is, wordt overgedragen zoals het voorstel beschrijft. Tot de afgesproken facturen voor dat werk betaald zijn, houdt TanguyDeBee BV de rechten op dat werk.',
          ],
          en: [
            'You give accurate information and the access the work needs, such as ad accounts, the site and tracking, when the proposal says so.',
            'Work made for you is handed over as the proposal describes. Until the agreed invoices for that work are paid, TanguyDeBee BV keeps the rights in that work.',
          ],
        },
      },
      {
        title: { nl: 'Aansprakelijkheid', en: 'Liability' },
        paragraphs: {
          nl: [
            'TanguyDeBee BV is niet aansprakelijk voor het resultaat van een advertentieplatform, voor jouw eigen cijfers, of voor een beslissing die jij neemt uit een rapport.',
            'Belgisch recht geldt. Een geschil gaat naar de rechtbanken die bevoegd zijn voor de zetel in Roeselare.',
          ],
          en: [
            'TanguyDeBee BV is not liable for the result of an ad platform, for your own numbers, or for a decision you make from a report.',
            'Belgian law applies. A dispute goes to the courts with jurisdiction over the registered office in Roeselare.',
          ],
        },
      },
      {
        title: { nl: 'Taal en contact', en: 'Language and contact' },
        paragraphs: {
          nl: [
            'Bij een verschil geldt de Nederlandse tekst boven de Engelse vertaling. Vragen over deze pagina stuur je naar stef@verkoop.studio.',
          ],
          en: [
            'Where they differ, the Dutch text prevails over the English translation. Questions about this page go to stef@verkoop.studio.',
          ],
        },
      },
    ],
  },
} satisfies Record<string, LegalDocument>

export type LegalSlug = keyof typeof legalDocuments
