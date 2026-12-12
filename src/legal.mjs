// Impressum and privacy notice (the one exception to "every text in texts.mjs"). German is the binding text (the site is run from Germany);
// each page ends with a short English version. The operator's details are the only personal
// data on the site, published on purpose because German law requires them.

export const OPERATOR = {
  name: "Thomas Meißner",
  street: "Pirnaer Str. 52",
  city: "01809 Heidenau",
  country: { de: "Deutschland", en: "Germany" },
};

export const MAIL = {
  contact: "kontakt@domusvox.de",
  contactEn: "contact@domusvox.de",
  security: "security@domusvox.de",
  privacy: "datenschutz@domusvox.de",
  privacyEn: "privacy@domusvox.de",
};

const mail = (address) => `<a href="mailto:${address}">${address}</a>`;
const address = (lang) =>
  `${OPERATOR.name}<br>${OPERATOR.street}<br>${OPERATOR.city}<br>${OPERATOR.country[lang]}`;
const GITHUB_PRIVACY =
  "https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement";

export function impressumBody() {
  return `<h1 class="ba-site-title">Impressum</h1>
<p>Angaben nach § 5 Digitale-Dienste-Gesetz (DDG)</p>
<p>${address("de")}</p>
<h2 class="ba-site-h3">Kontakt</h2>
<p>E-Mail: ${mail(MAIL.contact)}</p>
<p>Sicherheitslücken bitte an ${mail(MAIL.security)} oder über <a href="https://github.com/motom001/domusvox/security">GitHub</a> melden.</p>
<h2 class="ba-site-h3">Verantwortlich für den Inhalt</h2>
<p>${OPERATOR.name}, Anschrift wie oben (§ 18 Abs. 2 Medienstaatsvertrag).</p>
<h2 class="ba-site-h3">Über dieses Angebot</h2>
<p>DomusVox ist ein privat betriebenes, nicht kommerzielles Open-Source-Projekt. Die Seiten unter domusvox.de verkaufen nichts und zeigen keine Werbung.</p>
<p>Diese Seiten verweisen auf andere Seiten, vor allem auf GitHub. Für deren Inhalte sind die jeweiligen Betreiber verantwortlich.</p>
<hr>
<section lang="en">
<h2 class="ba-site-h3">Legal notice (English)</h2>
<p>DomusVox is a private, non-commercial open-source project run by ${OPERATOR.name}, ${OPERATOR.street}, ${OPERATOR.city}, ${OPERATOR.country.en}. Contact: ${mail(MAIL.contactEn)}. Security issues: ${mail(MAIL.security)}.</p>
</section>`;
}

export function privacyBody() {
  return `<h1 class="ba-site-title">Datenschutz</h1>
<p class="ba-site-lead">Kurz gesagt: Die Seiten unter domusvox.de setzen keine Cookies, nutzen kein Tracking und keine Statistik und laden nichts von anderen Anbietern. Bilder liegen auf den Seiten selbst, Schriften kommen von deinem Gerät.</p>
<h2 class="ba-site-h3">Verantwortlich</h2>
<p>${address("de")}<br>E-Mail: ${mail(MAIL.privacy)}</p>
<h2 class="ba-site-h3">Wo diese Seiten liegen</h2>
<p>Die Webseite (www.domusvox.de), der Paketkatalog (registry.domusvox.de) und die Online-Demo (app.domusvox.de) werden über GitHub Pages bereitgestellt (GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA). Beim Aufruf verarbeitet GitHub technisch notwendige Daten, vor allem deine IP-Adresse, Datum und Uhrzeit, die aufgerufene Adresse und Angaben zum Browser, um die Seiten auszuliefern und vor Missbrauch zu schützen. DomusVox selbst bekommt diese Daten nicht zu sehen und wertet nichts aus.</p>
<p>Rechtsgrundlage ist unser berechtigtes Interesse, die Seiten sicher und zuverlässig bereitzustellen (Art. 6 Abs. 1 lit. f DSGVO). GitHub kann Daten in den USA verarbeiten. Einzelheiten, auch zu den Garantien für die Übermittlung, stehen in der <a href="${GITHUB_PRIVACY}">Datenschutzerklärung von GitHub</a>.</p>
<h2 class="ba-site-h3">Die Online-Demo</h2>
<p>Die Demo zeigt ein ausgedachtes Haus. Was du dort einstellst, etwa Sprache, Schriftgröße oder Kontrast, bleibt im Speicher deines Browsers und wird nicht übertragen. Du kannst es jederzeit über die Einstellungen deines Browsers löschen.</p>
<h2 class="ba-site-h3">Wenn du uns schreibst</h2>
<p>Schreibst du an eine Adresse unter domusvox.de, verwenden wir deine Nachricht und deine Adresse nur, um dir zu antworten (Art. 6 Abs. 1 lit. b und f DSGVO). Die Postfächer liegen bei der netcup GmbH in Deutschland, die sie in unserem Auftrag betreibt. Nachrichten löschen wir, wenn sie erledigt sind und keine Aufbewahrungspflicht besteht.</p>
<h2 class="ba-site-h3">DomusVox selbst</h2>
<p>DomusVox, das Programm, läuft in deinem eigenen Heimnetz. Grundriss, Geräte und alles andere über dein Haus bleiben dort. DomusVox sendet keine Nutzungsdaten an das Projekt, auch nicht anonym.</p>
<h2 class="ba-site-h3">Deine Rechte</h2>
<p>Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch (Art. 15–21 DSGVO). Schreib dafür an ${mail(MAIL.privacy)}. Du kannst dich auch bei einer Datenschutz-Aufsichtsbehörde beschweren, zum Beispiel bei der Sächsischen Datenschutz- und Transparenzbeauftragten.</p>
<p class="ba-site-muted">Stand: Dezember 2026</p>
<hr>
<section lang="en">
<h2 class="ba-site-h3">Privacy (English)</h2>
<p>The sites under domusvox.de set no cookies, use no tracking or analytics and load nothing from third parties. They are hosted on GitHub Pages; GitHub processes technically necessary data such as your IP address to deliver the pages, see the <a href="${GITHUB_PRIVACY}">GitHub Privacy Statement</a>. Settings in the online demo stay in your browser. If you email us, we only use your message to reply; mailboxes are run by netcup GmbH in Germany. DomusVox, the software, runs in your own home network and sends no usage data. Controller: ${OPERATOR.name}, ${OPERATOR.street}, ${OPERATOR.city}, ${OPERATOR.country.en}, ${mail(MAIL.privacyEn)}. You have the rights under Art. 15–21 GDPR and may complain to a supervisory authority.</p>
</section>`;
}
