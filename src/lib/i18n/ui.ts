import type { Dict, Foreign } from "./languages";

/* The website's own words, translated by hand: English | German | French | Spanish.
   "#" is any number, "{}" any short text such as a place, "{n}" a date or an amount.
   Tour and blog texts are not in here: they come from the translation service. */
const TABLE = `
Dates | Termine | Dates | Fechas
Tours | Touren | Circuits | Rutas
Tour | Tour | Circuit | Ruta
Track my tour | Tour verfolgen | Suivre mon circuit | Seguir mi ruta
This road ends here | Diese Straße endet hier | La route s’arrête ici | El camino termina aquí
The page you were looking for has moved or no longer exists. | Die gesuchte Seite wurde verschoben oder existiert nicht mehr. | La page que vous cherchez a été déplacée ou n’existe plus. | La página que buscas se ha movido o ya no existe.
Menu | Menü | Menu | Menú
Close | Schließen | Fermer | Cerrar
Language | Sprache | Langue | Idioma
Currency | Währung | Devise | Moneda
Language and currency | Sprache und Währung | Langue et devise | Idioma y moneda
British pound | Britisches Pfund | Livre sterling | Libra esterlina
Indian rupee | Indische Rupie | Roupie indienne | Rupia india
US dollar | US-Dollar | Dollar américain | Dólar estadounidense
Euro | Euro | Euro | Euro
Ladakh, Spiti, Nepal, Bhutan and more | Ladakh, Spiti, Nepal, Bhutan und mehr | Ladakh, Spiti, Népal, Bhoutan et plus | Ladakh, Spiti, Nepal, Bután y más
Availability | Verfügbarkeit | Disponibilités | Disponibilidad
Pick a tour and a date | Tour und Termin wählen | Choisissez un circuit et une date | Elige ruta y fecha
Follow the group live | Die Gruppe live verfolgen | Suivez le groupe en direct | Sigue al grupo en directo
About us | Über uns | À propos | Quiénes somos
About | Über uns | À propos | Nosotros
Contact | Kontakt | Contact | Contacto
Blog | Blog | Blog | Blog
Departures | Termine | Départs | Salidas
Riding since # | Unterwegs seit # | Sur la route depuis # | En ruta desde #
Stories from the road | Geschichten von unterwegs | Récits de la route | Historias de la carretera
Guided Royal Enfield tours in India, Nepal and Bhutan | Geführte Royal-Enfield-Touren in Indien, Nepal und Bhutan | Circuits guidés en Royal Enfield en Inde, au Népal et au Bhoutan | Rutas guiadas en Royal Enfield por India, Nepal y Bután
Official tour partner | Offizieller Tourpartner | Partenaire officiel | Socio oficial de rutas
Guided Royal Enfield tours in India, Nepal and Bhutan since 2013 | Geführte Royal-Enfield-Touren in Indien, Nepal und Bhutan seit 2013 | Circuits guidés en Royal Enfield en Inde, au Népal et au Bhoutan depuis 2013 | Rutas guiadas en Royal Enfield por India, Nepal y Bután desde 2013
Ride the Himalaya with people who live there | Durch den Himalaya mit Menschen, die dort leben | L'Himalaya à moto avec ceux qui y vivent | Recorre el Himalaya con quienes viven allí
Any destination | Jedes Ziel | Partout | Todos
All destinations | Alle Ziele | Toutes les destinations | Todos los destinos
Destination | Ziel | Destination | Destino
Ladakh & Zanskar | Ladakh & Zanskar | Ladakh et Zanskar | Ladakh y Zanskar
North-East India | Nordostindien | Nord-Est de l'Inde | Noreste de India
Nepal | Nepal | Népal | Nepal
Bhutan | Bhutan | Bhoutan | Bután
Anywhere | Überall | Partout | Cualquier lugar
Any month | Jeder Monat | Flexible | Flexible
any month | jeder Monat | toute l’année | cualquier mes
Any tour | Jede Tour | Tous les circuits | Cualquier ruta
Where | Wohin | Où | Dónde
When | Wann | Quand | Cuándo
Find tours | Touren finden | Trouver un circuit | Buscar rutas
Find a tour | Tour finden | Trouver un circuit | Buscar una ruta
Pay in £, $, € or ₹ | Zahle in £, $, € oder ₹ | Payez en £, $, € ou ₹ | Paga en £, $, € o ₹
Pay in £ $ € ₹ | Zahlung in £ $ € ₹ | Paiement en £ $ € ₹ | Pago en £ $ € ₹
Founder-led rides | Vom Gründer geführt | Guidé par le fondateur | Guiadas por el fundador
Family can follow your ride live | Deine Familie fährt live mit | Vos proches suivent la route en direct | Tu familia sigue la ruta en directo
kilometres ridden | gefahrene Kilometer | kilomètres parcourus | kilómetros recorridos
riders on tour | Fahrer auf Tour | motards en circuit | moteros en ruta
highest pass on tour, Umling La | höchster Pass der Touren, Umling La | plus haut col des circuits, Umling La | puerto más alto, Umling La
first ride | erste Tour | premier circuit | primera ruta
Pick your road | Wähle deine Straße | Choisissez votre route | Elige tu carretera
Guided tours across the Himalaya, the North-East and the south. Swipe through them. | Geführte Touren durch den Himalaya, den Nordosten und den Süden. Wische dich durch. | Circuits guidés dans l'Himalaya, le Nord-Est et le Sud. Faites défiler. | Rutas guiadas por el Himalaya, el noreste y el sur. Desliza para verlas.
Next departures | Nächste Termine | Prochains départs | Próximas salidas
# departures with seats open. Prices are per rider. | # Termine mit freien Plätzen. Preise pro Fahrer. | # départs avec des places libres. Prix par motard. | # salidas con plazas libres. Precios por piloto.
Drag or use the arrows to see more dates | Ziehen oder Pfeile nutzen für weitere Termine | Glissez ou utilisez les flèches pour plus de dates | Arrastra o usa las flechas para ver más fechas
Previous departures | Vorherige Termine | Départs précédents | Salidas anteriores
More departures | Weitere Termine | Plus de départs | Más salidas
View dates | Termine ansehen | Voir les dates | Ver fechas
See dates | Termine ansehen | Voir les dates | Ver fechas
See dates from | Termine ab | Dates à partir de | Fechas desde
Ask about dates | Nach Terminen fragen | Demander les dates | Preguntar por fechas
New dates coming soon | Neue Termine folgen bald | Nouvelles dates bientôt | Nuevas fechas muy pronto
No departures match that search yet. | Zu dieser Suche gibt es noch keine Termine. | Aucun départ ne correspond encore à cette recherche. | Aún no hay salidas para esa búsqueda.
Try another month or destination, or tell us your dates and we will plan a private ride. | Probiere einen anderen Monat oder ein anderes Ziel, oder nenne uns deine Termine für eine private Tour. | Essayez un autre mois ou une autre destination, ou donnez-nous vos dates pour un circuit privé. | Prueba otro mes o destino, o dinos tus fechas y organizamos una ruta privada.
Find a ride that fits you | Finde die Tour, die zu dir passt | Trouvez le circuit qui vous va | Encuentra la ruta para ti
Not sure where to go? Start with the kind of ride you want. | Noch unsicher, wohin? Beginne mit der Art zu fahren. | Vous hésitez ? Commencez par le type de route. | ¿No sabes adónde ir? Empieza por el tipo de ruta.
See all tours | Alle Touren ansehen | Voir tous les circuits | Ver todas las rutas
Filter by | Filtern nach | Filtrer par | Filtrar por
All tours | Alle Touren | Tous les circuits | Todas las rutas
Off road | Offroad | Hors-piste | Todoterreno
Tarmac | Asphalt | Asphalte | Asfalto
High altitude | Große Höhe | Haute altitude | Gran altitud
Winter rides | Wintertouren | Circuits d'hiver | Rutas de invierno
Across the border | Über die Grenze | Au-delà des frontières | Al otro lado de la frontera
Off road, High altitude | Offroad, große Höhe | Hors-piste, haute altitude | Todoterreno, gran altitud
Every guided tour, from the high passes of Ladakh to the forts of Rajasthan. | Alle geführten Touren, von den hohen Pässen Ladakhs bis zu den Festungen Rajasthans. | Tous nos circuits guidés, des hauts cols du Ladakh aux forts du Rajasthan. | Todas las rutas guiadas, de los altos puertos de Ladakh a los fuertes de Rajastán.
Starts and ends in {} | Start und Ziel: {} | Départ et arrivée : {} | Salida y llegada: {}
Route | Strecke | Itinéraire | Recorrido
Duration | Dauer | Durée | Duración
Length | Länge | Durée | Duración
Distance | Distanz | Distance | Distancia
Highest point | Höchster Punkt | Point culminant | Punto más alto
Starts and ends | Start und Ziel | Départ et arrivée | Salida y llegada
Best months | Beste Monate | Meilleurs mois | Mejores meses
Best time | Beste Zeit | Meilleure période | Mejor época
Next date | Nächster Termin | Prochaine date | Próxima fecha
Next ride | Nächste Tour | Prochain départ | Próxima salida
Next ride {n} | Nächste Tour {n} | Prochain départ {n} | Próxima salida {n}
# nights, # days | # Nächte, # Tage | # nuits, # jours | # noches, # días
# nights | # Nächte | # nuits | # noches
nights | Nächte | nuits | noches
nights, from | Nächte, ab | nuits, dès | noches, desde
# days | # Tage | # jours | # días
days | Tage | jours | días
Up to # ft / # m | Bis # ft / # m | Jusqu'à # ft / # m | Hasta # ft / # m
Up to # ft | Bis # ft | Jusqu'à # ft | Hasta # ft
, up to # ft | , bis # ft | , jusqu'à # ft | , hasta # ft
Up to | Bis | Jusqu'à | Hasta
up to | bis | jusqu'à | hasta
# km / # miles | # km / # Meilen | # km / # miles | # km / # millas
# miles | # Meilen | # miles | # millas
From | Ab | Dès | Desde
per rider | pro Fahrer | par motard | por piloto
From, per rider | Ab, pro Fahrer | Dès, par motard | Desde, por piloto
On request | Auf Anfrage | Sur demande | A consultar
Price on request | Preis auf Anfrage | Prix sur demande | Precio a consultar
View tour | Tour ansehen | Voir le circuit | Ver ruta
# seats left | # Plätze frei | # places restantes | # plazas libres
# seat left | # Platz frei | # place restante | # plaza libre
Next: {n}, # seats left | Nächster: {n}, # Plätze frei | Prochain : {n}, # places restantes | Próxima: {n}, # plazas libres
Next: {n}, # seat left | Nächster: {n}, # Platz frei | Prochain : {n}, # place restante | Próxima: {n}, # plaza libre
Guaranteed to run | Findet garantiert statt | Départ garanti | Salida garantizada
Guaranteed to run · # seats left | Findet garantiert statt · # Plätze frei | Départ garanti · # places restantes | Salida garantizada · # plazas libres
Sold out | Ausgebucht | Complet | Completo
Full | Voll | Complet | Completo
Book | Buchen | Réserver | Reservar
Book {}, {n} | {} buchen, {n} | Réserver {}, {n} | Reservar {}, {n}
Live tour tracking | Live-Tracking der Tour | Suivi en direct | Seguimiento en directo
Your family rides along | Deine Familie fährt mit | Vos proches font la route avec vous | Tu familia viaja contigo
The people at home see where you are on the map, every day of the tour. Every booking comes with its own private tracking link. | Zu Hause sehen alle jeden Tag auf der Karte, wo du bist. Zu jeder Buchung gehört ein eigener, privater Tracking-Link. | Vos proches voient chaque jour où vous êtes sur la carte. Chaque réservation a son propre lien de suivi privé. | En casa ven cada día en el mapa dónde estás. Cada reserva incluye su propio enlace de seguimiento privado.
Book your tour | Buche deine Tour | Réservez votre circuit | Reserva tu ruta
Your private tracking link arrives with the booking email. | Dein privater Tracking-Link kommt mit der Buchungsmail. | Votre lien de suivi privé arrive avec l'e-mail de réservation. | Tu enlace privado llega con el correo de la reserva.
Share it with family | Teile ihn mit der Familie | Partagez-le avec vos proches | Compártelo con tu familia
Forward it on WhatsApp. No app or login needed. | Per WhatsApp weiterleiten. Ohne App, ohne Login. | Transférez-le sur WhatsApp. Sans appli ni compte. | Reenvíalo por WhatsApp. Sin app ni registro.
They follow the ride | Sie verfolgen die Tour | Ils suivent la route | Ellos siguen la ruta
The map shows where the group is, today's route and the day's plan. | Die Karte zeigt, wo die Gruppe ist, die heutige Strecke und den Tagesplan. | La carte montre où est le groupe, la route du jour et le programme. | El mapa muestra dónde está el grupo, la ruta de hoy y el plan del día.
See a sample map | Beispielkarte ansehen | Voir un exemple de carte | Ver un mapa de ejemplo
Day #: Nubra to Pangong Tso | Tag #: Nubra nach Pangong Tso | Jour # : Nubra à Pangong Tso | Día #: de Nubra a Pangong Tso
Day # of # | Tag # von # | Jour # sur # | Día # de #
Day # | Tag # | Jour # | Día #
Day | Tag | Jour | Día
Share | Teilen | Partager | Compartir
Call team | Team anrufen | Appeler l'équipe | Llamar al equipo
Link shared on WhatsApp | Link per WhatsApp geteilt | Lien partagé sur WhatsApp | Enlace compartido por WhatsApp
Opens without an app or login | Öffnet sich ohne App und ohne Login | S’ouvre sans appli ni compte | Se abre sin app ni cuenta
A new location every minute | Jede Minute ein neuer Standort | Une nouvelle position chaque minute | Una nueva ubicación cada minuto
From the guide's phone | Vom Handy des Guides | Depuis le téléphone du guide | Desde el móvil del guía
# m, # min ago | # m, vor # Min. | # m, il y a # min | # m, hace # min
No signal? Family sees the last known spot. | Kein Netz? Die Familie sieht den letzten bekannten Ort. | Pas de réseau ? Vos proches voient la dernière position. | ¿Sin señal? La familia ve la última posición.
Why riders come back to Royal Bikers | Warum Fahrer zu Royal Bikers zurückkommen | Pourquoi les motards reviennent chez Royal Bikers | Por qué los moteros vuelven a Royal Bikers
Led by the founder | Vom Gründer geführt | Guidé par le fondateur | Guiado por el fundador
Manish Bhaskar started Royal Bikers with the first One Ride in 2013 and still leads tours himself. | Manish Bhaskar gründete Royal Bikers mit dem ersten One Ride im Jahr 2013 und führt noch heute selbst Touren. | Manish Bhaskar a lancé Royal Bikers avec le premier One Ride en 2013 et guide encore lui-même. | Manish Bhaskar fundó Royal Bikers con el primer One Ride en 2013 y todavía guía rutas él mismo.
Rides that give back | Touren, die etwas zurückgeben | Des circuits qui donnent en retour | Rutas que devuelven algo
Royal Bikers supports projects in Ladakh, like warm clothes for children in Puga and the Hanle monastery school. | Royal Bikers unterstützt Projekte in Ladakh, etwa warme Kleidung für Kinder in Puga und die Klosterschule in Hanle. | Royal Bikers soutient des projets au Ladakh, comme des vêtements chauds pour les enfants de Puga et l'école du monastère de Hanle. | Royal Bikers apoya proyectos en Ladakh, como ropa de abrigo para los niños de Puga y la escuela del monasterio de Hanle.
Easy from the UK | Einfach ab Großbritannien | Facile depuis le Royaume-Uni | Fácil desde el Reino Unido
See prices and pay in pounds. Read our guides on flights, visas and what's included before you book. | Preise und Zahlung in Pfund. Lies vor der Buchung unsere Ratgeber zu Flügen, Visa und Leistungen. | Prix et paiement en livres. Lisez nos guides sur les vols, les visas et ce qui est inclus avant de réserver. | Precios y pago en libras. Lee nuestras guías sobre vuelos, visados y lo que incluye antes de reservar.
#+ riders so far | Schon über # Fahrer | Déjà plus de # motards | Más de # moteros hasta hoy
Over 1,24,000 km ridden together across India, Nepal and Bhutan. | Über 124.000 gemeinsame Kilometer in Indien, Nepal und Bhutan. | Plus de 124 000 km parcourus ensemble en Inde, au Népal et au Bhoutan. | Más de 124.000 km recorridos juntos por India, Nepal y Bután.
Meet the team | Das Team | L'équipe | El equipo
From riders who did it | Von Fahrern, die dabei waren | Ils l'ont fait | De quienes ya lo hicieron
Riders who did it | Fahrer, die dabei waren | Ils l'ont fait | Quienes ya lo hicieron
Over 1,450 riders have ridden with Royal Bikers since 2013. Swipe the cards to read a few of them. | Über 1.450 Fahrer waren seit 2013 mit Royal Bikers unterwegs. Wische durch die Karten und lies einige Stimmen. | Plus de 1 450 motards ont roulé avec Royal Bikers depuis 2013. Faites défiler les cartes pour en lire quelques-uns. | Más de 1.450 moteros han viajado con Royal Bikers desde 2013. Desliza las tarjetas para leer a algunos.
Riding with good company | In guter Gesellschaft | En bonne compagnie | En buena compañía
Every tour is ridden on Royal Enfield motorcycles. | Jede Tour wird auf Royal-Enfield-Motorrädern gefahren. | Tous les circuits se font en Royal Enfield. | Todas las rutas se hacen en motos Royal Enfield.
Plan your ride | Plane deine Tour | Préparez votre circuit | Planifica tu ruta
All articles | Alle Artikel | Tous les articles | Todos los artículos
Read the guide | Ratgeber lesen | Lire le guide | Leer la guía
Ready when you are | Bereit, wenn du es bist | Prêts quand vous l'êtes | Listos cuando tú lo estés
Tell us your dates and how you like to ride. Our team in India and the UK will plan it with you. | Sag uns deine Termine und wie du gern fährst. Unser Team in Indien und Großbritannien plant mit dir. | Dites-nous vos dates et votre façon de rouler. Notre équipe en Inde et au Royaume-Uni prépare tout avec vous. | Dinos tus fechas y cómo te gusta rodar. Nuestro equipo en India y Reino Unido lo planifica contigo.
Plan my tour | Meine Tour planen | Préparer mon circuit | Planificar mi ruta
WhatsApp us | Per WhatsApp schreiben | Écrivez sur WhatsApp | Escríbenos por WhatsApp
Guided Royal Enfield motorcycle tours in India, Nepal and Bhutan since 2013. | Geführte Royal-Enfield-Motorradtouren in Indien, Nepal und Bhutan seit 2013. | Circuits moto guidés en Royal Enfield en Inde, au Népal et au Bhoutan depuis 2013. | Rutas en moto guiadas en Royal Enfield por India, Nepal y Bután desde 2013.
Company | Unternehmen | Entreprise | Empresa
Help | Hilfe | Aide | Ayuda
Who we are | Wer wir sind | Qui sommes-nous | Quiénes somos
Photos | Fotos | Photos | Fotos
Videos | Videos | Vidéos | Vídeos
Social initiatives | Soziale Projekte | Actions solidaires | Iniciativas sociales
Customise my tour | Tour anpassen | Personnaliser mon circuit | Personalizar mi ruta
Custom tour | Individuelle Tour | Sur mesure | Ruta a medida
Partner with us | Partner werden | Devenir partenaire | Colabora con nosotros
Dates and availability | Termine und Verfügbarkeit | Dates et disponibilités | Fechas y disponibilidad
Terms and conditions | AGB | Conditions générales | Términos y condiciones
Contact us | Kontakt | Nous contacter | Contacto
Talk to the team | Sprich mit dem Team | Parlez à l’équipe | Habla con el equipo
Ask about a tour, a date, your bike or a ride of your own. Write to us here, or call the office closest to you. | Frag uns nach einer Tour, einem Termin, deinem Motorrad oder einer eigenen Reise. Schreib uns hier oder ruf das nächste Büro an. | Une question sur un circuit, une date, votre moto ou un voyage sur mesure ? Écrivez-nous ici ou appelez le bureau le plus proche. | Pregunta por una ruta, una fecha, tu moto o un viaje a medida. Escríbenos aquí o llama a la oficina más cercana.
Send us a message | Schreib uns eine Nachricht | Envoyez-nous un message | Envíanos un mensaje
Send another message | Weitere Nachricht senden | Envoyer un autre message | Enviar otro mensaje
Email us | E-Mail schreiben | Écrivez-nous par e-mail | Escríbenos un correo
Local time | Ortszeit | Heure locale | Hora local
Open in Google Maps | In Google Maps öffnen | Ouvrir dans Google Maps | Abrir en Google Maps
Your question may already have an answer. | Vielleicht ist deine Frage schon beantwortet. | Votre question a peut-être déjà sa réponse. | Puede que tu pregunta ya tenga respuesta.
Read the FAQs | FAQs lesen | Lire la FAQ | Leer las preguntas frecuentes
riders so far | Fahrer bisher | motards à ce jour | motoristas hasta hoy
places visited | besuchte Orte | lieux visités | lugares visitados
What we have done beyond the tours | Was wir neben den Touren getan haben | Nos actions au-delà des circuits | Lo que hemos hecho más allá de las rutas
The villages and schools on our routes are part of the ride. These are the projects we have worked on. | Die Dörfer und Schulen an unseren Strecken gehören zur Reise. An diesen Projekten haben wir mitgewirkt. | Les villages et les écoles sur nos routes font partie du voyage. Voici les projets auxquels nous avons participé. | Los pueblos y escuelas de nuestras rutas son parte del viaje. Estos son los proyectos en los que hemos trabajado.
Routes across India, Nepal and Bhutan, each with its own dates. | Strecken durch Indien, Nepal und Bhutan, jede mit eigenen Terminen. | Des itinéraires en Inde, au Népal et au Bhoutan, chacun avec ses dates. | Rutas por India, Nepal y Bután, cada una con sus fechas.
Payment policy | Zahlungsbedingungen | Conditions de paiement | Condiciones de pago
Ask us a question | Stell uns eine Frage | Posez-nous une question | Haznos una pregunta
Topics | Themen | Thèmes | Temas
By paying, you accept these: | Mit der Zahlung akzeptierst du: | En payant, vous acceptez : | Al pagar, aceptas:
Refund policy | Erstattungen | Remboursements | Política de reembolso
Privacy policy | Datenschutz | Confidentialité | Política de privacidad
Get in touch | Kontakt | Nous contacter | Contacto
United Kingdom | Großbritannien | Royaume-Uni | Reino Unido
India | Indien | Inde | India
Rated # stars on Tripadvisor | # Sterne auf Tripadvisor | # étoiles sur Tripadvisor | # estrellas en Tripadvisor
Secure payments | Sichere Zahlung | Paiement sécurisé | Pago seguro
Royal Enfield and Himalayan are trademarks of Royal Enfield. | Royal Enfield und Himalayan sind Marken von Royal Enfield. | Royal Enfield et Himalayan sont des marques de Royal Enfield. | Royal Enfield y Himalayan son marcas de Royal Enfield.
Enquire | Anfragen | Se renseigner | Consultar
Quick enquiry | Schnellanfrage | Demande rapide | Consulta rápida
Tell us how you want to ride. We will plan the rest. | Sag uns, wie du fahren willst. Wir planen den Rest. | Dites-nous comment vous voulez rouler. On s'occupe du reste. | Dinos cómo quieres rodar. Nosotros planificamos el resto.
Guided Royal Enfield tours since # | Geführte Royal-Enfield-Touren seit # | Circuits guidés en Royal Enfield depuis # | Rutas guiadas en Royal Enfield desde #
Team in India and the UK | Team in Indien und Großbritannien | Équipe en Inde et au Royaume-Uni | Equipo en India y Reino Unido
Live tracking link for your family | Live-Tracking-Link für deine Familie | Lien de suivi en direct pour vos proches | Enlace de seguimiento para tu familia
Ask about a tour, a date or a ride of your own. | Frag nach einer Tour, einem Termin oder deiner eigenen Route. | Une question sur un circuit, une date ou un projet à vous ? | Pregunta por una ruta, una fecha o tu propio viaje.
Your name | Dein Name | Votre nom | Tu nombre
Email | E-Mail | E-mail | Correo electrónico
WhatsApp or phone | WhatsApp oder Telefon | WhatsApp ou téléphone | WhatsApp o teléfono
Not sure yet | Noch unsicher | Pas encore décidé | Aún no lo sé
A custom tour | Eine individuelle Tour | Un circuit sur mesure | Una ruta a medida
Flexible | Flexibel | Flexible | Flexible
Anything we should know? | Was sollten wir wissen? | Autre chose à savoir ? | ¿Algo que debamos saber?
(optional) | (optional) | (facultatif) | (opcional)
Riding experience, pillion, rental or own bike... | Fahrerfahrung, Sozius, Miet- oder eigenes Motorrad ... | Expérience, passager, moto louée ou personnelle... | Experiencia, pasajero, moto alquilada o propia...
Send enquiry | Anfrage senden | Envoyer la demande | Enviar consulta
Sending | Wird gesendet | Envoi en cours | Enviando
Or chat on WhatsApp | Oder per WhatsApp chatten | Ou discutez sur WhatsApp | O habla por WhatsApp
Chat on WhatsApp | Per WhatsApp chatten | Discuter sur WhatsApp | Hablar por WhatsApp
Thanks, {} | Danke, {} | Merci, {} | Gracias, {}
Your enquiry has reached the Royal Bikers team. We will reply by email, or on WhatsApp if you added your number. | Deine Anfrage ist beim Team von Royal Bikers angekommen. Wir antworten per E-Mail oder per WhatsApp, wenn du deine Nummer angegeben hast. | Votre demande est arrivée chez Royal Bikers. Nous répondrons par e-mail, ou sur WhatsApp si vous avez laissé votre numéro. | Tu consulta ha llegado al equipo de Royal Bikers. Responderemos por correo, o por WhatsApp si dejaste tu número.
Previous tour | Vorherige Tour | Circuit précédent | Ruta anterior
Next tour | Nächste Tour | Circuit suivant | Ruta siguiente
Tour categories | Tourkategorien | Catégories de circuits | Categorías de rutas
Site menu | Hauptmenü | Menu du site | Menú del sitio
Guided Royal Enfield tours in India, Nepal and Bhutan. Choose by month, by place or by the kind of riding you like. | Geführte Royal-Enfield-Touren in Indien, Nepal und Bhutan. Wähle nach Monat, Ort oder Fahrweise. | Circuits guidés en Royal Enfield en Inde, au Népal et au Bhoutan. Choisissez par mois, par lieu ou par type de route. | Rutas guiadas en Royal Enfield por India, Nepal y Bután. Elige por mes, lugar o tipo de conducción.
No tour matches all of that | Keine Tour passt zu allem | Aucun circuit ne correspond | Ninguna ruta coincide con todo
Clear filters | Filter löschen | Effacer les filtres | Quitar filtros
When can you ride? | Wann kannst du fahren? | Quand pouvez-vous partir ? | ¿Cuándo puedes viajar?
Choose a tour and the day you want to start. You will see the seats left, or the closest dates if nothing leaves that day. | Wähle eine Tour und deinen Starttag. Du siehst die freien Plätze oder die nächsten Termine, falls an dem Tag nichts startet. | Choisissez un circuit et votre jour de départ. Vous verrez les places restantes, ou les dates les plus proches. | Elige una ruta y el día de salida. Verás las plazas libres o las fechas más cercanas si ese día no sale ninguna.
A ride starts | Tourstart | Un départ | Sale una ruta
Fewer than # seats | Weniger als # Plätze | Moins de # places | Menos de # plazas
Next rides to leave | Die nächsten Touren | Les prochains départs | Próximas salidas
Next dates for {} | Nächste Termine: {} | Prochaines dates : {} | Próximas fechas: {}
Pick a day in the calendar to check it. | Wähle einen Tag im Kalender. | Choisissez un jour dans le calendrier. | Elige un día en el calendario.
Pick a day in the calendar to check it for # riders. | Wähle einen Tag im Kalender für # Fahrer. | Choisissez un jour dans le calendrier pour # motards. | Elige un día en el calendario para # pilotos.
Need a different date? | Anderer Termin gewünscht? | Besoin d'une autre date ? | ¿Necesitas otra fecha?
Ask for a private ride and we will plan it around your days. | Frag nach einer privaten Tour, wir planen sie nach deinen Tagen. | Demandez un circuit privé, nous l'organisons selon vos dates. | Pide una ruta privada y la organizamos según tus días.
Ask for a private ride | Private Tour anfragen | Demander un circuit privé | Pedir una ruta privada
Yes, you can ride | Ja, du kannst fahren | Oui, c'est possible | Sí, puedes viajar
No ride starts that day | An dem Tag startet keine Tour | Aucun départ ce jour-là | Ese día no sale ninguna ruta
Not enough seats | Nicht genug Plätze | Pas assez de places | No hay plazas suficientes
That date is full | Dieser Termin ist voll | Cette date est complète | Esa fecha está completa
Too few seats | Zu wenig Plätze | Trop peu de places | Pocas plazas
See all next dates | Alle nächsten Termine | Voir toutes les dates | Ver todas las fechas
Other dates | Andere Termine | Autres dates | Otras fechas
Your choice | Deine Auswahl | Votre choix | Tu elección
Riders | Fahrer | Motards | Pilotos
Rider | Fahrer | Motard | Piloto
Previous month | Vorheriger Monat | Mois précédent | Mes anterior
Next month | Nächster Monat | Mois suivant | Mes siguiente
Month | Monat | Mois | Mes
{} (# rides) | {} (# Touren) | {} (# départs) | {} (# salidas)
{} (# ride) | {} (# Tour) | {} (# départ) | {} (# salida)
(# rides) | (# Touren) | (# départs) | (# salidas)
(# ride) | (# Tour) | (# départ) | (# salida)
{}, # ride starts | {}, # Tour startet | {}, # départ | {}, sale # ruta
{}, # rides start | {}, # Touren starten | {}, # départs | {}, salen # rutas
# day earlier | # Tag früher | # jour plus tôt | # día antes
# days earlier | # Tage früher | # jours plus tôt | # días antes
# day later | # Tag später | # jour plus tard | # día después
# days later | # Tage später | # jours plus tard | # días después
# week earlier | # Woche früher | # semaine plus tôt | # semana antes
# weeks earlier | # Wochen früher | # semaines plus tôt | # semanas antes
# week later | # Woche später | # semaine plus tard | # semana después
# weeks later | # Wochen später | # semaines plus tard | # semanas después
# month earlier | # Monat früher | # mois plus tôt | # mes antes
# months earlier | # Monate früher | # mois plus tôt | # meses antes
# month later | # Monat später | # mois plus tard | # mes después
# months later | # Monate später | # mois plus tard | # meses después
Ask a question | Frage stellen | Poser une question | Hacer una pregunta
Ride level | Fahrniveau | Niveau | Nivel
Difficulty | Schwierigkeit | Difficulté | Dificultad
Easy | Leicht | Facile | Fácil
Moderate | Mittel | Modéré | Moderado
Challenging | Anspruchsvoll | Exigeant | Exigente
Style | Stil | Style | Estilo
Why riders choose it | Warum Fahrer sie wählen | Pourquoi les motards le choisissent | Por qué la eligen los moteros
Day by day | Tag für Tag | Jour par jour | Día a día
Scroll through the days and the map follows the ride. Hover the altitude line to find any point on the road. | Scrolle durch die Tage, die Karte fährt mit. Fahre über die Höhenlinie, um jeden Punkt der Strecke zu finden. | Faites défiler les jours, la carte suit la route. Survolez la courbe d'altitude pour trouver chaque point. | Desplázate por los días y el mapa sigue la ruta. Pasa por la línea de altitud para ver cualquier punto.
Altitude along the route | Höhe entlang der Strecke | Altitude le long de la route | Altitud a lo largo de la ruta
Scroll the days to follow the ride | Scrolle durch die Tage | Faites défiler les jours | Desplázate por los días
Ridden | Gefahren | Parcouru | Recorrido
Still to ride | Noch zu fahren | À venir | Por recorrer
Easy day | Ruhiger Tag | Journée tranquille | Día tranquilo
Breakfast | Frühstück | Petit-déjeuner | Desayuno
Lunch | Mittagessen | Déjeuner | Almuerzo
Dinner | Abendessen | Dîner | Cena
Breakfast and dinner | Frühstück und Abendessen | Petit-déjeuner et dîner | Desayuno y cena
Breakfast, lunch and dinner | Frühstück, Mittag- und Abendessen | Petit-déjeuner, déjeuner et dîner | Desayuno, almuerzo y cena
(camp) | (Camp) | (campement) | (campamento)
Dates and prices | Termine und Preise | Dates et prix | Fechas y precios
Check the date that suits you | Prüfe deinen Wunschtermin | Vérifiez la date qui vous convient | Comprueba la fecha que te conviene
Price per person | Preis pro Person | Prix par personne | Precio por persona
On your own Royal Enfield | Auf deiner eigenen Royal Enfield | Sur votre propre Royal Enfield | En tu propia Royal Enfield
On your own Royal Enfield, | Auf deiner eigenen Royal Enfield, | Sur votre propre Royal Enfield, | En tu propia Royal Enfield,
Pillion | Sozius | Passager | Pasajero
Pillions | Sozius | Passagers | Pasajeros
Riding behind someone | Auf dem Rücksitz | À l'arrière d'une moto | Detrás de otro piloto
Riding behind someone, | Auf dem Rücksitz, | À l'arrière d'une moto, | Detrás de otro piloto,
Seat in the support vehicle | Platz im Begleitfahrzeug | Place dans le véhicule d'assistance | Plaza en el vehículo de apoyo
Support vehicle | Begleitfahrzeug | Véhicule d'assistance | Vehículo de apoyo
For partners who'd rather not ride | Für Partner, die nicht fahren möchten | Pour ceux qui préfèrent ne pas rouler | Para acompañantes que prefieren no conducir
For partners who'd rather not ride, | Für Partner, die nicht fahren möchten, | Pour ceux qui préfèrent ne pas rouler, | Para acompañantes que prefieren no conducir,
Single room | Einzelzimmer | Chambre individuelle | Habitación individual
Single rooms | Einzelzimmer | Chambres individuelles | Habitaciones individuales
Extra, for a room of your own | Aufpreis für ein eigenes Zimmer | Supplément pour une chambre à vous | Suplemento por una habitación propia
Extra, for a room of your own, | Aufpreis für ein eigenes Zimmer, | Supplément pour une chambre à vous, | Suplemento por una habitación propia,
Hold your seat with | Sichere dir deinen Platz mit | Réservez votre place avec | Reserva tu plaza con el
% now. The balance is due before the ride. | % jetzt. Der Rest ist vor der Tour fällig. | % maintenant. Le solde est dû avant le départ. | % ahora. El resto se paga antes de la ruta.
What's included | Was enthalten ist | Ce qui est inclus | Qué incluye
Included | Enthalten | Inclus | Incluido
Not included | Nicht enthalten | Non inclus | No incluido
From the road | Von unterwegs | Sur la route | Desde la carretera
See all | Alle ansehen | Tout voir | Ver todo
Questions | Fragen | Questions | Preguntas
Something else on your mind? Our team in India and the UK answers within a day. | Noch Fragen? Unser Team in Indien und Großbritannien antwortet innerhalb eines Tages. | Une autre question ? Notre équipe en Inde et au Royaume-Uni répond sous un jour. | ¿Alguna otra duda? Nuestro equipo en India y Reino Unido responde en un día.
Ask us | Frag uns | Demandez-nous | Pregúntanos
More rides | Weitere Touren | Autres circuits | Más rutas
Previous photo | Vorheriges Foto | Photo précédente | Foto anterior
Next photo | Nächstes Foto | Photo suivante | Foto siguiente
Full screen | Vollbild | Plein écran | Pantalla completa
Before you ride | Bevor du losfährst | Avant de partir | Antes de salir
What it costs, when to go, and what the roads are really like. Written for riders planning India, Nepal and Bhutan. | Was es kostet, wann du fahren solltest und wie die Straßen wirklich sind. Für alle, die Indien, Nepal und Bhutan planen. | Combien ça coûte, quand partir et à quoi ressemblent vraiment les routes. Pour préparer l'Inde, le Népal et le Bhoutan. | Cuánto cuesta, cuándo ir y cómo son de verdad las carreteras. Para quienes planean India, Nepal y Bután.
Newer posts | Neuere Beiträge | Articles plus récents | Entradas más recientes
Older posts | Ältere Beiträge | Articles plus anciens | Entradas anteriores
Blog pages | Blog-Seiten | Pages du blog | Páginas del blog
Read before you ride | Vor der Tour lesen | À lire avant de partir | Lee esto antes de salir
See all FAQs | Alle häufigen Fragen | Voir toutes les questions | Ver todas las preguntas
More help | Weitere Hilfe | Plus d'aide | Más ayuda
Check a date | Termin prüfen | Vérifier une date | Comprobar una fecha
What a tour costs from the UK | Was eine Tour ab Großbritannien kostet | Le prix d'un circuit depuis le Royaume-Uni | Cuánto cuesta una ruta desde el Reino Unido
All posts | Alle Beiträge | Tous les articles | Todas las entradas
min read | Min. Lesezeit | min de lecture | min de lectura
Keep reading | Weiterlesen | À lire ensuite | Sigue leyendo
On this page | Auf dieser Seite | Sur cette page | En esta página
Ride it with us | Fahr mit uns | Roulez avec nous | Hazlo con nosotros
Book your ride | Tour buchen | Réservez votre circuit | Reserva tu ruta
Who is coming? | Wer kommt mit? | Qui vient ? | ¿Quién viene?
# seats left on this date. | Noch # Plätze an diesem Termin. | # places restantes à cette date. | Quedan # plazas en esta fecha.
That is every seat left on this date. | Das sind alle freien Plätze an diesem Termin. | Ce sont les dernières places à cette date. | Son todas las plazas libres de esta fecha.
Your details | Deine Daten | Vos coordonnées | Tus datos
Full name | Vollständiger Name | Nom complet | Nombre completo
Phone, with country code | Telefon mit Ländervorwahl | Téléphone, avec indicatif | Teléfono, con prefijo
Names of the other riders, food, health | Namen der anderen Fahrer, Essen, Gesundheit | Noms des autres motards, repas, santé | Nombres de los demás, comida, salud
Payment | Zahlung | Paiement | Pago
Pay the deposit | Anzahlung leisten | Payer l'acompte | Pagar la señal
Then {n} before the ride | Dann {n} vor der Tour | Puis {n} avant le départ | Después {n} antes de la ruta
Pay in full | Alles bezahlen | Payer la totalité | Pagar todo
Nothing left to pay later | Später nichts mehr zu zahlen | Plus rien à payer ensuite | Nada más que pagar después
Card, Apple Pay or Google Pay | Karte, Apple Pay oder Google Pay | Carte, Apple Pay ou Google Pay | Tarjeta, Apple Pay o Google Pay
Card, UPI or net banking | Karte, UPI oder Onlinebanking | Carte, UPI ou virement en ligne | Tarjeta, UPI o banca en línea
Test mode: no money is taken. Use a test card, not a real one. | Testmodus: Es wird kein Geld abgebucht. Nutze eine Testkarte. | Mode test : aucun débit. Utilisez une carte de test. | Modo de prueba: no se cobra nada. Usa una tarjeta de prueba.
Total | Gesamt | Total | Total
Pay now | Jetzt zahlen | À payer maintenant | Pagar ahora
Pay {n} | {n} zahlen | Payer {n} | Pagar {n}
Opening payment | Zahlung wird geöffnet | Ouverture du paiement | Abriendo el pago
Your card details go straight to the payment company. We never see them. | Deine Kartendaten gehen direkt an den Zahlungsdienst. Wir sehen sie nie. | Vos données bancaires vont directement au prestataire de paiement. Nous ne les voyons jamais. | Los datos de tu tarjeta van directos a la empresa de pagos. Nunca los vemos.
Stuck, or have a question? We are happy to help. | Fragen oder Probleme? Wir helfen gern. | Un souci ou une question ? Nous sommes là. | ¿Algún problema o duda? Te ayudamos encantados.
Message us on WhatsApp | Schreib uns auf WhatsApp | Écrivez-nous sur WhatsApp | Escríbenos por WhatsApp
This date isn't open for booking | Dieser Termin ist nicht buchbar | Cette date n'est pas ouverte à la réservation | Esta fecha no se puede reservar
This date is full | Dieser Termin ist voll | Cette date est complète | Esta fecha está completa
Online booking isn't open yet | Onlinebuchung ist noch nicht offen | La réservation en ligne n'est pas encore ouverte | La reserva en línea aún no está abierta
Message us and we will hold your seat. | Schreib uns und wir halten deinen Platz frei. | Écrivez-nous et nous gardons votre place. | Escríbenos y te guardamos la plaza.
See which other dates still have seats. | Sieh nach, welche Termine noch Plätze haben. | Voyez quelles autres dates ont encore des places. | Mira qué otras fechas tienen plazas.
See all dates | Alle Termine | Voir toutes les dates | Ver todas las fechas
You're riding with us, {} | Du fährst mit uns, {} | Vous roulez avec nous, {} | Viajas con nosotros, {}
One step left: payment | Noch ein Schritt: die Zahlung | Dernière étape : le paiement | Un último paso: el pago
This booking is cancelled | Diese Buchung ist storniert | Cette réservation est annulée | Esta reserva está cancelada
Your place is booked. Save this page's address: it is your own booking page, and you can come back to it any time. | Dein Platz ist gebucht. Speichere die Adresse dieser Seite: Es ist deine eigene Buchungsseite, zu der du jederzeit zurückkehren kannst. | Votre place est réservée. Gardez l'adresse de cette page : c'est votre page de réservation, accessible à tout moment. | Tu plaza está reservada. Guarda la dirección de esta página: es tu propia página de reserva y puedes volver cuando quieras.
Your details are saved, but your seat is only yours once the payment goes through. | Deine Daten sind gespeichert, der Platz gehört dir aber erst nach der Zahlung. | Vos coordonnées sont enregistrées, mais la place n'est à vous qu'après le paiement. | Tus datos están guardados, pero la plaza es tuya solo cuando se complete el pago.
This is a test booking. No money was taken. | Dies ist eine Testbuchung. Es wurde nichts abgebucht. | Ceci est une réservation test. Rien n'a été débité. | Es una reserva de prueba. No se ha cobrado nada.
Booking | Buchung | Réservation | Reserva
Starts | Beginn | Début | Empieza
Ends | Ende | Fin | Termina
Places | Plätze | Places | Plazas
Paid {n} | Bezahlt {n} | Payé {n} | Pagado {n}
My bookings | Meine Buchungen | Mes réservations | Mis reservas
Your tours and payments | Deine Touren und Zahlungen | Vos circuits et paiements | Tus rutas y pagos
See your tours, your payments and what is left to pay. | Sieh deine Touren, deine Zahlungen und was noch offen ist. | Retrouvez vos circuits, vos paiements et ce qu'il reste à payer. | Consulta tus rutas, tus pagos y lo que queda por pagar.
Sign in with your email | Mit E-Mail anmelden | Se connecter par e-mail | Entrar con tu correo
No password needed. We send you a code, and you see all your bookings in one place. | Ohne Passwort. Wir schicken dir einen Code und du siehst alle Buchungen auf einen Blick. | Sans mot de passe. Nous vous envoyons un code et vous retrouvez toutes vos réservations. | Sin contraseña. Te enviamos un código y ves todas tus reservas en un solo sitio.
We have sent you a code with # digits. It works for # minutes. | Wir haben dir einen Code mit # Ziffern geschickt. Er gilt # Minuten. | Nous vous avons envoyé un code à # chiffres. Il est valable # minutes. | Te hemos enviado un código de # cifras. Sirve durante # minutos.
Code from the email | Code aus der E-Mail | Code reçu par e-mail | Código del correo
Send me a code | Code senden | Recevoir un code | Enviarme un código
Send a new code | Neuen Code senden | Envoyer un nouveau code | Enviar otro código
Use another email | Andere E-Mail verwenden | Utiliser un autre e-mail | Usar otro correo
Sign in | Anmelden | Se connecter | Entrar
Sign out | Abmelden | Se déconnecter | Salir
Open one booking | Eine Buchung öffnen | Ouvrir une réservation | Abrir una reserva
Open my booking | Meine Buchung öffnen | Ouvrir ma réservation | Abrir mi reserva
Booked as a guest? Your booking number and email are enough. | Als Gast gebucht? Buchungsnummer und E-Mail genügen. | Réservé sans compte ? Votre numéro de réservation et votre e-mail suffisent. | ¿Reservaste como invitado? Basta con tu número de reserva y tu correo.
Booking number | Buchungsnummer | Numéro de réservation | Número de reserva
That code isn't right, or it has expired. | Der Code stimmt nicht oder ist abgelaufen. | Ce code est incorrect ou a expiré. | El código no es correcto o ha caducado.
We can't find a booking with that number and email. | Wir finden keine Buchung mit dieser Nummer und E-Mail. | Aucune réservation avec ce numéro et cet e-mail. | No encontramos ninguna reserva con ese número y correo.
Too many tries. Please wait # minutes and try again. | Zu viele Versuche. Bitte warte # Minuten und versuche es erneut. | Trop d'essais. Attendez # minutes et réessayez. | Demasiados intentos. Espera # minutos y prueba de nuevo.
Something went wrong on our side. Please try again in a minute. | Bei uns ist etwas schiefgelaufen. Bitte versuche es gleich noch einmal. | Un problème est survenu de notre côté. Réessayez dans une minute. | Ha fallado algo por nuestra parte. Inténtalo en un minuto.
We couldn't reach the server. Check your connection and try again. | Der Server ist nicht erreichbar. Prüfe deine Verbindung und versuche es erneut. | Serveur injoignable. Vérifiez votre connexion et réessayez. | No pudimos conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.
Coming up | Demnächst | À venir | Próximas
Past and cancelled | Vergangene und stornierte | Passées et annulées | Pasadas y canceladas
No rides coming up | Keine Touren geplant | Aucun circuit à venir | No tienes rutas próximas
Bookings made with this email address show up here. Used another one? Sign out and sign in with that. | Buchungen mit dieser E-Mail-Adresse erscheinen hier. Eine andere benutzt? Melde dich ab und damit wieder an. | Les réservations faites avec cette adresse s'affichent ici. Vous en avez utilisé une autre ? Déconnectez-vous et utilisez-la. | Aquí aparecen las reservas hechas con este correo. ¿Usaste otro? Sal y entra con ese.
Booked | Gebucht | Réservé | Reservado
Cancelled | Storniert | Annulé | Cancelada
Not paid yet | Noch nicht bezahlt | Pas encore payé | Sin pagar
Paid in full | Vollständig bezahlt | Entièrement payé | Pagado por completo
Test booking | Testbuchung | Réservation test | Reserva de prueba
{n} left to pay | Noch {n} offen | {n} restant à payer | Quedan {n} por pagar
Nothing left to pay | Nichts mehr offen | Plus rien à payer | Nada pendiente de pago
See booking | Buchung ansehen | Voir la réservation | Ver reserva
See booking and pay | Ansehen und bezahlen | Voir et payer | Ver reserva y pagar
Thank you, we have your payment of {n} | Danke, deine Zahlung über {n} ist da | Merci, nous avons reçu votre paiement de {n} | Gracias, hemos recibido tu pago de {n}
We have also emailed you the details. | Die Details haben wir dir auch per E-Mail geschickt. | Nous vous avons aussi envoyé les détails par e-mail. | También te hemos enviado los detalles por correo.
Add to calendar | Zum Kalender hinzufügen | Ajouter au calendrier | Añadir al calendario
Copy booking link | Buchungslink kopieren | Copier le lien | Copiar enlace de la reserva
Link copied | Link kopiert | Lien copié | Enlace copiado
All my bookings | Alle meine Buchungen | Toutes mes réservations | Todas mis reservas
Left to pay | Noch offen | Reste à payer | Pendiente de pago
Confirming your payment | Zahlung wird bestätigt | Confirmation du paiement | Confirmando tu pago
Please check the highlighted fields. | Bitte prüfe die markierten Felder. | Vérifiez les champs signalés. | Revisa los campos marcados.
Please enter your name | Bitte gib deinen Namen ein | Indiquez votre nom | Escribe tu nombre
Please check your email address | Bitte prüfe deine E-Mail-Adresse | Vérifiez votre adresse e-mail | Revisa tu correo electrónico
Please check your phone number | Bitte prüfe deine Telefonnummer | Vérifiez votre numéro de téléphone | Revisa tu número de teléfono
Please add a phone number we can reach you on | Bitte gib eine Telefonnummer an, unter der wir dich erreichen | Indiquez un numéro où vous joindre | Añade un teléfono donde podamos localizarte
The payment page didn't open, and nothing was charged. Try again below. | Die Zahlungsseite hat sich nicht geöffnet, es wurde nichts abgebucht. Versuche es unten erneut. | La page de paiement ne s'est pas ouverte, rien n'a été débité. Réessayez ci-dessous. | La página de pago no se abrió y no se ha cobrado nada. Inténtalo de nuevo abajo.
seats | Plätze | places | plazas
seat | Platz | place | plaza
left | frei | restantes | libres
seats left | Plätze frei | places restantes | plazas libres
seat left | Platz frei | place restante | plaza libre
destinations | Ziele | destinations | destinos
tours | Touren | circuits | rutas
tour | Tour | circuit | ruta
dates | Termine | dates | fechas
date | Termin | date | fecha
Live | Live | En direct | En directo
Home | Startseite | Accueil | Inicio
Breadcrumb | Navigationspfad | Fil d'Ariane | Ruta de navegación
Main | Hauptnavigation | Navigation principale | Navegación principal
One rider less | Ein Fahrer weniger | Un motard de moins | Un piloto menos
One rider fewer | Ein Fahrer weniger | Un motard de moins | Un piloto menos
One rider more | Ein Fahrer mehr | Un motard de plus | Un piloto más
One more | Eins mehr | Un de plus | Uno más
One fewer | Eins weniger | Un de moins | Uno menos
+# or +# | +# oder +# | +# ou +# | +# o +#
Off-road | Offroad | Hors-piste | Todoterreno
Tarmac and off-road | Asphalt und Offroad | Asphalte et hors-piste | Asfalto y todoterreno
Tarmac, off-road and no-road | Asphalt, Offroad und ganz ohne Straße | Asphalte, hors-piste et sans route | Asfalto, todoterreno y sin camino
Spiti Valley | Spiti-Tal | Vallée de Spiti | Valle de Spiti
Australia | Australien | Australie | Australia
from | ab | dès | desde
and # more dates | und # weitere Termine | et # autres dates | y # fechas más
and # more date | und # weiterer Termin | et # autre date | y # fecha más
About # h riding | Etwa # Std. Fahrt | Environ # h de route | Unas # h en moto
easy | leicht | facile | fácil
moderate | mittel | modéré | moderado
challenging | anspruchsvoll | exigeant | exigente
expert | für Experten | expert | experto
Group size | Gruppengröße | Taille du groupe | Tamaño del grupo
The ride | Die Tour | Le circuit | La ruta
Whole route | Ganze Strecke | Tout l'itinéraire | Ruta completa
Use two fingers to move the map | Karte mit zwei Fingern bewegen | Utilisez deux doigts pour déplacer la carte | Usa dos dedos para mover el mapa
Use ⌘ + scroll to zoom the map | ⌘ + Scrollen zum Zoomen der Karte | ⌘ + défilement pour zoomer sur la carte | ⌘ + desplazamiento para acercar el mapa
Use Ctrl + scroll to zoom the map | Strg + Scrollen zum Zoomen der Karte | Ctrl + défilement pour zoomer | Ctrl + desplazamiento para ampliar
leaving in {n} | mit Start im {n} | au départ en {n} | con salida en {n}
On this date | An diesem Termin | À cette date | En esta fecha
In this post | In diesem Beitrag | Dans cet article | En esta entrada
Questions riders ask | Häufige Fragen | Questions des motards | Preguntas frecuentes
Ask us about a ride | Frag uns nach einer Tour | Une question sur un circuit ? | Pregúntanos por una ruta
Tags | Schlagwörter | Mots-clés | Etiquetas
About the author | Über den Autor | À propos de l'auteur | Sobre el autor
Filter by category | Nach Kategorie filtern | Filtrer par catégorie | Filtrar por categoría
{} starts on {n} with seats left. | {} startet am {n}, Plätze sind frei. | {} part le {n}, il reste des places. | {} sale el {n} y quedan plazas.
{} starts on {n} with space for # riders. | {} startet am {n} mit Platz für # Fahrer. | {} part le {n} avec de la place pour # motards. | {} sale el {n} con sitio para # pilotos.
One ride starts on {n} with seats left. | Eine Tour startet am {n}, Plätze sind frei. | Un circuit part le {n}, il reste des places. | Una ruta sale el {n} y quedan plazas.
One ride starts on {n} with space for # riders. | Eine Tour startet am {n} mit Platz für # Fahrer. | Un circuit part le {n} avec de la place pour # motards. | Una ruta sale el {n} con sitio para # pilotos.
# rides start on {n} with seats left. | # Touren starten am {n}, Plätze sind frei. | # circuits partent le {n}, il reste des places. | # rutas salen el {n} y quedan plazas.
# rides start on {n} with space for # riders. | # Touren starten am {n} mit Platz für # Fahrer. | # circuits partent le {n} avec de la place pour # motards. | # rutas salen el {n} con sitio para # pilotos.
Only # seats are left on {n}. These dates have space for # riders. | Nur noch # Plätze am {n}. Diese Termine haben Platz für # Fahrer. | Il ne reste que # places le {n}. Ces dates ont de la place pour # motards. | Solo quedan # plazas el {n}. Estas fechas tienen sitio para # pilotos.
Only # seat is left on {n}. These dates have space for # riders. | Nur noch # Platz am {n}. Diese Termine haben Platz für # Fahrer. | Il ne reste que # place le {n}. Ces dates ont de la place pour # motards. | Solo queda # plaza el {n}. Estas fechas tienen sitio para # pilotos.
{} on {n} is sold out. | {} am {n} ist ausgebucht. | {} le {n} est complet. | {} el {n} está completo.
{} on {n} is sold out. These dates still have seats. | {} am {n} ist ausgebucht. Diese Termine haben noch Plätze. | {} le {n} est complet. Ces dates ont encore des places. | {} el {n} está completo. Estas fechas aún tienen plazas.
Nothing leaves on {n} for {}. These are the closest dates with seats left. | Am {n} startet keine Tour: {}. Das sind die nächsten Termine mit freien Plätzen. | Aucun départ le {n} pour {}. Voici les dates les plus proches avec des places. | El {n} no hay salida para {}. Estas son las fechas más cercanas con plazas.
Nothing leaves on {n} for {}. These are the closest dates with space for # riders. | Am {n} startet keine Tour: {}. Das sind die nächsten Termine mit Platz für # Fahrer. | Aucun départ le {n} pour {}. Voici les dates les plus proches pour # motards. | El {n} no hay salida para {}. Estas son las fechas más cercanas para # pilotos.
Nothing leaves on {n}. These are the closest dates with seats left. | Am {n} startet keine Tour. Das sind die nächsten Termine mit freien Plätzen. | Aucun départ le {n}. Voici les dates les plus proches avec des places. | El {n} no hay salidas. Estas son las fechas más cercanas con plazas.
Nothing leaves on {n}. These are the closest dates with space for # riders. | Am {n} startet keine Tour. Das sind die nächsten Termine mit Platz für # Fahrer. | Aucun départ le {n}. Voici les dates les plus proches pour # motards. | El {n} no hay salidas. Estas son las fechas más cercanas para # pilotos.
Nothing leaves on {n}, and no other date has space for # riders yet. | Am {n} startet keine Tour, und noch kein anderer Termin hat Platz für # Fahrer. | Aucun départ le {n}, et aucune autre date n'a encore de place pour # motards. | El {n} no hay salidas y ninguna otra fecha tiene sitio para # pilotos.
Nothing leaves on {n}, and no other date has seats left yet. | Am {n} startet keine Tour, und noch kein anderer Termin hat freie Plätze. | Aucun départ le {n}, et aucune autre date n'a encore de places. | El {n} no hay salidas y ninguna otra fecha tiene plazas.
No open dates right now. Tell us when you would like to ride and we will plan it with you. | Zurzeit keine offenen Termine. Sag uns, wann du fahren möchtest, und wir planen mit dir. | Aucune date ouverte pour l'instant. Dites-nous quand vous voulez partir et nous l'organisons avec vous. | Ahora no hay fechas abiertas. Dinos cuándo quieres viajar y lo planificamos contigo.
No open dates for # riders right now. Tell us when you would like to ride and we will plan it with you. | Zurzeit keine offenen Termine für # Fahrer. Sag uns, wann du fahren möchtest, und wir planen mit dir. | Aucune date ouverte pour # motards pour l'instant. Dites-nous quand vous voulez partir et nous l'organisons avec vous. | Ahora no hay fechas para # pilotos. Dinos cuándo quieres viajar y lo planificamos contigo.
If that's a surprise, message us and we will look into it. | Falls dich das überrascht, schreib uns und wir prüfen es. | Si cela vous surprend, écrivez-nous et nous vérifierons. | Si no lo esperabas, escríbenos y lo revisamos.
The payment window was blocked by your browser. Try again, or choose another way to pay. | Dein Browser hat das Zahlungsfenster blockiert. Versuche es erneut oder wähle eine andere Zahlungsart. | Votre navigateur a bloqué la fenêtre de paiement. Réessayez ou choisissez un autre moyen. | Tu navegador ha bloqueado la ventana de pago. Inténtalo de nuevo o elige otra forma de pago.
We haven't seen the payment yet. If you did pay, wait a minute and refresh this page. Please don't pay twice. | Wir haben die Zahlung noch nicht erhalten. Falls du bezahlt hast, warte eine Minute und lade die Seite neu. Bitte zahle nicht doppelt. | Nous n'avons pas encore reçu le paiement. Si vous avez payé, attendez une minute et actualisez la page. Ne payez pas deux fois. | Aún no hemos recibido el pago. Si ya pagaste, espera un minuto y recarga la página. No pagues dos veces.
Online payment isn't available for this booking right now. Please message us to pay. | Onlinezahlung ist für diese Buchung gerade nicht möglich. Bitte schreib uns. | Le paiement en ligne n'est pas disponible pour cette réservation. Écrivez-nous pour payer. | El pago en línea no está disponible para esta reserva. Escríbenos para pagar.
We couldn't reach the server, and nothing was charged. Check your connection and try again. | Der Server war nicht erreichbar, es wurde nichts abgebucht. Prüfe deine Verbindung und versuche es erneut. | Le serveur ne répond pas, rien n'a été débité. Vérifiez votre connexion et réessayez. | No hemos podido conectar y no se ha cobrado nada. Revisa tu conexión e inténtalo de nuevo.
We couldn't send your enquiry. Check your connection and try again, or message us on WhatsApp. | Deine Anfrage konnte nicht gesendet werden. Prüfe deine Verbindung oder schreib uns auf WhatsApp. | Votre demande n'a pas pu être envoyée. Vérifiez votre connexion ou écrivez-nous sur WhatsApp. | No hemos podido enviar tu consulta. Revisa tu conexión o escríbenos por WhatsApp.
How much to pay now | Jetzt zu zahlender Betrag | Montant à payer maintenant | Cuánto pagar ahora
Pay with | Zahlen mit | Payer avec | Pagar con
Ride the Himalaya with us | Durch den Himalaya mit uns | L'Himalaya à moto avec nous | Recorre el Himalaya con nosotros
Every road mapped. Every pass ridden. | Jede Straße erfasst. Jeder Pass gefahren. | Chaque route tracée. Chaque col franchi. | Cada carretera trazada. Cada puerto recorrido.
Guided Royal Enfield tours to Umling La, the highest motorable pass in the world, and across Ladakh, Spiti, Nepal and Bhutan. | Geführte Royal-Enfield-Touren zum Umling La, dem höchsten befahrbaren Pass der Welt, und durch Ladakh, Spiti, Nepal und Bhutan. | Circuits guidés en Royal Enfield jusqu'à l'Umling La, le plus haut col carrossable du monde, et à travers le Ladakh, le Spiti, le Népal et le Bhoutan. | Rutas guiadas en Royal Enfield al Umling La, el puerto transitable más alto del mundo, y por Ladakh, Spiti, Nepal y Bután.
Departs | Abfahrt | Départ | Salida
Dates, seats and prices on this preview are sample data. | Termine, Plätze und Preise in dieser Vorschau sind Beispiele. | Les dates, places et prix de cet aperçu sont des exemples. | Las fechas, plazas y precios de esta vista previa son de ejemplo.
Gravel, river crossings and roads that stop being roads. For riders who like it rough. | Schotter, Flussdurchfahrten und Straßen, die keine mehr sind. Für alle, die es rau mögen. | Gravier, gués et routes qui n'en sont plus. Pour ceux qui aiment quand ça secoue. | Grava, vados y carreteras que dejan de serlo. Para quienes lo prefieren duro.
Mostly smooth roads, long days in the saddle and plenty to see from the bike. | Meist glatte Straßen, lange Tage im Sattel und viel zu sehen. | Des routes surtout lisses, de longues journées en selle et beaucoup à voir. | Carreteras casi siempre buenas, días largos en moto y mucho que ver.
Passes above 14,000 ft in Ladakh, Zanskar, Spiti and Mustang. | Pässe über 14.000 ft in Ladakh, Zanskar, Spiti und Mustang. | Des cols à plus de 14 000 ft au Ladakh, au Zanskar, au Spiti et au Mustang. | Puertos de más de 14.000 ft en Ladakh, Zanskar, Spiti y Mustang.
Warm sunshine in India while the UK is cold and grey. | Warme Sonne in Indien, während es in Europa kalt und grau ist. | Le soleil de l'Inde pendant que l'Europe est froide et grise. | Sol cálido en India mientras en Europa hace frío.
Ride beyond India, into the mountain kingdoms of Nepal and Bhutan. | Über Indien hinaus in die Bergländer Nepal und Bhutan. | Au-delà de l'Inde, vers les pays de montagne du Népal et du Bhoutan. | Más allá de India, hacia las montañas de Nepal y Bután.
All tours and dates | Alle Touren und Termine | Tous les circuits et dates | Todas las rutas y fechas
The people who ride with you | Die Menschen, die mit dir fahren | Ceux qui roulent avec vous | Quienes viajan contigo
Riders say it best | Fahrer sagen es am besten | Les motards en parlent le mieux | Lo dicen los moteros
Our partners | Unsere Partner | Nos partenaires | Nuestros socios
Your road is waiting | Deine Straße wartet | Votre route vous attend | Tu carretera te espera
Pick a departure or ask for your own dates. Our team in India and the UK will plan it with you. | Wähle einen Termin oder frag nach deinen eigenen. Unser Team in Indien und Großbritannien plant mit dir. | Choisissez un départ ou proposez vos dates. Notre équipe en Inde et au Royaume-Uni prépare tout avec vous. | Elige una salida o propón tus fechas. Nuestro equipo en India y Reino Unido lo planifica contigo.
Choose a rider | Fahrer auswählen | Choisir un motard | Elige un motero
Find your ride | Finde deine Tour | Trouvez votre circuit | Encuentra tu ruta
km, up to | km, bis | km, jusqu'à | km, hasta
Riders talk | Fahrer erzählen | Les motards racontent | Hablan los moteros
The crew | Die Crew | L'équipe | El equipo
Chat with the crew | Mit der Crew chatten | Discuter avec l'équipe | Habla con el equipo
Previous tours | Vorherige Touren | Circuits précédents | Rutas anteriores
Next tours | Nächste Touren | Circuits suivants | Rutas siguientes
Book this date | Diesen Termin buchen | Réserver cette date | Reservar esta fecha
Where we ride | Wo wir fahren | Où nous roulons | Dónde rodamos
Seven guided tours, from the high passes of Ladakh to the backwaters of Kerala. | Geführte Touren, von den hohen Pässen Ladakhs bis zu den Backwaters von Kerala. | Des circuits guidés, des hauts cols du Ladakh aux backwaters du Kerala. | Rutas guiadas, de los altos puertos de Ladakh a los canales de Kerala.
What riders say | Was Fahrer sagen | Ce que disent les motards | Qué dicen los moteros
Who you ride with | Mit wem du fährst | Avec qui vous roulez | Con quién viajas
A small team that has ridden these roads since 2013, in India and abroad. | Ein kleines Team, das diese Straßen seit 2013 fährt, in Indien und darüber hinaus. | Une petite équipe qui parcourt ces routes depuis 2013, en Inde et ailleurs. | Un equipo pequeño que recorre estas carreteras desde 2013, en India y fuera.
Tell us where you want to ride | Sag uns, wohin du fahren willst | Dites-nous où vous voulez rouler | Dinos adónde quieres ir
Ask us anything on WhatsApp | Frag uns alles auf WhatsApp | Posez vos questions sur WhatsApp | Pregúntanos por WhatsApp
Planning a ride? Ask us about dates, bikes or a custom tour. | Planst du eine Tour? Frag uns nach Terminen, Motorrädern oder deiner eigenen Route. | Un voyage en tête ? Demandez-nous les dates, les motos ou un circuit sur mesure. | ¿Planeas una ruta? Pregúntanos por fechas, motos o un viaje a medida.
Open chat options | Chat öffnen | Ouvrir le chat | Abrir el chat
# x Rider | # x Fahrer | # x Motard | # x Piloto
# x Pillion | # x Sozius | # x Passager | # x Pasajero
# x Support vehicle | # x Begleitfahrzeug | # x Véhicule d'assistance | # x Vehículo de apoyo
# x Single room | # x Einzelzimmer | # x Chambre individuelle | # x Habitación individual
Find the bike | Motorrad zeigen | Trouver la moto | Ver la moto
Near {} | In der Nähe von {} | Près de {} | Cerca de {}
On the road | Unterwegs | En route | En camino
Waiting for the first location | Wir warten auf den ersten Standort | En attente de la première position | Esperando la primera ubicación
The ride starts on {n} | Die Tour startet am {n} | Le circuit commence le {n} | La ruta empieza el {n}
Live tracking is off right now | Live-Tracking ist gerade aus | Le suivi en direct est désactivé pour le moment | El seguimiento está apagado ahora
This ride has finished | Diese Tour ist beendet | Ce circuit est terminé | Esta ruta ha terminado
The map will show the group as soon as the guide's phone sends its location. | Die Karte zeigt die Gruppe, sobald das Handy des Guides seinen Standort sendet. | La carte montrera le groupe dès que le téléphone du guide enverra sa position. | El mapa mostrará al grupo en cuanto el móvil del guía envíe su ubicación.
Come back to this same page then. Until that day you can look at the route. | Öffne dann wieder diese Seite. Bis dahin kannst du dir die Strecke ansehen. | Revenez alors sur cette page. D'ici là, vous pouvez regarder l'itinéraire. | Vuelve entonces a esta página. Hasta ese día puedes ver la ruta.
The team can switch it on during the tour. Message us if you need to reach the group. | Das Team kann es während der Tour einschalten. Schreib uns, wenn du die Gruppe erreichen musst. | L'équipe peut l'activer pendant le circuit. Écrivez-nous si vous devez joindre le groupe. | El equipo puede activarlo durante la ruta. Escríbenos si necesitas contactar con el grupo.
Everybody is back. Thank you for riding along. | Alle sind zurück. Danke fürs Mitfahren. | Tout le monde est rentré. Merci d'avoir suivi la route. | Ya han vuelto todos. Gracias por acompañarnos.
Updated just now | Gerade aktualisiert | Mis à jour à l'instant | Actualizado ahora mismo
Updated # minutes ago | Vor # Minuten aktualisiert | Mis à jour il y a # minutes | Actualizado hace # minutos
Updated 1 hour ago | Vor 1 Stunde aktualisiert | Mis à jour il y a 1 heure | Actualizado hace 1 hora
Updated # hours ago | Vor # Stunden aktualisiert | Mis à jour il y a # heures | Actualizado hace # horas
Updated 1 day ago | Vor 1 Tag aktualisiert | Mis à jour il y a 1 jour | Actualizado hace 1 día
Updated # days ago | Vor # Tagen aktualisiert | Mis à jour il y a # jours | Actualizado hace # días
The group may have stopped, or there is no phone signal on this part of the road. This is the last place we know. | Vielleicht macht die Gruppe Pause, oder es gibt hier kein Netz. Das ist der letzte bekannte Ort. | Le groupe s'est peut-être arrêté, ou il n'y a pas de réseau sur cette partie de la route. C'est le dernier endroit connu. | Puede que el grupo haya parado o que no haya cobertura en este tramo. Este es el último lugar conocido.
We cannot reach the server. The page keeps trying by itself. | Der Server ist nicht erreichbar. Die Seite versucht es von selbst weiter. | Serveur injoignable. La page réessaie toute seule. | No podemos conectar con el servidor. La página lo sigue intentando sola.
Distance today | Strecke heute | Distance du jour | Distancia de hoy
Tonight | Übernachtung | Ce soir | Esta noche
Latest day | Letzter Tag | Dernier jour | Último día
Ridden before | Davor gefahren | Déjà parcouru | Recorrido antes
Planned route | Geplante Strecke | Itinéraire prévu | Ruta prevista
Share on WhatsApp | Per WhatsApp teilen | Partager sur WhatsApp | Compartir por WhatsApp
Call the Royal Bikers team | Royal-Bikers-Team anrufen | Appeler l'équipe Royal Bikers | Llamar al equipo de Royal Bikers
See the full plan of this tour | Den ganzen Tourplan ansehen | Voir le programme complet du circuit | Ver el plan completo de la ruta
This is a sample. The bike on this map is not real. | Das ist ein Beispiel. Das Motorrad auf dieser Karte ist nicht echt. | Ceci est un exemple. La moto sur cette carte n'est pas réelle. | Esto es un ejemplo. La moto de este mapa no es real.
The map did not load. Check your connection and open this page again. | Die Karte wurde nicht geladen. Prüfe deine Verbindung und öffne die Seite noch einmal. | La carte ne s'est pas chargée. Vérifiez votre connexion et rouvrez la page. | El mapa no se ha cargado. Revisa tu conexión y vuelve a abrir la página.
Open the live map of your tour, then send its link to the people at home. They need no app and no login. | Öffne die Live-Karte deiner Tour und schick den Link nach Hause. Ohne App, ohne Login. | Ouvrez la carte en direct de votre circuit, puis envoyez le lien à vos proches. Sans appli ni compte. | Abre el mapa en directo de tu ruta y envía el enlace a los tuyos. Sin app ni registro.
Open the live map | Live-Karte öffnen | Ouvrir la carte en direct | Abrir el mapa en directo
Live map for your family | Live-Karte für deine Familie | Carte en direct pour vos proches | Mapa en directo para tu familia
This booking isn't paid or has been cancelled, so it has no live map. | Diese Buchung ist nicht bezahlt oder storniert, darum gibt es keine Live-Karte. | Cette réservation n'est pas payée ou a été annulée, elle n'a donc pas de carte en direct. | Esta reserva no está pagada o se ha cancelado, así que no tiene mapa en directo.
Your route, on your dates | Deine Route, deine Termine | Votre itinéraire, à vos dates | Tu ruta, en tus fechas
Which tour is right for me | Welche Tour passt zu mir | Quel circuit me convient | Qué ruta es para mí
Which tour is right for me? | Welche Tour passt zu mir? | Quel circuit me convient ? | ¿Qué ruta es para mí?
Plan a private ride | Private Tour planen | Organiser un circuit privé | Planear una ruta privada
Coming as a group, or on other dates? | Als Gruppe oder zu anderen Terminen? | En groupe, ou à d'autres dates ? | ¿Venís en grupo o en otras fechas?
Your group, your dates, your route | Deine Gruppe, deine Termine, deine Route | Votre groupe, vos dates, votre itinéraire | Tu grupo, tus fechas, tu ruta
Plan a private motorcycle tour in India, Nepal or Bhutan. Start from one of our rides or from a blank map. | Plane eine private Motorradtour in Indien, Nepal oder Bhutan. Beginne mit einer unserer Touren oder mit einer leeren Karte. | Organisez un circuit moto privé en Inde, au Népal ou au Bhoutan. Partez d'un de nos circuits ou d'une carte vierge. | Planea una ruta privada en moto por India, Nepal o Bután. Empieza con una de nuestras rutas o con un mapa en blanco.
How a private tour comes together | So entsteht eine private Tour | Comment se construit un circuit privé | Cómo se prepara una ruta privada
Tell us the ride you want | Sag uns, was du fahren willst | Dites-nous le circuit de vos rêves | Cuéntanos la ruta que quieres
Fill in what you know. Leave the rest blank and we will suggest it. | Trag ein, was du schon weißt. Den Rest lässt du leer, wir machen Vorschläge. | Indiquez ce que vous savez. Laissez le reste vide, nous ferons des propositions. | Rellena lo que sepas. Deja el resto en blanco y te haremos propuestas.
We send a route and a price | Wir schicken Route und Preis | Nous envoyons un itinéraire et un prix | Te enviamos una ruta y un precio
You get a day by day plan made for your group, your dates and your pace. | Du bekommst einen Plan Tag für Tag, passend zu Gruppe, Terminen und Tempo. | Vous recevez un programme jour par jour, adapté à votre groupe, vos dates et votre rythme. | Recibes un plan día a día hecho para tu grupo, tus fechas y tu ritmo.
Change it until it fits | Ändere, bis alles passt | Modifiez jusqu'à ce que tout convienne | Cámbiala hasta que encaje
Add a rest day, drop a pass or pick another hotel. You book when you are happy with it. | Ruhetag dazu, Pass weglassen oder anderes Hotel: Du buchst, wenn du zufrieden bist. | Ajoutez un jour de repos, retirez un col ou changez d'hôtel. Vous réservez quand tout vous plaît. | Añade un día de descanso, quita un puerto o cambia de hotel. Reservas cuando te guste.
Not sure where to ride? Compare our tours | Noch unsicher, wohin? Touren vergleichen | Vous hésitez ? Comparez nos circuits | ¿No sabes adónde ir? Compara nuestras rutas
Start from one of our tours | Beginne mit einer unserer Touren | Partez d'un de nos circuits | Empieza con una de nuestras rutas
Pick one and change what you like, or skip this and choose the places yourself. | Wähle eine und ändere, was du willst, oder such dir die Orte selbst aus. | Choisissez-en un et modifiez-le, ou passez cette étape et choisissez vous-même les lieux. | Elige una y cambia lo que quieras, o sáltate esto y elige tú los lugares.
Where do you want to ride? | Wo möchtest du fahren? | Où voulez-vous rouler ? | ¿Dónde quieres rodar?
When, and for how long? | Wann und wie lange? | Quand, et combien de temps ? | ¿Cuándo y cuánto tiempo?
Up to 7 days | Bis 7 Tage | Jusqu'à 7 jours | Hasta 7 días
8 to 10 days | 8 bis 10 Tage | 8 à 10 jours | De 8 a 10 días
11 to 14 days | 11 bis 14 Tage | 11 à 14 jours | De 11 a 14 días
15 days or more | 15 Tage oder mehr | 15 jours ou plus | 15 días o más
Pillions and passengers | Sozius und Mitfahrer | Passagers moto et voiture | Acompañantes
How will you travel? Choose all that apply | Womit reist ihr? Mehrere möglich | Comment voyagerez-vous ? Plusieurs choix possibles | ¿Cómo viajaréis? Puedes elegir varias
Motorcycle | Motorrad | Moto | Moto
SUV | SUV | SUV | SUV
Tempo | Kleinbus | Minibus | Minibús
Where would you like to sleep? | Wie möchtest du übernachten? | Où souhaitez-vous dormir ? | ¿Dónde te gustaría dormir?
Simple and local | Einfach und landestypisch | Simple et local | Sencillo y local
Comfortable hotels | Komfortable Hotels | Hôtels confortables | Hoteles cómodos
The best available | Das Beste vor Ort | Le meilleur sur place | Lo mejor disponible
How do we reach you? | Wie erreichen wir dich? | Comment vous joindre ? | ¿Cómo te contactamos?
What would make this ride yours? | Was macht diese Tour zu deiner? | Qu'est-ce qui en ferait votre circuit ? | ¿Qué haría tuya esta ruta?
Riding experience, places you must see, a birthday on the road... | Fahrerfahrung, Wunschorte, ein Geburtstag unterwegs ... | Expérience de conduite, lieux à voir, un anniversaire en route... | Experiencia, lugares que quieres ver, un cumpleaños en ruta...
Your ride so far | Deine Tour bisher | Votre circuit pour l'instant | Tu ruta hasta ahora
Open to ideas | Offen für Ideen | Ouvert aux idées | Abierto a ideas
Not decided | Noch offen | À décider | Sin decidir
Based on | Basis | Sur la base de | Basada en
Passengers | Mitfahrer | Passagers | Acompañantes
Send my plan | Plan absenden | Envoyer mon projet | Enviar mi plan
This is a question, not a booking. Nothing to pay. | Das ist eine Anfrage, keine Buchung. Du zahlst nichts. | C'est une demande, pas une réservation. Rien à payer. | Es una consulta, no una reserva. No hay nada que pagar.
Your plan has reached the Royal Bikers team. We will come back to you by email, or on WhatsApp if you added your number. | Dein Plan ist beim Royal-Bikers-Team. Wir melden uns per E-Mail oder per WhatsApp, wenn du deine Nummer angegeben hast. | Votre projet est arrivé chez Royal Bikers. Nous vous répondrons par e-mail, ou sur WhatsApp si vous avez laissé votre numéro. | Tu plan ha llegado al equipo de Royal Bikers. Te responderemos por correo, o por WhatsApp si dejaste tu número.
See our tours | Unsere Touren ansehen | Voir nos circuits | Ver nuestras rutas
One less | Einer weniger | Un de moins | Uno menos
Which motorcycle tour is right for me? | Welche Motorradtour passt zu mir? | Quel circuit moto me convient ? | ¿Qué ruta en moto es para mí?
Answer what you can. The best matches appear as you choose. | Beantworte, was du kannst. Passende Touren erscheinen sofort. | Répondez à ce que vous pouvez. Les meilleurs choix s'affichent aussitôt. | Responde lo que puedas. Las mejores opciones aparecen al momento.
When do you want to ride? | Wann möchtest du fahren? | Quand voulez-vous rouler ? | ¿Cuándo quieres rodar?
How do you ride? | Wie fährst du? | Comment roulez-vous ? | ¿Cómo conduces?
I ride on tarmac | Ich fahre auf Asphalt | Je roule sur route | Conduzco por asfalto
I have ridden some gravel | Etwas Schotter kenne ich | J'ai déjà roulé sur piste | He rodado algo por grava
Rough tracks are fine | Raue Pisten sind kein Problem | Les pistes difficiles me vont | Las pistas duras me van bien
What do you want around you? | Welche Landschaft möchtest du? | Quel décor voulez-vous ? | ¿Qué paisaje quieres?
High mountains | Hohe Berge | Haute montagne | Alta montaña
Warm and low | Warm und flacher | Chaud et peu élevé | Cálido y de poca altitud
How long can you stay? | Wie lange hast du Zeit? | Combien de temps avez-vous ? | ¿Cuánto tiempo tienes?
Up to 10 nights | Bis 10 Nächte | Jusqu'à 10 nuits | Hasta 10 noches
11 nights or more | 11 Nächte oder mehr | 11 nuits ou plus | 11 noches o más
The closest we have | Das kommt am nächsten | Ce qui s'en rapproche le plus | Lo más parecido
Your best matches | Das passt am besten | Vos meilleurs choix | Tus mejores opciones
Start again | Neu beginnen | Recommencer | Empezar de nuevo
Nothing with that scenery is in season then, so these are the rides that run in your month. | In dieser Landschaft ist dann keine Saison. Diese Touren fahren in deinem Monat. | Rien n'est de saison dans ce décor à cette période. Voici les circuits de votre mois. | En ese paisaje no hay temporada entonces. Estas son las rutas de tu mes.
No tour at your level is in season that month, so check the best months on these. | In diesem Monat hat keine Tour auf deinem Niveau Saison. Schau bei diesen auf die besten Monate. | Aucun circuit de votre niveau n'est de saison ce mois-là. Regardez les meilleurs mois de ceux-ci. | Ese mes no hay ninguna ruta de tu nivel en temporada. Mira los mejores meses de estas.
All our tours side by side | Alle Touren im Vergleich | Tous nos circuits côte à côte | Todas nuestras rutas, comparadas
Expert | Experte | Expert | Experto
Roads | Straßen | Routes | Carreteras
Price per rider | Preis pro Fahrer | Prix par motard | Precio por piloto
Quick answers | Kurz beantwortet | Réponses rapides | Respuestas rápidas
Which tours are easiest for a first trip? | Welche Touren sind für den Anfang am leichtesten? | Quels circuits sont les plus faciles pour débuter ? | ¿Qué rutas son más fáciles para empezar?
Which tours cross the highest passes? | Welche Touren führen über die höchsten Pässe? | Quels circuits passent les plus hauts cols ? | ¿Qué rutas cruzan los puertos más altos?
Where can I ride in December and January? | Wo kann ich im Dezember und Januar fahren? | Où rouler en décembre et janvier ? | ¿Dónde puedo rodar en diciembre y enero?
Which tours are the shortest? | Welche Touren sind am kürzesten? | Quels circuits sont les plus courts ? | ¿Qué rutas son las más cortas?
What if none of these fits? | Und wenn keine davon passt? | Et si rien ne convient ? | ¿Y si ninguna encaja?
We also run private tours on your own dates and route. | Wir fahren auch private Touren zu deinen Terminen und auf deiner Route. | Nous organisons aussi des circuits privés, à vos dates et sur votre itinéraire. | También hacemos rutas privadas en tus fechas y por donde quieras.
This page didn't load | Diese Seite wurde nicht geladen | Cette page ne s'est pas chargée | Esta página no se ha cargado
Check your connection and try again. If it keeps happening, message us on WhatsApp. | Prüfe deine Verbindung und versuch es noch einmal. Wenn es weiter passiert, schreib uns auf WhatsApp. | Vérifiez votre connexion et réessayez. Si cela continue, écrivez-nous sur WhatsApp. | Revisa tu conexión e inténtalo de nuevo. Si sigue pasando, escríbenos por WhatsApp.
Try again | Noch einmal versuchen | Réessayer | Intentar de nuevo
`;

const COLUMN: Record<Foreign, number> = { de: 1, fr: 2, es: 3 };
export function uiWords(lang: Foreign): Dict {
  return Object.fromEntries(
    TABLE.trim()
      .split("\n")
      .map((l) => l.split(" | "))
      .map((row) => [row[0], row[COLUMN[lang]]]),
  );
}
