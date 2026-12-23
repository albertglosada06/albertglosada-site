/* What each tile's page says. Prototype only: if this goes live the texts move to Notion, like the rest of the site.
   type = index in relief.js. colours = the swatches on Escofet's page for that tile, as linear albedo.
   sources = where the facts come from. "Made by" is the maker, never the author of the drawing. */
(function () {
  "use strict";
  var PEARL = ["Pearl grey", [.40, .395, .385]], ANTH = ["Anthracite grey", [.125, .125, .127]], RED = ["Red", [.32, .125, .092]], MOSS = ["Moss green", [.235, .29, .258]], COCOA = ["Cocoa brown", [.2, .135, .096]];
  var ESPARZA = ["Danae Esparza, thesis on Barcelona's paving (UB)", "https://diposit.ub.edu/dspace/bitstream/2445/14802/1/TreballFinal_DanaeEsparzaLozano_001.pdf"];
  var E = "https://www.escofet.com/en/";
  function old(t) { t.year = "1907"; t.place = "Eixample"; t.design = "Author unknown"; t.maker = "Escofet, who took on the 1907 contract"; t.size = "20 × 20 × 4 cm"; t.drawn = t.drawn || "Old Escofet catalogue, model " + t.model; t.sources = [ESPARZA]; return t; }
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
  window.TILES = [
    old({ id: "flower", type: 0, name: "Flower", model: 561, lead: "Four petals around a ring. It became the emblem of the city.",
      text: ["In 1907 Barcelona chose five drawings to pave the Eixample, whose streets were so muddy that people called the city Can Fanga, the house of mud. The flower was one of the five.",
        "It is often credited to Puig i Cadafalch, because the entrance of his Casa Amatller has a similar flower carved in stone. No document proves it."],
      see: "All over the Eixample", drawn: "Photograph of new tiles, checked against the old Escofet catalogue, model 561" }),
    old({ id: "circles", type: 1, name: "Four circles", model: 562, lead: "A ring in each quarter of the tile.",
      text: ["One of the five drawings of the 1907 tender: square tiles, 20 cm a side and 4 cm thick, for 10,000 m² of pavement.",
        "Until then each owner paved the stretch in front of their own building, so the pavement changed from door to door."],
      see: "A few old stretches of the Eixample" }),
    old({ id: "skull", type: 2, name: "Skull", model: 563, lead: "Four rings and a star. People saw a skull in it.",
      text: ["One of the five drawings of 1907, known as the calavera, the skull. The old catalogue only gave it a number.", "It is no longer made, so every one you find on the street is an old one."],
      see: "A few old stretches of the Eixample" }),
    old({ id: "rings", type: 3, name: "Rings", model: 564, lead: "Three circles, one inside the other.",
      text: ["One of the five drawings of 1907. Three grooves with the same centre, on an otherwise flat tile.", "Like the skull, it is no longer made."],
      see: "A few old stretches of the Eixample" }),
    old({ id: "squares", type: 4, name: "Four squares", model: 565, lead: "The chocolate bar. The one you step on most.",
      text: ["The quietest of the five drawings of 1907 is the one that covers the most ground: in 2014 it paved more of the city than any other.", "Only this one and the flower are still laid today."],
      see: "Almost any street" }),
    { id: "gaudi", type: 7, name: "Gaudí", year: "1904", place: "Passeig de Gràcia", lead: "A starfish, an ammonite and a sargassum, a third of each on every tile.",
      text: ["Gaudí drew it for the floors of Casa Batlló. The design was so complex that production ran late, and the tiles ended up in the service rooms of Casa Milà, on the same avenue.",
        "No tile shows a whole creature. You need seven of them together to see all three.",
        "In 1997 the city paved Passeig de Gràcia with it, in his honour, and turned the relief inside out so that it would wear better. What was a floor for service rooms is now the pavement of the avenue."],
      who: ["Antoni Gaudí, 1852–1926", "The architect of the Sagrada Família, Casa Batlló and Casa Milà. He took his forms from nature, and here he put the sea on the floor. He drew the tile, and Escofet made it then and still makes it today."], award: "Delta de Oro, 1961",
      design: "Antoni Gaudí", maker: "Escofet", size: "28.9 × 25 × 4.65 cm", weight: "4.8 kg", see: "Passeig de Gràcia, Casa Milà", drawn: "Escofet's plan of the tile", colours: [MOSS, PEARL, ANTH, RED], sheet: "https://www.escofet.com/wp-content/uploads/2025/02/PANOT-GAUDI_2D.pdf",
      sources: [["La Pedrera, The floors", "https://www.lapedrera.com/en/blog/floors-la-pedrera"], ["Museu Nacional d'Art de Catalunya, Pavement for Casa Milà", "https://www.museunacional.cat/en/node/151460"], ["Escofet, Gaudí", E + "producto/gaudi-en/"], ["Escofet, The true story of Gaudí's panot", E + "stories/the-true-story-of-gaudis-panot/"]] },
    { id: "striped", type: 5, name: "Striped", year: "Undated", place: "Pedestrian crossings", lead: "Four grooves that you read with your feet.",
      text: ["It marks where to cross. Blind people find the crossing by the change underfoot, or with a cane.", "The sources used here name neither its author nor the year it was first laid."],
      design: "Author unknown", maker: "Several makers", size: "20 × 20 cm", see: "At pedestrian crossings", drawn: "Photograph of Avinguda Diagonal, so its proportions are approximate", sources: [["Escofet, Diagonal (photographs)", E + "producto/diagonal-en/"]] },
    { id: "poblenou", type: 8, name: "Poblenou", year: "2013", place: "Glòries", lead: "A hexagon drawn a little wrong, on purpose.",
      text: ["Mariscal bent the hexagon in the middle and tied it to the edge with grooves that drain the water. Laid in any direction, the joints and the drawing get mixed up.", "It was made for the pavement around the Glòries shopping centre, at the edge of Poblenou, as an answer to Gaudí's tile."],
      design: "Javier Mariscal", maker: "Escofet", size: "28.9 × 25 × 4.5 cm", weight: "4.8 kg", see: "Glòries shopping centre", drawn: "Escofet's plan of the tile", colours: [PEARL, ANTH, COCOA, RED], sheet: "https://www.escofet.com/wp-content/uploads/2025/02/PANOT-POBLENOU_2D.pdf",
      sources: [["Escofet, Poblenou", E + "producto/poblenou-en/"]] },
    { id: "diagonal", type: 6, name: "Diagonal", year: "2015", place: "Avinguda Diagonal", lead: "The shadow of a plane tree leaf, in straight lines.",
      text: ["Four tiles make a leaf, and it also works if you lay them in any direction. The leaf is rough and sits two millimetres lower than the rest.", "It was drawn for the new Avinguda Diagonal, which is lined with plane trees."],
      design: "Terrades Arquitectes", maker: "Escofet", size: "20 × 20 × 4 cm", weight: "3.5 kg", see: "Avinguda Diagonal", drawn: "Escofet's plan of the tile", colours: [MOSS], sheet: "https://www.escofet.com/wp-content/uploads/2025/02/PANOT-DIAGONAL_2D.pdf",
      sources: [["Escofet, Diagonal", E + "producto/diagonal-en/"]] }
  ];
  window.TILES.forEach(function (t) { t.photos = PHOTOS[t.id] || []; });
  window.TINT = { old: [.285, .277, .26], pearl: PEARL[1] };
})();
