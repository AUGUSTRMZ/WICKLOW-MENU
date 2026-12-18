const beerData = [
  {
    "name": "XX Lager",
    "claves": ["XX", "Equis", "lager"],
    "src": "assets/images/beer/xx-lager.webp",
    "abv": "4.3%",
    "variants": [
      [
        "330 ml",
        70
      ],
      [
        "1 L",
        165
      ]
    ],
    "aromas": [
      {
        "name": "Lúpulo",
        "src": "assets/images/beer/ingredients/lupulo.webp"
      },
      {
        "name": "Cebada",
        "src": "assets/images/beer/ingredients/cebada.webp"
      },
      {
        "name": "Malta dorada",
        "src": "assets/images/beer/ingredients/malta-dorada.webp"
      }
    ]
  },
  {
    "name": "XX Ámbar",
    "claves": ["XX", "Equis", "ambar"],
    "src": "assets/images/beer/xx-ambar.webp",
    "abv": "",
    "variants": [
      [
        "330 ml",
        70
      ],
      [
        "1 L",
        165
      ]
    ],
    "aromas": [
      {
        "name": "Malta tostada",
        "src": "assets/images/beer/ingredients/malta-tostada.webp"
      },
      {
        "name": "Caramelo",
        "src": "assets/images/beer/ingredients/caramelo.webp"
      },
      {
        "name": "Cebada",
        "src": "assets/images/beer/ingredients/cebada.webp"
      }
    ]
  },
  {
    "name": "Tecate Light",
    "claves": ["Tecate"],
    "src": "assets/images/beer/tecate-light.webp",
    "abv": "3.9%",
    "variants": [
      [
        "330 ml",
        65
      ],
      [
        "1 L",
        159
      ]
    ],
    "aromas": [
      {
        "name": "Hielo",
        "src": "assets/images/beer/ingredients/hielo.webp"
      },
      {
        "name": "Lúpulo",
        "src": "assets/images/beer/ingredients/lupulo.webp"
      },
      {
        "name": "Malta dorada",
        "src": "assets/images/beer/ingredients/malta-dorada.webp"
      }
    ]
  },
  {
    "name": "Indio",
    "draft": true,
    "src": "assets/images/beer/indio.webp",
    "abv": "4.9%",
    "variants": [
      [
        "330 ml",
        65
      ],
      [
        "1 L",
        159
      ]
    ],
    "aromas": [
      {
        "name": "Malta tostada",
        "src": "assets/images/beer/ingredients/malta-tostada.webp"
      },
      {
        "name": "Caramelo",
        "src": "assets/images/beer/ingredients/caramelo.webp"
      },
      {
        "name": "Lúpulo",
        "src": "assets/images/beer/ingredients/lupulo.webp"
      }
    ]
  },
  {
    "name": "Heineken",
    "src": "assets/images/beer/heineken.webp",
    "abv": "4.0%",
    "variants": [
      [
        "330 ml",
        85
      ],
      [
        "1 L",
        175
      ]
    ],
    "aromas": [
      {
        "name": "Lúpulo",
        "src": "assets/images/beer/ingredients/lupulo.webp"
      },
      {
        "name": "Cebada",
        "src": "assets/images/beer/ingredients/cebada.webp"
      },
      {
        "name": "Manzana verde",
        "src": "assets/images/beer/ingredients/manzana-verde.webp"
      }
    ]
  },
  {
    "name": "Bohemia Cristal",
    "src": "assets/images/beer/bohemia-cristal.webp",
    "abv": "5.7%",
    "variants": [
      [
        "355 ml",
        80
      ]
    ],
    "aromas": [
      {
        "name": "Hielo",
        "src": "assets/images/beer/ingredients/hielo.webp"
      },
      {
        "name": "Malta dorada",
        "src": "assets/images/beer/ingredients/malta-dorada.webp"
      },
      {
        "name": "Cebada",
        "src": "assets/images/beer/ingredients/cebada.webp"
      }
    ]
  },
  {
    "name": "Bohemia Pilsner",
    "src": "assets/images/beer/bohemia-pilsner.webp",
    "abv": "5.3%",
    "variants": [
      [
        "355 ml",
        80
      ]
    ],
    "aromas": [
      {
        "name": "Lúpulo",
        "src": "assets/images/beer/ingredients/lupulo.webp"
      },
      {
        "name": "Cebada",
        "src": "assets/images/beer/ingredients/cebada.webp"
      },
      {
        "name": "Malta dorada",
        "src": "assets/images/beer/ingredients/malta-dorada.webp"
      }
    ]
  },
  {
    "name": "Bohemia Vienna",
    "src": "assets/images/beer/bohemia-vienna.webp",
    "abv": "4.9%",
    "variants": [
      [
        "355 ml",
        80
      ]
    ],
    "aromas": [
      {
        "name": "Caramelo",
        "src": "assets/images/beer/ingredients/caramelo.webp"
      },
      {
        "name": "Malta tostada",
        "src": "assets/images/beer/ingredients/malta-tostada.webp"
      },
      {
        "name": "Cebada",
        "src": "assets/images/beer/ingredients/cebada.webp"
      }
    ]
  },
  {
    "name": "Bohemia Weizen",
    "src": "assets/images/beer/bohemia-weizen.webp",
    "abv": "5.7%",
    "variants": [
      [
        "355 ml",
        100
      ]
    ],
    "aromas": [
      {
        "name": "Trigo",
        "src": "assets/images/beer/ingredients/trigo.webp"
      },
      {
        "name": "Plátano",
        "src": "assets/images/beer/ingredients/platano.webp"
      },
      {
        "name": "Clavo",
        "src": "assets/images/beer/ingredients/clavo.webp"
      }
    ]
  },
  {
    "name": "Tecate Roja",
    "claves": ["Tecate", "roja"],
    "src": "assets/images/beer/tecate-roja.webp",
    "abv": "4.5%",
    "variants": [
      [
        "355 ml",
        69
      ]
    ],
    "aromas": [
      {
        "name": "Cebada",
        "src": "assets/images/beer/ingredients/cebada.webp"
      },
      {
        "name": "Lúpulo",
        "src": "assets/images/beer/ingredients/lupulo.webp"
      },
      {
        "name": "Malta dorada",
        "src": "assets/images/beer/ingredients/malta-dorada.webp"
      }
    ]
  },
  {
    "name": "Carta Blanca",
    "src": "assets/images/beer/carta-blanca.webp",
    "abv": "4.5%",
    "variants": [
      [
        "325 ml",
        59
      ]
    ],
    "aromas": [
      {
        "name": "Cebada",
        "src": "assets/images/beer/ingredients/cebada.webp"
      },
      {
        "name": "Malta dorada",
        "src": "assets/images/beer/ingredients/malta-dorada.webp"
      },
      {
        "name": "Lúpulo",
        "src": "assets/images/beer/ingredients/lupulo.webp"
      }
    ]
  },
  {
    "name": "Heineken 0.0",
    "src": "assets/images/beer/heineken-0-0.webp",
    "abv": "",
    "alcoholFree": true,
    "variants": [
      [
        "355 ml",
        79
      ]
    ],
    "aromas": [
      {
        "name": "Lúpulo",
        "src": "assets/images/beer/ingredients/lupulo.webp"
      },
      {
        "name": "Manzana verde",
        "src": "assets/images/beer/ingredients/manzana-verde.webp"
      },
      {
        "name": "Hielo",
        "src": "assets/images/beer/ingredients/hielo.webp"
      }
    ]
  },
  {
    "name": "Amstel Ultra",
    "src": "assets/images/beer/amstel-ultra.webp",
    "abv": "4.0%",
    "variants": [
      [
        "330 ml",
        84
      ]
    ],
    "aromas": [
      {
        "name": "Hielo",
        "src": "assets/images/beer/ingredients/hielo.webp"
      },
      {
        "name": "Cebada",
        "src": "assets/images/beer/ingredients/cebada.webp"
      },
      {
        "name": "Limón",
        "src": "assets/images/beer/ingredients/limon.webp"
      }
    ]
  },
  {
    "name": "Miller High Life",
    "src": "assets/images/beer/miller-high-life.webp",
    "abv": "4.2%",
    "variants": [
      [
        "1 L",
        180
      ]
    ],
    "aromas": [
      {
        "name": "Malta dorada",
        "src": "assets/images/beer/ingredients/malta-dorada.webp"
      },
      {
        "name": "Cebada",
        "src": "assets/images/beer/ingredients/cebada.webp"
      },
      {
        "name": "Hielo",
        "src": "assets/images/beer/ingredients/hielo.webp"
      }
    ]
  },
  {
    "name": "Carolus Imperial Blonde",
    "claves": ["Carolus"],
    "src": "assets/images/beer/carolus-imperial-blonde.webp",
    "abv": "10.0%",
    "variants": [
      [
        "750 ml",
        850
      ]
    ],
    "aromas": [
      {
        "name": "Naranja",
        "src": "assets/images/beer/ingredients/naranja.webp"
      },
      {
        "name": "Clavo",
        "src": "assets/images/beer/ingredients/clavo.webp"
      },
      {
        "name": "Malta dorada",
        "src": "assets/images/beer/ingredients/malta-dorada.webp"
      }
    ]
  },
  {
    "name": "Carolus Imperial Dark",
    "claves": ["Carolus"],
    "src": "assets/images/beer/carolus-imperial-dark.webp",
    "abv": "10.0%",
    "variants": [
      [
        "750 ml",
        850
      ]
    ],
    "aromas": [
      {
        "name": "Caramelo",
        "src": "assets/images/beer/ingredients/caramelo.webp"
      },
      {
        "name": "Chocolate oscuro",
        "src": "assets/images/beer/ingredients/chocolate-oscuro.webp"
      },
      {
        "name": "Malta tostada",
        "src": "assets/images/beer/ingredients/malta-tostada.webp"
      }
    ]
  },
  {
    "name": "Wicklow Imperial Stout",
    "draft": true,
    "src": "assets/images/beer/wicklow-imperial-stout.webp",
    "abv": "8.5%",
    "variants": [
      [
        "355 ml",
        135
      ]
    ],
    "ibu": 60,
    "aromas": [
      {
        "name": "Café",
        "src": "assets/images/beer/ingredients/cafe.webp"
      },
      {
        "name": "Chocolate oscuro",
        "src": "assets/images/beer/ingredients/chocolate-oscuro.webp"
      },
      {
        "name": "Malta negra",
        "src": "assets/images/beer/ingredients/malta-negra.webp"
      },
      {
        "name": "Vainilla",
        "src": "assets/images/beer/ingredients/vainilla.webp"
      }
    ]
  },
  {
    "name": "Paulaner Weissbier",
    "claves": ["Paulaner"],
    "src": "assets/images/beer/paulaner-weissbier.webp",
    "abv": "5.5%",
    "variants": [
      [
        "500 ml",
        370
      ]
    ],
    "aromas": [
      {
        "name": "Trigo",
        "src": "assets/images/beer/ingredients/trigo.webp"
      },
      {
        "name": "Plátano",
        "src": "assets/images/beer/ingredients/platano.webp"
      },
      {
        "name": "Clavo",
        "src": "assets/images/beer/ingredients/clavo.webp"
      }
    ]
  },
  {
    "name": "Paulaner Dunkel",
    "claves": ["Paulaner"],
    "src": "assets/images/beer/paulaner-dunkel.webp",
    "abv": "5.5%",
    "variants": [
      [
        "500 ml",
        370
      ]
    ],
    "aromas": [
      {
        "name": "Trigo",
        "src": "assets/images/beer/ingredients/trigo.webp"
      },
      {
        "name": "Caramelo",
        "src": "assets/images/beer/ingredients/caramelo.webp"
      },
      {
        "name": "Malta tostada",
        "src": "assets/images/beer/ingredients/malta-tostada.webp"
      }
    ]
  },
  {
    "name": "Duvel",
    "src": "assets/images/beer/duvel.webp",
    "abv": "8.5%",
    "variants": [
      [
        "330 ml",
        350
      ]
    ],
    "aromas": [
      {
        "name": "Cáscara de naranja",
        "src": "assets/images/beer/ingredients/cascara-naranja.webp"
      },
      {
        "name": "Manzana verde",
        "src": "assets/images/beer/ingredients/manzana-verde.webp"
      },
      {
        "name": "Lúpulo",
        "src": "assets/images/beer/ingredients/lupulo.webp"
      }
    ]
  },
  {
    "name": "Boscoli Frutos Rojos",
    "src": "assets/images/beer/boscoli-frutos-rojos.webp",
    "abv": "3.5%",
    "variants": [
      [
        "330 ml",
        340
      ]
    ],
    "aromas": [
      {
        "name": "Frambuesa",
        "src": "assets/images/beer/ingredients/frambuesa.webp"
      },
      {
        "name": "Cereza",
        "src": "assets/images/beer/ingredients/cereza.webp"
      },
      {
        "name": "Zarzamora",
        "src": "assets/images/beer/ingredients/zarzamora.webp"
      }
    ]
  },
  {
    "name": "Guinness",
    "src": "assets/images/beer/guinness.webp",
    "abv": "4.2%",
    "variants": [
      [
        "440 ml",
        299
      ]
    ],
    "aromas": [
      {
        "name": "Café",
        "src": "assets/images/beer/ingredients/cafe.webp"
      },
      {
        "name": "Malta negra",
        "src": "assets/images/beer/ingredients/malta-negra.webp"
      },
      {
        "name": "Chocolate oscuro",
        "src": "assets/images/beer/ingredients/chocolate-oscuro.webp"
      }
    ]
  }
];
const beerTarroData = [
  {
    "name": "Tarro chelado",
    "src": "assets/images/beer/tarro-chelado.webp",
    "desc": "Jugo de limón y escarchado con sal.",
    "prices": [
      20,
      30
    ]
  },
  {
    "name": "Tarro michelado",
    "src": "assets/images/beer/tarro-michelado.webp",
    "desc": "Mezcla de salsas.",
    "prices": [
      20,
      30
    ]
  },
  {
    "name": "Tarro michelado con clamato",
    "src": "assets/images/beer/tarro-michelado-con-clamato.webp",
    "desc": "",
    "prices": [
      30,
      40
    ]
  }
];
