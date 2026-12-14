import { useLocale, type Locale } from "./locale";

/**
 * Alle Texte der Oberfläche, je Sprache an einer Stelle.
 *
 * Glossar – dieselbe Sache heißt überall gleich:
 * - **Event**: alles im Zeitstrahl, das an einem Datum stattfindet (Lecture,
 *   Treffen, Konferenzbesuch). Die eigene Seite dazu heißt „Event-Seite“.
 * - **Lecture**: die monatliche Vortragsreihe des PSNG, ein Name. Der einzelne
 *   Beitrag darin ist ein **Vortrag**; von außen eingeladen ein **Gastvortrag**.
 * - **Termin**: ein Datum im Kalender, etwa in „Weitere Termine“.
 * - **Hochschulgruppe**: eine PSNG-Gruppe vor Ort, auch wenn nicht alle
 *   Mitglieder studieren. Nicht „Lokalgruppe“. Kurz „Gruppe“ geht, wenn
 *   „Hochschulgruppe“ im selben Blick steht. (Der Code of Conduct behält
 *   seinen eigenen Wortlaut.)
 * - **Community**: die WhatsApp-Community und alle, die dort sind. Die
 *   Gruppen einzelner Städte darin heißen „WhatsApp-Gruppe deiner Stadt“.
 * - **Neuer/Älter**: Richtung im Zeitstrahl. „Als Nächstes“ heißt nur
 *   „kommt demnächst“, nie „das folgende Event in der Liste“.
 * Englisch: event, event page, lecture, talk, guest talk, date, university
 * group, community.
 *
 * Deutsch ist die Quelle: `Copy` wird aus dem deutschen Objekt abgeleitet, und
 * das englische muss diesen Typ erfüllen. Fehlt drüben ein Schlüssel, schlägt
 * der Typecheck fehl – eine Übersetzung kann also nicht unbemerkt zurückfallen.
 *
 * Für Listen gilt das nur eingeschränkt: Ein Array mit weniger Einträgen ist
 * typkorrekt. Deshalb prüft `copy.test.ts` zusätzlich, dass die Listen in
 * beiden Sprachen gleich lang sind und dieselben Schlüssel tragen.
 *
 * Inhaltstexte (Events, Team, Partner) stehen nicht hier, sondern bei ihren
 * Daten – dort, wo sie gepflegt werden. Sie tragen den Typ `Localized`.
 */
