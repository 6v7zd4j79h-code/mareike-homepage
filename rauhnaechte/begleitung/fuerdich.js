/* Texte „Wo stehst du gerade?“: Thema -> Kartenart -> zwei Sätze. Und wofür jede Nacht steht. */
window.NACHT=[
"Die erste Nacht steht für deine Wurzeln und für das, worauf du stehst. Schau deine Karte an und frag dich: Worauf kann ich mich verlassen?",
"Die zweite Nacht steht für deine innere Stimme und für die Stille, in der du sie hörst. Schau deine Karte an und frag dich: Was weiß ich längst?",
"Die dritte Nacht steht für dein Herz und dafür, dass es wieder aufgehen darf. Schau deine Karte an und frag dich: Wo darf ich wieder weich werden?",
"Die vierte Nacht steht für das Alte, das sich lösen will. Schau deine Karte an und frag dich: Was darf jetzt gehen?",
"Die fünfte Nacht steht für Freundschaft, auch für die mit dir selbst. Schau deine Karte an und frag dich: Wem tue ich gut, und wer tut mir gut?",
"Die sechste Nacht steht für Klärung. Was zwischen euch oder in dir liegt, darf leichter werden. Schau deine Karte an und frag dich: Was möchte ich ins Reine bringen?",
"Die siebte Nacht liegt genau auf der Schwelle. Das alte Jahr geht, und du machst Platz. Schau deine Karte an und frag dich: Was nehme ich mit über die Schwelle?",
"Die achte Nacht steht für das Neue, das gerade auf die Welt kommt. Schau deine Karte an und frag dich: Was will bei mir anfangen?",
"Die neunte Nacht steht für Segen und für alles Gute, das schon da ist. Schau deine Karte an und frag dich: Wofür bin ich dankbar?",
"Die zehnte Nacht steht für deine Vision und für das Bild, dem du folgst. Schau deine Karte an und frag dich: Wohin will ich wirklich?",
"Die elfte Nacht steht fürs Loslassen und für den Frieden danach. Schau deine Karte an und frag dich: Womit schließe ich Frieden?",
"Die zwölfte Nacht schließt den Kreis. Alles, was du gesehen hast, kommt hier zusammen. Schau deine Karte an und frag dich: Was hat dieses Jahr aus mir gemacht?"];
window.STAND={
last:{w:"Ich trage gerade ziemlich viel",s:{
 gross:["Du trägst gerade viel, und jetzt kommt auch noch eine große Karte. Nimm sie als Erlaubnis, eine Last ganz abzugeben.","Bei allem, was auf deinen Schultern liegt, zeigt sie dir das große Ganze. Frag dich, was davon in einem Jahr noch wichtig ist, und lass den Rest kleiner werden."],
 kelche:["Wer viel trägt, schiebt das Fühlen gern auf später. Hol es dir zurück, zehn Minuten am Abend reichen für den Anfang.","Unter dem vielen Tragen liegt ein Gefühl, das gehört werden will. Erzähl einem Menschen, wie schwer es gerade ist."],
 staebe:["Dein Feuer brennt gerade für alle anderen mit. Gib eine Aufgabe ab und behalt die Kraft davon für dich.","Du machst und machst. Such dir eine Sache, die dir Kraft gibt, und stell sie vor die Liste."],
 schwerter:["Dein Kopf trägt alles mit, auch nachts. Schreib die Liste auf Papier und streich drei Dinge, bevor du anfängst.","Sag laut, dass es zu viel ist. Klare Worte nehmen dir mehr ab als stilles Durchhalten."],
 muenzen:["Dein Körper trägt das alles mit. Gib ihm jeden Tag eine feste Pause, die keiner verschieben darf.","Viel davon hängt an deinem Alltag. Ändere eine Kleinigkeit, die jeden Tag wiederkommt, dann spürst du es auch jeden Tag."]}},
wahl:{w:"Ich stehe vor einer Entscheidung",s:{
 gross:["Für deine Entscheidung ist das ein großes Zeichen, dass es um dein Leben geht. Entscheide so, wie du leben willst.","Deine Entscheidung ist größer, als sie im Alltag aussieht. Gib ihr einen ruhigen Abend und triff sie dann."],
 kelche:["Deine Entscheidung wird im Gefühl getroffen. Stell dir beide Wege vor und achte darauf, bei welchem du leichter atmest.","Frag bei deiner Entscheidung zuerst dein Herz, die Gründe findet dein Kopf danach."],
 staebe:["Bei deiner Entscheidung zählt, wo du Lust spürst. Geh in diese Richtung einen Schritt zur Probe.","Du musst die Entscheidung nicht zu Ende denken. Fang mit einer Seite an, beim Gehen merkst du, ob sie stimmt."],
 schwerter:["Für deine Entscheidung brauchst du Klarheit. Schreib in einem Satz auf, worum es wirklich geht.","Du hast genug abgewogen. Setz dir einen Tag für deine Entscheidung und sag sie dann laut."],
 muenzen:["Schau bei deiner Entscheidung auf den ganz normalen Dienstag. Welcher Weg trägt dich auch da?","Mach deine Entscheidung greifbar: Zeit, Geld, Kraft. Rechne ehrlich und nimm dann, was dich auf Dauer nährt."]}},
ende:{w:"Etwas ist zu Ende gegangen",s:{
 gross:["Etwas ist bei dir zu Ende gegangen, und diese Karte zeigt, dass ein neues Kapitel dranhängt. Schlag die erste Seite auf.","Nach deinem Abschied geht es um mehr als ums Weitermachen. Frag dich, wer du jetzt sein willst."],
 kelche:["Dein Abschied sitzt noch im Herzen. Gib ihm einen festen Platz, eine Kerze, einen Brief, ein Lied.","Du darfst vermissen und dich trotzdem freuen. Lass in diesem Monat beides an den Tisch."],
 staebe:["Nach einem Ende kommt die Lust oft leise zurück. Wenn du sie spürst, geh ihr nach, auch ohne Plan.","Durch deinen Abschied ist Kraft frei geworden. Steck sie in etwas, das nur dir gehört."],
 schwerter:["Zu deinem Abschied fehlt vielleicht noch ein Satz. Schreib ihn auf, abschicken musst du ihn nicht.","Dein Kopf geht das Ende noch mal und noch mal durch. Sag ihm: Es ist vorbei, und ich gehe weiter."],
 muenzen:["Nach einem Ende hilft das Einfache. Etwas Warmes kochen, ein Zimmer umräumen, jeden Tag an die Luft.","Da ist jetzt ein leerer Platz in deinem Alltag. Füll ihn mit etwas, das dir guttut, bevor es die Arbeit tut."]}},
fern:{w:"Ich spüre mich kaum noch",s:{
 gross:["Du hast den Kontakt zu dir ein Stück verloren, und diese Karte ruft dich zurück. Fang bei deinem Atem an, der ist immer da.","Die Karte fragt nach dir, und zwar nach dir ohne deine Rollen. Nimm dir eine Stunde, in der du keine davon spielst."],
 kelche:["Auch wenn du dich gerade kaum spürst, ist dein Gefühl noch da. Leg die Hand auf deinen Bauch und warte, bis etwas antwortet.","Musik, warmes Wasser, eine lange Umarmung. Such dir etwas davon aus, das dich wieder ins Fühlen bringt."],
 staebe:["Zu dir zurück geht es über Bewegung. Tanz ein Lied lang in der Küche und schau, was wach wird.","Weißt du noch, was dir früher Spaß gemacht hat? Mach genau das einmal wieder, dein Körper erinnert sich."],
 schwerter:["Dein Kopf ist so laut, dass du den Rest kaum hörst. Atme lang aus, bis er leiser wird, und frag dann, was du brauchst.","Frag dich jeden Abend: Was wollte ich heute eigentlich? Schreib einen Satz dazu auf."],
 muenzen:["Du findest dich über deinen Körper wieder. Füße auf den Boden, Schultern runter, und einmal am Tag langsam essen.","Such dir eine kleine Gewohnheit, bei der du dich spürst, eincremen zum Beispiel, und mach sie in aller Ruhe."]}},
nah:{w:"Mit einem Menschen ist es gerade schwer",s:{
 gross:["Zwischen dir und diesem Menschen geht es um etwas Grundsätzliches. Schau zuerst, was du brauchst, dann rede.","Was da zwischen euch schwer ist, zeigt dir auch etwas über dich. Bleib bei deiner Seite, die kannst du bewegen."],
 kelche:["Hinter dem, was zwischen euch schwer ist, liegt ein Gefühl. Sag „Ich vermisse“ oder „Ich brauche“ und lass das „Du hast“ weg.","Du darfst jemanden lieb haben und trotzdem traurig über ihn sein. Sag dem Menschen beides."],
 staebe:["Zwischen euch ist Hitze drin. Geh erst eine Runde raus und such danach das Gespräch.","Macht mal wieder etwas zusammen, statt nur zu reden. Schlag du etwas vor, das euch früher Spaß gemacht hat."],
 schwerter:["Zwischen euch steht etwas Ungesagtes. Such einen ruhigen Moment und sprich es in drei Sätzen aus.","Zieh da, wo es dir zu viel wird, eine klare Grenze. Sag sie freundlich und bleib dabei."],
 muenzen:["Bei euch hakt es im Alltag. Setzt euch hin und verteilt eine Sache neu, ganz praktisch.","Nähe kommt auch durch kleine Dinge zurück. Trinkt einmal in der Woche zusammen Kaffee, ohne Handy."]}},
neu:{w:"Etwas Neues fängt an",s:{
 gross:["Dein Neuanfang bekommt hier eine große Karte. Nimm ihn ernst und erzähl davon, dann wird er wahr.","Bei dem Neuen, das gerade anfängt, wächst auch du. Gib dir dafür das ganze Jahr Zeit."],
 kelche:["Bei allem Neuen darf auch Herzklopfen sein. Freu dich, auch wenn du noch nicht weißt, wie es ausgeht.","Nimm in dein Neues jemanden mit, der sich ehrlich mit dir freut. Ruf ihn an."],
 staebe:["Dein Neues hat Feuer. Leg jede Woche einmal nach, dann bleibt es warm.","Du willst los, und das ist gut so. Mach den nächsten Schritt für dein Neues, bevor du den übernächsten planst."],
 schwerter:["Schreib auf, warum du mit dem Neuen angefangen hast. An einem müden Tag liest du es dir vor.","Zu deinem Neuen haben bestimmt viele eine Meinung. Hör dir zwei davon an, und dann hörst du auf dich."],
 muenzen:["Gib deinem Neuen einen festen Tag in der Woche. So bekommt es Wurzeln.","Neues kostet Kraft, auch wenn es schön ist. Plan die Pausen gleich mit ein."]}},
gut:{w:"Mir geht es gut, und das soll so bleiben",s:{
 gross:["Du stehst gerade gut da. Schau hin, was dich dahin gebracht hat, und halt genau daran fest.","Es geht dir gut, und von hier aus darfst du größer träumen. Was willst du, wenn alles gut ist?"],
 kelche:["Es geht dir gut, also teil es. Lad jemanden ein und mach es euch richtig schön.","Sammel, was dir gerade guttut, jeden Abend einen Moment. An grauen Tagen hast du dann etwas zum Nachlesen."],
 staebe:["Du hast gerade Kraft übrig. Nimm dir etwas vor, auf das du schon lange Lust hast.","Dein Feuer brennt ruhig, und das ist viel wert. Lass dir nicht jede Baustelle der anderen dazulegen."],
 schwerter:["Schütz, was dir guttut, mit einem klaren Nein. Sag es früh, dann bleibt es freundlich.","Du musst nicht nach dem Haken suchen. Wenn der Gedanke kommt, atme aus und lass es gut sein."],
 muenzen:["Was dir guttut, darf eine Gewohnheit werden. Trag es fest in deinen Kalender ein.","Es trägt dich gerade viel. Genieß es, und füll deine Vorräte auf, Schlaf, Freundschaften, gutes Essen."]}}};
