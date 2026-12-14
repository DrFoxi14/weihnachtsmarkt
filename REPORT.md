# REPORT — Weihnachtsmärkte aus der Luft

Projekt: „Projekt – Weihnachten", Thema: Weihnachtsmarkt.

## Version 5.1 — Harta rămâne vizibilă în zbor + mai multă zăpadă (14. Dez. 2026)

Paul (pe laptop): la trecerea de la un oraș la altul nu se mai vedea harta, doar vișiniu. Pe telefon se vedea bine.

### Cauza, reprodusă în browser pe desktop 1920×959
Nu era o eroare de tile-uri și nici un overlay. La zborul Nürnberg → Dresda, la ~6,5 km altitudine, aproape tot ecranul era vișiniu solid, cu doar o fâșie îngustă de hartă (~150 px) în jurul Nürnbergului; Dresda → Wien era și mai rău (fragment ~110×70 px). După fiecare aterizare harta se încărca complet. Cauza: animația `flyToBounds` a Leaflet nu cere tile-uri pentru nivelurile intermediare de zoom — scalează cu CSS tile-urile deja încărcate. Pornind de la un oraș aterizat (zoom 16), tile-urile acoperă doar câteva sute de metri, așa că la zoom-out se micșorează într-un fragment mic, iar restul ecranului arată fundalul containerului hărții — care era vișiniu (`--bg: #15040c`). Zborul dinspre overview nu avea problema, pentru că acolo tile-urile de zoom mic erau deja încărcate.

### Fixul (două straturi, ambele în `style.css` / `script.js`)
1. **Fundalul hărții = griul tile-urilor Esri, nu vișiniu.** `#map` și `.leaflet-container` au acum `#414143` — culoarea de bază a tile-urilor Esri World Dark Gray, măsurată dintr-un tile real (65, 65, 67). Zona neacoperită în timpul zborului se citește acum ca hartă întunecată, nu ca o gaură vișinie. Designul vișiniu/auriu al restului paginii e neatins.
2. **Zbor în două etape, oraș → oraș.** `startCityFlight()` urcă mai întâi la overview (`flyToBounds` pe bounds, 1,5 s), așteaptă 450 ms să se încarce tile-urile de zoom mic, apoi coboară spre următorul oraș (2,2 s). Din overview zborul direct a rămas cum era — acolo harta era deja vizibilă. Starea `flightStage` (`out`/`in`) + `stagedTarget`/`stagedCaption` previn pornirea coborârii dacă între timp utilizatorul a zburat acasă sau a pornit alt zbor. Modul Film, Prev/Next și clickul pe markeri trec tot prin `flyToCity()`, deci primesc automat zborul în etape.
3. **Ninsoare mai bogată, tot de lux.** Desktop 36 → 72 fulgi, mobil 22 → 42; fulgi puțin mai mari (0,7–2,3 px) și mai vizibili (opacitate 0,2–0,55), plus ~15% fulgi mari și moi (2,4–3,4 px, opacitate 0,08–0,15) pentru adâncime. Viteza rămâne lentă.

