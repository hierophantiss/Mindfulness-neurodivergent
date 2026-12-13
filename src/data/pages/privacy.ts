// The words of the Privacy page (pages/Privacy.tsx), also written into its
// prerendered HTML for search engines: one text, two readers.
export type Block = { title: string; paras?: string[]; list?: string[]; after?: string[] };

export const T: Record<'el' | 'en', { title: string; updated: string; short: string; blocks: Block[]; crisisTitle: string; crisis: string[]; crisisAbroad: string; contactTitle: string; contact: string; back: string }> = {
  el: {
    title: 'Απόρρητο και όροι',
    updated: 'Τελευταία ενημέρωση: 13 Δεκεμβρίου 2026',
    short: 'Με λίγα λόγια: ό,τι κάνεις στην εφαρμογή μένει στη συσκευή σου. Η εφαρμογή δεν έχει λογαριασμό, δεν συλλέγει προσωπικά δεδομένα, δεν έχει διαφημίσεις ούτε παρακολούθηση.',
    blocks: [
      {
        title: 'Τι κρατά η εφαρμογή, και πού',
        paras: ['Για να θυμάται πού σταμάτησες, η εφαρμογή κρατά στη συσκευή σου, στον αποθηκευτικό χώρο του browser:'],
        list: [
          'την πρόοδό σου στα κεφάλαια και στο Πρόγραμμα 8 εβδομάδων,',
          'ό,τι γράφεις στο Ημερολόγιο,',
          'ποιες ασκήσεις έκανες, πότε και για πόση ώρα,',
          'τις απαντήσεις σου στο «Πώς νιώθεις τώρα;»,',
          'τις ρυθμίσεις σου (γλώσσα, εύκολη ανάγνωση, μείωση κίνησης, ταχύτητα ακρόασης),',
          'τα κεφάλαια που άκουσες, ώστε να παίζουν και χωρίς σύνδεση,',
          'στην εφαρμογή Android, για το widget της αρχικής οθόνης: τη γλώσσα και ποιο κεφάλαιο άνοιξες τελευταίο (τον αριθμό και τον τίτλο του), ώστε η γάτα του widget να σε πάει εκεί,',
          'μια σύντομη σημείωση για τα τελευταία σφάλματα, αν συμβούν (Ρυθμίσεις → Διαγνωστικά). Δεν στέλνεται πουθενά μόνη της· τη στέλνεις εσύ με email, αν θέλεις.',
        ],
        after: [
          'Τίποτα από αυτά δεν φεύγει από τη συσκευή. Δεν το βλέπει ούτε ο δημιουργός της εφαρμογής ούτε κανείς άλλος.',
          'Δεν κρυπτογραφούνται όμως μέσα στη συσκευή, και η εφαρμογή δεν έχει δικό της κλείδωμα: σε κοινόχρηστη συσκευή, όποιος την ανοίγει μπορεί να διαβάσει και το Ημερολόγιό σου. Την προστασία τη δίνει το κλείδωμα οθόνης της συσκευής σου.',
        ],
      },
      {
        title: 'Τι δεν κάνει η εφαρμογή',
        list: [
          'Δεν ζητά λογαριασμό, όνομα ή email.',
          'Δεν βάζει cookies και δεν έχει εργαλεία που μετρούν τι κάνει ο κάθε επισκέπτης.',
          'Δεν έχει διαφημίσεις.',
          'Δεν πουλά και δεν μοιράζεται δεδομένα, γιατί δεν έχει.',
          'Φορτώνει τις γραμματοσειρές από τον ίδιο τον ιστότοπο, όχι από τη Google.',
        ],
      },
      {
        title: 'Οι υπηρεσίες από τις οποίες περνάει',
        list: [
          'Φιλοξενία: ο ιστότοπος φιλοξενείται στο Cloudflare. Όπως κάθε διακομιστής, βλέπει τη διεύθυνση IP της συσκευής για να στείλει τη σελίδα, και κρατά συνολικά στατιστικά (π.χ. πόσες επισκέψεις έγιναν μια μέρα), όχι στατιστικά ανά άτομο.',
          'Ήχος: τα κεφάλαια και το ακουστικό βιβλίο έρχονται μέσα από τον ίδιο τον ιστότοπο.',
          'Ημερολόγιο: η υπενθύμιση (Ρυθμίσεις) είναι ένα αρχείο ημερολογίου που φτιάχνεται στη συσκευή και μπαίνει στο δικό σου ημερολόγιο. Αν διαλέξεις «Google Calendar», ανοίγει η σελίδα της Google με το γεγονός έτοιμο και ισχύει η δική της πολιτική απορρήτου.',
          'Email: αν γράψεις στον δημιουργό, το μήνυμα φεύγει από το δικό σου email και κρατιέται μόνο για να σου απαντήσει. Το «Τι θα άλλαζες;» προσθέτει στο τέλος μόνο το είδος της συσκευής (π.χ. Android) και αν η εφαρμογή είναι εγκατεστημένη· το βλέπεις πριν το στείλεις.',
          'Η εφαρμογή Android: όλη η εφαρμογή είναι μέσα στο κινητό και δουλεύει χωρίς σύνδεση. Όταν υπάρχει σύνδεση, ρωτά μία φορά μόλις ανοίξει το GitHub αν υπάρχει νεότερη έκδοσή της και, αν ναι, την κατεβάζει. Δεν στέλνει τίποτα για σένα· ο ήχος των κεφαλαίων έρχεται από τον ιστότοπο, όπως παραπάνω. Από τη σελίδα «Εγκατάσταση» την παίρνεις από το Google Play· μόνο το αρχείο της (APK), αν το κατεβάσεις από εκεί αντί για το Google Play, έρχεται κι αυτό από το GitHub. Το widget της αρχικής οθόνης βρίσκει τη φάση της μέρας και της σελήνης μέσα στο κινητό, από την ώρα του· δεν ζητά τοποθεσία και δεν συνδέεται πουθενά.',
        ],
      },
      {
        title: 'Τα δεδομένα σου, στο χέρι σου',
        list: [
          'Αντίγραφο: Ρυθμίσεις → Αποθήκευση Δεδομένων φτιάχνει ένα αρχείο με όλα όσα κρατά η εφαρμογή. Το αρχείο είναι δικό σου και μένει όπου το αποθηκεύσεις. Μπορείς να το κλειδώσεις με κωδικό (κρυπτογράφηση AES-GCM, μέσα στη συσκευή): τότε ανοίγει μόνο με αυτόν, και αν τον ξεχάσεις, δεν ανοίγει από κανέναν. Χωρίς κωδικό, όποιος έχει το αρχείο μπορεί να το διαβάσει. Το επαναφέρεις από Ρυθμίσεις → Ανάκτηση· η εφαρμογή γράφει πίσω μόνο τα δικά της στοιχεία.',
          'Η εβδομάδα μου: στο Ημερολόγιο → Εβδομάδα, το «Κατέβασε PDF» φτιάχνει μια σελίδα με την εβδομάδα σου, μέσα στη συσκευή. Πηγαίνει μόνο όπου τη στείλεις εσύ.',
          'Διαγραφή: Ρυθμίσεις → Διαγραφή Δεδομένων σβήνει τα πάντα από τη συσκευή. Το ίδιο κάνει και η διαγραφή των δεδομένων του ιστότοπου από τον browser, ή η απεγκατάσταση της εφαρμογής.',
          'Δεν χρειάζεται να ζητήσεις διαγραφή από κανέναν: αντίγραφο των δεδομένων σου δεν υπάρχει πουθενά αλλού.',
        ],
      },
      {
        title: 'Τι είναι και τι δεν είναι η εφαρμογή',
        paras: [
          'Είναι ένας οδηγός ενσυνειδητότητας και αυτορρύθμισης, για την ευεξία. Δεν είναι θεραπεία, ιατρική συμβουλή, διάγνωση ή ιατρική συσκευή, και δεν αντικαθιστά επαγγελματία υγείας.',
          'Όπου αναφέρεται έρευνα, λέει τι βρήκαν συγκεκριμένες μελέτες. Η μέθοδος του Τετραπλού Άξονα ως σύνολο δεν έχει μελετηθεί.',
          'Σταμάτα κάθε άσκηση αν νιώσεις ζάλη, δυσφορία ή πίεση, και γύρνα στη φυσική σου αναπνοή. Αν έχεις καρδιακό ή αναπνευστικό πρόβλημα, αν είσαι έγκυος, ή αν μια παύση στην αναπνοή σε αγχώνει, ρώτα πρώτα επαγγελματία υγείας για τις ασκήσεις με παύσεις.',
          'Η εφαρμογή είναι γραμμένη για ενήλικες.',
        ],
      },
      {
        title: 'Άδεια χρήσης',
        paras: ['Η εφαρμογή και το βιβλίο είναι δωρεάν. Το βιβλίο διατίθεται με την άδεια Creative Commons BY-NC-ND 4.0: μπορείς να το μοιραστείς, με αναφορά στον δημιουργό, χωρίς αλλαγές και όχι για εμπορική χρήση.'],
      },
    ],
    crisisTitle: 'Αν χρειάζεσαι βοήθεια τώρα',
    crisis: [
      'Η εφαρμογή δεν είναι υπηρεσία υποστήριξης. Αν κινδυνεύεις ή χρειάζεσαι βοήθεια αυτή τη στιγμή:',
      '112 · έκτακτη ανάγκη, σε όλη την Ευρώπη',
      '1018 · Κλίμακα, 24ωρη γραμμή',
      '197 · δωρεάν, 24ωρη ψυχοκοινωνική στήριξη',
    ],
    crisisAbroad: 'Εκτός Ελλάδας: findahelpline.com',
    contactTitle: 'Υπεύθυνος και επικοινωνία',
    contact: 'Θεόδωρος Μπαϊρακτάρης, δημιουργός της εφαρμογής. Για οτιδήποτε σχετικό με το απόρρητο:',
    back: 'Πίσω',
  },
  en: {
    title: 'Privacy and terms',
    updated: 'Last updated: 13 December 2026',
    short: 'In short: whatever you do in the app stays on your device. The app has no account, collects no personal data, and has no ads and no tracking.',
    blocks: [
      {
        title: 'What the app keeps, and where',
        paras: ['To remember where you stopped, the app keeps on your device, in the browser’s storage:'],
        list: [
          'your progress in the chapters and in the 8-week Program,',
          'what you write in the Journal,',
          'which practices you did, when and for how long,',
          'your answers to “How do you feel right now?”,',
          'your settings (language, easy reading, reduced motion, listening speed),',
          'the chapters you listened to, so they play offline too,',
          'in the Android app, for the home-screen widget: the language and which chapter you opened last (its number and title), so the widget’s cat can take you there,',
          'a short note of the last errors, if any happen (Settings → Diagnostics). It is never sent anywhere on its own; you send it by email, if you like.',
        ],
        after: [
          'None of this leaves the device. Neither the creator of the app nor anyone else sees it.',
          'It is not encrypted on the device, though, and the app has no lock of its own: on a shared device, whoever opens it can read your Journal too. The protection is your device’s screen lock.',
        ],
      },
      {
        title: 'What the app does not do',
        list: [
          'It does not ask for an account, a name or an email.',
          'It sets no cookies and has no tools that measure what each visitor does.',
          'It has no ads.',
          'It does not sell or share data, because it has none.',
          'It loads its fonts from the site itself, not from Google.',
        ],
      },
      {
        title: 'The services it passes through',
        list: [
          'Hosting: the site is hosted on Cloudflare. Like any server, it sees the device’s IP address in order to send the page, and it keeps overall statistics (for example, how many visits there were in a day), not statistics per person.',
          'Audio: the chapters and the audiobook come through the site itself.',
          'Calendar: the reminder (Settings) is a calendar file made on the device that goes into your own calendar. If you choose “Google Calendar”, Google’s page opens with the event ready and its own privacy policy applies.',
          'Email: if you write to the creator, the message goes from your own email and is kept only to reply to you. “What would you change?” adds at the end only the kind of device (e.g. Android) and whether the app is installed; you see it before sending.',
          'The Android app: the whole app is on the phone and works without a connection. With a connection, it asks GitHub once after it opens whether there is a newer version and, if so, downloads it. It sends nothing about you; the chapters’ audio comes from the website, as above. From the Install page you get it from Google Play; only its file (APK), if you download it there instead of using Google Play, also comes from GitHub. The home-screen widget works out the phase of the day and of the Moon on the phone, from its clock; it asks for no location and connects to nothing.',
        ],
      },
      {
        title: 'Your data, in your hands',
        list: [
          'Copy: Settings → Save Data makes a file with everything the app keeps. The file is yours and stays wherever you save it. You can lock it with a passphrase (AES-GCM encryption, on the device): then it opens only with that, and if you forget it, nobody can open it. Without a passphrase, whoever has the file can read it. You restore it from Settings → Restore; the app writes back only its own items.',
          'My week: in the Journal → Week, “Download PDF” makes a page of your week, on the device. It goes only where you send it.',
          'Deletion: Settings → Clear Data erases everything from the device. So does clearing the site’s data in the browser, or uninstalling the app.',
          'You do not need to ask anyone to delete anything: no copy of your data exists anywhere else.',
        ],
      },
      {
        title: 'What the app is and is not',
        paras: [
          'It is a guide to mindfulness and self-regulation, for wellbeing. It is not therapy, medical advice, diagnosis or a medical device, and it does not replace a health professional.',
          'Where research is mentioned, it says what particular studies found. The Fourfold Axis method as a whole has not been studied.',
          'Stop any practice if you feel dizzy, uncomfortable or pressured, and return to your natural breath. If you have a heart or breathing condition, if you are pregnant, or if a pause in the breath makes you anxious, ask a health professional first about the practices with pauses.',
          'The app is written for adults.',
        ],
      },
      {
        title: 'Licence',
        paras: ['The app and the book are free. The book is available under the Creative Commons BY-NC-ND 4.0 licence: you may share it, crediting the author, without changes and not for commercial use.'],
      },
    ],
    crisisTitle: 'If you need help now',
    crisis: [
      'The app is not a support service. If you are in danger or need help right now:',
      '112 · emergency number across Europe',
      'Greece: 1018 · Klimaka, 24-hour line',
    ],
    crisisAbroad: 'Elsewhere: findahelpline.com',
    contactTitle: 'Who is responsible, and contact',
    contact: 'Theodoros Bairaktaris, creator of the app. For anything about privacy:',
    back: 'Back',
  },
};
