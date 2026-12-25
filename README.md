# Portfolio Andrin Zünd

Mein Online-Portfolio für Fotografie und Film. Einzelarbeit im Modul Interaktive Medien V, Multimedia Production, FH Graubünden.

**Website:** [andrinzuend.ch](https://andrinzuend.ch)

## Worum geht es?

Meine Fragestellung war: Wie gestalte ich ein Online-Portfolio, das meine Arbeiten in Fotografie und Film gut zeigt?

Ich wollte einen Ort, an dem alle meine Arbeiten zusammenkommen und den ich auch für Bewerbungen brauchen kann. Drei Dinge waren mir wichtig:

- Die Bilder und Filme stehen im Vordergrund.
- Man merkt, dass ich gerne analog fotografiere.
- Ich kann neue Projekte selbst hinzufügen, ohne den Code zu ändern.

## Gestaltung

### Look

Die Website ist dunkel und schlicht. Über allen Seiten liegt ein bewegtes Korn wie bei einem Analogfilm. Am Anfang habe ich mir andere Portfolios angeschaut, zum Beispiel «mono» für die grosse Schrift, IKONY für die einzelne Akzentfarbe und Aimee Photos für das dunkle Bildraster.

| Element | Umsetzung |
| --- | --- |
| Hintergrund | `#12100E`, fast schwarz |
| Akzentfarben | Orange `#F0A23B`, Blau `#7DB0E8`, Grün `#93C97E` |
| Titel | Montserrat |
| Texte | Archivo |
| Farbige Texte | stehen in eckigen Klammern |

Jede Seite hat eine Akzentfarbe. Bei den Projekten wird sie automatisch verteilt.

### Logo

Das Logo habe ich zuerst skizziert und dann selbst in Illustrator gezeichnet. Die Idee war, die Buchstaben A und Z aus meinem Namen miteinander zu verbinden. Das Z ist farbig und nimmt auf der Website die Farbe der Seite an. Das Logo kommt im Intro, im Header, beim Login und im Browser-Tab vor.

### Seiten

- **Startseite:** Intro mit Logo, danach ein Filmstreifen mit kurzen Clips. Darunter kommen drei grosse Projekte, die beim Scrollen ineinander übergehen, und alle weiteren als Raster.
- **Projektseite:** Bild oder Video, Angaben und Text. Beim Scrollen erscheinen die weiteren Bilder. Mit «Nächstes Projekt» geht es fliessend weiter.
- **Über mich:** Porträt, kurzer Text und Werdegang.
- **Impressum und Datenschutz**

### Scrollytelling

Bei den Animationen beim Scrollen wollte ich nicht zu viel machen. Es wird schnell zu viel, und solche Websites gefallen mir selbst nicht so. Ich habe sie darum nur dort eingesetzt, wo sie den Bildern etwas bringen:

- **Startseite:** Meine drei besten Projekte werden schöner präsentiert. Beim Scrollen gehen die Bilder mit Titel, Jahr und Rolle ineinander über.
- **Projektseite am Computer:** Beim Scrollen kommen die weiteren Bilder von unten ins Bild.
- **Projektseite am Smartphone:** Hier war die Idee, dass man wie bei Social Media durch die Projekte scrollt. Nach dem letzten Projekt beginnt es wieder von vorne, es ist also endlos. Am Smartphone ist das recht praktisch, weil man nicht zurück zur Übersicht muss.

## Technik

- **WordPress** mit eigenem PHP-Theme. Die Basis ist das Starter-Theme aus dem Unterricht.
- **Carbon Fields** für die Eingabefelder im Backend
- **HTML, CSS und JavaScript** ohne Framework
- **View Transitions** für den Übergang zwischen zwei Projekten
- **UpdraftPlus** für das Backup und **All-In-One Security** für die Sicherheit
- **VS Code, Git und GitHub**, Hosting bei Hostpoint

### Aufbau des Themes

| Ordner | Inhalt |
| --- | --- |
| `backend/cpt` | Inhaltstyp «Projekt» |
| `backend/carbonfields` | Felder für Projekte, Seiten und «Globales» |
| `backend/getter` | holt die Inhalte aus WordPress für das Frontend |
| `backend/init` | Grundeinstellungen und Branding im Backend |
| `frontend/views` | HTML der Seiten |
| `frontend/styles` | CSS |
| `frontend/scripts` | JavaScript für Animationen und Übergänge |
| `frontend/assets` | Logos und Schriften |
| `manuals` | Anleitungen aus dem Starter-Theme |

### Ein neues Projekt hinzufügen

1. Im Backend unter «Projekte» ein neues Projekt erstellen.
2. Titelbild, weitere Bilder, Datum, Rolle, Kontext und Text ausfüllen. Ein Video-Link ist freiwillig.
3. Veröffentlichen. Reihenfolge, Farbe und Anordnung der Bilder macht das Theme selbst.

Unter «Globales» wähle ich aus, welche drei Projekte auf der Startseite gross erscheinen.

## Prozess

| Zeit | Was |
| --- | --- |
| 19. Oktober 2026 | Erste Entwürfe, Domain und Hosting einrichten, WordPress installieren |
| 20. bis 22. Oktober | Design aller Seiten, danach Umsetzung im Theme |
| 9. und 10. November | Intro, Filmstreifen, Über mich, Logo im Backend und im Browser-Tab |
| 22. bis 25. Dezember | Animation beim Scrollen, Übergänge, Inhalte, Aufräumen, Sicherheit, Go-live |

Ich habe viel ausprobiert und auch einiges wieder entfernt. Zuerst erschienen die Bilder zum Beispiel als Negativ und «entwickelten» sich. Auch Kategorien für die Projekte gab es einmal. Am Schluss blieb, was einfach ist und funktioniert.

### Schwierigkeiten

**Textur:** Es war mühsam, eine Textur in die Seite hineinzubekommen. Ich habe Korn aus meinen eigenen Filmscans getestet, in verschiedenen Grössen und Farben. Am Schluss wurde es ein bewegtes Korn, das direkt im CSS steckt.

**Filmstreifen:** Ich wusste lange nicht, wie er genau aussehen soll und ob und wie die Videos darin abgespielt werden. Jetzt sieht man zuerst ein Vorschaubild, und das Video läuft, sobald man mit der Maus darüberfährt. Am Smartphone gibt es keine Maus. Dort spielt darum das Video in der Mitte automatisch ab.

**Intro:** Zuerst liefen im Intro verschiedene Bilder von mir ganz schnell hintereinander ab. Ich habe dann gemerkt, dass sie bei einer schlechten Internetverbindung gar nicht angezeigt werden. Ausserdem gab es einen Stroboskop-Effekt, und das war einfach zu viel. Jetzt breiten sich Ringe um das Logo aus. Sie müssen nicht geladen werden und passen gut zur Website, weil sonst alles eher eckig ist.

**Server und Hochladen:** Damit hatte ich am meisten Schwierigkeiten. Zuerst musste die Domain von Infomaniak zu Hostpoint. Danach kam über FTP keine Verbindung zum Server zustande. Beim Einbauen gab es mehrmals einen kritischen Fehler, zum Beispiel weil das Ende einer Datei fehlte. Geholfen hat, die Fehlermeldung sichtbar zu machen und immer nur einen Schritt aufs Mal zu ändern.

**Kontaktformular:** Ich wollte eine Seite, auf der man mir direkt eine Nachricht schreiben kann. Die Mails kamen aber nicht an, und die Lösung wurde mir zu kompliziert.

**Übergänge und Smartphone:** Beim Wechsel zwischen zwei Projekten verzogen sich zuerst Bilder und Titel. Am Smartphone sprang das Layout, sobald der Browser seine Leisten ein- oder ausblendete. Beides brauchte mehrere Anläufe.

### Feedback

Feedback habe ich zum Kontaktformular bekommen. Ein Formular ist nicht nur aufwendiger, sondern auch problematisch, weil Bots es finden und dann unnötige E-Mails verschicken. Zusammen mit den Problemen beim Versand war das für mich der Grund, es wegzulassen. Jetzt steht einfach meine E-Mail-Adresse da. Das ist einfach, und es funktioniert.

## Was ich gelernt habe

Mit WordPress kann man sehr viel machen. Weil es so gross ist, muss man sich aber gut damit auseinandersetzen, gerade bei den Plugins. Dort gibt es für fast alles mehrere Varianten.

Wichtig ist auch, immer zu schauen, ob Backend und Frontend gut zusammenarbeiten. Ein Feld im Backend bringt nur etwas, wenn es einfach auszufüllen ist und auf der Website richtig erscheint.

## Einsatz von KI

Ich habe mit Claude (Anthropic) gearbeitet. Claude hat nach meinen Vorgaben den grössten Teil des Codes geschrieben, bei der Fehlersuche geholfen und Texte entworfen, auch dieses README. Idee und Logo sind von mir, die Fotos und Filme stammen aus meinen eigenen Projekten. Ich habe entschieden, wie die Website aussieht und funktioniert, die Varianten getestet, die Inhalte erfasst und alles auf den Server gebracht.