### Verificare (14. Dez. 2026, Chromium headless local, 1440×900)
- `node --check script.js`: OK, fără erori JS ale paginii (doar `ERR_TUNNEL_CONNECTION_FAILED` la tile-uri — limitarea cunoscută a sandboxului, tile-urile Esri răspund HTTP 200 prin curl).
- Zbor Nürnberg → Dresda: la urcare (19 km) și la coborâre (13 km) ecranul e gri uniform, cu markerul vizibil și ninsoarea mai densă — fără vișiniu. Aterizare Dresda: HUD „Dresden · 2 / 5", „Höhe ca. 313 m", panel deschis, galerie 1/4.
- Overview și panelul aterizat arată ca înainte; ninsoarea e mai prezentă, dar tot discretă.
- Verificarea finală pe site-ul live, după publicare, rămâne de făcut într-un browser real (acolo tile-urile se încarcă și etapa de overview a zborului se vede cu hartă adevărată, nu doar cu fundal gri).
Seite: `index.html` (+ `style.css`, `script.js`, `assets/` mit 20 Fotos,
`vendor/leaflet/` mit der Kartenbibliothek).
Sprache: Deutsch (Hauptsprache), mit kurzer rumänischer Zusammenfassung
(„Pe scurt, în română") pro Markt. Kein Build-Schritt — die Seite läuft,
wenn man `index.html` im Browser öffnet, und genauso auf GitHub Pages
(alle Pfade relativ, Leaflet liegt lokal im Repo).

## Version 5 wiederhergestellt — Wolken komplett entfernt (9. Dez. 2026)

Paul: „Faaah era mai bine înainte" — v6 war schlechter als v5. Er wählte:
„Da, scoate norii, revino la v5 lux."

### Was entfernt wurde (alles aus v6)
- Die ganze Wolken-Ebene: `#clouds`, die 16 CSS-Wolken aus `script.js`,
  `#cloud-whiteout`, die Body-Klassen `clouds-above` / `clouds-thin` /
  `clouds-parting` / `clouds-gone` / `clouds-off`, die Funktionen
  `cloudsBuild()` / `cloudsPart()` / `cloudsThin()` / `cloudsHideInstant()` /
  `cloudsSetBtn()` und alle Wolken-Variablen (`cloudsEl`, `cloudsOn`,
  `cloudsAbove`).
- Der HUD-Schalter „☁ Wolken" (`#btn-clouds`) und sein Listener.
- Die Wolken-Choreografie in `flyToCity()` (Abstieg / Aufstieg durch
  die Wolken, Whiteout) und in `zoomend`/`moveend` (Teilen der dünnen
  Schicht bei der Landung); „Nur die Karte zeigen" sinkt nicht mehr
  durch Wolken, es blendet nur die Intro aus.
- Die Wolken-Beschriftungen „ABSTIEG · DURCH DIE WOLKEN" und
  „AUFSTIEG · DURCH DIE WOLKEN" — die Letterbox zeigt wieder die
  v5-Beschriftung („DROHNENFLUG · Nürnberg", „DROHNENFLUG · Nürnberg →
  Dresden" usw.).
- Die Wolken-CSS in `style.css` (`#clouds`, `.cloud`, `@keyframes
  cloudDrift`, `#cloud-whiteout`, alle `body.clouds-*`-Regeln) und der
  Wolken-Satz im „Quellen"-Dialog der Seite.
- Der v6-Abschnitt unten in diesem REPORT bleibt als Geschichte
  erhalten; die Wolken-Screenshots aus v6 liegen weiter in
  `review-screenshots/` (nur zur Prüfung, vor einem GitHub-Push zu
  löschen wie alle dort).

### Was wiederhergestellt wurde (v5-Fluss, exakt)
- „Flug starten → Nürnberg" geht direkt in den normalen Leaflet-Flug
  (kein Wolken-Abstieg, kein Whiteout). „Weiterflug" fliegt direkt
  zur nächsten Stadt (Panel schließt zuerst, öffnet 550 ms nach der
  Landung). „Nur die Karte zeigen" zeigt nur die Karte. „Film
  abspielen" spielt nur den Film.
- Alles aus v5 unverändert: luxuriöser Apple-ähnlicher Look, viel
  Weißraum, Burgunderrot / Gold / Tannengrün, riesige dünne Typo,
  schmale Routen-Pille unten, minimales HUD, Radien 24–28 px, echte
  Leaflet-Karte an echten Koordinaten, 5 Städte Nürnberg → Dresden →
  Wien → München → Köln, 20 echte Wikimedia-Fotos, Galerie /
  Probier-Karten / Quiz / Timeline, Deutsch + rumänische
  Zusammenfassungen, alle geprüften Fakten, dezenter Schnee,
  Letterbox-Kino-Modus, Esri-Kacheln (nie CARTO).

### Verifizierung (headless Chromium via CDP, file://, 9. Dez. 2026)
- `node --check script.js`: OK.
- `grep -i "cloud|wolken"` in `index.html`, `style.css`, `script.js`:
  0 Treffer — kein Wolken-Code mehr übrig (nur in diesem REPORT.md
  und in den alten v6-Screenshots, als Geschichte).
- Desktop 1440 px: Übersicht luftig wie v5, keine Wolken, keine
  Flecke, `body.className` leer, kein horizontaler Overflow
  (1440/1440). „Flug starten" → mitten im Flug Letterbox
  „DROHNENFLUG · Nürnberg", Landung Nürnberg, Panel offen, HUD
  „Nürnberg · 1 / 5". „Weiterflug" → Landung Dresden, HUD
  „Dresden · 2 / 5", Panel offen.
- Mobil 390 px: Übersicht + Landung Nürnberg, kein Overflow
  (390/390), Panel öffnet sich, HUD „Nürnberg · 1 / 5".
- Keine JS-Fehler (nur die bekannten, hier herausgefilterten
  `ERR_TUNNEL_CONNECTION_FAILED` der Kachel-Requests — Sandbox-Egress,
  kein Fehler der Seite; Esri-Kacheln antworten per curl HTTP 200).
- Screenshots: `review-screenshots/v5r-desktop-overview.png`,
  `v5r-desktop-landed-nuernberg.png`, `v5r-mobile-overview.png`,
  `v5r-mobile-landed-nuernberg.png`. Die Mobil-Übersicht sieht aus
  wie die v5-Übersicht — inklusive des bereits in v5 vorhandenen
  Details, dass die Markierungspunkte hinter dem Hero-Text liegen
  und die Routen-Pille am rechten Rand knapp geschnitten wirkt;
  das ist kein v6-Rest und keine neue Regression, sondern der
  v5-Zustand, den Paul zurückhaben wollte.

## Version 6 — Einstieg durch die Wolken (9. Dez. 2026)

Paul: „Könnt ihr etwas machen, wie durch Wolken von oben hereinzukommen?"

### Wie die Wolken gemacht sind
Keine Fotos, kein Clip-Art: 16 CSS-Wolken (`#clouds`, von `script.js`
aus festen Positionen erzeugt), jede eine weiche Form aus mehreren
Radial-Gradienten — warmes Grau oben, burgundergraue Unterseite,
unten leicht gold angeleuchtet, passend zum Nachtthema. Sie treiben
langsam (`transform`-Drift, 85–125 s, nur `transform`/`opacity`,
kein teurer Blur pro Frame), damit Handys nicht ruckeln. Die Ebene
liegt über der Karte (z-Index 840) und unter dem Hero-Titel (850),
der Titel liest sich also über den Wolken. Zusätzlich ein kurzes
„Whiteout"-Overlay (`#cloud-whiteout`): der Moment, in dem man
mitten in einer Wolke ist.

### Wie Einstieg und Übergänge funktionieren
- **Start:** Die Seite startet ÜBER den Wolken (`body.clouds-above`,
  Deckkraft 1). Man sieht den Hero-Titel, darunter die Wolkendecke,
  die Karte nur schemenhaft.
- **Abstieg:** „Flug starten → Nürnberg" (ebenso „Film abspielen" und
  ein Klick auf einen Marker) ruft zuerst `cloudsPart()` und erst dann
  den Kartenflug: Die Wolkendecke skaliert auf 1,45 und verblasst,
  dazwischen blitzt das Whiteout kurz auf (450 ms), dann startet
  `flyToBounds` nach Nürnberg — mit Letterbox-Balken und der
  Beschriftung „ABSTIEG · DURCH DIE WOLKEN". Dauer: ca. 1 s Wolken +
  3 s Flug + 550 ms, bis das Panel öffnet.
- **Zwischen den Märkten:** Bei „Weiterflug" schließt sich zuerst das
  Panel, dann steigt die Drohne kurz in eine dünne Wolkenschicht
  (`clouds-thin`, Deckkraft 0,55, 650 ms), fliegt darunter zur
  nächsten Stadt, und beim Landen (`zoomend`/`moveend`) teilt sich
  die Schicht wieder — die Stadt wird sichtbar, bevor das Panel
  nach 550 ms öffnet. Beschriftung: „AUFSTIEG · DURCH DIE WOLKEN".
- **„Nur die Karte zeigen":** sinkt ebenfalls durch die Wolken,
  ohne Flug. **Toggle:** „☁ Wolken" im HUD schaltet die Wolken
  sofort aus (für langsame Rechner); wieder einschalten aktiviert
  sie für den nächsten Flug (und zeigt sie erneut, falls man noch
  über den Wolken am Start ist). **`prefers-reduced-motion`:**
  keine Wolken, keine Animation — nur ein einfacher Fade, das
  bisherige Flugverhalten bleibt.
- **Panel-Logik unverändert:** Panel schließt zuerst, öffnet 550 ms
  nach der Landung; Route bleibt bei Zoom ≥ 10 / Panel offen
  verborgen; Kino-Modus fliegt weiter durch die Wolken (jeder
  Marktwechsel nutzt denselben dünnen Übergang).

### Verifizierung (Playwright / Chromium headless, file://, 9. Dez. 2026)
Desktop 1440 px + Mobil 390 px, `node --check script.js` OK:
- Start: `body.clouds-above`, 16 Wolken, Deckkraft 1, Titel sichtbar,
  kein horizontaler Overflow (1440/1440, 390/390).
- Abstieg: 600 ms nach Klick `clouds-parting`, Wolkendeckkraft 0,28
  (fällt), dann Landung Nürnberg, Panel offen, HUD „Nürnberg · 1 / 5",
  Wolken-Deckkraft 0.
- Weiterflug Nürnberg → Dresden: 400 ms nach Klick `clouds-thin`,
  Panel geschlossen, Wolkendecke sichtbar; nach der Landung Panel
  offen, HUD „Dresden · 2 / 5", Wolken-Deckkraft 0.
- Toggle „Wolken" aus: `aria-pressed="false"`, Wolken sofort weg.
- Mobil: Start über den Wolken, Landung Nürnberg mit offenem Panel,
  kein Overflow. Keine JS-Fehler außer den bekannten
  `ERR_TUNNEL_CONNECTION_FAILED` der Kachel-Requests (Sandbox-Egress,
  kein Fehler der Seite; Esri-Kacheln antworten per curl HTTP 200).
- Screenshots: `review-screenshots/v6-desktop-above-clouds.png`,
  `v6-desktop-mid-descent.png`, `v6-desktop-thin-clouds.png`,
  `v6-desktop-landed-nuernberg.png`, `v6-desktop-landed-dresden.png`,
  `v6-mobile-above-clouds.png`, `v6-mobile-landed-nuernberg.png`.
- Ein CSS-Timing-Bug wurde beim Bau gefunden und behoben: Die
  Basis-Regel verzögert `visibility` um 1,2 s (gewollt nur beim
  Ausblenden); beim Verlassen des versteckten Zustands hätten die
  dünnen Wolken dadurch eine Sekunde zu spät erscheinen müssen.
  Die sichtbaren Zustände (`clouds-above` / `-thin` / `-parting`)
  überschreiben die Transition jetzt mit `visibility 0s 0s`.

### Ehrliche Einschränkung
Die Wolken sind stilisierte, weiche Formen — keine fotorealistischen
Wolken. In der Nachtfärbung (warmes Grau auf Burgunderrot) lesen sie
sich als Wolkendecke / Nebel, einzelne Wolken sind als weiche Ovale
erkennbar. Wer Fotorealismus will, bräuchte echte Wolkenfotos mit
Transparenz — die wurden bewusst nicht genommen, damit die Seite
leicht bleibt und keine fremden Bilder braucht. Die Kachel-Bilder der
Karte selbst konnten in dieser Sandbox (wie in v2–v5) nicht visuell
bestätigt werden (Egress-Proxy); Marker, Route, Flüge und Panels
wurden verifiziert.

## Version 5 — Modern Luxury, Apple-like (9. Dez. 2026)

Paul: Die Seite sei „schmecker", aber sie wirke wie „HTML Christmas aus
2008", nicht wie das, was heute modern ist. Die Ränder seien eckig, und
es gebe den studierten Design-Effekt, dass alles voll und quadratisch
wirke, statt nach Luxus auszusehen. Luxus heiße nicht, dass es leerer
ist, sondern dass es luxuriös *wirke* — wie Apple auf seiner Seite.

### Was sich geändert hat (nur das visuelle System, `style.css` / `index.html`, kleine `script.js`-Anpassungen)
- **Weißraum ist das Hauptmerkmal:** Die Intro ist jetzt ein
  Full-Screen-Hero (zentriert, riesige dünne Typo, viel leerer Raum),
  keine dichte Karte mit Chips und drei Buttons mehr. Die
  Städte-Übersicht ist eine einzige ruhige Zeile. HUD, Routenleiste
  und Panel drängen sich nicht mehr gleichzeitig auf den Bildschirm.
- **HUD minimal:** Oben nur noch Marke, Höhen- und Markt-Zähler als
  kleiner Text ohne Pill-Hintergrund, rechts drei ruhige Text-Buttons
  (Schnee, Film, Übersicht, Quellen) — keine Pill-Borders mehr.
- **Route: eine einzige schmale schwebende Pille** unten in der Mitte
  (5 Punkte + nächste Etappe + Film-Icon + Weiterflug), statt einer
  Reihe dicker Chips mit je zwei Zeilen Text. Die Etappen-Labels auf
  der Karte sind ganz weg — Richtung und Entfernung stehen nur noch in
  der Pille und im Panel.
- **Nichts Eckiges mehr:** Alle Radien 24–28 px (Karten, Panel,
  Buttons, Bilder, Marker, Modal), weiche Schatten, keine harten
  1-px-Kästen überall. Das Panel ist jetzt eine schwebende Karte mit
  28-px-Radien und Abstand zum Bildschirmrand (16 px), kein
  randloser Kasten mehr.
- **Typografie wie Apple:** Clean-Sans durchgehend (kein Serif mehr,
  auch nicht für die Marktnamen), große Titel in Weight 300 mit
  engem Letter-Spacing (−0,02/−0,03 em), großzügige Zeilenhöhe,
  kleine Labels mit viel Letter-Spacing, kein Small-Caps-Geschrei
  mehr. Markttitel im Panel: 44–64 px, Weight 300.
- **Farbe zurückhaltend:** Burgunderrot als fast schwarzer Hintergrund
  mit viel leerem dunklem Raum, Gold sparsam (ein Wort im Titel, eine
  dünne Linie, die Eyebrow), Grün als ein einziger ruhiger Akzent
  (aktiver Marker, Quiz-richtig, Datums-Pille). Keine Gold-Verläufe
  mehr, kein Rot/Grün-Weihnachts-Krimskrams.
- **Weniger visueller Lärm — entfernt:** Filmkorn und Bokeh-Flecke
  sind ganz raus (`#vignette` und `#bokeh` aus dem HTML gelöscht),
  die Vignette ist weg. Schnee bleibt, aber dezent: 36 statt 90
  Flocken (Desktop), 22 statt 45 (Mobil), kleiner und transparenter.
  Die Route ist jetzt eine dünne gepunktete Linie (2 px, Opazität
  0,55, `dashArray '1 10'`), die Marker zeigen ihren Namen nur noch
  bei Hover / aktiv — die Karte atmet.
- **Panel wie eine Apple-Produktseite:** 560 px breit, Padding
  72 px oben / 56 px seitlich, riesiges Foto mit 24-px-Radius,
  riesiger Titel, Sektionen mit 56–64 px Abstand dazwischen, eine
  Idee nach der anderen (Galerie, Nur-hier, Fakten, Timeline,
  Probieren, Quiz, rumänische Zusammenfassung) — nicht mehr dicht
  gestapelte Boxen. Schließen-Button ist jetzt ein kleiner
  runder ✕-Button, kein Pill-Text mehr.

### Was bewusst gleich geblieben ist
Echte Leaflet-Karte an echten Koordinaten, 5 Städte in der Reihenfolge
Nürnberg → Dresden → Wien → München → Köln, Drohnenflüge (Panel
schließt zuerst, öffnet 550 ms nach der Landung), Route versteckt bei
Zoom ≥ 10 / Panel offen, alle 20 echten Wikimedia-Fotos, Galerie,
Probier-Karten, Quiz, Timeline, Deutsch als Hauptsprache +
rumänische Zusammenfassungen, alle geprüften Fakten (keine neuen
Fakten erfunden), Schnee, Letterbox-Kino-Modus, Esri-Kacheln
(nie CARTO), keine Konsolen-Fehler.

### Verifizierung v5 (9. Dez. 2026, headless Chromium, CDP in Echtzeit)
- `node --check script.js`: OK, keine JS-Syntaxfehler.
- Desktop 1440 px (Übersicht): luftiger Hero, riesige dünne Typo,
  ein goldenes Wort, ein goldener Pill-Button, schmale Pille unten —
  kein volles, eckiges Gefühl mehr. Geladet in Nürnberg: Panel mit
  großem Titel, großem Foto, viel Leerraum, keine Routenlinie.
- Mobil 390 px (Übersicht + gelandet in Nürnberg): Hero und Panel
  rendern vollständig, kein horizontaler Overflow
  (`scrollWidth 390 = innerWidth`), Panel öffnet sich (`panelHidden:
  false`, `body.panel-open`, Inhalt „Landung 01 · Nürnberg"),
  Routen-Label „Nürnberg → Dresden · ca. 308 km", 5 Punkte.
  Hinweis: Ein erster Screenshot mit `--virtual-time-budget` zeigte
  das mobile Panel als geschlossen — das war ein Artefakt des
  virtuellen Zeitlaufs, in Echtzeit (CDP, 11 s Wartezeit) öffnet sich
  das Panel korrekt. Die Screenshots in `review-screenshots/` sind
  die Echtzeit-Prüfung.
- Einzige Konsolen-Fehler: `ERR_TUNNEL_CONNECTION_FAILED` bei den
  Kachel-Requests — bekannte Sandbox-Egress-Beschränkung, kein Fehler
  der Seite; Esri-Kacheln antworten per `curl` mit HTTP 200.
- Screenshots: `review-screenshots/v5-desktop-overview.png`,
  `v5-desktop-landed-nuernberg.png`, `v5-mobile-overview.png`,
  `v5-mobile-landed-nuernberg.png`.

## Version 4 — Mehr Bilder, mehr Kino (9. Dez. 2026)

Paul (vage, aber deutlich): mehr Bilder, mehr Kino, „poate să și ningă …
idk". Also nicht nur ein Schnee-Schalter, sondern ein richtiger
Kino-Modus — sechs Ideen, alle gebaut, alle leichtgewichtig.

### 1. Mehr Bilder: von 10 auf 20 Fotos (4 pro Markt)
Zehn neue echte Wikimedia-Commons-Fotos, alle einzeln angesehen und
geprüft, alle in `assets/` (max. 1600 px Breite, JPEG, zusammen
ca. 10,4 MB für alle 20 Fotos). Die Galerie zeigt jetzt 1 / 4 bis
4 / 4, mit 4 Punkten, Pfeilen und Wischen — der Galerie-Code aus v3
musste dafür nicht geändert werden, er zählt die `<figure>`s.

- **Nürnberg:** `nuernberg-lights.jpg` — Lichter-Bokeh am Laufer Tor
  (Marco Nürnberger, CC BY 2.0); `nuernberg-sterne.jpg` — Stand mit
  Herrnhuter Sternen unter rot-weißem Dach (Stoschmidt, CC BY 3.0).
- **Dresden:** `dresden-altmarkt2.jpg` — Altmarkt bei Nacht, Baum,
  Riesenrad, Schild „591. Striezelmarkt 2025" (Leonhard Lenz, CC0,
  gleiche Serie wie das bisherige Weitwinkel-Foto);
  `dresden-pflaumentoffel.jpg` — die große Pflaumentoffel-Figur auf
  dem Altmarkt (Unukorno, CC BY-SA 3.0, 2008).
- **Wien:** `wien-rathaus-nacht.jpg` — Rathaus bei Nacht im Schnee,
  Baum und Buden (Max Pfandl, CC BY 2.0); `wien-panorama.jpg` —
  Rathaus am Tag, Buden direkt vor der Fassade (böhringer friedrich,
  CC BY-SA 3.0 at).
- **München:** `muenchen-kripperlmarkt.jpg` — Kripperlmarkt vor dem
  Alten Peter bei Nacht, Krippenfiguren unter dem Turm (Richard Huber,
  CC BY-SA 3.0, 13. Dez. 2025); `muenchen-rathaus2022.jpg` — Schnee
  auf dem Marienplatz, Neues Rathaus, Glühweinstand (Strubbl,
  CC BY-SA 4.0, 10. Dez. 2022).
- **Köln:** `koeln-roncalli2.jpg` — Stand mit Holzfiguren
  (Matrjoschkas, Tannenbäume) auf dem Roncalliplatz (-wuppertaler,
  CC BY-SA 4.0, 9. Dez. 2018); `koeln-dom2011.jpg` — Dom bei Nacht,
  großer Baum, rote Dächer (Michael Wittwer, CC BY-SA 4.0, 23. Dez.
  2011).
Alle Lizenzen/Autoren auch im „Quellen"-Dialog der Seite und in
`SOURCES.md`. Das Nürnberg-Lichterfoto ist bewusst abstrakt (nur
Bokeh, keine Buden zu sehen) — es steht als dritte von vier Folien
mit ehrlicher Bildunterschrift („Lichter-Bokeh"), nicht als
Hauptbild. Ein fünftes Foto pro Markt wurde nicht erzwungen: 4 gute,
geprüfte Fotos pro Markt sind besser als 5 mit einem falschen oder
generischen Bild. Keine KI-Bilder, keine Stock-Illustrationen.

### 2. Kino — was neu ist (6 Ideen, `index.html` / `style.css` / `script.js`)
1. **Schnee:** Canvas-Schicht über der ganzen Seite, ca. 90 Flocken
   (Desktop) bzw. 45 (Mobil), fallen mit leichtem seitlichem Treiben,
   Schalter „❄ Schnee an/aus" im HUD (standardmäßig an). Bei
   `prefers-reduced-motion` ist der Schnee aus.
2. **Letterbox:** Während jedes Flugs fahren oben und unten schwarze
   Kino-Balken ein (9 vh Desktop, 7 vh Mobil), mit „DROHNENFLUG ·
   Nürnberg → Dresden" und live Höhenanzeige im unteren Balken.
   Die Balken fahren weg, sobald das Panel nach der Landung öffnet.
   Flüge sind langsamer geworden: 3,0 s zum Markt, 2,4 s zurück
   zur Übersicht (vorher 2,2 s / 1,8 s).
3. **Kino-Modus / Film abspielen:** Button „▶ Film abspielen" im HUD,
   in der Intro-Karte und in der Routenleiste (auf Mobil nur in
   Intro + Routenleiste). Der Film fliegt alle 5 Märkte nacheinander
   an, wartet pro Landung ca. 6,5 s mit offenem Panel, fliegt dann
   weiter und endet auf der Übersicht. „■ Film stoppen" beendet ihn;
   jeder Hand-Eingriff (Marker, Routen-Chip, Weiterflug, Schließen,
   Escape) stoppt den Film ebenfalls sofort.
4. **Filmkorn / Vignette / Bokeh:** Nur CSS — dunkle Vignette über
   der Karte, feines SVG-Filmkorn (Opacity 0,05), sechs warme goldene
   Bokeh-Flecke, die langsam über die Karte treiben. `pointer-events:
   none`, keine Bilder, keine Lesbarkeitseinbuße.
5. **Cinematic Intro:** Die Karte blendet beim Laden ein (1,4 s),
   die Intro-Karte fährt von unten hoch (0,9 s, 0,35 s verzögert) —
   statt einer statischen Karte.
6. **Night Lights:** Der aktive Marker pulsiert jetzt warm-grün
   (animierter Ring), und die goldene Route glüht auf der Übersicht
   leicht (`drop-shadow`), solange sie sichtbar ist.

### 3. Gefundene Fehler (und Fixes) in v4
- **HUD-Buttons unter dem Panel:** Auf Desktop deckte das offene
  Panel die HUD-Buttons rechts ab — der Schnee-Schalter war bei
  offenem Panel nicht klickbar (Playwright: „aside#panel intercepts
  pointer events"). Fix: HUD liegt jetzt über dem Panel (z-index
  950 statt 900, unter dem Quellen-Modal 1000), und der
  „✕ Zur Übersicht"-Button sitzt unterhalb der HUD-Leiste
  (top 3,6 rem statt 0,6 rem).
- **Mobil 390 px:** Die HUD-Leiste lief über den Rand — der
  „Quellen"-Button war abgeschnitten. Fix: Auf Mobil wird die
  Höhen-Pille ausgeblendet (die Höhe steht während des Flugs im
  Letterbox-Balken) und die Buttons umbrechen nicht mehr.
  HUD-Rechte-Kante jetzt bei 382 px von 390 px.
- **Kompass halb verdeckt:** Im Flug deckte der obere Kino-Balken
  den Kompass halb ab. Fix: Kompass z-index 875 (über den Balken
  870, unter dem HUD 950).

### Verifizierung v4 (Playwright / Chromium, 9. Dez. 2026)
Desktop 1440 px und Mobil 390 px, über lokalen HTTP-Server (die
Kacheln laden in dieser Sandbox weiterhin nicht — bekannter
Egress-Proxy-Fehler, s. unten; kein Seitenfehler, keine
`pageerror`, kein JS-Fehler):
- Übersicht mit Schnee + Bokeh + leuchtender Route; Flug mit
  Letterbox („DROHNENFLUG · NÜRNBERG", Höhe live, z. B. 3,7 km
  mitten im Flug); Landung Nürnberg, Galerie 1 / 4, Weiter-Klick
  → 2 / 4 (Lebkuchenherzen), 0 kaputte Bilder.
- Schnee-Schalter: „Schnee an" → „Schnee aus" → „Schnee an".
- Kino-Modus: startet, landet Nürnberg (Panel 1 / 4), fliegt nach
  ca. 6,5 s von selbst weiter („DROHNENFLUG · Nürnberg → Dresden"),
  landet Dresden 2 / 5, „Film stoppen" beendet den Film.
- Alle 5 Märkte per Routen-Chip geöffnet: jede Galerie 1 / 4,
  4 Bilder, 0 kaputte Bilder, kein horizontaler Overflow
  (1440 = 1440, 390 = 390).
- Screenshots: `review-screenshots/v4-desktop-overview.png`,
  `v4-desktop-midflight.png`, `v4-desktop-landed-nuernberg.png`,
  `v4-desktop-gallery-2of4.png`, `v4-desktop-cinema-flight.png`,
  `v4-desktop-cinema-dresden-flight.png`,
  `v4-desktop-cinema-dresden.png`, `v4-desktop-landed-wien.png`,
  `v4-desktop-landed-köln.png`, `v4-mobile-overview.png`,
  `v4-mobile-midflight.png`, `v4-mobile-landed-nuernberg.png`.
- Bekannt / nicht behoben: Die Esri-Kacheln rendern im
  Sandbox-Chromium weiterhin nicht (`ERR_TUNNEL_CONNECTION_FAILED`),
  wie in v2/v3. Auf einem normalen Browser laden sie (per `curl`
  HTTP 200, geprüft 9. Dez. 2026).

## Version 3.1 — Weiterflug schließt das Panel zuerst (9. Dez. 2026)

Paul meldete: Beim Klick auf „Weiterflug" unten im Panel blieb das Panel offen und verdeckte den Flug — man sah die Karte nicht fliegen. Fix in `script.js`: `flyToCity()` ruft jetzt zuerst `hidePanelForFlight()` (Panel ausblenden, ohne nach Hause zu fliegen), dann fliegt die Karte sichtbar, und das nächste Panel öffnet sich erst 550 ms nach der Landung (`zoomend`/`moveend` + Timeout), damit man die gelandete Karte kurz sieht, bevor das Panel wieder aufklappt. Gilt für Weiterflug, Zurück, Routen-Chips und Marker-Klicks.

## Version 3 — Bugfix, neues Thema, mehr Interaktion (9. Dez. 2026)

Paul meldete: Beim Reinzoomen auf Markt 1 (Nürnberg) „bleibt die gelbe
Linie groß und unscharf". Dazu: Das Panel sei nur ein Pop-up mit Infos,
und das Thema soll weihnachtlich sein — königliches Vișiniu/Burgunderrot
und Gold, dazu Tannengrün.

### Der Bug: die gelbe Linie — was sie war
Reproduziert mit Playwright (Desktop 1440 px, Flug starten → Nürnberg):
Die Linie war die **Flugroute** — das goldene Polyline in `script.js`
(`L.polyline`, Farbe `#f2b544`, `weight: 3`, `dashArray: '9 8'`), das
alle fünf Städte verbindet. Zwei Ursachen, beide bestätigt:
1. **Während des Flugs** skaliert Leaflet bei `flyToBounds` das
   gesamte Overlay-SVG (Zoom-Animation). Die 3-px-Linie wird dabei zu
   einem riesigen, unscharfen goldenen Fleck — auf dem Screenshot
   mitten im Flug ein großer verschwommener Gold-Balken über der Karte.
2. **Nach der Landung** blieb die Linie bei voller Deckkraft (opacity 1)
   sichtbar und kreuzte die reingezoomte Ansicht diagonal — die
   Etiketten der Etappen wurden per `.map-zoomed` schon ausgeblendet,
   die Polyline aber nicht.
**Fix:** Die Route wird jetzt per `setRouteVisible()` / `updateRouteVisibility()`
in `script.js` ausgeblendet, sobald der Flug startet, sobald der Zoom
≥ 10 ist und sobald ein Panel offen ist — und nur auf der Übersicht
(Zoom < 10, kein Panel, kein Flug) wieder eingeblendet. Zusätzlich
blendet CSS (`#map.route-hidden` / `#map.map-zoomed`) den Pfad im
Overlay aus. Die Etappen-Labels werden beim Ausblenden von der Karte
entfernt und beim Einblenden wieder hinzugefügt. Verifiziert für alle
fünf Städte: Nach jeder Landung ist die Routen-Opacity 0
(Desktop 1440 px und Mobil 390 px, Höhe ca. 313 m bzw. 625 m), auf der
Übersicht ist sie wieder 1 mit sichtbaren Etiketten. Kleiner Bonus:
Der mobile „Zur Übersicht"-Button bekam einen soliden burgunderroten
Hintergrund, damit beim Scrollen kein Text darunter durchscheint.

### Neues Thema: Vișiniu royal, Gold, Tannengrün
Das dunkle Nachtblau (`#070b16` / `#0d1526`) ist komplett raus. Neue
Palette in `style.css` (`:root`): Burgunderrot / Vișiniu `#5e0a24` /
`#6d0f2a` als Hauptfarbe, dunkles Burgunderrot `#1c050e` / `#2a0813`
für Hintergründe und Panels, Gold `#d4af37` / `#f2c94c` als Akzent,
Tannengrün `#14532d` / `#1e6b3a` / `#2e8b4a` als zweiter Akzent
(aktiver Marker, „Nur hier"-Rand, Datums-Pille, Fortschrittsbalken
Gold → Grün), Creme `#f7ead0` als Text. Betroffen: Intro, HUD,
Routen-Chips, Panel, „Nur hier"-Box, Buttons, Marker (aktiv = grün),
Fortschrittsbalken und die SVG-Fallback-Karte. Die Esri-World-Dark-Gray-
Kacheln bleiben (kein API-Key nötig) — **nicht** zurück zu CARTO.
CARTO wurde schon in v2.1 entfernt, weil es nur noch
„API key required"-Kacheln lieferte.

### Mehr als ein Pop-up: neue interaktive Abschnitte pro Markt
Alles in Deutsch, nur mit bereits verifizierten Fakten aus diesem
REPORT / SOURCES.md — keine neuen Fakten, Daten oder Preise erfunden.
1. **Fotogalerie / Karussell:** Die zwei Fotos pro Markt sind jetzt
   eine Galerie mit Vor/Zurück-Pfeilen, Zähler (1 / 2), Punkten und
   Wischen auf dem Handy. Bildunterschriften bleiben.
2. **„Probieren & Entdecken":** 3 Karten pro Markt zum Antippen — sie
   drehen sich um (grün) und zeigen eine einzeilige deutsche
   Beschreibung. Nürnberg: Rostbratwürste, Elisenlebkuchen, Glühwein.
   Dresden: Christstollen, Pfefferkuchen, Pflaumentoffel. Wien: Punsch,
   Punsch-Tasse, Eistraum. München: Glühwein, Strohsterne, Krippe.
   Köln: Lichterdach, Bühne, Heinzelmännchen.
3. **„Weißt du?" — Mini-Quiz:** Eine Frage pro Markt mit drei
   Antworten, basierend auf einem verifizierten Fakt: Nürnberg —
   wer eröffnet den Markt? (Christkind). Dresden — was wird am
   5. Dez. angeschnitten? (Riesenstollen). Wien — was trinkt man?
   (Punsch, kein Glühwein). München — Kripperlmarkt seit wann?
   (1757). Köln — wer arbeitete nachts heimlich? (Heinzelmännchen).
   Richtige Antwort wird grün, falsche rot, mit Erklärung und
   „Nochmal"-Button.
4. **„Wann? — Die wichtigsten Tage":** Zeitleiste mit drei Punkten
   pro Markt: Eröffnung, besonderes Ereignis, Schluss. Z. B. Nürnberg
   27. Nov. Prolog 17.30 Uhr → täglich 10–21 Uhr → 24. Dez. Schluss
   14 Uhr; Dresden 25. Nov. → Stollenfest 5. Dez. → 24. Dez.;
   Wien 13. Nov. → 24. Dez. → 26. Dez. (Eistraum bis 6. Jan. 2027);
   München 20. Nov. Baum 17 Uhr → Krampuslauf 13. Dez. 15–17 Uhr →
   24. Dez.; Köln 16. Nov. → Heinzels Wintermärchen ab 23. Nov. →
   23. Dez.
Die rumänische Kurzfassung („Pe scurt, în română") bleibt.

### Verifizierung v3 (Playwright / Chromium, file://, 9. Dez. 2026)
Desktop 1440 px und Mobil 390 px: Flug durch alle fünf Städte, Route
bei jeder Landung unsichtbar (Opacity 0), auf der Übersicht wieder
sichtbar (Opacity 1). Galerie: 2 Folien, Weiter-Klick wechselt auf
2 / 2. Probieren-Karte dreht sich um, Quiz: falsche Antwort →
„Nicht ganz." + Erklärung, richtige Antwort → „Richtig!" + Erklärung,
„Nochmal" setzt zurück. Zeitleiste: 3 Punkte pro Markt. Keine
JavaScript-Fehler, kein horizontaler Overflow (1440 = 1440, 390 = 390).
Kacheln laden in dieser Sandbox weiterhin nicht (Egress-Proxy,
`ERR_TUNNEL_CONNECTION_FAILED` — bekannt, kein Seitenfehler; auf
einem normalen Browser laden die Esri-Kacheln).
Screenshots: `review-screenshots/v3-desktop-overview.png`,
`v3-desktop-midflight-nuernberg.png`, `v3-desktop-landed-nuernberg.png`,
`v3-desktop-panel-extras.png`, `v3-desktop-landed-koeln.png`,
`v3-mobile-overview.png`, `v3-mobile-landed-nuernberg.png`,
`v3-mobile-panel-extras.png` (plus `bug-repro-*.png` vom Bug-Repro).

## Version 2 — was sich geändert hat (9. Dez. 2026)

Paul fand Version 1 „decent, aber basic": eine vertikale Scroll-Liste,
kein räumliches Fliegen, keine Karte, auf der man sieht, wo die Städte
links/rechts/oben/unten liegen. Version 2 wurde deshalb komplett neu
gebaut, kartenbasiert:

- **Die Seite IST jetzt eine Karte.** Startbild ist eine Vollbild-Karte
  von Deutschland/Österreich, keine vertikale Liste. Die alte
  Scroll-Dive-Struktur (Splash → Dive → Text pro Markt) ist entfernt.
- **Kartenbibliothek:** Leaflet 1.9.4, lokal im Repo unter
  `vendor/leaflet/` (leaflet.js + leaflet.css + Bilder) — keine
  CDN-Abhängigkeit mehr für die Bibliothek. Kacheln: CARTO dark_all
  (dunkel, passt zum Winter-Nacht-Design), mit automatischem Fallback
  auf Standard-OpenStreetMap-Kacheln, falls CARTO-Kacheln fehlschlagen.
  Daten: OpenStreetMap, © OpenStreetMap-Mitwirkende, © CARTO.
- **Echte Koordinaten** (siehe unten). Die Städte liegen an ihren
  echten Positionen: Köln ganz im Westen, Dresden im Osten, Wien im
  Südosten, München im Süden, Nürnberg in der Mitte. Das sieht man auf
  den ersten Blick — inklusive Kompass (Norden oben) und Maßstab.
- **Der Drohnenflug ist ein echter Kartenflug:** Die Karte fliegt
  (Leaflet `flyToBounds`) zwischen den Städten in der richtigen
  Himmelsrichtung. Reihenfolge bleibt Nürnberg → Dresden → Wien →
  München → Köln. Die Flugroute ist als gestrichelte goldene Linie
  auf der Karte eingezeichnet, mit Richtung und Entfernung pro Etappe.
- **Interaktion:** Auf einen Stadt-Marker tippen/klicken, oder
  „Weiterflug / Nächster Markt" — die Karte fliegt zu der Stadt, zoomt
  auf Platz-Niveau, dann öffnet sich ein Detail-Panel (rechts auf
  Desktop, Bottom-Sheet auf Mobil) mit Fotos (weit + Detail), deutschem
  Text, „Nur hier"-Kasten, Fakten-Tabelle und rumänischer Kurzfassung.
  Schließen fliegt zurück zur Übersicht. Dazu Zurück/Weiter,
  Routenleiste unten und „Übersicht"-Button.
- **HUD:** Höhenanzeige folgt jetzt dem Karten-Zoom (weit weg = hoch,
  reingezoomt = niedrig, z. B. ca. 313 m auf Marktniveau in Dresden),
  dazu Markt-Zähler (1/5 … 5/5) und Fortschrittsbalken.
- **Fallbacks:** Falls Leaflet gar nicht lädt (kein Internet), zeigt
  die Seite eine präzise SVG-Karte mit denselben Koordinaten
  (projiziert), denselben Markern und derselben Route — die räumliche
  Lage bleibt sichtbar, die Panels funktionieren weiter.
- **Texte und Fakten sind unverändert aus Version 1 übernommen**
  (verifiziert, siehe unten). Keine neuen Fakten, Daten oder Preise
  erfunden.

## Was die Seite tut (v2)

Vollbild-Karte → Intro-Karte (räumliche Orientierung: wer liegt wo) →
per Klick oder „Weiterflug" zu einem Markt fliegen und landen →
Detail-Panel → zurück zur Übersicht. `prefers-reduced-motion` wird
respektiert (Flug ohne Animation, direktes Springen).

## Koordinaten (echt, wie auf der Karte)

| # | Stadt | Breitengrad | Längengrad | Lage auf der Karte |
|---|-------|-------------|------------|-------------------|
| 1 | Nürnberg | 49,4521° N | 11,0767° O | Mitte |
| 2 | Dresden | 51,0504° N | 13,7373° O | Osten / Nordosten |
| 3 | Wien | 48,2082° N | 16,3738° O | Südosten |
| 4 | München | 48,1371° N | 11,5754° O | Süden |
| 5 | Köln | 50,9375° N | 6,9603° O | Westen |

Himmelsrichtungen der Etappen (aus den Koordinaten, nicht geraten):
Nürnberg → Dresden: Nordost, ca. 308 km · Dresden → Wien: Südost,
ca. 481 km · Wien → München: West, ca. 402 km · München → Köln:
Nordwest, ca. 575 km. Gesamt ca. 1.766 km (Straßenkilometer).

## Verifizierte Fakten pro Markt

### 1. Nürnberg — Christkindlesmarkt, Hauptmarkt
- 27. Nov.–24. Dez. 2026, täglich 10–21 Uhr, 24. Dez. 10–14 Uhr.
  Quelle: tourismus.nuernberg.de.
- Rund 180 Holz-Buden mit rot-weißem Tuch. Quelle: ebenda.
- Eröffnung: Christkind spricht den Prolog vom Balkon der Frauenkirche,
  27. Nov., 17.30 Uhr; Prolog-Anfang „Ihr Herrn und Fraun, die Ihr einst
  Kinder wart …". Christkind: junge Nürnbergerin, 16–19 Jahre, für zwei
  Jahre gewählt. Quelle: tourismus.nuernberg.de + Sekundärquellen.
- 2026 ist Nora Falk im zweiten Jahr — nur aus Sekundärquellen
  (christmastravelguide.com u. a.), nicht von der offiziellen Seite
  im Wortlaut bestätigt; steht so auf der Seite.
- Spezialität: Nürnberger Rostbratwürste, Elisenlebkuchen, Glühwein.
  Quelle: tourismus.nuernberg.de („gingerbread, mulled wine and
  grilled sausages").

### 2. Dresden — Striezelmarkt, Altmarkt
- 25. Nov.–24. Dez. 2026; 25. Nov. 16–21 Uhr, sonst 10–21 Uhr,
  24. Dez. 10–14 Uhr. Über 200 Händler. Quelle: offizielle
  Striezelmarkt-Seite, zitiert in mehreren 2026-Führern.
- 592. Ausgabe, erstmals 1434 erwähnt — die Stadt nennt ihn den ältesten
  Weihnachtsmarkt Deutschlands.
- Stollenfest: Samstag, 5. Dez. 2026; Riesenstollen über drei Tonnen,
  Parade durch die Altstadt, Anschnitt auf dem Altmarkt.
  Dresdner Christstollen trägt ein Siegel mit August dem Starken.
- Begehbare Weihnachtspyramide 14,61 m — von der Stadt als weltgrößte
  ihrer Art bezeichnet. Pflaumentoffel (Figur aus Backpflaumen).

### 3. Wien — Wiener Christkindlmarkt, Rathausplatz
- 13. Nov.–26. Dez. 2026, täglich 10–22 Uhr, 24. Dez. 10–18.30 Uhr.
  Quelle: Stadt Wien / christkindlmarkt.at, zitiert in mehreren
  2026-Führern.
- Rund 97 Stände (Stadt Wien). Achtung: eine Quelle nennt 96 — die
  Seite schreibt „rund 97" und nennt die Abweichung in der Fußnote.
- Eistraum: über 3.000 m² Eis, ca. 300 m Wege durch den Rathauspark,
  13. Nov. 2026 – 6. Jan. 2027, 31. Dez. geschlossen.
- In Wien trinkt man Punsch (nicht Glühwein).

### 4. München — Christkindlmarkt, Marienplatz
- 20. Nov.–24. Dez. 2026; Mo–Sa 10–21 Uhr, So 10–20 Uhr,
  24. Dez. 10–14 Uhr; 22. Nov. (Totensonntag) geschlossen.
  138 Stände. Quelle: Stadt München.
- Baum: ca. 22 m hohe Weißtanne aus Sauerlach, über 3.000 LEDs,
  erste Beleuchtung 20. Nov., 17 Uhr.
- Kripperlmarkt vor dem Alten Peter: seit 1757 belegt, von der Stadt
  als größter Krippenmarkt Deutschlands bezeichnet — nur Krippen,
  Figuren, Ställe, Laternen.
- Krampuslauf: Sonntag, 13. Dez. 2026, 15–17 Uhr.

### 5. Köln — Weihnachtsmarkt am Dom, Roncalliplatz
- 16. Nov.–23. Dez. 2026; So–Mi 11–21 Uhr, Do–Fr 11–22 Uhr,
  Sa 10–22 Uhr; 22. Nov. (Totensonntag) geschlossen. Über 120 Stände.
- Domtürme 157 m, UNESCO-Welterbe; Lichterdach über den Ständen;
  Bühne mit über 100 kostenlosen Auftritten in der Saison.
- Heinzels Wintermärchen (Alter Markt / Heumarkt, wenige Minuten
  vom Dom): ab 23. Nov., Alter Markt bis 23. Dez., Heumarkt bis
  10. Jan. 2027. Benannt nach den Heinzelmännchen, den Hausgeistern,
  die nachts heimlich arbeiteten, bis eine Schneidersfrau Erbsen
  auf die Treppe streute.

### Route / Entfernungen (Straßenkilometer, ca.)
Nürnberg–Dresden ca. 308 km (Rome2Rio); Dresden–Wien ca. 481 km,
Wien–München ca. 402 km, München–Köln ca. 575 km (routefare.eu).
Gesamt ca. 1.766 km. Eine Quelle (AutoEurope) nennt für
Nürnberg–Dresden 260 km — abweichend, deshalb nicht verwendet;
die Seite nennt Rome2Rio / routefare.eu als Quellen.

## Fotos

20 echte Fotos von Wikimedia Commons, lokal in `assets/`, alle
visuell geprüft (jedes Bild einzeln angesehen). Details und Lizenzen:
siehe `SOURCES.md` und „Quellen"-Dialog auf der Seite.
Keine KI-Bilder, kein 3D-Moș, keine generierten Bilder.

## Was NICHT verifiziert werden konnte (weggelassen)

- Echte Drohnen-Luftbilder unter freier Lizenz für alle fünf Märkte:
  nicht gefunden. Der Flug ist deshalb eine Kartenflug-Simulation
  (Karte fliegt und zoomt zwischen echten Koordinaten), keine echte
  Luftaufnahme — steht so ehrlich im „Quellen"-Dialog der Seite.
- Genaue Besucherzahlen / Preise 2026 (z. B. Glühwein-Preise):
  nicht verlässlich genug — weggelassen.
- Nürnberg: genaue Stände-Zahl schwankt je nach Quelle zwischen
  168 und 180 — die Seite schreibt „rund 180" nach der offiziellen
  Tourismus-Seite.
- Wien: 96 vs. 97 Stände je nach Quelle — Seite schreibt „rund 97"
  und nennt die Abweichung.
- München: 137 vs. 138 Stände je nach Quelle — Seite schreibt 138
  nach der Stadt München (2026).
- Köln: 120+ vs. 140 Stände je nach Quelle — Seite schreibt „über 120".
- „Nora Falk" als Christkind 2026: nur Sekundärquellen, s. oben.
- **Kacheln im Test-Browser:** Die Kartenkacheln (Esri und OSM)
  konnten im Sandbox-Chromium nicht gerendert werden — alle
  Kachel-Requests schlugen dort mit
  `net::ERR_TUNNEL_CONNECTION_FAILED` fehl (Sandbox-Egress-Proxy).
  Per `curl` antworten beide Kachel-Server mit HTTP 200
  (Esri World Dark Gray und tile.openstreetmap.org, geprüft 9. Dez. 2026;
  eine Esri-Kachel wurde als echtes dunkles Kartenbild geprüft).
  Die Karte selbst (Marker, Route, Flug, Panels) wurde im Browser
  verifiziert; die Kachelebene konnte in dieser Sandbox nicht visuell
  bestätigt werden und muss auf einem normalen Browser / GitHub Pages
  einmal angesehen werden. Falls Esri dort fehlschlägt, schaltet die
  Seite automatisch auf OSM-Kacheln um; falls gar keine Kacheln laden,
  bleiben Marker, Route und Panels auf dunklem Grund sichtbar, und
  falls Leaflet selbst fehlt, greift die SVG-Fallback-Karte.
  (CARTO dark_all wurde am 9. Dez. 2026 entfernt: Es lieferte nur noch
  „API key required"-Kacheln — das sah Paul auf seinem Handy.)

## Öffnen / Testen

- Lokal: `index.html` im Browser öffnen (Doppelklick) — alles
  relativ verlinkt, kein Server nötig, kein Build. Für die Karte
  braucht der Browser Internet (Kacheln); ohne Internet greift die
  SVG-Fallback-Karte.
- GitHub Pages: den Ordner als Repo-Root hochladen, Pages
  einschalten — kein Build-Schritt nötig. Vor dem Hochladen den
  Ordner `review-screenshots/` löschen (nur zur Prüfung).
- Verifizierung v2 (Playwright / Chromium, file://, 9. Dez. 2026):
  Leaflet 1.9.4 lädt lokal, 5 Marker, Route mit 4 Etappen-Labels,
  Flug Nürnberg → Dresden → Wien (Panel öffnet sich, HUD zeigt
  „Dresden · 2 / 5", Höhe ca. 313 m), „Weiterflug" nach Wien,
  Schließen fliegt zur Übersicht zurück, Köln-Panel auf Mobil.
  Keine Konsolen-Fehler außer den Kachel-Requests (s. oben), keine
  sichtbaren Fotos fehlen, kein horizontaler Overflow auf 1440 px
  und 390 px.
- Gefundene und behobene Fehler in v2: (1) Marker waren zuerst
  schmale Ovale — Leaflets Standard-`divIcon` (weißer Hintergrund,
  Breite 0) hat die Kreise zusammengedrückt; behoben mit echter
  `iconSize`, transparentem Hintergrund und `flex: 0 0` auf den
  Marker-Teilen. (2) Köln lag hinter der Intro-Karte — behoben mit
  `fitBounds`-Padding, das die Karte rechts von der Intro-Karte
  ausrichtet. (3) HUD lief auf Mobil 390 px über den Rand —
  behoben (Marke ausgeblendet, „Übersicht"-Button auf Mobil
  entfernt, Höhenanzeige bleibt sichtbar). (4) Maßstabsleiste
  überlappte auf Mobil die Routenleiste — auf Mobil ausgeblendet.
- Screenshots: `review-screenshots/v2-desktop-map.png` (Übersicht),
  `v2-desktop-dresden.png`, `v2-desktop-wien.png`,
  `v2-mobile-map.png`, `v2-mobile-koeln.png`.
