/* Abend: Wissen, das die Welt verändert hat
   Bausteine (art): titel, umfrage, wort, impuls, werbinich, geschichte, quiz, rangliste, fragen, abschluss, gespraech, hilfe.
   heft = was die Moderation sagt (steht nur im Heft und unten auf der Leinwand, wenn "Notizen" an ist).
   pruefen = was vor dem Abend jemand mit Wissen nachschauen sollte. */
abend({
  id:"wissen",
  titel:"Wissen, das die Welt verändert hat",
  untertitel:"Gelehrte, die Medizin, Mathematik, Optik und das Wissen über die Religion geprägt haben, und was das mit uns heute zu tun hat",
  dauer:"ca. 35–40 Minuten",
  geprueft:false,
  /* Wort-Karten: erscheinen auf Leinwand und Handy dort, wo das Wort zum ersten Mal vorkommt */
  woerter:{
    "Sure":"Ein Kapitel des Korans. Der Koran hat 114 Suren.",
    "Sahih Muslim":"Eine der beiden bekanntesten Sammlungen von Hadithen.",
    "Hadith":"Überlieferter Ausspruch oder überlieferte Handlung des Propheten ﷺ.",
    "Hidschra":"Die Auswanderung des Propheten ﷺ nach Medina im Jahr 622. Mit ihr beginnt die islamische Zeitrechnung.",
    "Kalif":"Nachfolger des Propheten ﷺ als Oberhaupt der Muslime.",
    "Rechtsschule":"Arabisch Madhhab: ein Weg, wie Gelehrte die Regeln des Islams aus Koran und Sunna ableiten.",
    "Algorithmus":"Eine genaue Schritt-für-Schritt-Anleitung, nach der zum Beispiel ein Computer arbeitet.",
    "Camera obscura":"Ein dunkler Kasten mit kleinem Loch. Durch das Loch entsteht innen ein Bild, auf dem Kopf.",
    "Aristoteles":"Griechischer Gelehrter, lebte vor etwa 2300 Jahren.",
    "Dua":"Ein persönliches Bittgebet zu Allah, in eigenen Worten.",
    "Sadaqa":"Freiwillige Spende für Menschen, die etwas brauchen."
  },
  bloecke:[
    {art:"titel",titel:"Wissen, das die Welt verändert hat",text:"Holt eure Handys raus: Heute macht ihr mit.",
      heft:"Begrüßen, kurz sagen: Heute gibt es keinen Vortrag, sondern ihr macht mit. Alle scannen den QR-Code oben rechts und wählen einen Spitznamen. Warten, bis die meisten drin sind."},

    {art:"umfrage",f:"Was würdest du am liebsten können?",
      a:["Krankheiten heilen","Die Sterne verstehen","Maschinen erfinden","Schwierige Rätsel knacken"],
      danach:"Genau das haben Muslime vor über 1000 Jahren gemacht. Heute lernt ihr ein paar von ihnen kennen.",
      heft:"Ergebnis kurz kommentieren: Was hat gewonnen? Dann den Satz unten vorlesen."},

    {art:"wort",f:"Ein Wort: Was braucht man, um wirklich etwas zu lernen?",
      heft:"Wörter erscheinen live. Unpassende Wörter antippen, dann verschwinden sie. Zwei, drei Wörter aufgreifen: Warum ist das wichtig?"},

    {art:"impuls",titel:"Warum Wissen im Islam so wichtig ist",karten:[
      {kopf:"Das erste Wort",text:"Das erste Wort, das dem Propheten Muhammad ﷺ offenbart wurde, war kein Gebot und kein Verbot. Es war: Lies!",
        arabisch:"اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ",zitat:"Lies im Namen deines Herrn, der erschaffen hat.",quelle:"Koran, Sure al-Alaq 96:1",
        pruefen:"Übersetzung nach Wunsch anpassen (z. B. „Trag vor“)."},
      {kopf:"Wissen ist ein Weg",text:"Der Prophet ﷺ hat Lernen mit dem Paradies verbunden.",
        zitat:"Wer einen Weg geht, auf dem er Wissen sucht, dem erleichtert Allah dadurch einen Weg ins Paradies.",quelle:"Sahih Muslim 2699 (Auszug)",
        pruefen:"Wortlaut und Nummer prüfen; ist ein Auszug aus einem längeren Hadith."},
      {kopf:"Das Haus der Weisheit",text:"Im 9. Jahrhundert entstand in Bagdad das „Haus der Weisheit“. Gelehrte übersetzten dort Bücher aus dem Griechischen, Persischen und Indischen ins Arabische, forschten weiter und schrieben Neues. Ohne diese Arbeit wäre viel Wissen der Antike verloren gegangen.",
        quelle:"Bayt al-Hikma, Bagdad, 9. Jahrhundert",pruefen:"Bewusst ohne Kalif al-Ma'mun (wegen der Mihna umstritten)."},
      {kopf:"Und heute?",text:"Viele Gelehrte sagen: Nützliches Wissen mit guter Absicht ist Gottesdienst. Das gilt auch für Mathe, Ausbildung oder Medizin. Die Frage ist nicht nur „Was lerne ich?“, sondern auch „Wofür?“",
        pruefen:"Allgemeine Aussage; ggf. mit einem Zitat eines Gelehrten belegen."}
    ],heft:"Karten nacheinander vorlesen (je etwa 1 Minute). Bei der letzten Karte kurz fragen: Wofür lernt ihr gerade?"},

    {art:"werbinich",dauer:60,
      hinweise:["Mit etwa zehn Jahren konnte ich den ganzen Koran auswendig.","Als Jugendlicher behandelte ich schon Kranke. Weil ich einen Herrscher heilte, durfte ich in seine große Bibliothek.","Ich wurde bei Buchara geboren, im heutigen Usbekistan.","Mein „Kanon der Medizin“ wurde an Universitäten in Europa noch Jahrhunderte nach meinem Tod gelesen.","In Europa nennt man mich Avicenna."],
      a:["Ibn Sina","Ibn Khaldun","al-Khwarizmi","Ibn Battuta"],r:0,
      wer:{name:"Ibn Sina",jahre:"um 980–1037",satz:"Arzt und Gelehrter. Sein Kanon der Medizin war jahrhundertelang ein Lehrbuch, auch in Europa."},
      pruefen:"Alter beim Auswendiglernen laut seiner Autobiografie etwa 10 Jahre; Behandlung des Samaniden-Emirs Nuh ibn Mansur mit etwa 17. Ibn Sina hier nur als Arzt: Seine philosophischen Lehren hat Imam al-Ghazali scharf kritisiert. Das bei Fragen offen sagen.",
      heft:"Hinweise erscheinen alle 12 Sekunden. Wer früh richtig tippt, bekommt mehr Punkte. Wer schon getippt hat, darf nichts mehr sagen."},

    {art:"werbinich",dauer:60,
      hinweise:["Ich arbeitete im Haus der Weisheit in Bagdad.","Ich schrieb ein Buch über das Rechnen mit den indischen Ziffern. So kamen die Ziffern 0 bis 9 später nach Europa.","Aus einem Wort im Titel meines Buches, „al-dschabr“, wurde der Name eines Schulfachs: Algebra.","Jedes Handy nutzt ein Wort, das aus meinem Namen entstanden ist.","Mein Name klingt wie „Algorithmus“."],
      a:["al-Biruni","al-Khwarizmi","Ibn Sina","al-Dschazari"],r:1,
      wer:{name:"al-Khwarizmi",jahre:"um 780–850",satz:"Mathematiker in Bagdad. Von ihm haben wir die Algebra und das Wort Algorithmus."},
      pruefen:"Lebensdaten sind ungefähr („um“)."},

    {art:"werbinich",dauer:60,
      hinweise:["Ich wurde in Basra geboren, im heutigen Irak, und arbeitete später in Kairo.","Ich sagte: Glaub nicht einfach, was in Büchern steht. Prüfe es mit Versuchen.","Ich erklärte: Wir sehen, weil Licht von den Dingen in unser Auge fällt, nicht weil das Auge Strahlen aussendet.","Ich untersuchte die „Camera obscura“, den Urahn jeder Kamera.","Mein „Buch der Optik“ machte mich berühmt. In Europa hieß ich Alhazen."],
      a:["Ibn Rushd","al-Farabi","Ibn al-Haytham","Ibn Sina"],r:2,
      wer:{name:"Ibn al-Haytham",jahre:"um 965–1040",satz:"Er gilt als Vater der Optik und als einer der Ersten, die Wissen konsequent mit Versuchen geprüft haben."}},

    {art:"werbinich",dauer:60,
      hinweise:["Meine Familie kam aus Kairouan im heutigen Tunesien nach Marokko.","Mein Vater war Kaufmann und hinterließ mir ein großes Erbe.","Ich gab das Erbe nicht für mich aus, sondern baute im Jahr 859 eine Moschee mit Lehrstätte.","Diese Lehrstätte gilt heute als älteste noch bestehende Universität der Welt.","Sie heißt al-Qarawiyyin und steht in Fès."],
      a:["Rabia al-Adawiyya","Maryam al-Idschliya","Nusaiba bint Kab","Fatima al-Fihri"],r:3,
      wer:{name:"Fatima al-Fihri",jahre:"9. Jahrhundert",satz:"Sie gründete in Fès die al-Qarawiyyin, die laut Guinness-Buch älteste bestehende Universität der Welt."},
      pruefen:"Vieles über ihr Leben stammt aus späteren Quellen (Ibn Abi Zar, 14. Jh.); „älteste Universität“ laut UNESCO/Guinness, Historiker diskutieren den Begriff."},

    {art:"werbinich",dauer:60,
      hinweise:["Ich wurde im Jahr 80 nach der Hidschra in Kufa geboren, im heutigen Irak.","Ich verdiente mein Geld als Stoffhändler und war für meine Ehrlichkeit bekannt.","Fast 18 Jahre lang lernte ich bei meinem Lehrer Hammad.","Der Kalif wollte mich zum obersten Richter machen. Ich lehnte ab und kam dafür ins Gefängnis.","Man nennt mich „al-Imam al-Azam“, den größten Imam. Nach mir ist eine der vier Rechtsschulen benannt."],
      a:["Imam Malik","Imam asch-Schafii","Imam Abu Hanifa","Imam Ahmad"],r:2,
      wer:{name:"Imam Abu Hanifa",jahre:"80–150 n. H. (699–767)",satz:"Begründer der hanafitischen Rechtsschule. Imam al-Maturidi baute später in der Glaubenslehre auf seinem Erbe auf."},
      pruefen:"Lehrzeit bei Hammad ibn Abi Sulayman: in den Quellen meist rund 18 Jahre. Ablehnung des Richteramts unter dem Kalifen al-Mansur, danach Haft.",
      heft:"Letzte Runde. Nach der Auflösung kurz sagen: Abu Hanifa war Kaufmann und Gelehrter zugleich. Wissen und Beruf schließen sich nicht aus."},

    {art:"rangliste",titel:"Zwischenstand"},

    {art:"geschichte",titel:"Emre gibt auf?",
      szene:["Emre ist 17. In drei Wochen schreibt er seine Mathe-Prüfung. Er versteht einfach nichts mehr.","Seine Freunde sagen: „Lass es, du bist halt nicht der Typ für Mathe.“ Seine Mutter sagt: „Mach Dua, dann klappt das schon.“"],
      f:"Was sollte Emre jetzt tun?",
      a:["Aufgeben. Ist eben nicht sein Ding.","Nur Dua machen und hoffen.","Allein jeden Abend bis spät lernen.","Hilfe holen und Dua machen."],
      gespraech:["Reicht Dua allein? Und reicht Lernen allein?","Warum schämen sich viele, um Hilfe zu bitten?","Kennt ihr jemanden, der etwas geschafft hat, obwohl alle gesagt haben: Das kannst du nicht?"],
      aufloesung:{kopf:"Was Ibn Sina erlebt hat",text:"Ibn Sina erzählt in seiner Lebensgeschichte: Ein schweres Buch des Aristoteles las er vierzigmal, konnte es fast auswendig und verstand es trotzdem nicht. Er gab nicht auf. Auf dem Markt bot ihm ein Händler ein billiges Buch von al-Farabi an, das dieses Werk erklärte. Er las es, und plötzlich verstand er alles. Aus Dankbarkeit gab er am nächsten Tag den Armen viel Geld als Sadaqa. Und wenn er bei einem Problem nicht weiterkam, ging er in die Moschee, betete und bat Allah, es ihm zu öffnen.",
        quelle:"Autobiografie Ibn Sinas (überliefert von seinem Schüler al-Dschuzdschani)",pruefen:"Inhalt so in der Autobiografie; Wortlaut ist frei nacherzählt. Falls ihr lieber ein Beispiel eines Gelehrten der Ahl as-Sunna nehmt: Abu Hanifa blieb fast 18 Jahre bei seinem Lehrer Hammad."},
      heft:"Erst die Geschichte vorlesen, dann abstimmen lassen. Danach die Gesprächsfragen stellen und 2 bis 3 Leute zu Wort kommen lassen. Zum Schluss die Auflösung vorlesen. Gedanke: Anstrengen, Hilfe suchen, Dua machen und dankbar sein gehören zusammen."},

    {art:"quiz",titel:"Die große Wissensrunde",dauer:20,fragen:[
      {f:"Was bedeutet „Iqra“, das erste offenbarte Wort?",a:["Bete!","Lies!","Höre!","Schreibe!"],r:1},
      {f:"Wie hieß die berühmte Akademie in Bagdad?",a:["Haus der Weisheit","Palast der Sterne","Schule des Lichts"],r:0},
      {f:"Welchen Beruf hatte Imam Abu Hanifa neben seiner Gelehrsamkeit?",a:["Arzt","Stoffhändler","Bauer","Schmied"],r:1},
      {f:"Welches Wort stammt vom Namen al-Khwarizmi?",a:["Alchemie","Alkohol","Algorithmus","Almanach"],r:2,info:"Algebra kommt übrigens vom Titel seines Buches, nicht von seinem Namen."},
      {f:"Wie oft las Ibn Sina das schwere Buch, bevor er Hilfe fand?",a:["3-mal","10-mal","40-mal","100-mal"],r:2},
      {f:"In welcher Stadt steht die al-Qarawiyyin?",a:["Kairo","Fès","Córdoba","Damaskus"],r:1},
      {f:"Was erklärte Ibn al-Haytham?",a:["Wie wir sehen","Wie Vulkane entstehen","Wie man Papier macht"],r:0},
      {f:"Was bekommt laut dem Hadith, wer einen Weg geht, um Wissen zu suchen?",a:["Viel Geld","Einen leichteren Weg ins Paradies","Ein langes Leben"],r:1,info:"Sahih Muslim 2699"}
    ],heft:"Fragen laufen von selbst ab, sobald alle getippt haben oder die Zeit um ist. Nach jeder Frage kurz die richtige Antwort sagen."},

    {art:"fragen",f:"Was wolltest du schon immer mal über den Islam fragen?",text:"Schreib deine Frage anonym ins Handy. Wir beantworten heute, was wir können, und sammeln den Rest für die nächsten Samstage.",
      heft:"Fragen erscheinen auf der Leinwand. Antippen = groß zeigen. Nur beantworten, was ihr sicher wisst. Alles andere ehrlich sagen: „Das klären wir mit jemandem, der sich auskennt.“ Am Ende „Fragen kopieren“ drücken und in euren Gruppenchat einfügen."},

    {art:"abschluss",kopf:"Zum Mitnehmen",arabisch:"رَّبِّ زِدْنِي عِلْمًا",satz:"Mein Herr, mehre mich an Wissen.",quelle:"Koran, Sure Ta-Ha 20:114",
      aufgabe:"Deine Aufgabe für diese Woche: Such dir eine Sache, die du nicht verstehst, und frag jemanden, der sich auskennt.",
      heft:"Das Bittgebet gemeinsam sprechen. Dann die Wochenaufgabe vorlesen und die Gewinner feiern."}
  ]
});
