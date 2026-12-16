const whiskyNotes = {
  "vainilla": "Vainilla",
  "cebada": "Cebada",
  "miel": "Miel",
  "frambuesa": "Frambuesa",
  "chocolate-amargo": "Chocolate amargo",
  "pasa": "Pasas",
  "platano": "Plátano",
  "zarzamora": "Zarzamora",
  "nuez": "Nuez",
  "chabacano": "Chabacano",
  "avellana": "Avellana",
  "pera": "Pera",
  "pina": "Piña",
  "canela": "Canela",
  "caramelo": "Caramelo",
  "manzana-verde": "Manzana verde",
  "roble-tostado": "Roble tostado",
  "naranja": "Naranja",
  "limon": "Limón amarillo",
  "almendra": "Almendra",
  "turba": "Turba",
  "carbon-vegetal": "Humo de carbón",
  "sal-marina": "Sal marina",
  "alga-marina": "Algas marinas",
  "pimienta-negra": "Pimienta negra",
  "jengibre": "Jengibre",
  "regaliz-negro": "Regaliz negro",
  "brezo": "Brezo",
  "clavo-de-olor": "Clavo de olor",
  "cafe-tostado": "Café tostado",
  "maiz": "Maíz",
  "centeno": "Centeno",
  "azucar-morena": "Azúcar morena",
  "maple": "Maple",
  "nuez-pecana": "Nuez pecana",
  "menta": "Menta",
  "mango": "Mango",
  "coco": "Coco",
  "toronja": "Toronja",
  "uva-verde": "Uva verde",
  "albahaca": "Albahaca",
  "tomillo": "Tomillo",
  "cardamomo": "Cardamomo",
  "rosa": "Rosa",
  "nuez-moscada": "Nuez moscada",
  "trigo": "Trigo",
  "datil": "Dátil",
  "higo": "Higo",
  "manzana-horneada": "Manzana horneada",
  "arandano-rojo": "Arándano rojo",
  "ciruela": "Ciruela",
  "mandarina": "Mandarina",
  "manzana-roja": "Manzana roja",
  "durazno": "Durazno",
  "pasto-fresco": "Pasto fresco",
  "chocolate-con-leche": "Chocolate con leche"
};
const wData = [
  {
    "id": "bushmills-10",
    "name": "Bushmills 10 años",
    "price": 220,
    "type": "Single Malt · Irlanda",
    "bits": [
      "platano",
      "miel",
      "vainilla",
      "cebada"
    ],
    "family": "whisky"
  },
  {
    "id": "bushmills-12",
    "name": "Bushmills 12 años",
    "price": 290,
    "type": "Single Malt · Irlanda",
    "bits": [
      "chocolate-amargo",
      "avellana",
      "pina",
      "pasa",
      "pera"
    ],
    "family": "whisky"
  },
  {
    "id": "bushmills-16",
    "name": "Bushmills 16 años",
    "price": 444,
    "type": "Single Malt · Irlanda",
    "bits": [
      "zarzamora",
      "almendra",
      "nuez",
      "vainilla"
    ],
    "family": "whisky"
  },
  {
    "id": "paddy",
    "name": "Paddy",
    "price": 200,
    "type": "Blended Irish Whiskey · Irlanda",
    "bits": [
      "cebada",
      "roble-tostado",
      "miel"
    ],
    "family": "whisky"
  },
  {
    "id": "the-pogues-blend",
    "name": "The Pogues Blend",
    "price": 350,
    "type": "Blended Irish Whiskey · Irlanda",
    "bits": [
      "cebada",
      "avellana",
      "caramelo",
      "manzana-verde"
    ],
    "family": "whisky"
  },
  {
    "id": "proper-no-twelve",
    "name": "Proper No. Twelve",
    "price": 200,
    "type": "Blended Irish Whiskey · Irlanda",
    "bits": [
      "vainilla",
      "miel",
      "roble-tostado"
    ],
    "family": "whisky"
  },
  {
    "id": "tullamore-dew",
    "name": "Tullamore D.E.W.",
    "price": 350,
    "type": "Blended Irish Whiskey · Irlanda",
    "bits": [
      "limon",
      "manzana-verde",
      "vainilla",
      "canela"
    ],
    "family": "whisky"
  },
  {
    "id": "jameson",
    "name": "Jameson",
    "price": 120,
    "type": "Blended Irish Whiskey · Irlanda",
    "bits": [
      "vainilla",
      "almendra",
      "roble-tostado",
      "canela"
    ],
    "family": "whisky"
  },
  {
    "id": "jameson-black-barrel",
    "name": "Jameson Black Barrel",
    "price": 435,
    "type": "Blended Irish Whiskey · Irlanda",
    "bits": [
      "caramelo",
      "roble-tostado",
      "vainilla",
      "nuez"
    ],
    "family": "whisky"
  },
  {
    "id": "jameson-triple-triple",
    "name": "Jameson Triple Triple",
    "price": 500,
    "type": "Blended Irish Whiskey · Irlanda",
    "bits": [
      "pera",
      "naranja",
      "pasa",
      "canela"
    ],
    "family": "whisky"
  },
  {
    "id": "ha-penny",
    "name": "Ha’Penny",
    "price": 125,
    "type": "Blended Irish Whiskey · Irlanda",
    "bits": [
      "manzana-verde",
      "chabacano",
      "frambuesa",
      "chocolate-amargo",
      "miel"
    ],
    "family": "whisky"
  },
  {
    "id": "ardbeg-10",
    "name": "Ardbeg 10",
    "price": 470,
    "type": "Single Malt · Islay",
    "family": "islay",
    "bits": [
      "turba",
      "limon",
      "regaliz-negro",
      "cafe-tostado",
      "chocolate-amargo"
    ]
  },
  {
    "id": "bowmore-12",
    "name": "Bowmore 12",
    "price": 330,
    "type": "Single Malt · Islay",
    "family": "islay",
    "bits": [
      "limon",
      "miel",
      "turba",
      "chocolate-amargo"
    ]
  },
  {
    "id": "caol-ila-12",
    "name": "Caol Ila 12",
    "price": 315,
    "type": "Single Malt · Islay",
    "family": "islay",
    "bits": [
      "sal-marina",
      "manzana-verde",
      "almendra",
      "limon",
      "turba"
    ]
  },
  {
    "id": "smokehead-original",
    "name": "Smokehead",
    "price": 340,
    "type": "Single Malt · Islay",
    "family": "islay",
    "bits": [
      "carbon-vegetal",
      "jengibre",
      "limon",
      "miel",
      "pimienta-negra"
    ]
  },
  {
    "id": "highland-park-12",
    "name": "Highland Park 12",
    "price": 322,
    "type": "Single Malt · Orkney",
    "family": "islay",
    "bits": [
      "brezo",
      "miel",
      "naranja",
      "roble-tostado",
      "turba"
    ]
  },
  {
    "id": "jura-10",
    "name": "Jura 10",
    "price": 370,
    "type": "Single Malt · Isla de Jura",
    "family": "islay",
    "bits": [
      "chocolate-amargo",
      "vainilla",
      "naranja",
      "pimienta-negra"
    ]
  },
  {
    "id": "talisker-10",
    "name": "Talisker 10",
    "price": 330,
    "type": "Single Malt · Isla de Skye",
    "family": "islay",
    "bits": [
      "alga-marina",
      "pimienta-negra",
      "sal-marina",
      "turba",
      "pera"
    ]
  },
  {
    "id": "springbank-10",
    "name": "Springbank 10",
    "price": 460,
    "type": "Single Malt · Campbeltown",
    "family": "islay",
    "bits": [
      "pera",
      "vainilla",
      "cebada",
      "sal-marina",
      "turba"
    ]
  },
  {
    "id": "jim-beam-bourbon",
    "name": "Jim Beam Bourbon",
    "price": 90,
    "type": "Bourbon · Kentucky",
    "bits": [
      "maiz",
      "vainilla",
      "caramelo",
      "roble-tostado"
    ],
    "family": "american",
    "origin": "Kentucky"
  },
  {
    "id": "makers-mark",
    "name": "Maker’s Mark",
    "price": 120,
    "type": "Bourbon · Kentucky",
    "bits": [
      "caramelo",
      "vainilla",
      "trigo",
      "roble-tostado",
      "naranja"
    ],
    "family": "american",
    "origin": "Kentucky"
  },
  {
    "id": "wild-turkey",
    "name": "Wild Turkey",
    "price": 125,
    "type": "Bourbon · Kentucky",
    "bits": [
      "centeno",
      "canela",
      "vainilla",
      "maiz",
      "roble-tostado"
    ],
    "family": "american",
    "origin": "Kentucky"
  },
  {
    "id": "blantons",
    "name": "Blanton’s",
    "price": 800,
    "type": "Single Barrel Bourbon · Kentucky",
    "bits": [
      "nuez-moscada",
      "caramelo",
      "naranja",
      "vainilla",
      "clavo-de-olor"
    ],
    "family": "american",
    "origin": "Kentucky"
  },
  {
    "id": "woodford-reserve",
    "name": "Woodford Reserve",
    "price": 170,
    "type": "Bourbon · Kentucky",
    "bits": [
      "menta",
      "naranja",
      "chocolate-amargo",
      "nuez-pecana",
      "pasa"
    ],
    "family": "american",
    "origin": "Kentucky"
  },
  {
    "id": "jack-daniels",
    "name": "Jack Daniel’s",
    "price": 130,
    "type": "Tennessee Whiskey",
    "bits": [
      "platano",
      "vainilla",
      "caramelo",
      "maiz",
      "carbon-vegetal"
    ],
    "family": "american",
    "origin": "Tennessee"
  },
  {
    "id": "jack-daniels-honey",
    "name": "Jack Daniel’s Honey",
    "price": 120,
    "type": "Licor de whiskey · Tennessee",
    "bits": [
      "miel",
      "nuez-pecana",
      "vainilla",
      "caramelo"
    ],
    "family": "american",
    "origin": "Tennessee"
  },
  {
    "id": "george-dickel",
    "name": "George Dickel",
    "price": 240,
    "type": "Tennessee Whisky",
    "bits": [
      "maple",
      "roble-tostado",
      "vainilla",
      "azucar-morena"
    ],
    "family": "american",
    "origin": "Tennessee"
  },
  {
    "id": "tincup",
    "name": "Tincup",
    "price": 110,
    "type": "American Whiskey · EE. UU.",
    "bits": [
      "centeno",
      "canela",
      "caramelo",
      "pimienta-negra"
    ],
    "family": "american",
    "origin": "EE. UU."
  },
  {
    "id": "yellow-rose",
    "name": "Yellow Rose",
    "price": 240,
    "type": "Bourbon · Texas",
    "bits": [
      "maiz",
      "caramelo",
      "vainilla",
      "azucar-morena"
    ],
    "family": "american",
    "origin": "Texas"
  },
  {
    "id": "akashi-black",
    "name": "Akashi Black",
    "price": 250,
    "type": "Blended Whisky · Japón",
    "bits": [
      "manzana-verde",
      "cebada",
      "miel",
      "almendra"
    ],
    "family": "american",
    "origin": "Japón"
  },
  {
    "id": "akashi-red",
    "name": "Akashi Red",
    "price": 250,
    "type": "Blended Whisky · Japón",
    "bits": [
      "chabacano",
      "vainilla",
      "naranja",
      "roble-tostado"
    ],
    "family": "american",
    "origin": "Japón"
  },
  {
    "id": "nikka-coffey-grain",
    "name": "Nikka Coffey Grain",
    "price": 670,
    "type": "Grain Whisky · Japón",
    "bits": [
      "maiz",
      "pera",
      "coco",
      "caramelo",
      "vainilla"
    ],
    "family": "american",
    "origin": "Japón"
  },
  {
    "id": "the-chita",
    "name": "The Chita",
    "price": 670,
    "type": "Single Grain · Japón",
    "bits": [
      "rosa",
      "cardamomo",
      "miel",
      "menta"
    ],
    "family": "american",
    "origin": "Japón"
  },
  {
    "id": "toki",
    "name": "Toki",
    "price": 163,
    "type": "Blended Whisky · Japón",
    "bits": [
      "toronja",
      "albahaca",
      "uva-verde",
      "tomillo",
      "menta"
    ],
    "family": "american",
    "origin": "Japón"
  },
  {
    "id": "nobushi",
    "name": "Nobushi",
    "price": 410,
    "type": "Blended Whisky · Japón",
    "bits": [
      "naranja",
      "canela",
      "miel",
      "roble-tostado"
    ],
    "family": "american",
    "origin": "Japón"
  },
  {
    "id": "kavalan",
    "name": "Kavalan",
    "price": 550,
    "type": "Single Malt · Taiwán",
    "bits": [
      "mango",
      "coco",
      "pera",
      "vainilla",
      "miel"
    ],
    "family": "american",
    "origin": "Taiwán"
  },
  {
    "id": "mackmyra",
    "name": "Mackmyra",
    "price": 400,
    "type": "Single Malt · Suecia",
    "bits": [
      "roble-tostado",
      "pera",
      "jengibre",
      "vainilla"
    ],
    "family": "american",
    "origin": "Suecia"
  },
  {
    "id": "templeton-rye",
    "name": "Templeton Rye",
    "price": 350,
    "type": "Rye Whiskey · Iowa",
    "bits": [
      "centeno",
      "menta",
      "caramelo",
      "canela"
    ],
    "family": "american",
    "origin": "Iowa"
  },
  {
    "id": "grand-grizzly-rye",
    "name": "Grand Grizzly Rye",
    "price": 75,
    "type": "Canadian Whisky · Canadá",
    "bits": [
      "maple",
      "vainilla",
      "caramelo",
      "roble-tostado"
    ],
    "family": "american",
    "origin": "Canadá"
  },
  {
    "id": "dyc-10",
    "name": "DYC 10 años",
    "price": 75,
    "type": "Whisky · España",
    "bits": [
      "cebada",
      "naranja",
      "vainilla",
      "roble-tostado"
    ],
    "family": "american",
    "origin": "España"
  },
  {
    "id": "el-buscador-obstinado",
    "name": "El Buscador Obstinado",
    "price": 180,
    "type": "Blended Scotch · Escocia",
    "bits": [
      "miel",
      "cebada",
      "pera",
      "roble-tostado"
    ],
    "family": "american",
    "origin": "Escocia"
  },
  {
    "id": "gouden-carolus-single-malt",
    "name": "Carolus Single Malt",
    "price": 280,
    "type": "Single Malt · Bélgica",
    "bits": [
      "cebada",
      "vainilla",
      "caramelo",
      "manzana-verde"
    ],
    "family": "american",
    "origin": "Bélgica"
  },
  {
    "id": "balvenie-12",
    "name": "Balvenie 12",
    "price": 370,
    "type": "Single Malt · Speyside",
    "family": "speyside",
    "bits": [
      "miel",
      "vainilla",
      "canela",
      "almendra",
      "roble-tostado"
    ]
  },
  {
    "id": "balvenie-14",
    "name": "Balvenie 14",
    "price": 560,
    "type": "Single Malt · Speyside",
    "family": "speyside",
    "bits": [
      "caramelo",
      "pina",
      "platano",
      "vainilla"
    ]
  },
  {
    "id": "glenfiddich-18",
    "name": "Glenfiddich 18",
    "price": 580,
    "type": "Single Malt · Speyside",
    "family": "speyside",
    "bits": [
      "manzana-horneada",
      "datil",
      "roble-tostado",
      "naranja"
    ]
  },
  {
    "id": "glenlivet-18",
    "name": "Glenlivet 18",
    "price": 794,
    "type": "Single Malt · Speyside",
    "family": "speyside",
    "bits": [
      "arandano-rojo",
      "ciruela",
      "naranja",
      "canela"
    ]
  },
  {
    "id": "macallan-gold",
    "name": "Macallan Gold",
    "price": 759,
    "type": "Single Malt · Speyside",
    "family": "speyside",
    "bits": [
      "limon",
      "naranja",
      "chocolate-amargo",
      "vainilla"
    ]
  },
  {
    "id": "macallan-18",
    "name": "Macallan 18",
    "price": 2075,
    "type": "Single Malt · Speyside",
    "family": "speyside",
    "bits": [
      "datil",
      "jengibre",
      "chocolate-amargo",
      "canela",
      "pasa"
    ]
  },
  {
    "id": "cardhu-12",
    "name": "Cardhu 12",
    "price": 350,
    "type": "Single Malt · Speyside",
    "family": "speyside",
    "bits": [
      "pera",
      "miel",
      "brezo",
      "avellana"
    ]
  },
  {
    "id": "aberfeldy-12",
    "name": "Aberfeldy 12",
    "price": 450,
    "type": "Single Malt · Highlands",
    "family": "speyside",
    "bits": [
      "miel",
      "caramelo",
      "naranja",
      "almendra"
    ]
  },
  {
    "id": "dalwhinnie-15",
    "name": "Dalwhinnie 15",
    "price": 380,
    "type": "Single Malt · Highlands",
    "family": "speyside",
    "bits": [
      "brezo",
      "miel",
      "vainilla",
      "almendra"
    ]
  },
  {
    "id": "glenmorangie-quinta-ruban-14",
    "name": "Glenmorangie Quinta Ruban 14",
    "price": 347,
    "type": "Single Malt · Highlands",
    "family": "speyside",
    "bits": [
      "mandarina",
      "chocolate-amargo",
      "menta",
      "nuez"
    ]
  },
  {
    "id": "oban-14",
    "name": "Oban 14",
    "price": 450,
    "type": "Single Malt · Highlands",
    "family": "speyside",
    "bits": [
      "higo",
      "naranja",
      "sal-marina",
      "turba"
    ]
  },
  {
    "id": "ballantines-finest",
    "name": "Ballantine’s Finest",
    "price": 80,
    "type": "Blended Scotch",
    "family": "blends",
    "bits": [
      "chocolate-con-leche",
      "manzana-roja",
      "vainilla",
      "miel"
    ]
  },
  {
    "id": "buchanans-12",
    "name": "Buchanan’s 12",
    "price": 170,
    "type": "Blended Scotch",
    "family": "blends",
    "bits": [
      "naranja",
      "chocolate-con-leche",
      "miel",
      "turba"
    ]
  },
  {
    "id": "buchanans-18",
    "name": "Buchanan’s 18",
    "price": 385,
    "type": "Blended Scotch",
    "family": "blends",
    "bits": [
      "ciruela",
      "pasa",
      "naranja",
      "roble-tostado"
    ]
  },
  {
    "id": "buchanans-master",
    "name": "Buchanan’s Master",
    "price": 214,
    "type": "Blended Scotch",
    "family": "blends",
    "bits": [
      "tomillo",
      "naranja",
      "pimienta-negra",
      "miel"
    ]
  },
  {
    "id": "chivas-12",
    "name": "Chivas 12",
    "price": 175,
    "type": "Blended Scotch",
    "family": "blends",
    "bits": [
      "manzana-roja",
      "miel",
      "vainilla",
      "avellana"
    ]
  },
  {
    "id": "chivas-18",
    "name": "Chivas 18",
    "price": 650,
    "type": "Blended Scotch",
    "family": "blends",
    "bits": [
      "chocolate-amargo",
      "naranja",
      "pasa",
      "caramelo"
    ]
  },
  {
    "id": "dewars-12",
    "name": "Dewar’s 12",
    "price": 155,
    "type": "Blended Scotch",
    "family": "blends",
    "bits": [
      "durazno",
      "miel",
      "manzana-roja",
      "roble-tostado"
    ]
  },
  {
    "id": "jw-black-label",
    "name": "Johnnie Walker Black Label",
    "price": 190,
    "type": "Blended Scotch",
    "family": "blends",
    "bits": [
      "vainilla",
      "naranja",
      "pasa",
      "turba"
    ]
  },
  {
    "id": "jw-blue-label",
    "name": "Johnnie Walker Blue Label",
    "price": 1100,
    "type": "Blended Scotch",
    "family": "blends",
    "bits": [
      "avellana",
      "miel",
      "chocolate-amargo",
      "turba"
    ]
  },
  {
    "id": "jw-gold-label",
    "name": "Johnnie Walker Gold Label",
    "price": 288,
    "type": "Blended Scotch",
    "family": "blends",
    "bits": [
      "miel",
      "vainilla",
      "durazno",
      "roble-tostado"
    ]
  },
  {
    "id": "jw-green-label",
    "name": "Johnnie Walker Green Label",
    "price": 380,
    "type": "Blended Malt Scotch",
    "family": "blends",
    "bits": [
      "pasto-fresco",
      "pimienta-negra",
      "roble-tostado",
      "turba"
    ]
  },
  {
    "id": "jw-red-label",
    "name": "Johnnie Walker Red Label",
    "price": 95,
    "type": "Blended Scotch",
    "family": "blends",
    "bits": [
      "canela",
      "pimienta-negra",
      "manzana-verde",
      "turba"
    ]
  },
  {
    "id": "monkey-shoulder",
    "name": "Monkey Shoulder",
    "price": 180,
    "type": "Blended Malt Scotch",
    "family": "blends",
    "bits": [
      "naranja",
      "vainilla",
      "miel",
      "canela"
    ]
  },
  {
    "id": "old-parr-12",
    "name": "Old Parr 12",
    "price": 130,
    "type": "Blended Scotch",
    "family": "blends",
    "bits": [
      "pera",
      "miel",
      "pasa",
      "roble-tostado"
    ]
  },
  {
    "id": "old-parr-18",
    "name": "Old Parr 18",
    "price": 308,
    "type": "Blended Scotch",
    "family": "blends",
    "bits": [
      "manzana-roja",
      "vainilla",
      "caramelo",
      "roble-tostado"
    ]
  }
].map(row=>{
  const aromas=row.bits.map(id=>({name:whiskyNotes[id],src:'assets/images/whisky/ingredients/'+id+'.webp'}));
  return {...row,aromas,notes:aromas.map(a=>a.name).join(' · '),
    src:'assets/images/whisky/bottles/'+row.id+'.webp',variants:[['Copa',row.price]]};
});