const de = {
  announcement: {
    short: "Neuer Partner: PAREA",
    long: "Neuer Partner: PAREA (Psychedelic Access and Research European Alliance)",
    more: "Mehr erfahren (PAREA.eu)",
    close: "Hinweis schließen",
  },
  nav: {
    links: [
      { label: "Über uns", hash: "#uber-uns" },
      { label: "Events", hash: "#events" },
      { label: "Leitfaden", hash: "#leitfaden" },
      { label: "FAQ", hash: "#faq" },
      { label: "Team", hash: "#team" },
      { label: "Kooperation", hash: "#kooperation" },
      { label: "Kontakt", hash: "#kontakt" },
    ],
    media: "Medien",
    menuToggle: "Menü umschalten",
    banner: "Unser neuer Medien-Blog ist jetzt online: medien.psng.info",
    languageLabel: "Sprache wechseln",
    skipToContent: "Zum Inhalt springen",
    tocLabel: "Inhalt der Seite",
  },

  hero: {
    headlineBefore: "Psychedelische ",
    headlineAccent: "Forschung",
    headlineAfter: " verbindet",
    students: "450+ Mitglieder",
    cities: "13+ Städte",
    tagline:
      "Deutschlands erstes bundesweites studentisches Netzwerk für psychedelische Wissenschaft. Seit März 2026 aktiv.",
    joinWhatsapp: "WhatsApp beitreten",
    foundGroup: "Gründe deine Gruppe",
  },

  about: {
    eyebrow: "Über uns",
    title: "Was ist das PSNG?",
    intro:
      "Das Psychedelic Student Network Germany (PSNG) ist ein bundesweites Netzwerk von Studierenden an deutschen Hochschulen, die ein gemeinsames Interesse an psychedelischer Wissenschaft verbindet. Unser Ziel ist es, engagierte Studierende zusammenzubringen und eine starke Community aufzubauen, die gemeinsam an einer verantwortungsvollen Zukunft dieses Forschungsfeldes arbeitet.",
    visionTitle: "Unsere Vision",
    visionText:
      "Eine Zukunft, in der psychedelische Wissenschaft entstigmatisiert ist, interessierte Menschen einander leicht finden können und Forschung im Bereich der Psychedelika sicher, wissenschaftlich fundiert und ethisch betrieben wird.",
    statusTitle: "Status quo in Deutschland",
    statusText:
      "Angesichts wachsender medialer Aufmerksamkeit, zunehmender wissenschaftlicher Forschung und eines steigenden gesellschaftlichen Interesses an Psychedelika gehen wir davon aus, dass auch unter Studierenden in Deutschland ein großes Interesse an psychedelischer Forschung und Therapie besteht. Gleichzeitig fehlt es bislang an bundesweiten studentischen Zusammenschlüssen, die die Entwicklung dieses Feldes durch Austausch und Vernetzung auf studentischer Ebene fördern.",
    modelsTitle: "Vorbilder: Schweiz & Italien",
    modelsText:
      "In der Schweiz sind lokale Hochschulgruppen im Swiss Psychedelic Student Network (SPSN) zusammengeschlossen. In Italien verbindet das University Network for Psychedelic Students (UNePSI) Studierende an verschiedenen Universitäten. Diese Netzwerke dienen als Vorbilder für das PSNG.",
    figures: {
      events: "Events seit März 2026",
      partners: "Partnerorganisationen",
    },
    joinTeam: {
      title: "Mach mit",
      text: "Das Orga-Team plant Lectures, Events, die Konferenz und den Verein. Alle Aufgaben sind ehrenamtlich und gehen komplett remote. Vorwissen brauchst du nicht, Neugier und Verlässlichkeit zählen.",
      gets: "Dafür bekommst du Einblick ins Feld, Kontakte zu Forschenden, Labs und Speaker:innen, ein interdisziplinäres Team, eine eigene @psng.info-Adresse und auf Wunsch eine Ehrenamtsbescheinigung.",
      apply: "Jetzt bewerben",
      applyNote: "Formular, etwa 3 Minuten",
      ask: "Erst Fragen stellen",
      stepsLabel: "So läuft's",
      steps: [
        { title: "Formular", text: "Du erzählst kurz, wer du bist und was dich interessiert. Wir melden uns innerhalb von sieben Tagen." },
        { title: "Kennenlernen", text: "20 Minuten per Video oder auf einen Kaffee in Berlin: Erwartungen, Zeitbudget und welcher Bereich passt." },
        { title: "Probephase", text: "Vier Wochen mit einer konkreten Aufgabe, 2 bis 4 Stunden pro Woche. Eine Person aus dem Kernteam begleitet dich. In Prüfungsphasen kannst du pausieren." },
        { title: "Rückmeldung", text: "Ein gemeinsames Gespräch, danach hörst du innerhalb von 48 Stunden von uns. Die Probephase gilt für beide Seiten, sie ist keine Prüfung." },
        { title: "Ankommen", text: "Als Core mit festem Bereich und Weekly oder als Helper für einzelne Aufgaben. Beides zählt voll." },
      ],
      areasLabel: "Hier kannst du mitmachen",
      wantedLabel: "gerade besonders gesucht",
      areas: [
        { name: "Verein & Finanzen", wanted: true },
        { name: "Newsletter", wanted: true },
        { name: "Konferenz 2027", wanted: true },
        { name: "Lectures" },
        { name: "Partnerschaften & Fundraising" },
        { name: "Orga & Onboarding" },
        { name: "Community & Lokalgruppen" },
        { name: "Events in Berlin" },
        { name: "Grafik & Video" },
        { name: "Website" },
        { name: "Forschungs-Matching (ab 2027)" },
      ],
      cocBefore: "Im Team wie in der Community gilt unser ",
      cocLink: "Code of Conduct",
      cocAfter: ".",
    },
  },

  onboarding: {
    eyebrow: "Neu hier?",
    title: "So machst du mit",
    steps: [
      {
        key: "join",
        title: "Community beitreten",
        desc: "450+ Studierende und Forschende, Stadt-Chats und die Links zu allen Lectures. Ohne Pflichten, einfach dabei sein.",
        cta: "WhatsApp beitreten",
      },
      {
        key: "team",
        title: "Im Orga-Team mitmachen",
        desc: "Lectures, Newsletter, Konferenz oder Verein: Du steigst mit einer Aufgabe für vier Wochen ein, ehrenamtlich und remote.",
        cta: "So läuft's",
      },
      {
        key: "start",
        title: "Lokalgruppe gründen",
        desc: "Gründe eine Gruppe an deiner Hochschule oder bring eine bestehende ins Netzwerk. Wir helfen beim Aufbau.",
        cta: "Leitfaden lesen",
      },
    ],
  },


  events: {
    eyebrow: "Events",
    title: "Veranstaltungen",
    introBefore:
      "Vorträge, Treffen und Konferenzbesuche. (Zoom-)Links zur Teilnahme gibt's über ",
    introMiddle: " und ",
    introAfter: ".",
    seriesNoteBefore: "Lectures:",
    seriesNoteAfter:
      "Ausnahmen bestätigen die Regel. Fachlicher Input aus der Community und von eingeladenen Expert:innen.",
    seriesNoteEvery: "einmal im Monat.",
    filters: { all: "Alle", talks: "Vorträge", community: "Community" },
    columns: { talks: "Vorträge", community: "Community" },
    columnsSingular: { talks: "Vortrag", community: "Community" },
    speakerTypes: { student: "Studentisch", guest: "Gastvortrag" },
    languages: { de: "Deutsch", en: "Englisch" },
    languageNote: {
      talk: { before: "Der Vortrag ist ", in: "auf " },
      event: { before: "Die Veranstaltung ist ", in: "auf " },
    },
    seriesLabel: "PSNG Lecture",
    seriesSemesterLabel: "PSNG Lecture zum Semesterauftakt",
    seriesNote: "Termin steht. Thema und Speaker geben wir rechtzeitig bekannt.",
    seriesCoHost: "In Kooperation mit der",
    today: "heute",
    subscribe: "Alle Termine abonnieren",
    subscribeHint: "Der Kalender aktualisiert sich selbst. Für Google Kalender die Adresse per URL hinzufügen:",
    detailsSoon: "Weitere Details folgen bald.",
    prevPhoto: "Vorheriges Foto",
    nextPhoto: "Nächstes Foto",
    dateLabel: "Datum:",
    locationLabel: "Ort:",
    contributionLabel: "Beitrag:",
    register: "Jetzt anmelden",
    addToCalendar: "Zum Kalender hinzufügen",
    calendarGoogle: "Google Kalender",
    calendarApple: "Apple Kalender / iCloud",
    calendarIcs: "ICS-Datei herunterladen",
    lumaHint:
      "Alle weiteren Infos und das vollständige Programm gibt's auf Luma.",
    lumaLink: "Event auf Luma ansehen →",
    playRecording: "Aufnahme abspielen:",
    playAftermovie: "Aftermovie abspielen:",
    playShort: "Mini-Aftermovie abspielen:",
    shortTitle: "Mini-Aftermovie",
    attendeesPlus: "Teilnehmende",
    attendees: "Teilnehmende",
    online: "online",
    inPerson: "vor Ort",
    rating: "Bewertung",
    recommend: "Weiterempfehlung",
    slides: "Folien ansehen →",
    recap: "Recap lesen →",
    furtherReading: "Zum Weiterlesen",
    linkedinOf: "LinkedIn von",
    linkedin: "LinkedIn",
    learnMore: "Mehr erfahren",
    with: "mit",
    partOf: "Teil von",
    inCooperationWith: "In Kooperation mit der",
    instagram: "Instagram →",
    photoFallback: "Foto",
    firstEvent: "✨ Unser erstes Event",
    ownLectureTitle: "Du willst selbst eine Lecture geben?",
    ownLectureText:
      "Unsere Lectures kommen aus der Community – Bachelor-, Master- oder Promotionsthemen, ein spannendes Paper, ein eigenes Projekt. Melde dich, wir geben dir die Bühne.",
    proposeTalk: "Vortrag vorschlagen",
    askInWhatsapp: "In der WhatsApp-Community melden",
  },

  guide: {
    eyebrow: "Leitfaden & Ressourcen",
    title: "Gründe deine Hochschulgruppe oder schließ dich einer an",
    intro:
      "Schon 450+ Mitglieder in 13+ Städten sind Teil des bundesweiten Psychedelic Student Network Germany. Ob du eine neue Gruppe an deiner Hochschule gründest oder einer bestehenden beitrittst: Wir vernetzen dich mit anderen.",
    cardEyebrow: "Vollständiger Leitfaden",
    cardTitle: "Von null bis zur ersten Sitzung.",
    cardText:
      "Schritt für Schritt erklärt: AStA-Anmeldung, Mitstreiter*innen finden, Moderationsregeln, Krisenplan sowie Ideen für ein Curriculum.",
    cardTags: [
      "AStA & Bürokratie",
      "Erstes Event",
      "Moderationsregeln",
      "Krisenplan",
      "Curriculum",
    ],
    cardCta: "Leitfaden lesen →",
    principlesEyebrow: "Kurzfassung",
    principlesTitle: "Bevor du anfängst",
    principlesIntro:
      "Du musst kein*e Expert*in sein, um zu starten. Hier sind vier Grundprinzipien, die uns leiten:",
    principles: [
      {
        key: "start",
        title: "Fang einfach an",
        desc: "Warte nicht auf den perfekten Zeitpunkt. Der erste Schritt ist der wichtigste.",
      },
      {
        key: "expectations",
        title: "Realistische Erwartungen",
        desc: "Gruppen fluktuieren. Lass dich von schwächeren Phasen nicht entmutigen – jedes Treffen bringt Erfahrung.",
      },
      {
        key: "support",
        title: "Hol dir Unterstützung",
        desc: "Delegiere Aufgaben (Social Media, Raumsuche, Protokolle). Wer Verantwortung übernimmt, bleibt langfristig dabei.",
      },
      {
        key: "conduct",
        title: "Code of Conduct",
        desc: "Wissenschaftsbasiert, kein Substanzkonsum oder -verkauf, keine therapeutischen Angebote.",
      },
    ],
    stepsTitle: "So startest du",
    steps: [
      {
        key: "team",
        title: "1. Team zusammenstellen",
        desc: "Finde 2–3 Mitstreiter*innen an deiner Hochschule – oder tritt unserer WhatsApp-Community bei, wo wir für jede Stadt eine eigene Gruppe haben.",
        link: "WhatsApp beitreten",
      },
      {
        key: "contact",
        title: "2. Kontakt zum PSNG",
        desc: "Schreib uns über unser Kontaktformular – wir unterstützen euch beim Aufbau und vernetzen euch mit anderen Gruppen.",
        link: "Kontaktformular",
      },
      {
        key: "meeting",
        title: "3. Erstes Treffen planen",
        desc: "Lehnt euch an unsere monatlichen Lectures an oder entwickelt eigene Formate.",
        link: "Events & Termine",
      },
      {
        key: "resources",
        title: "4. Ressourcen nutzen",
        desc: "Der Leitfaden gibt euch Struktur, das Curriculum liefert Themen-Inspiration, und unsere vergangenen Events sind ein guter erster inhaltlicher Aufschlag.",
        link: "Leitfaden",
      },
    ],
    cta: "Jetzt Gruppe gründen – Kontakt aufnehmen",
  },

  faq: {
    title: "FAQ",
    items: [
      {
        key: "whatsapp",
        question: "Wer sieht meine Nummer in der WhatsApp-Community?",
        answer:
          "Die anderen Mitglieder: Studierende und wissenschaftlich Interessierte aus der Psychedelika-Forschung in Deutschland.",
      },
      {
        key: "student",
        question:
          "Muss ich Student*in sein, um Teil des PSNG oder einer Hochschulgruppe zu werden?",
        answer:
          "Nein, ein studentischer Status ist keine zwingende Voraussetzung, um Mitglied zu werden. Wenn es bereits eine Hochschulgruppe in deiner Stadt gibt, helfen wir gerne dabei, den Kontakt herzustellen.",
      },
      {
        key: "found",
        question: "Muss ich Student*in sein, um eine Hochschulgruppe gründen zu können?",
        answer:
          "Das PSNG richtet sich primär an Menschen im akademischen Kontext. Auch wenn ein Studierendenstatus keine formale Pflicht ist, liegt unser Fokus klar auf wissenschaftlichem Austausch und Nachwuchsförderung.",
      },
      {
        key: "organised",
        question: "Wie ist eine Hochschulgruppe organisiert?",
        answer:
          "Ganz individuell, je nach Hochschulgruppe! Wir unterstützen euch bei der Gründung, z.B. durch Bereitstellung von Gründungsdokumenten bereits bestehender Studierendengruppen. Als Teil des PSNG erklären sich die Hochschulgruppen bereit, den Code of Conduct zu wahren.",
      },
      {
        key: "offers",
        question: "Welche Angebote bietet das PSNG selbst?",
        answer:
          "Wir bieten Unterstützung und Impulse zur Vernetzung, bei Fragen erreichst du uns über das Kontaktformular. Außerdem teilen wir Journal-Clubs, Keynote-Lectures und weitere Formate der Hochschulgruppen im PSNG-Netzwerk. Dadurch möchten wir den Hochschulgruppen auch eine Plattform anbieten, auf der sie eine größere Reichweite erreichen.",
      },
    ],
  },

  team: {
    eyebrow: "Team",
    title: "Wer steckt dahinter?",
    intro:
      "Das PSNG wird organisiert durch Psychologie- und Medizinstudierende aus Berlin, Essen und Wuppertal. Events stemmen wir meist gemeinsam als ganzes Orga-Team.",
    linkedin: "LinkedIn →",
    photoCaption: "Team 2026 im August",
    founderNotePrefix: "Mitgegründet mit ",
    founderNoteSuffix: ", der das PSNG über ein Jahr lang mit aufgebaut hat. Danke, Cam! <3",
  },

  partners: {
    eyebrow: "Kooperation",
    title: "Unsere Partner",
    intro: "Mit diesen Organisationen arbeiten wir zusammen.",
    stripeLabel: "In Kooperation mit",
    website: "Website",
    instagram: "Instagram",
    telegram: "Telegram",
    opportunity: "Forschungsmöglichkeiten",
    categories: {
      network: "Netzwerke",
      "student-group": "Hochschulgruppen",
      foundation: "Stiftungen",
      community: "Community und Medien",
    },
    ctaBefore:
      "Du möchtest mit uns kooperieren für Events, Reichweite, Forschung oder Ideen-Sparring? ",
    ctaLink: "Schreib uns",
    ctaAfter: ".",
  },

  contact: {
    title: "Schreib uns",
    intro:
      "Ob Gruppengründung, Kooperation, Feedback oder eine Beschwerde – wähle dein Anliegen und wir melden uns bei dir.",
    successTitle: "Danke für deine Nachricht!",
    successText: "Wir melden uns so bald wie möglich bei dir.",
    successAgain: "Weitere Nachricht senden",
    honeypot: "Nicht ausfüllen:",
    name: "Name",
    email: "E-Mail",
    subject: "Anliegen",
    subjectPlaceholder: "Bitte auswählen",
    message: "Nachricht",
    errorBefore: "Etwas ist schiefgelaufen. Bitte versuch es erneut oder schreib uns direkt an ",
    errorAfter: ".",
    submitting: "Wird gesendet…",
    submit: "Nachricht senden",
    subjectRequired: "Bitte wähle zuerst dein Anliegen aus.",
    allRequired: "Alle Felder sind Pflichtfelder.",
    subjects: [
      { key: "group", label: "Ich möchte eine Hochschulgruppe gründen" },
      { key: "team", label: "Ich möchte Teil des Teams werden" },
      { key: "talk", label: "Ich möchte einen Vortrag vorschlagen" },
      { key: "cooperation", label: "Kooperationsanfrage" },
      { key: "feedback", label: "Feedback zur Website oder zum Netzwerk" },
      { key: "complaint", label: "Beschwerde / Code-of-Conduct-Anliegen" },
      { key: "other", label: "Sonstiges" },
    ],
  },

  footer: {
    joinWhatsapp: "WhatsApp-Community beitreten",
    imprint: "Impressum",
    privacy: "Datenschutz",
    guide: "Leitfaden",
    codeOfConduct: "Code of Conduct",
    rights:
      "Psychedelic Student Network Germany (PSNG). Alle Rechte vorbehalten.",
    thanks: "Mit Dank an David Frank aus Basel.",
    germanOnly: "(auf Deutsch)",
  },

  notFound: {
    eyebrow: "Fehler 404",
    title: "Diese Seite gibt es nicht",
    textBefore: "Die Adresse ",
    textAfter:
      " führt ins Leere. Vielleicht ist der Link veraltet oder hat sich ein Tippfehler eingeschlichen.",
    continue: "Hier geht es weiter:",
    suggestions: [
      { key: "home", label: "Startseite" },
      { key: "events", label: "Events & Termine" },
      { key: "guide", label: "Leitfaden: Gruppe gründen" },
      { key: "contact", label: "Kontakt" },
    ],
  },

  legal: {
    back: "Zurück zur Startseite",
  },

  /*
   * Die Vorschau unter /lab. Nur was dort neu ist, steht hier – alles, wofür es
   * auf der Startseite schon einen Text gibt (Einstiege, Kennzahlen,
   * Gruppen-Überschrift, Abschluss), liest die Seite von dort.
   */
  lab: {
    title: "PSNG – Vorschau",
    nav: {
      events: "Events",
      groups: "Hochschulgruppen",
      guide: "Leitfaden",
      about: "Über uns",
    },
    hero: {
      eyebrow: "Psychedelic Student Network Germany",
      headlineBefore: "Deutschlands studentisches Netzwerk für ",
      headlineAccent: "psychedelische Wissenschaft",
      headlineAfter: ".",
      text: "Wir bringen Studierende zusammen, die sich für psychedelische Forschung interessieren: mit monatlichen Lectures, einer WhatsApp-Community und Unterstützung beim Gründen einer Hochschulgruppe.",
      whatsappNote: "Deine Nummer sehen nur Mitglieder der Community. WhatsApp ist für den Austausch da, alle Infos stehen auf der Website.",
    },
    upNext: "Als Nächstes",
    featureLabel: "Neu",
    recapLabel: "Zuletzt",
    since: "Seit März 2026 aktiv",
    agenda: {
      title: "Weitere Termine",
      all: "Alle Termine & Aufzeichnungen →",
    },
    groups: {
      eyebrow: "Hochschulgruppen",
      intro:
        "Ob du einer bestehenden Gruppe beitrittst oder an deiner Hochschule eine gründest: Wir vernetzen dich mit anderen und helfen beim Aufbau.",
      steps: [
        {
          key: "team",
          title: "Team finden",
          desc: "2–3 Leute an deiner Hochschule, oder über die Stadtgruppen in der WhatsApp-Community.",
        },
        {
          key: "contact",
          title: "Bei uns melden",
          desc: "Wir helfen beim Aufbau und vernetzen euch mit anderen Gruppen.",
        },
        {
          key: "meeting",
          title: "Erstes Treffen planen",
          desc: "An unsere Lectures anlehnen oder eigene Formate entwickeln.",
        },
        {
          key: "resources",
          title: "Ressourcen nutzen",
          desc: "Leitfaden, Curriculum und die Aufzeichnungen vergangener Events.",
        },
      ],
      cta: "Gruppe gründen",
    },
    credibility: {
      eyebrow: "Wofür wir stehen",
      title: "Was das PSNG ist – und was nicht.",
      mission:
        "Wir bringen engagierte Studierende zusammen und bauen eine Community auf, die gemeinsam an einer verantwortungsvollen Zukunft dieses Forschungsfeldes arbeitet.",
      items: [
        {
          key: "students",
          title: "Studentisch organisiert",
          desc: "Getragen von Psychologie- und Medizinstudierenden aus Berlin, Essen und Wuppertal.",
        },
        {
          key: "science",
          title: "Wissenschaftsbasiert",
          desc: "Lectures, Journal Clubs und Austausch über aktuelle Forschung, aus der Community und mit eingeladenen Expert:innen.",
        },
        {
          key: "conduct",
          title: "Mit klaren Regeln",
          desc: "Kein Substanzkonsum oder -verkauf, keine therapeutischen Angebote.",
        },
        {
          key: "europe",
          title: "Europäisch vernetzt",
          desc: "Nach dem Vorbild der Studierendennetzwerke in der Schweiz (SPSN) und Italien (UNePSI), mit denen wir kooperieren.",
        },
      ],
      codeOfConduct: "Code of Conduct lesen →",
      about: "Mehr über das PSNG →",
      teamLink: "Das ganze Team →",
      partnersLink: "Alle Partner →",
    },
    proof: {
      eyebrow: "Rückblick",
      title: "Was wir schon gemacht haben",
    },
  },

  eventPage: {
    allEvents: "Alle Events",
    eventPage: "Zur Event-Seite",
    upcomingTitle: "Kommende Termine",
    pastTitle: "Rückblick",
    noUpcoming:
      "Gerade steht kein Termin fest. Neue Events kündigen wir zuerst in der WhatsApp-Community an.",
    details: "Details",
    detailsAndRegister: "Details & Anmeldung",
    toRecap: "Zum Rückblick",
    toWebsite: "Zur Website",
    when: "Wann",
    where: "Wo",
    language: "Sprache",
    online: "Online",
    hybrid: "Vor Ort und online",
    about: "Worum es geht",
    speaker: "Zur Person",
    talksThatEvening: "Vorträge an diesem Abend",
    recording: "Aufzeichnung",
    photos: "Fotos",
    flyer: "Flyer",
    closeGallery: "Galerie schließen",
    numbers: "In Zahlen",
    next: "Als Nächstes",
    prevEvent: "Älteres Event",
    newer: "Neuer",
    older: "Älter",
    nextEvent: "Neueres Event",
    ofWhichOnline: "davon online",
    abstract: "Abstract",
    partner: "In Kooperation mit",
    status: {
      cancelled: "Abgesagt",
      cancelledText: "Dieses Event findet nicht statt.",
      postponed: "Verschoben",
      postponedText: "Ein neuer Termin folgt.",
      rescheduledBefore: "Verschoben – ursprünglich am ",
    },
    registration: {
      full: "Ausgebucht",
      closed: "Anmeldung geschlossen",
    },
    untranslated: "Diese Seite gibt es nur teilweise auf Deutsch.",
    hasRecording: "mit Aufzeichnung",
    hasPhotos: "mit Fotos",
  },

  meta: {
    home: {
      title: "PSNG – Psychedelic Student Network Germany",
      description:
        "Deutschlands erstes bundesweites studentisches Netzwerk für psychedelische Wissenschaft. Lectures, Events und Unterstützung beim Gründen einer Hochschulgruppe.",
    },
    guide: {
      title: "Leitfaden: Hochschulgruppe gründen – PSNG",
      description:
        "Schritt für Schritt zur eigenen Hochschulgruppe: AStA-Anmeldung, erstes Event, Moderationsregeln, Krisenplan und ein Curriculum zum Loslegen.",
    },
    codeOfConduct: {
      title: "Code of Conduct – PSNG",
      description:
        "Die Grundsätze, nach denen wir im PSNG zusammenarbeiten: wissenschaftsbasiert, ohne Substanzkonsum, ohne therapeutische Angebote.",
    },
    about: {
      title: "Über uns – PSNG",
      description:
        "Wer hinter dem PSNG steht, wofür wir uns einsetzen und mit welchen Organisationen wir zusammenarbeiten.",
    },
    events: {
      title: "Events – PSNG",
      description:
        "Lectures und Treffen des PSNG: kommende Termine und Rückblicke mit Aufzeichnungen und Fotos.",
    },
    imprint: {
      title: "Impressum – PSNG",
      description: "Angaben gemäß § 5 TMG für psng.info.",
    },
    privacy: {
      title: "Datenschutz – PSNG",
      description: "Wie das PSNG mit personenbezogenen Daten auf psng.info umgeht.",
    },
  },
};

