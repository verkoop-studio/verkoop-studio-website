// The mails the booking system sends: to the lead (booked, moved, reminder)
// and to the host (booked, moved, cancelled). Copy lives here in both languages.
const TZ = 'Europe/Brussels'
const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

/** "dinsdag 15 december om 14:00", in the studio's time zone. */
export function formatWhen(date, lang = 'nl') {
  const locale = lang === 'en' ? 'en-GB' : 'nl-BE'
  const day = new Intl.DateTimeFormat(locale, { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long' }).format(date)
  const time = new Intl.DateTimeFormat(locale, { timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(date)
  return lang === 'en' ? `${day} at ${time}` : `${day} om ${time}`
}

function layout({ lang, preheader, title, paragraphs, button, link, signature }) {
  const font = 'font-family:Arial,Helvetica,sans-serif;'
  const p = line => `<tr><td style="padding-top:14px;${font}font-size:16px;line-height:25px;color:#33312d;">${line}</td></tr>`
  return `<!DOCTYPE html>
<html lang="${lang}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>${escape(title)}</title></head>
<body style="margin:0;background-color:#f5f3ee;${font}color:#111110;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escape(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" bgcolor="#f5f3ee" style="background-color:#f5f3ee;padding:28px 12px;">
<!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;">
<tr><td style="padding:0 4px 18px 4px;${font}font-size:17px;line-height:24px;font-weight:700;color:#111110;">Verkoop Studio</td></tr>
<tr><td bgcolor="#fbfaf7" style="background-color:#fbfaf7;border:1px solid #dcd8ce;border-radius:16px;padding:30px 26px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
<tr><td style="${font}font-size:25px;line-height:32px;font-weight:700;color:#111110;">${escape(title)}</td></tr>
${paragraphs.map(p).join('\n')}
${button ? `<tr><td style="padding-top:24px;"><a href="${escape(button.href)}" style="display:inline-block;background-color:#111110;color:#ffffff;${font}font-size:16px;line-height:20px;font-weight:700;text-decoration:none;padding:14px 22px;border-radius:999px;">${escape(button.label)}</a></td></tr>` : ''}
${link ? `<tr><td style="padding-top:22px;${font}font-size:14px;line-height:22px;color:#66635d;">${escape(link.lead)} <a href="${escape(link.href)}" style="color:#2b4bf2;">${escape(link.label)}</a></td></tr>` : ''}
<tr><td style="padding-top:24px;${font}font-size:16px;line-height:25px;color:#33312d;">${escape(signature)}</td></tr>
</table></td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table>
</body></html>`
}

/** The mail to the lead. `kind` is booked, moved or reminder. */
export function bookingMail(kind, { lead, host, start, length, meet, manage }) {
  const en = lead.lang === 'en'
  const lang = en ? 'en' : 'nl'
  const first = lead.naam.split(/\s+/)[0]
  const when = formatWhen(start, lang)
  const time = when.split(en ? ' at ' : ' om ')[1]
  const copy = en ? {
    booked: [`Your call is booked: ${when}`, 'Your call is booked.'],
    moved: [`Your call has moved to ${when}`, 'Your call has moved.'],
    reminder: [`Tomorrow at ${time}: your call with Verkoop Studio`, 'Your call is tomorrow.'],
    hello: `Hi ${first},`,
    line: `Your intro call with ${host.name} is on ${when}, Belgian time. It takes ${length} minutes.`,
    how: meet ? 'We meet by video call. The button below opens it.' : `${host.name} calls you on ${lead.telefoon}.`,
    invite: 'You also get a calendar invitation for this moment.',
    topic: 'We talk about your goal and what is stuck today. You do not have to prepare anything.',
    button: 'Open the video call', moveLead: 'Does the time no longer suit you?', move: 'Move or cancel the call',
  } : {
    booked: [`Je gesprek staat vast: ${when}`, 'Je gesprek staat vast.'],
    moved: [`Je gesprek is verplaatst naar ${when}`, 'Je gesprek is verplaatst.'],
    reminder: [`Morgen om ${time}: je gesprek met Verkoop Studio`, 'Morgen is je gesprek.'],
    hello: `Dag ${first},`,
    line: `Je kennismaking met ${host.name} is op ${when}, Belgische tijd. Het gesprek duurt ${length} minuten.`,
    how: meet ? 'We spreken af via een videogesprek. De knop hieronder opent het.' : `${host.name} belt je op ${lead.telefoon}.`,
    invite: 'Je krijgt ook een agenda-uitnodiging voor dit moment.',
    topic: 'We bespreken je doel en wat vandaag vastloopt. Je hoeft niets voor te bereiden.',
    button: 'Open het videogesprek', moveLead: 'Past het moment toch niet?', move: 'Verplaats of annuleer het gesprek',
  }
  const [subject, title] = copy[kind]
  const lines = [copy.hello, copy.line, copy.how, ...(kind === 'reminder' ? [] : [copy.invite]), copy.topic]
  const signature = `${host.name}, Verkoop Studio`
  return {
    subject,
    html: layout({
      lang, preheader: copy.line, title, paragraphs: lines.map(escape),
      button: meet ? { href: meet, label: copy.button } : null,
      link: { lead: copy.moveLead, href: manage, label: copy.move }, signature,
    }),
    text: [...lines, ...(meet ? [`${copy.button}: ${meet}`] : []), `${copy.moveLead} ${copy.move}: ${manage}`, '', signature].join('\n\n'),
  }
}

/** The mail to the host and the studio inbox. Always Dutch. */
export function hostMail(kind, { lead, host, start, length }) {
  const when = formatWhen(start, 'nl')
  const word = { booked: 'Gesprek geboekt', moved: 'Gesprek verplaatst', cancelled: 'Gesprek geannuleerd' }[kind]
  const lines = [
    `${word}: ${lead.naam}`,
    kind === 'cancelled' ? `Het ging om ${when}.` : `${when}, ${length} minuten, in de agenda van ${host.name}.`,
    `E-mail: ${lead.email}`,
    `Telefoon: ${lead.telefoon}`,
    ...(lead.form_id ? [`Formulier: ${lead.form_id}`] : []),
    kind === 'cancelled' ? 'Deze lead heeft geen moment meer. Volg op zoals een aanvraag zonder gesprek.' : 'Antwoord op deze mail om de lead rechtstreeks te schrijven.',
  ]
  const subject = `${word}: ${String(lead.naam).replace(/[\r\n]/g, ' ').slice(0, 80)}, ${when}`
  return {
    subject,
    html: layout({ lang: 'nl', preheader: lines[1], title: lines[0], paragraphs: lines.slice(1).map(escape), signature: 'Verkoop Studio, boekingssysteem' }),
    text: lines.join('\n'),
  }
}
