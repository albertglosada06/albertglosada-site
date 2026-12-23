/* What each tile's page says. Prototype only: if this goes live the texts move to Notion, like the rest of the site.
   type = index in relief.js. colours = the swatches on Escofet's page for that tile, as linear albedo.
   sources = where the facts come from. "Made by" is the maker, never the author of the drawing. */
(function () {
  "use strict";
  var PEARL = ["Pearl grey", [.40, .395, .385]], ANTH = ["Anthracite grey", [.125, .125, .127]], RED = ["Red", [.32, .125, .092]], MOSS = ["Moss green", [.235, .29, .258]], COCOA = ["Cocoa brown", [.2, .135, .096]];
  var ESPARZA = ["Danae Esparza, thesis on Barcelona's paving (UB)", "https://diposit.ub.edu/dspace/bitstream/2445/14802/1/TreballFinal_DanaeEsparzaLozano_001.pdf"];
  var E = "https://www.escofet.com/en/";
  function old(t) { t.year = "1907"; t.place = "Eixample"; t.design = "Author unknown"; t.maker = "Escofet, for the 1907 contract"; t.size = "20 × 20 × 4 cm"; t.drawn = t.drawn || "Old Escofet catalogue, model " + t.model; t.sources = W1907.concat(t.more || []); return t; }
  // Photographs: [file, width, height, what it shows, author, licence, where it comes from].
  // The files are NOT in this repository: Escofet's are theirs and need permission before this goes public. build.py takes their folder.
  var W = "https://commons.wikimedia.org/wiki/File:", BY4 = "CC BY-SA 4.0";
  var FOUR = ["four-1", 960, 957, "Four of the 1907 tiles together, Aribau with Diputació, 2021", "Jordiventura96", "CC0", W + "4_panots_diferents_en_una_vorera_de_l%27Eixample_de_Barcelona.jpg"];
  var PHOTOS = {
    flower: [["flower-1", 960, 946, "One tile, 2015", "Canaan", BY4, W + "Flor_de_Barcelona.JPG"], ["flower-2", 960, 720, "Flower and four squares on the same pavement, 2010", "Slastic", "public domain", W + "Paviment_barceloni.jpg"]],
    circles: [FOUR], rings: [FOUR],
    skull: [["skull-1", 960, 720, "Skulls in the pavement, 2015", "Canaan", BY4, W + "Panot_rombe.JPG"]],
    squares: [["squares-1", 960, 720, "Four squares, 2015", "Canaan", BY4, W + "4_pastillas.JPG"]],
    gaudi: [["gaudi-1", 640, 960, "Passeig de Gràcia", "Anna Pericas", "Escofet", E + "stories/the-true-story-of-gaudis-panot/"], ["gaudi-2", 640, 960, "In front of Casa Batlló", "", "Escofet", E + "producto/gaudi-en/"], ["gaudi-3", 960, 720, "Passeig de Gràcia, near Casa Batlló", "Fabio Alessandro Locati", "CC BY-SA 3.0", W + "Fale_-_Spain_-_Barcelona_-_46.jpg"]],
    striped: [["striped-1", 960, 649, "The grooved band at a crossing, Avinguda Diagonal", "", "Escofet", E + "producto/diagonal-en/"]],
    poblenou: [["poblenou-1", 640, 960, "In the sun", "", "Escofet", E + "producto/poblenou-en/"], ["poblenou-2", 640, 960, "Under cover", "", "Escofet", E + "producto/poblenou-en/"]],
    diagonal: [["diagonal-1", 640, 875, "Avinguda Diagonal", "", "Escofet", E + "producto/diagonal-en/"], ["diagonal-2", 640, 875, "Under the plane trees", "", "Escofet", E + "producto/diagonal-en/"], ["diagonal-3", 960, 720, "Avinguda Diagonal, 2015", "Canaan", BY4, W + "Pavim_Diagonal.JPG"]]
  };
  var W1907 = [ESPARZA, ["betevé, El panot, paviment icònic de Barcelona", "https://beteve.cat/va-passar-aqui/panot-paviment-iconic-barcelona/"]];
  var MUD = ["El Nacional, La veritable història dels panots", "https://www.elnacional.cat/ca/societat/veritable-historia-panots-barcelona_595451_102.html"];
  var LETTER = ["betevé, El panot de flor, l'aposta de l'Ajuntament per a la ciutat (2014)", "https://beteve.cat/societat/el-panot-de-flor-laposta-de-lajuntament-per-a-la-ciutat/"], SECRET = ["Barcelona Secreta, Panot B", "https://barcelonasecreta.com/panot-b/"];
  var STUDY = ["Els panots de Barcelona, research paper (2014)", "https://www.edubcn.cat/rcs_gene/treballs_recerca/2014-2015-09-2-TR_baixa.pdf"];
  // The thread of the whole piece (Albert, 23 Dec): each tile answers something the city needed at the time. The five of 1907 share one story, told in turns.
  window.TILES = [
    old({ id: "flower", type: 0, name: "Flower", model: 561, lead: "The city was full of mud and needed a pavement. This one became its emblem.",
      text: ["The streets of the Eixample had no proper paving, and when it rained they turned to mud. In 1903 a satirical weekly called Barcelona the city of mud.",
        "In 1907 the city chose five drawings to pave them, all on tiles 20 cm wide. The flower was one of the five, and Carrer de Fontanella was the first street laid with it, in 1908."],
      who: ["Nobody knows who drew it", "It is often credited to Josep Puig i Cadafalch, because the entrance of his Casa Amatller has a similar flower carved in stone. No document proves it."],
      note: "That mud left a nickname. People from Barcelona are still called can fanga, the house of mud.",
      see: "All over the Eixample", drawn: "Photograph of new tiles, checked against the old Escofet catalogue, model 561", more: [MUD] }),
    old({ id: "circles", type: 1, name: "Four circles", model: 562, lead: "The pavement changed from door to door. The city needed one that did not.",
      text: ["Until then each owner paved the stretch in front of their own building, in their own way.",
        "The tender of 1907 asked for 10,000 m² of tiles of one size, 20 cm a side and 4 cm thick, with five drawings to lay. This is one of them, with a ring in each quarter."],
      note: "In 2021 the city paid about nine euros for a square metre of panots. That is 36 cents a tile.",
      see: "A few old stretches of the Eixample", more: [MUD] }),
    old({ id: "skull", type: 2, name: "Skull", model: 563, lead: "Four rings and a star. People saw a skull in it.",
      text: ["The city had started with eighteen drawings, each meant for a street or a square. The tile makers objected, and in 1907 the list came down to five. This is one of those that stayed.",
        "The old catalogue only gave it a number. The street called it calavera, the skull. It is no longer made, so every one you find is an old one."],
      note: "Not every drawing takes hold. For the year 2000 the city made a tile with a letter B. It was hard to look after, and it stayed on a stretch of Carrer de Ganduxer.",
      see: "A few old stretches of the Eixample", more: [LETTER, SECRET] }),
    old({ id: "rings", type: 3, name: "Rings", model: 564, lead: "Three circles, one inside the other.",
      text: ["Eight bidders wanted to make the new pavement. On 16 May 1907 Ramón Escobar won the contract for 42,000 pesetas, and it soon passed to Escofet, who made the tiles.",
        "Like the skull, this one is no longer made."],
      note: "In 1895 Escofet asked the city to pave with its tiles, and the city said no. Twelve years later it was making the ones for the Eixample.",
      see: "A few old stretches of the Eixample", more: [MUD] }),
    old({ id: "squares", type: 4, name: "Four squares", model: 565, lead: "The quietest of the five, and the one the city kept using.",
      text: ["Of the five drawings of 1907, only this one and the flower are still laid today.", "People call it the chocolate bar. In 2014 it covered more of Barcelona than any other tile."],
      note: "Panots of every kind cover some five million square metres of Barcelona. At 25 to the square metre, that makes about 125 million tiles.",
      see: "Almost any street" }),
    { id: "gaudi", type: 7, name: "Gaudí", year: "1904", place: "Passeig de Gràcia", lead: "A starfish, an ammonite and a sargassum, a third of each on every tile.",
      text: ["Gaudí drew it for the floors of Casa Batlló. The design was so complex that production ran late, and the tiles ended up in the service rooms of Casa Milà, on the same avenue.",
        "No tile shows a whole creature. You need seven of them together to see all three.",
        "It went out to the street in the 1970s, on Passeig de Gràcia, larger than the original, and many pieces broke. The one there today dates from 1997. It is smaller and thicker, with the relief turned inside out so that it wears better."],
      who: ["Antoni Gaudí, 1852–1926", "The architect of the Sagrada Família, Casa Batlló and Casa Milà. He took his forms from nature, and here he put the sea on the floor. He drew the tile, and Escofet made it then and still makes it today."], award: "Delta de Oro, 1961",
      note: "Look for the small red pieces set into the pavement. They mark the Barcelona Modernisme Route, which passes Gaudí’s houses.",
      design: "Antoni Gaudí", maker: "Escofet", size: "28.9 × 25 × 4.65 cm", weight: "4.8 kg", see: "Passeig de Gràcia, Casa Milà", drawn: "Escofet's plan of the tile", colours: [MOSS, PEARL, ANTH, RED], sheet: "https://www.escofet.com/wp-content/uploads/2025/02/PANOT-GAUDI_2D.pdf",
      sources: [["La Pedrera, The floors", "https://www.lapedrera.com/en/blog/floors-la-pedrera"], ["Museu Nacional d'Art de Catalunya, Pavement for Casa Milà", "https://www.museunacional.cat/en/node/151460"], STUDY, ["Escofet, Gaudí", E + "producto/gaudi-en/"], ["Escofet, The true story of Gaudí's panot", E + "stories/the-true-story-of-gaudis-panot/"], ["Ruta del Modernisme de Barcelona", "https://rutadelmodernisme.com/modernisme-route/"]] },
    { id: "striped", type: 5, name: "Striped", year: "Undated", place: "Pedestrian crossings", lead: "A pavement that you read with your feet.",
      text: ["In the late 1970s Barcelona began to mark its crossings for people who cannot see them, with a tile of raised dots, often pink.",
        "The grooved tile came later. Its channels can be felt underfoot or with a cane, and they lead to the crossing. The sources used here say neither who drew it nor when it was first laid."],
      design: "Author unknown", maker: "Several makers", size: "20 × 20 cm", see: "At pedestrian crossings", drawn: "Photograph of Avinguda Diagonal, so its proportions are approximate",
      sources: [["Barcelofília, Panots rosats d'orientació d'invidents", "http://barcelofilia.blogspot.com/2014/03/panots-rosats-dorientacio-dinvidents.html"], STUDY, ["Escofet, Diagonal (photographs)", E + "producto/diagonal-en/"]] },
    { id: "poblenou", type: 8, name: "Poblenou", year: "2013", place: "Glòries", lead: "A hexagon drawn a little wrong, on purpose.",
      text: ["It was made for the pavement around the Glòries shopping centre, at the edge of Poblenou, as an answer to Gaudí's tile a century later.",
        "Mariscal bent the hexagon in the middle and tied it to the edge with grooves that drain the water. Laid in any direction, the joints and the drawing get mixed up."],
      who: ["Javier Mariscal, 1950", "Designer and illustrator, born in Valencia and living in Barcelona since 1970. He also drew Cobi, the mascot of the 1992 Olympic Games."],
      design: "Javier Mariscal", maker: "Escofet", size: "28.9 × 25 × 4.5 cm", weight: "4.8 kg", see: "Glòries shopping centre", drawn: "Escofet's plan of the tile", colours: [PEARL, ANTH, COCOA, RED], sheet: "https://www.escofet.com/wp-content/uploads/2025/02/PANOT-POBLENOU_2D.pdf",
      sources: [["Escofet, Poblenou", E + "producto/poblenou-en/"], ["Wikipedia, Javier Mariscal", "https://en.wikipedia.org/wiki/Javier_Mariscal"]] },
    { id: "diagonal", type: 6, name: "Diagonal", year: "2014", place: "Avinguda Diagonal", lead: "The shadow of a plane tree leaf, in straight lines.",
      text: ["The Diagonal had become a road for crossing the city by car. The reform widened its pavements for people on foot and kept most of its plane trees, and this tile was drawn for it.",
        "The architects scanned a leaf from the street and worked from its geometry. Four tiles make a leaf, two millimetres higher than the rest, and it also works if you lay them in any direction."],
      who: ["Terradas Arquitectes", "The studio of the brothers Robert and Esteve Terradas, in Barcelona. They also designed CosmoCaixa, the city's science museum."],
      design: "Terradas Arquitectes", maker: "Escofet", size: "20 × 20 × 4 cm", weight: "3.5 kg", see: "Avinguda Diagonal", drawn: "Escofet's plan of the tile", colours: [MOSS], sheet: "https://www.escofet.com/wp-content/uploads/2025/02/PANOT-DIAGONAL_2D.pdf",
      sources: [["Ajuntament de Barcelona, El nou panot Diagonal (2014)", "https://ajuntament.barcelona.cat/premsa/2014/10/09/comenca-la-instal%C2%B7lacio-del-nou-panot-diagonal-un-paviment-innovador-en-estetica-i-funcionalitat/"], ["betevé, La Diagonal ja llueix els primers panots propis", "https://beteve.cat/societat/la-diagonal-lluira-un-panot-propi-que-recrea-la-fulla-del-platan/"], ["La Casa de la Arquitectura, Terradas Arquitectes", "https://lacasadelaarquitectura.es/recurso/terradas-arquitectes-estudio/1584f43c-63e0-4952-99ad-f302451098cb"], ["Escofet, Diagonal", E + "producto/diagonal-en/"]] }
  ];
  // The timeline of the cover: when, what the city needed, the tiles that answered it, and the years until the next one, which open the gap between them
  window.LINE = [
    ["1904", "A floor for Casa Batlló", ["gaudi"], 3],
    ["1907", "A pavement for the Eixample", ["flower", "skull", "circles", "rings", "squares"], 68],
    ["1970s", "Crossings for blind people", ["striped"], 38],
    ["2013", "An answer to Gaudí", ["poblenou"], 1],
    ["2014", "The Diagonal, back on foot", ["diagonal"], 0]
  ];
  window.TILES.forEach(function (t) { t.photos = PHOTOS[t.id] || []; });
  window.TINT = { old: [.285, .277, .26], pearl: PEARL[1] };
})();