export type Copy = typeof de;

const en: Copy = {
  announcement: {
    short: "New partner: PAREA",
    long: "New partner: PAREA (Psychedelic Access and Research European Alliance)",
    more: "Learn more (PAREA.eu)",
    close: "Close notice",
  },
  nav: {
    links: [
      { label: "About", hash: "#uber-uns" },
      { label: "Events", hash: "#events" },
      { label: "Get started", hash: "#leitfaden" },
      { label: "FAQ", hash: "#faq" },
      { label: "Team", hash: "#team" },
      { label: "Partners", hash: "#kooperation" },
      { label: "Contact", hash: "#kontakt" },
    ],
    media: "Media",
    menuToggle: "Toggle menu",
    banner: "Our new media blog is live: medien.psng.info",
    languageLabel: "Change language",
    skipToContent: "Skip to content",
    tocLabel: "On this page",
  },

  hero: {
    headlineBefore: "Psychedelic ",
    headlineAccent: "research",
    headlineAfter: " connects",
    students: "450+ members",
    cities: "13+ cities",
    tagline:
      "Germany's first nationwide student network for psychedelic science. Active since March 2026.",
    joinWhatsapp: "Join on WhatsApp",
    foundGroup: "Start your own group",
  },

  about: {
    eyebrow: "About us",
    title: "What is the PSNG?",
    intro:
      "The Psychedelic Student Network Germany (PSNG) is a nationwide network of students at German universities who share an interest in psychedelic science. Our aim is to bring committed students together and build a strong community that works towards a responsible future for this field of research.",
    visionTitle: "Our vision",
    visionText:
      "A future in which psychedelic science is destigmatised, people with an interest in it can find each other easily, and research on psychedelics is conducted safely, rigorously and ethically.",
    statusTitle: "Where Germany stands",
    statusText:
      "With growing media attention, expanding scientific research and rising public interest in psychedelics, we assume that students in Germany are just as interested in psychedelic research and therapy. What has been missing so far is a nationwide student body that advances the field through exchange and connection at student level.",
    modelsTitle: "Models: Switzerland & Italy",
    modelsText:
      "In Switzerland, local university groups are joined together in the Swiss Psychedelic Student Network (SPSN). In Italy, the University Network for Psychedelic Students (UNePSI) connects students across different universities. Both networks served as models for the PSNG.",
    figures: {
      events: "events since March 2026",
      partners: "partner organisations",
    },
    joinTeam: {
      title: "Get involved",
      text: "The organising team runs lectures, events, the conference and the association. Every role is voluntary and fully remote. You don't need prior knowledge; curiosity and reliability are what count.",
      gets: "In return you get insight into the field, contacts with researchers, labs and speakers, an interdisciplinary team, your own @psng.info address and, if you like, a volunteering certificate.",
      apply: "Apply now",
      applyNote: "Form, about 3 minutes",
      ask: "Ask us first",
      stepsLabel: "How it works",
      steps: [
        { title: "Form", text: "Tell us briefly who you are and what interests you. We'll get back to you within seven days." },
        { title: "Getting to know each other", text: "20 minutes by video or over coffee in Berlin: expectations, time budget and which area fits." },
        { title: "Trial phase", text: "Four weeks with a concrete task, 2 to 4 hours a week. Someone from the core team supports you. You can pause during exams." },
        { title: "Feedback", text: "A joint conversation, and you'll hear from us within 48 hours. The trial goes both ways; it isn't a test." },
        { title: "Settling in", text: "As core, with a fixed area and the weekly meeting, or as a helper for individual tasks. Both count fully." },
      ],
      areasLabel: "Where you can help",
      wantedLabel: "especially needed right now",
      areas: [
        { name: "Association & finances", wanted: true },
        { name: "Newsletter", wanted: true },
        { name: "Conference 2027", wanted: true },
        { name: "Lectures" },
        { name: "Partnerships & fundraising" },
        { name: "Organisation & onboarding" },
        { name: "Community & local groups" },
        { name: "Events in Berlin" },
        { name: "Design & video" },
        { name: "Website" },
        { name: "Research matching (from 2027)" },
      ],
      cocBefore: "In the team as in the community, our ",
      cocLink: "code of conduct",
      cocAfter: " applies.",
    },
  },

  onboarding: {
    eyebrow: "New here?",
    title: "How to get involved",
    steps: [
      {
        key: "join",
        title: "Join the community",
        desc: "450+ students and researchers, city chats and the links to every lecture. No obligations, just be part of it.",
        cta: "Join on WhatsApp",
      },
      {
        key: "team",
        title: "Join the organising team",
        desc: "Lectures, newsletter, conference or the association: you start with one task for four weeks, voluntary and remote.",
        cta: "How it works",
      },
      {
        key: "start",
        title: "Start a local group",
        desc: "Start a group at your university or bring an existing one into the network. We'll help you set it up.",
        cta: "Read the guide",
      },
    ],
  },


  events: {
    eyebrow: "Events",
    title: "Events",
    introBefore:
      "Talks, meet-ups and conference visits. (Zoom) links to join are shared via ",
    introMiddle: " and ",
    introAfter: ".",
    seriesNoteBefore: "Lectures:",
    seriesNoteAfter:
      "Exceptions prove the rule. Expert input from within the community and from invited speakers.",
    seriesNoteEvery: "once a month.",
    filters: { all: "All", talks: "Talks", community: "Community" },
    columns: { talks: "Talks", community: "Community" },
    columnsSingular: { talks: "Talk", community: "Community" },
    speakerTypes: { student: "Student talk", guest: "Guest talk" },
    languages: { de: "German", en: "English" },
    languageNote: {
      talk: { before: "This talk is ", in: "in " },
      event: { before: "This event is ", in: "in " },
    },
    seriesLabel: "PSNG Lecture",
    seriesSemesterLabel: "PSNG Lecture — start of term",
    seriesNote: "The date is set. We'll announce topic and speaker in good time.",
    seriesCoHost: "In cooperation with the",
    today: "today",
    subscribe: "Subscribe to all events",
    subscribeHint: "The calendar keeps itself up to date. For Google Calendar, add the address by URL:",
    detailsSoon: "More details to follow.",
    prevPhoto: "Previous photo",
    nextPhoto: "Next photo",
    dateLabel: "Date:",
    locationLabel: "Location:",
    contributionLabel: "Contribution:",
    register: "Register now",
    addToCalendar: "Add to calendar",
    calendarGoogle: "Google Calendar",
    calendarApple: "Apple Calendar / iCloud",
    calendarIcs: "Download .ics file",
    lumaHint: "Full details and the complete programme are on Luma.",
    lumaLink: "View the event on Luma →",
    playRecording: "Play recording:",
    playAftermovie: "Play aftermovie:",
    playShort: "Play mini aftermovie:",
    shortTitle: "Mini aftermovie",
    attendeesPlus: "attendees",
    attendees: "attendees",
    online: "online",
    inPerson: "in person",
    rating: "rating",
    recommend: "would recommend",
    slides: "View slides →",
    recap: "Read the recap →",
    furtherReading: "Further reading",
    linkedinOf: "LinkedIn of",
    linkedin: "LinkedIn",
    learnMore: "Find out more",
    with: "with",
    partOf: "Part of",
    inCooperationWith: "In cooperation with the",
    instagram: "Instagram →",
    photoFallback: "Photo",
    firstEvent: "✨ Our first event",
    ownLectureTitle: "Want to give a lecture yourself?",
    ownLectureText:
      "Our lectures come from the community – bachelor's, master's or doctoral work, a paper you find exciting, a project of your own. Get in touch and the stage is yours.",
    proposeTalk: "Propose a talk",
    askInWhatsapp: "Ask in the WhatsApp community",
  },

  guide: {
    eyebrow: "Guide & resources",
    title: "Start a university group, or join one",
    intro:
      "450+ members in 13+ cities are already part of the nationwide Psychedelic Student Network Germany. Whether you start a new group at your university or join an existing one, we'll connect you with others.",
    cardEyebrow: "The full guide",
    cardTitle: "From nothing to your first meeting.",
    cardText:
      "Step by step: registering with the student union, finding co-organisers, facilitation rules, a crisis plan, and ideas for a curriculum.",
    cardTags: [
      "Student union & admin",
      "First event",
      "Facilitation rules",
      "Crisis plan",
      "Curriculum",
    ],
    cardCta: "Read the guide →",
    principlesEyebrow: "In short",
    principlesTitle: "Before you start",
    principlesIntro:
      "You don't need to be an expert to begin. Here are four principles that guide us:",
    principles: [
      {
        key: "start",
        title: "Just start",
        desc: "Don't wait for the perfect moment. The first step is the one that matters most.",
      },
      {
        key: "expectations",
        title: "Realistic expectations",
        desc: "Groups ebb and flow. Don't let the quieter stretches discourage you – every meeting adds experience.",
      },
      {
        key: "support",
        title: "Get support",
        desc: "Delegate tasks (social media, finding rooms, minutes). People who take on responsibility tend to stay.",
      },
      {
        key: "conduct",
        title: "Code of conduct",
        desc: "Science-based, no use or sale of substances, no therapeutic services.",
      },
    ],
    stepsTitle: "How to begin",
    steps: [
      {
        key: "team",
        title: "1. Put a team together",
        desc: "Find 2–3 co-organisers at your university – or join our WhatsApp community, where every city has its own group.",
        link: "Join on WhatsApp",
      },
      {
        key: "contact",
        title: "2. Get in touch with the PSNG",
        desc: "Write to us through the contact form – we'll help you set things up and connect you with other groups.",
        link: "Contact form",
      },
      {
        key: "meeting",
        title: "3. Plan a first meeting",
        desc: "Build on our monthly lectures, or develop formats of your own.",
        link: "Events & dates",
      },
      {
        key: "resources",
        title: "4. Use the resources",
        desc: "The guide gives you structure, the curriculum supplies topics, and our past events are a good first thing to show.",
        link: "Guide",
      },
    ],
    cta: "Start a group – get in touch",
  },

  faq: {
    title: "FAQ",
    items: [
      {
        key: "whatsapp",
        question: "Who sees my number in the WhatsApp community?",
        answer:
          "The other members: students and people with a scientific interest in psychedelic research in Germany.",
      },
      {
        key: "student",
        question:
          "Do I have to be a student to join the PSNG or a university group?",
        answer:
          "No, student status is not a requirement for membership. If there is already a university group in your city, we're happy to put you in touch.",
      },
      {
        key: "found",
        question: "Do I have to be a student to start a university group?",
        answer:
          "The PSNG is aimed primarily at people in an academic context. Student status is not formally required, but our focus is clearly on scientific exchange and supporting early-career researchers.",
      },
      {
        key: "organised",
        question: "How is a university group organised?",
        answer:
          "Entirely up to each group. We support you in setting one up, for example with founding documents from student groups that already exist. As part of the PSNG, university groups agree to uphold the code of conduct.",
      },
      {
        key: "offers",
        question: "What does the PSNG itself offer?",
        answer:
          "We offer support and ideas for connecting with others, and you can reach us with questions through the contact form. We also share journal clubs, keynote lectures and other formats from university groups across the PSNG network, giving those groups a platform and a wider reach.",
      },
    ],
  },

  team: {
    eyebrow: "Team",
    title: "Who's behind this?",
    intro:
      "The PSNG is organised by psychology and medical students in Berlin, Essen and Wuppertal. Events are usually a joint effort of the whole organising team.",
    linkedin: "LinkedIn →",
    photoCaption: "The team in August 2026",
    founderNotePrefix: "Co-founded with ",
    founderNoteSuffix: ", who helped build the PSNG for over a year. Thanks, Cam! <3",
  },

  partners: {
    eyebrow: "Partners",
    title: "Our partners",
    intro: "These are the organisations we work with.",
    stripeLabel: "In cooperation with",
    website: "Website",
    instagram: "Instagram",
    telegram: "Telegram",
    opportunity: "Research opportunities",
    categories: {
      network: "Networks",
      "student-group": "University groups",
      foundation: "Foundations",
      community: "Community and media",
    },
    ctaBefore:
      "Would you like to work with us on events, reach, research or simply to bounce around ideas? ",
    ctaLink: "Write to us",
    ctaAfter: ".",
  },

  contact: {
    title: "Write to us",
    intro:
      "Starting a group, a partnership, feedback or a complaint – pick your topic and we'll get back to you.",
    successTitle: "Thank you for your message!",
    successText: "We'll get back to you as soon as we can.",
    successAgain: "Send another message",
    honeypot: "Do not fill in:",
    name: "Name",
    email: "Email",
    subject: "Topic",
    subjectPlaceholder: "Please choose",
    message: "Message",
    errorBefore: "Something went wrong. Please try again, or write to us directly at ",
    errorAfter: ".",
    submitting: "Sending…",
    submit: "Send message",
    subjectRequired: "Please choose a topic first.",
    allRequired: "All fields are required.",
    subjects: [
      { key: "group", label: "I'd like to start a university group" },
      { key: "team", label: "I'd like to join the team" },
      { key: "talk", label: "I'd like to propose a talk" },
      { key: "cooperation", label: "Partnership enquiry" },
      { key: "feedback", label: "Feedback on the site or the network" },
      { key: "complaint", label: "Complaint / code of conduct matter" },
      { key: "other", label: "Something else" },
    ],
  },

  footer: {
    joinWhatsapp: "Join the WhatsApp community",
    imprint: "Imprint",
    privacy: "Privacy",
    guide: "Guide",
    codeOfConduct: "Code of Conduct",
    rights: "Psychedelic Student Network Germany (PSNG). All rights reserved.",
    thanks: "With thanks to David Frank in Basel.",
    germanOnly: "(in German)",
  },

  notFound: {
    eyebrow: "Error 404",
    title: "This page doesn't exist",
    textBefore: "The address ",
    textAfter: " leads nowhere. The link may be out of date, or there's a typo in it.",
    continue: "Try one of these:",
    suggestions: [
      { key: "home", label: "Home" },
      { key: "events", label: "Events & dates" },
      { key: "guide", label: "Guide: starting a group" },
      { key: "contact", label: "Contact" },
    ],
  },

  legal: {
    back: "Back to the homepage",
  },

  lab: {
    title: "PSNG – preview",
    nav: {
      events: "Events",
      groups: "University groups",
      guide: "Guide",
      about: "About",
    },
    hero: {
      eyebrow: "Psychedelic Student Network Germany",
      headlineBefore: "Germany's student network for ",
      headlineAccent: "psychedelic science",
      headlineAfter: ".",
      text: "We bring together students interested in psychedelic research: with monthly lectures, a WhatsApp community and support for starting a university group.",
      whatsappNote: "Only community members see your number. WhatsApp is for conversation; all information is on this website.",
    },
    upNext: "Up next",
    featureLabel: "New",
    recapLabel: "Most recent",
    since: "Active since March 2026",
    agenda: {
      title: "More dates",
      all: "All events & recordings →",
    },
    groups: {
      eyebrow: "University groups",
      intro:
        "Whether you join an existing group or start one at your university, we'll connect you with others and help you set it up.",
      steps: [
        {
          key: "team",
          title: "Find a team",
          desc: "2–3 people at your university, or through the city groups in the WhatsApp community.",
        },
        {
          key: "contact",
          title: "Get in touch",
          desc: "We help you set things up and connect you with other groups.",
        },
        {
          key: "meeting",
          title: "Plan a first meeting",
          desc: "Build on our lectures or develop formats of your own.",
        },
        {
          key: "resources",
          title: "Use the resources",
          desc: "The guide, the curriculum and recordings of past events.",
        },
      ],
      cta: "Start a group",
    },
    credibility: {
      eyebrow: "What we stand for",
      title: "What the PSNG is, and what it isn't.",
      mission:
        "We bring committed students together and build a community that works towards a responsible future for this field of research.",
      items: [
        {
          key: "students",
          title: "Student-led",
          desc: "Organised by psychology and medical students in Berlin, Essen and Wuppertal. Events are usually a joint effort of the whole organising team.",
        },
        {
          key: "science",
          title: "Science-based",
          desc: "Lectures, journal clubs and discussion of current research, from within the community and with invited experts.",
        },
        {
          key: "conduct",
          title: "Clear rules",
          desc: "No use or sale of substances, no therapeutic services.",
        },
        {
          key: "europe",
          title: "Connected across Europe",
          desc: "Modelled on the student networks in Switzerland (SPSN) and Italy (UNePSI), both of which we work with.",
        },
      ],
      codeOfConduct: "Read the code of conduct →",
      about: "More about the PSNG →",
      teamLink: "Meet the whole team →",
      partnersLink: "All partners →",
    },
    proof: {
      eyebrow: "Looking back",
      title: "What we've done so far",
    },
  },

  eventPage: {
    allEvents: "All events",
    eventPage: "Event page",
    upcomingTitle: "Upcoming",
    pastTitle: "Past events",
    noUpcoming:
      "Nothing is scheduled right now. We announce new events in the WhatsApp community first.",
    details: "Details",
    detailsAndRegister: "Details & registration",
    toRecap: "See the recap",
    toWebsite: "Visit the website",
    when: "When",
    where: "Where",
    language: "Language",
    online: "Online",
    hybrid: "In person and online",
    about: "What it's about",
    speaker: "About the speaker",
    talksThatEvening: "Talks that evening",
    recording: "Recording",
    photos: "Photos",
    flyer: "Flyer",
    closeGallery: "Close gallery",
    numbers: "In numbers",
    next: "Coming up",
    prevEvent: "Older event",
    newer: "Newer",
    older: "Older",
    nextEvent: "Newer event",
    ofWhichOnline: "of which online",
    abstract: "Abstract",
    partner: "In cooperation with",
    status: {
      cancelled: "Cancelled",
      cancelledText: "This event will not take place.",
      postponed: "Postponed",
      postponedText: "A new date will follow.",
      rescheduledBefore: "Rescheduled – originally on ",
    },
    registration: {
      full: "Fully booked",
      closed: "Registration closed",
    },
    untranslated: "Parts of this page are only available in German.",
    hasRecording: "with recording",
    hasPhotos: "with photos",
  },

  meta: {
    home: {
      title: "PSNG – Psychedelic Student Network Germany",
      description:
        "Germany's first nationwide student network for psychedelic science. Lectures, events and support for starting a university group.",
    },
    guide: {
      title: "Guide: starting a university group – PSNG",
      description:
        "Step by step to your own university group: registering with the student union, a first event, facilitation rules, a crisis plan and a curriculum to get going.",
    },
    codeOfConduct: {
      title: "Code of Conduct – PSNG",
      description:
        "The principles we work by at the PSNG: science-based, no substance use, no therapeutic services.",
    },
    about: {
      title: "About – PSNG",
      description:
        "Who is behind the PSNG, what we stand for and which organisations we work with.",
    },
    events: {
      title: "Events – PSNG",
      description:
        "PSNG lectures and meet-ups: upcoming dates and recaps with recordings and photos.",
    },
    imprint: {
      title: "Imprint – PSNG",
      description: "Legal notice under § 5 TMG for psng.info.",
    },
    privacy: {
      title: "Privacy – PSNG",
      description: "How the PSNG handles personal data on psng.info.",
    },
  },
};

export const copy: Record<Locale, Copy> = { de, en };

/** Die Texte in der Sprache der aktuellen Seite. */
export function useCopy(): Copy {
  return copy[useLocale()];
}
