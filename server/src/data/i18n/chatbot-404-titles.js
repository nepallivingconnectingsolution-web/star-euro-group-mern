/*
|--------------------------------------------------------------------------
| STAR GROUP — TRANSLATIONS FOR: CHATBOT, 404 PAGE, BROWSER-TAB TITLES
|--------------------------------------------------------------------------
| Each row: [ English (this is the KEY), Greek, Romanian, Russian, Bosnian ]
|
| Only the four newer languages (el, ro, ru, bs) have these so far; the other
| languages fall back to English for these strings. Admin → Languages →
| Translations can fill them in without a code change.
|
| Rules
|  - The English key must match the text in the page / chatbot.js exactly.
|    (Browser-tab titles must match the <title> in each .html file.)
|  - Keep {placeholders} unchanged. **double asterisks** = bold in the chatbot.
|  - Page-name link texts ("Jobs page" …) are the page's NAME in the nominative,
|    because the sentence puts them inside quotes: ... page «{link}».
|  - "chatbot keywords: …" rows are comma-separated words/stems the chatbot looks
|    for in what the visitor types (case, accents and ς/σ are ignored).
|--------------------------------------------------------------------------
*/

const NEW_LANG_ORDER = ['el', 'ro', 'ru', 'bs'];

const NEW_ROWS = [
  // ---------- browser-tab titles (must equal each page's <title>) ----------
  ["STAR GROUP | Recruitment Agency in Qatar for European Employers", "STAR GROUP | Γραφείο στελέχωσης στο Κατάρ για Ευρωπαίους εργοδότες", "STAR GROUP | Agenție de recrutare din Qatar pentru angajatori europeni", "STAR GROUP | Кадровое агентство в Катаре для европейских работодателей", "STAR GROUP | Agencija za zapošljavanje u Kataru za evropske poslodavce"],
  ["About STAR GROUP | Recruitment Agency in Qatar", "Σχετικά με τη STAR GROUP | Γραφείο στελέχωσης στο Κατάρ", "Despre STAR GROUP | Agenție de recrutare din Qatar", "О компании STAR GROUP | Кадровое агентство в Катаре", "O kompaniji STAR GROUP | Agencija za zapošljavanje u Kataru"],
  ["Recruitment Services | STAR GROUP", "Υπηρεσίες στελέχωσης | STAR GROUP", "Servicii de recrutare | STAR GROUP", "Услуги по подбору персонала | STAR GROUP", "Usluge zapošljavanja | STAR GROUP"],
  ["Jobs in Europe | Latest Vacancies | STAR GROUP", "Θέσεις εργασίας στην Ευρώπη | Πρόσφατες κενές θέσεις | STAR GROUP", "Locuri de muncă în Europa | Cele mai noi posturi vacante | STAR GROUP", "Работа в Европе | Свежие вакансии | STAR GROUP", "Poslovi u Evropi | Najnovija slobodna mjesta | STAR GROUP"],
  ["Job Details | STAR GROUP", "Λεπτομέρειες θέσης | STAR GROUP", "Detalii despre job | STAR GROUP", "Сведения о вакансии | STAR GROUP", "Detalji o poslu | STAR GROUP"],
  ["Our Locations | Recruitment Destinations in Europe | STAR GROUP", "Οι τοποθεσίες μας | Προορισμοί στελέχωσης στην Ευρώπη | STAR GROUP", "Locațiile noastre | Destinații de recrutare în Europa | STAR GROUP", "Наши локации | Направления подбора персонала в Европе | STAR GROUP", "Naše lokacije | Destinacije zapošljavanja u Evropi | STAR GROUP"],
  ["Location | STAR GROUP", "Τοποθεσία | STAR GROUP", "Locație | STAR GROUP", "Локация | STAR GROUP", "Lokacija | STAR GROUP"],
  ["Contact STAR GROUP | Recruitment Enquiries in Doha, Qatar", "Επικοινωνία με τη STAR GROUP | Ερωτήματα στελέχωσης στη Ντόχα, Κατάρ", "Contactează STAR GROUP | Solicitări de recrutare în Doha, Qatar", "Контакты STAR GROUP | Запросы по подбору персонала в Дохе, Катар", "Kontaktirajte STAR GROUP | Upiti o zapošljavanju u Dohi, Katar"],
  ["Page Not Found | STAR GROUP", "Η σελίδα δεν βρέθηκε | STAR GROUP", "Pagina nu a fost găsită | STAR GROUP", "Страница не найдена | STAR GROUP", "Stranica nije pronađena | STAR GROUP"],

  // ---------- 404 page ----------
  ["Page Not Found", "Η σελίδα δεν βρέθηκε", "Pagina nu a fost găsită", "Страница не найдена", "Stranica nije pronađena"],
  ["The page you're looking for doesn't exist or may have moved.", "Η σελίδα που αναζητάτε δεν υπάρχει ή ίσως έχει μετακινηθεί.", "Pagina pe care o cauți nu există sau s-a mutat.", "Страница, которую вы ищете, не существует или была перемещена.", "Stranica koju tražite ne postoji ili je premještena."],
  ["Back to Home", "Επιστροφή στην αρχική", "Înapoi acasă", "Вернуться на главную", "Nazad na početnu"],

  // ---------- chatbot: window and buttons ----------
  ["STAR GROUP Assistant", "Βοηθός STAR GROUP", "Asistent STAR GROUP", "Помощник STAR GROUP", "STAR GROUP asistent"],
  ["STAR GROUP chat", "Συνομιλία STAR GROUP", "Chat STAR GROUP", "Чат STAR GROUP", "STAR GROUP chat"],
  ["Online · replies instantly", "Συνδεδεμένος · απαντά αμέσως", "Online · răspunde instant", "В сети · отвечает мгновенно", "Na mreži · odgovara odmah"],
  ["Open chat", "Άνοιγμα συνομιλίας", "Deschide chatul", "Открыть чат", "Otvori chat"],
  ["Close chat", "Κλείσιμο συνομιλίας", "Închide chatul", "Закрыть чат", "Zatvori chat"],
  ["Type your question…", "Πληκτρολογήστε την ερώτησή σας…", "Scrie întrebarea ta…", "Введите ваш вопрос…", "Upišite svoje pitanje…"],
  ["Your message", "Το μήνυμά σας", "Mesajul tău", "Ваше сообщение", "Vaša poruka"],
  ["Send", "Αποστολή", "Trimite", "Отправить", "Pošalji"],
  ["Browse jobs", "Δείτε θέσεις", "Vezi joburi", "Смотреть вакансии", "Pregledaj poslove"],
  ["How to apply", "Πώς να κάνω αίτηση", "Cum aplic", "Как подать заявку", "Kako se prijaviti"],
  ["Our services", "Οι υπηρεσίες μας", "Serviciile noastre", "Наши услуги", "Naše usluge"],
  ["Contact us", "Επικοινωνία", "Contactează-ne", "Связаться с нами", "Kontaktirajte nas"],

  // ---------- chatbot: page names used as link text ----------
  ["Jobs page", "Θέσεις εργασίας", "Joburi", "Вакансии", "Poslovi"],
  ["Services page", "Υπηρεσίες", "Servicii", "Услуги", "Usluge"],
  ["Locations page", "Τοποθεσίες", "Locații", "Локации", "Lokacije"],
  ["About page", "Σχετικά με εμάς", "Despre noi", "О нас", "O nama"],
  ["contact form", "φόρμα επικοινωνίας", "formularul de contact", "формой обратной связи", "kontakt obrazac"],
  ["contact us", "επικοινωνήσουν μαζί μας", "contacta", "связаться с нами", "kontaktirati"],

  // ---------- chatbot: greetings and answers ----------
  ["Hi! 👋 I'm the {company} assistant. Ask me about jobs, how to apply, or our services.",
    "Γεια σας! 👋 Είμαι ο βοηθός της {company}. Ρωτήστε με για θέσεις εργασίας, πώς να κάνετε αίτηση ή για τις υπηρεσίες μας.",
    "Salut! 👋 Sunt asistentul {company}. Întreabă-mă despre locuri de muncă, cum să aplici sau despre serviciile noastre.",
    "Здравствуйте! 👋 Я помощник {company}. Спрашивайте о вакансиях, о том, как подать заявку, или о наших услугах.",
    "Zdravo! 👋 Ja sam {company} asistent. Pitajte me o poslovima, kako se prijaviti ili o našim uslugama."],
  ["Hello! 👋 Welcome to {company}. I can help you find jobs, explain how to apply, or connect you with our team. What would you like to know?",
    "Γεια σας! 👋 Καλώς ήρθατε στη {company}. Μπορώ να σας βοηθήσω να βρείτε θέσεις εργασίας, να σας εξηγήσω πώς γίνεται η αίτηση ή να σας συνδέσω με την ομάδα μας. Τι θα θέλατε να μάθετε;",
    "Salut! 👋 Bun venit la {company}. Te pot ajuta să găsești locuri de muncă, să-ți explic cum aplici sau să te pun în legătură cu echipa noastră. Ce ai vrea să afli?",
    "Здравствуйте! 👋 Добро пожаловать в {company}. Я помогу найти вакансию, объясню, как подать заявку, или свяжу вас с нашей командой. Что вы хотели бы узнать?",
    "Zdravo! 👋 Dobrodošli u {company}. Mogu vam pomoći da pronađete posao, objasniti kako se prijaviti ili vas povezati s našim timom. Šta biste željeli znati?"],
  ["I found {n} matching job:", "Βρήκα {n} αντίστοιχη θέση:", "Am găsit {n} job potrivit:", "Найдено подходящих вакансий: {n}", "Pronađeno poslova koji odgovaraju: {n}"],
  ["I found {n} matching jobs:", "Βρήκα {n} αντίστοιχες θέσεις:", "Am găsit {n} joburi potrivite:", "Найдено подходящих вакансий: {n}", "Pronađeno poslova koji odgovaraju: {n}"],
  ["Open a job and press **Apply** to submit your application.", "Ανοίξτε μια θέση και πατήστε **Αίτηση** για να υποβάλετε την αίτησή σας.", "Deschide un job și apasă **Aplică** pentru a-ți trimite candidatura.", "Откройте вакансию и нажмите **Подать заявку**, чтобы отправить свою заявку.", "Otvorite posao i pritisnite **Prijavi se** da pošaljete prijavu."],
  ["{n} vacancy", "{n} κενή θέση", "{n} post vacant", "Вакансий: {n}", "Slobodnih mjesta: {n}"],
  ["{n} vacancies", "{n} κενές θέσεις", "{n} posturi vacante", "Вакансий: {n}", "Slobodnih mjesta: {n}"],
  ["I can't load the job list right now. Please visit our {link} for the latest openings.",
    "Δεν μπορώ να φορτώσω τη λίστα θέσεων αυτή τη στιγμή. Επισκεφθείτε τη σελίδα «{link}» για τις πιο πρόσφατες θέσεις.",
    "Nu pot încărca lista de joburi în acest moment. Te rog să accesezi pagina «{link}» pentru cele mai noi oferte.",
    "Сейчас я не могу загрузить список вакансий. Посетите страницу «{link}», чтобы увидеть актуальные предложения.",
    "Trenutno ne mogu učitati listu poslova. Posjetite stranicu «{link}» za najnovije ponude."],
  ["We currently have openings in **{countries}**. Here are some:", "Αυτή τη στιγμή έχουμε θέσεις σε: **{countries}**. Ορίστε μερικές:", "În prezent avem posturi în: **{countries}**. Iată câteva:", "Сейчас у нас есть вакансии в странах: **{countries}**. Вот некоторые из них:", "Trenutno imamo slobodna mjesta u: **{countries}**. Evo nekih:"],
  ["See everything on the {link}, or tell me a country or job title.", "Δείτε τα πάντα στη σελίδα «{link}» ή πείτε μου μια χώρα ή έναν τίτλο θέσης.", "Vezi tot pe pagina «{link}» sau spune-mi o țară ori un titlu de job.", "Смотрите всё на странице «{link}» или назовите страну либо название вакансии.", "Pogledajte sve na stranici «{link}» ili mi recite državu ili naziv posla."],
  ["Applying is simple:", "Η αίτηση είναι απλή:", "Aplicarea este simplă:", "Подать заявку просто:", "Prijava je jednostavna:"],
  ["Go to the {link} and open a job.", "Μεταβείτε στη σελίδα «{link}» και ανοίξτε μια θέση.", "Mergi la pagina «{link}» și deschide un job.", "Перейдите на страницу «{link}» и откройте вакансию.", "Idite na stranicu «{link}» i otvorite posao."],
  ["Fill in the application form.", "Συμπληρώστε τη φόρμα αίτησης.", "Completează formularul de candidatură.", "Заполните форму заявки.", "Popunite obrazac za prijavu."],
  ["Upload your documents (passport, CV, certificates).", "Ανεβάστε τα έγγραφά σας (διαβατήριο, βιογραφικό, πιστοποιητικά).", "Încarcă documentele (pașaport, CV, certificate).", "Загрузите документы (паспорт, резюме, сертификаты).", "Priložite dokumente (pasoš, CV, certifikate)."],
  ["Our consultants review your profile and contact you for an interview.", "Οι σύμβουλοί μας εξετάζουν το προφίλ σας και επικοινωνούν μαζί σας για συνέντευξη.", "Consultanții noștri îți analizează profilul și te contactează pentru un interviu.", "Наши консультанты изучают ваш профиль и связываются с вами для собеседования.", "Naši konsultanti pregledaju vaš profil i kontaktiraju vas radi intervjua."],
  ["Most jobs ask for a **passport, CV, photo** and — where relevant — **experience certificates** or licenses. The exact list is shown on each job page under “Documents Required”.",
    "Οι περισσότερες θέσεις ζητούν **διαβατήριο, βιογραφικό, φωτογραφία** και — όπου χρειάζεται — **βεβαιώσεις προϋπηρεσίας** ή άδειες. Η ακριβής λίστα εμφανίζεται σε κάθε θέση, στο «Απαιτούμενα δικαιολογητικά».",
    "Majoritatea joburilor cer **pașaport, CV, fotografie** și — acolo unde este cazul — **certificate de experiență** sau licențe. Lista exactă apare pe pagina fiecărui job, la «Documente necesare».",
    "Для большинства вакансий нужны **паспорт, резюме, фотография** и — при необходимости — **справки о стаже** или лицензии. Точный список указан на странице каждой вакансии в разделе «Необходимые документы».",
    "Za većinu poslova traže se **pasoš, CV, fotografija** i — gdje je relevantno — **potvrde o radnom iskustvu** ili licence. Tačan spisak je naveden na stranici svakog posla pod «Potrebni dokumenti»."],
  ["Salary and benefits (food, accommodation, transportation) differ per job and are listed on each job page. Tell me a job or country and I'll show you the details.",
    "Ο μισθός και οι παροχές (φαγητό, διαμονή, μεταφορά) διαφέρουν ανά θέση και αναγράφονται σε κάθε θέση. Πείτε μου μια θέση ή χώρα και θα σας δείξω τις λεπτομέρειες.",
    "Salariul și beneficiile (masă, cazare, transport) diferă de la un job la altul și sunt listate pe pagina fiecărui job. Spune-mi un job sau o țară și îți arăt detaliile.",
    "Зарплата и льготы (питание, проживание, транспорт) различаются для каждой вакансии и указаны на её странице. Назовите вакансию или страну, и я покажу подробности.",
    "Plata i pogodnosti (hrana, smještaj, prijevoz) razlikuju se od posla do posla i navedeni su na stranici svakog posla. Recite mi posao ili državu i pokazat ću vam detalje."],
  ["We offer four recruitment services:", "Προσφέρουμε τέσσερις υπηρεσίες στελέχωσης:", "Oferim patru servicii de recrutare:", "Мы предлагаем четыре услуги по подбору персонала:", "Nudimo četiri usluge zapošljavanja:"],
  ["**Executive Search** — senior and hard-to-find roles", "**Αναζήτηση ανώτερων στελεχών** — ανώτερες και δύσκολα καλυπτόμενες θέσεις", "**Căutare de executivi** — poziții de conducere și greu de ocupat", "**Поиск руководителей** — высшие и труднозаполняемые должности", "**Pronalaženje rukovodećeg kadra** — rukovodeće i teško popunjive pozicije"],
  ["**Permanent Recruitment** — long-term employment", "**Μόνιμη στελέχωση** — μακροχρόνια απασχόληση", "**Recrutare permanentă** — angajare pe termen lung", "**Постоянный подбор персонала** — долгосрочная занятость", "**Stalno zapošljavanje** — dugoročno zaposlenje"],
  ["**Contract Recruitment** — temporary and project-based hiring", "**Στελέχωση με σύμβαση** — προσωρινές και βάσει έργου προσλήψεις", "**Recrutare pe contract** — angajări temporare și pe bază de proiect", "**Подбор персонала по контракту** — временный и проектный найм", "**Zapošljavanje na ugovor** — privremeno zapošljavanje i zapošljavanje za projekte"],
  ["**Recruitment Campaigns** — bulk and urgent manpower", "**Εκστρατείες στελέχωσης** — μαζικές και επείγουσες ανάγκες προσωπικού", "**Campanii de recrutare** — personal în volum mare și urgent", "**Кампании по набору персонала** — массовые и срочные потребности", "**Kampanje zapošljavanja** — masovne i hitne potrebe za radnom snagom"],
  ["More on the {link}. Employers can also {contact} directly.", "Περισσότερα στη σελίδα «{link}». Οι εργοδότες μπορούν επίσης να {contact} απευθείας.", "Mai multe pe pagina «{link}». De asemenea, angajatorii ne pot {contact} direct.", "Подробнее — на странице «{link}». Работодатели также могут {contact} напрямую.", "Više na stranici «{link}». Poslodavci nas mogu i direktno {contact}."],
  ["We're based in **{place}** and recruit for employers across Europe. See all destinations on the {link}.",
    "Η έδρα μας: **{place}**. Στελεχώνουμε για εργοδότες σε όλη την Ευρώπη. Δείτε όλους τους προορισμούς στη σελίδα «{link}».",
    "Avem sediul în **{place}** și recrutăm pentru angajatori din toată Europa. Vezi toate destinațiile pe pagina «{link}».",
    "Наш офис: **{place}**. Мы подбираем персонал для работодателей по всей Европе. Все направления — на странице «{link}».",
    "Sjedište nam je: **{place}**. Zapošljavamo za poslodavce širom Evrope. Pogledajte sve destinacije na stranici «{link}»."],
  ["You can reach our team here:", "Μπορείτε να επικοινωνήσετε με την ομάδα μας εδώ:", "Poți lua legătura cu echipa noastră aici:", "С нашей командой можно связаться здесь:", "Naš tim možete kontaktirati ovdje:"],
  ["Or use the {link}.", "Ή χρησιμοποιήστε τη {link}.", "Sau folosește {link}.", "Или воспользуйтесь {link}.", "Ili koristite {link}."],
  ["💬 Chat on WhatsApp", "💬 Συνομιλία στο WhatsApp", "💬 Discută pe WhatsApp", "💬 Написать в WhatsApp", "💬 Chat na WhatsApp-u"],
  ["{company} is a recruitment agency in Qatar connecting European employers with qualified, carefully screened candidates. Learn more on our {link}.",
    "Η {company} είναι γραφείο στελέχωσης στο Κατάρ που συνδέει Ευρωπαίους εργοδότες με εξειδικευμένους, προσεκτικά αξιολογημένους υποψηφίους. Μάθετε περισσότερα στη σελίδα «{link}».",
    "{company} este o agenție de recrutare din Qatar care conectează angajatorii europeni cu candidați calificați și atent evaluați. Află mai multe pe pagina «{link}».",
    "{company} — кадровое агентство в Катаре, которое соединяет европейских работодателей с квалифицированными, тщательно проверенными кандидатами. Подробнее — на странице «{link}».",
    "{company} je agencija za zapošljavanje u Kataru koja povezuje evropske poslodavce s kvalifikovanim, pažljivo provjerenim kandidatima. Saznajte više na stranici «{link}»."],
  ["You're welcome! 😊 Let me know if there's anything else I can help with.", "Παρακαλώ! 😊 Πείτε μου αν χρειάζεστε κάτι άλλο.", "Cu plăcere! 😊 Spune-mi dacă te mai pot ajuta cu ceva.", "Пожалуйста! 😊 Дайте знать, если нужна помощь с чем-то ещё.", "Nema na čemu! 😊 Javite mi ako vam još nešto treba."],
  ["Goodbye! Good luck with your application. 🌟", "Αντίο! Καλή επιτυχία με την αίτησή σας. 🌟", "La revedere! Mult succes cu candidatura. 🌟", "До свидания! Удачи с вашей заявкой. 🌟", "Doviđenja! Sretno s prijavom. 🌟"],
  ["I'm not sure I understood that. Try one of the buttons below, ask about a **country** or **job title**, or reach our team directly:",
    "Δεν είμαι βέβαιος ότι κατάλαβα. Δοκιμάστε ένα από τα κουμπιά παρακάτω, ρωτήστε για μια **χώρα** ή έναν **τίτλο θέσης** ή επικοινωνήστε απευθείας με την ομάδα μας:",
    "Nu sunt sigur că am înțeles. Încearcă unul dintre butoanele de mai jos, întreabă despre o **țară** sau un **titlu de job** ori contactează direct echipa noastră:",
    "Не уверен, что понял вас. Нажмите одну из кнопок ниже, спросите о **стране** или **названии вакансии** либо свяжитесь с нашей командой напрямую:",
    "Nisam siguran da sam razumio. Pokušajte s jednim od dugmadi ispod, pitajte o **državi** ili **nazivu posla** ili direktno kontaktirajte naš tim:"],

  // ---------- chatbot: words the visitor may type (stems, comma-separated) ----------
  ["chatbot keywords: hello", "γεια, χαιρετ, καλημερα, καλησπερα, χαιρε", "salut, buna, hei, noroc, servus", "привет, здравств, добрый день, добрый вечер, доброе утро", "zdravo, pozdrav, dobar dan, dobro jutro, dobro vece, cao, selam"],
  ["chatbot keywords: jobs", "εργασι, θεσεις, θεση, δουλει, προσληψ, ευκαιρι, κενες", "job, loc de munca, locuri de munca, locuri, angaj, posturi, post de, oportunit, vacant, munca", "вакан, работу, работы, должност, позиц, найм", "posao, poslov, pozicij, radno mjesto, radna mjesta, zaposlenj, slobodn, oglas"],
  ["chatbot keywords: apply", "αιτηση, πως, διαδικασια, συμμετοχ", "aplic, candidat, cum pot, proces, inscri", "подать, заявк, как оформ, процесс, регистр, устро, откликн", "prijav, kako se, proces, aplicir"],
  ["chatbot keywords: documents", "εγγραφα, διαβατηρι, βιογραφικ, δικαιολογητικ, πιστοποιητικ, απαιτουνται", "document, pasaport, cv, certificat, actele, acte", "документ, паспорт, резюме, сертификат, справк", "dokument, pasos, cv, potvrd, certifikat, uvjerenj"],
  ["chatbot keywords: salary", "μισθ, αμοιβ, παροχ, διαμονη, στεγαση, φαγητ, μεταφορ", "salariu, salar, plata, beneficii, cazare, masa, transport", "зарплат, оплат, плата, льгот, проживан, питан, транспорт", "plat, placa, zarad, beneficij, smjestaj, hrana, prijevoz"],
  ["chatbot keywords: services", "υπηρεσι, στελεχωση, εργοδοτ, μονιμη, συμβαση, καμπανι", "servicii, serviciu, angajator, recrutare, contract, campanii", "услуг, подбор, работодател, постоянн, контракт, кампани", "usluga, usluge, poslodav, stalno zaposlenje, ugovor, kampanj"],
  ["chatbot keywords: location", "τοποθεσι, που, γραφει, χωρα, χωρες, ευρωπη", "locatii, locatie, unde, birou, tara, tari, europa", "локаци, где, офис, стран, европ", "lokacij, gdje, kancelarij, zemlj, drzav, evrop"],
  ["chatbot keywords: contact", "επικοινων, τηλεφων, email, καλεσ, ανθρωπο, συμβουλ", "contact, e-mail, email, telefon, suna, whatsapp, consultant, vorbi", "контакт, почт, телефон, позвон, whatsapp, человек, консультант, связат, поговор", "kontakt, e-mail, email, telefon, nazov, whatsapp, osob, konsultant, razgovar"],
  ["chatbot keywords: about", "σχετικα, ποιοι, εταιρεια, εμπειρια", "despre, cine sunteti, companie, experienta", "о компании, кто вы, компани, опыт", "o nama, ko ste, kompanij, iskustv"],
  ["chatbot keywords: thanks", "ευχαριστ", "multumesc, mersi", "спасибо, благодар", "hvala, zahvaljujem"],
  ["chatbot keywords: bye", "αντιο", "la revedere, pa pa", "до свидан, пока", "dovidjenja, dovidenja, zbogom"]
];

module.exports = { NEW_LANG_ORDER, NEW_ROWS };
