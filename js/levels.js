// 24 handcrafted & BFS-verified 14x9 rooftop puzzle levels for Santa Sanchez (4 Chapters of 6)
window.LSX_LEVELS = [
  {
    "id": 0,
    "par": 25,
    "name": {
      "de": "1. Erstes Dach",
      "en": "1. First Rooftop"
    },
    "hint": {
      "de": "Schiebe das Geschenk auf den roten Schalter, schnapp dir den Schlüssel und ab in den Schornstein!",
      "en": "Push the gift onto the red switch, grab the key, and leap into the chimney!"
    },
    "rows": [
      "XXXXXXXXXXXXXX",
      "X-O---*--X--ZX",
      "X---#----l---X",
      "X--X--I--X-*-X",
      "X--X-----X---X",
      "X-P---*--X-S-X",
      "X-----X------X",
      "X--*--X----P-X",
      "XXXXXXXXXXXXXX"
    ]
  },
  {
    "id": 1,
    "par": 25,
    "name": {
      "de": "2. Zweite Tür",
      "en": "2. Twin Candy Gates"
    },
    "hint": {
      "de": "Rote und blaue Schalter öffnen ihre passenden Zuckerstangen-Türen.",
      "en": "Red and blue switches unlock their matching candy-stripe gates."
    },
    "rows": [
      "XXXXXXXXXXXXXX",
      "X-O--*--X--S-X",
      "X--#----l----X",
      "X----I--X--R-X",
      "XXXXLXXXX--#-X",
      "X-*-----X----X",
      "X---P---t--*-X",
      "X-------X---ZX",
      "XXXXXXXXXXXXXX"
    ]
  },
  {
    "id": 2,
    "par": 18,
    "name": {
      "de": "3. Erste Rutschpartie",
      "en": "3. First Slide"
    },
    "hint": {
      "de": "Auf Glatteis schlittern Santa und Geschenke bis zum nächsten Hindernis!",
      "en": "On black ice, both Santa and gifts slide until they hit an obstacle!"
    },
    "rows": [
      "XXXXXXXXXXXXXX",
      "X-O-~~~~~---*X",
      "X---~~X~~--X-X",
      "X-#-~~~~~--I-X",
      "X---~~*~~----X",
      "XXXX--X--XXLXX",
      "X-S-~~~~~----X",
      "X-P-~~*~~---ZX",
      "XXXXXXXXXXXXXX"
    ]
  },
  {
    "id": 3,
    "par": 25,
    "name": {
      "de": "4. Brüchiges Dach",
      "en": "4. Cracked Snow"
    },
    "hint": {
      "de": "Brüchiger Schnee bricht direkt hinter Santa ein — plane deinen Rückweg!",
      "en": "Cracked snow collapses behind Santa — plan your return route!"
    },
    "rows": [
      "XXXXXXXXXXXXXX",
      "X-O-BB---X--SX",
      "X-X-XX-B-l---X",
      "X-*-#--I-X-*-X",
      "X---X----X---X",
      "X-P-B-*--X---X",
      "X---X-B--X-P-X",
      "X---*-B--X--ZX",
      "XXXXXXXXXXXXXX"
    ]
  },
  {
    "id": 4,
    "par": 25,
    "name": {
      "de": "5. Funkenflug",
      "en": "5. Fairy Sparks"
    },
    "hint": {
      "de": "Goldene Lichterketten blinken vor dem Zappen — husche im richtigen Moment hindurch!",
      "en": "Fairy-light lasers flash a warning before zapping — dash across safely!"
    },
    "rows": [
      "XXXXXXXXXXXXXX",
      "X-O--X--*---SX",
      "X----b-------X",
      "X-P--X---*---X",
      "X---*--------X",
      "XXaXXXX--XXaXX",
      "X----I---X---X",
      "X-#--*---l--ZX",
      "XXXXXXXXXXXXXX"
    ]
  },
  {
    "id": 5,
    "par": 38,
    "name": {
      "de": "6. Der Wachhund",
      "en": "6. Rooftop Watchdog"
    },
    "hint": {
      "de": "Der Dach-Wachhund patrouilliert hin und her — halte dich von ihm fern!",
      "en": "The watchdog patrols back and forth — stay clear of its body!"
    },
    "rows": [
      "XXXXXXXXXXXXXX",
      "X-O--X--*---SX",
      "X-#--l-------X",
      "X--I-X--H----X",
      "X-P--X---*---X",
      "X----X---XXXXX",
      "X-*--t--R----X",
      "X----X--#---ZX",
      "XXXXXXXXXXXXXX"
    ]
  },
  {
    "id": 6,
    "par": 19,
    "name": {
      "de": "7. Kreuz und Quer",
      "en": "7. Criss-Cross Ice"
    },
    "hint": {
      "de": "Nutze die Tannen und Kisten als Stopper auf dem Eis.",
      "en": "Use pines and walls as bumpers to stop on the ice."
    },
    "rows": [
      "XXXXXXXXXXXXXX",
      "X-O-~~P~~~--SX",
      "X---~~~~~~-X-X",
      "X-#-~~*~~~-I-X",
      "X-X-~X~~~X---X",
      "X---~~~~~~XXXX",
      "X-*-~~~P~~-l-X",
      "X---~~~~~~--ZX",
      "XXXXXXXXXXXXXX"
    ]
  },
  {
    "id": 7,
    "par": 24,
    "name": {
      "de": "8. Eisbahn-Puzzle",
      "en": "8. Skating Rink"
    },
    "hint": {
      "de": "Schiebe das Geschenk über das Glatteis genau gegen den roten Schalter!",
      "en": "Slide the gift across the ice so it stops right on the red switch!"
    },
    "rows": [
      "XXXXXXXXXXXXXX",
      "X-O---*--X--SX",
      "X-X-~~~--l---X",
      "X-#-~~~I-X-*-X",
      "X---~X~--X---X",
      "X-P-~~~--X---X",
      "X---~~~--X---X",
      "X-*------X--ZX",
      "XXXXXXXXXXXXXX"
    ]
  },
  {
    "id": 8,
    "par": 20,
    "name": {
      "de": "9. Dünne Schneedecke",
      "en": "9. Thin Snow Crust"
    },
    "hint": {
      "de": "Jedes rissige Schneefeld hält nur einmal — kein Zurück!",
      "en": "Each cracked tile holds only once — there is no turning back!"
    },
    "rows": [
      "XXXXXXXXXXXXXX",
      "X-O-BB--BB--SX",
      "X-X-XX--XX-X-X",
      "X-#-B-I-B--B-X",
      "X---X---X--X-X",
      "X-*-B---l--B-X",
      "X-P-XX--X--X-X",
      "X---BB--BB--ZX",
      "XXXXXXXXXXXXXX"
    ]
  },
  {
    "id": 9,
    "par": 25,
    "name": {
      "de": "10. Funkelndes Eis",
      "en": "10. Sparkling Ice"
    },
    "hint": {
      "de": "Rutsche im richtigen Moment unter den Lichterketten hindurch!",
      "en": "Time your slide right between the twinkling fairy-light flashes!"
    },
    "rows": [
      "XXXXXXXXXXXXXX",
      "X-O--~~~-X--SX",
      "X----~*~-l---X",
      "X-#--~~I-X-b-X",
      "XXXXLXXXX--X-X",
      "X-*-~~~~-*-R-X",
      "X-P-~~~~-X-#-X",
      "X---~~~~-t--ZX",
      "XXXXXXXXXXXXXX"
    ]
  },
  {
    "id": 10,
    "par": 24,
    "name": {
      "de": "11. Eis & Risse",
      "en": "11. Ice & Cracks"
    },
    "hint": {
      "de": "Nutze die Eisbahn, ohne dich hinter den Rissen einzusperren.",
      "en": "Glide across the ice without stranding yourself behind cracked gaps."
    },
    "rows": [
      "XXXXXXXXXXXXXX",
      "X-O-~~~-X---SX",
      "X---~~~-l-BB-X",
      "X-#-~~I-X-XX-X",
      "X-X-~~~-X--B-X",
      "X-*-~~~-X-#R-X",
      "X-P-~~~-t----X",
      "X---~~~-X---ZX",
      "XXXXXXXXXXXXXX"
    ]
  },
  {
    "id": 11,
    "par": 20,
    "name": {
      "de": "12. Lichter-Korridor",
      "en": "12. Lantern Corridor"
    },
    "hint": {
      "de": "Warte die Warnpause der Lichterketten ab, bevor du weiterläufst.",
      "en": "Wait for the warning blink before crossing each fairy-light beam."
    },
    "rows": [
      "XXXXXXXXXXXXXX",
      "X-O--b--*--bSX",
      "X-X--X--X--X-X",
      "X-#--a--I--a-X",
      "X----X-----X-X",
      "X-P--b--*--l-X",
      "X----X--#--X-X",
      "X-*--a--R--tZX",
      "XXXXXXXXXXXXXX"
    ]
  },
  {
    "id": 12,
    "par": 25,
    "name": {
      "de": "13. Hund im Hof",
      "en": "13. Courtyard Hound"
    },
    "hint": {
      "de": "Schleiche vertikal am Wachhund vorbei und parke das Geschenk sicher.",
      "en": "Slip past the vertical watchdog and park the gift safely."
    },
    "rows": [
      "XXXXXXXXXXXXXX",
      "X-O--*-X----SX",
      "X-#--X-V--X--X",
      "X-I--X----l--X",
      "X-X--b-*--X--X",
      "X-R--X----X-PX",
      "X-#--X--*-t--X",
      "X-P--X------ZX",
      "XXXXXXXXXXXXXX"
    ]
  },
  {
    "id": 13,
    "par": 26,
    "name": {
      "de": "14. Mitternachts-Eis",
      "en": "14. Midnight Ice"
    },
    "hint": {
      "de": "Kombiniere Rutschpartie und zwei Wachhunde auf dem zugefrorenen Dach!",
      "en": "Navigate ice slides and two patrolling hounds across the frozen roof!"
    },
    "rows": [
      "XXXXXXXXXXXXXX",
      "X-O-~~~-X---SX",
      "X---~~~-l-H--X",
      "X-#-~~~-X----X",
      "X-X-~I~-XXXX-X",
      "X-*-~~~---V--X",
      "X-P-~~~-X-#R-X",
      "X---~~~-t---ZX",
      "XXXXXXXXXXXXXX"
    ]
  },
  {
    "id": 14,
    "par": 20,
    "name": {
      "de": "15. Alarm auf dem First",
      "en": "15. Ridge Alarm"
    },
    "hint": {
      "de": "Timing ist alles: Lichterketten und brüchiger Schnee lassen keinen Fehler zu.",
      "en": "Timing is everything: lasers and cracked snow leave zero room for hesitation."
    },
    "rows": [
      "XXXXXXXXXXXXXX",
      "X-O--b--B--bSX",
      "X-X--X--X--X-X",
      "X-#--B--I--l-X",
      "X----X--B--X-X",
      "X-*-a---*--a-X",
      "X-P-X--R#--t-X",
      "X---X--B----ZX",
      "XXXXXXXXXXXXXX"
    ]
  },
  {
    "id": 15,
    "par": 28,
    "name": {
      "de": "16. Wachschicht",
      "en": "16. Night Watch"
    },
    "hint": {
      "de": "Zwei Wachhunde kreuzen deinen Weg — nutze die Nischen!",
      "en": "Two watchdogs patrol this roof — duck into the side alcoves!"
    },
    "rows": [
      "XXXXXXXXXXXXXX",
      "X-O--X-*----SX",
      "X-#--l---H---X",
      "X--I-X-------X",
      "X-X--XXaXX---X",
      "X-*----V----RX",
      "X-P----#---t-X",
      "X------*--XXZX",
      "XXXXXXXXXXXXXX"
    ]
  },
  {
    "id": 16,
    "par": 35,
    "name": {
      "de": "17. Zuckerstangen-Kammer",
      "en": "17. Candy-Cane Vault"
    },
    "hint": {
      "de": "Öffne beide Farben in der richtigen Reihenfolge — jede Kiste zählt!",
      "en": "Open both colors in the exact right order — every gift counts!"
    },
    "rows": [
      "XXXXXXXXXXXXXX",
      "X-O---X-I-X-SX",
      "X--#--X---l--X",
      "X-*-X-X---X--X",
      "X---X---R-X-XX",
      "X-P-l--#--t--X",
      "X---X-----X-PX",
      "X-*-X--*--X-ZX",
      "XXXXXXXXXXXXXX"
    ]
  },
  {
    "id": 17,
    "par": 43,
    "name": {
      "de": "18. Zwei Geschenke",
      "en": "18. Double Delivery"
    },
    "hint": {
      "de": "Beide roten Schalter müssen gleichzeitig belegt sein!",
      "en": "Both red switches must be held down at the same time!"
    },
    "rows": [
      "XXXXXXXXXXXXXX",
      "X-O------X--SX",
      "X--#--XX-l---X",
      "X-*---I--X-*-X",
      "X---#----X---X",
      "X--XX--I-X-P-X",
      "X-*------X---X",
      "X---P----X--ZX",
      "XXXXXXXXXXXXXX"
    ]
  },
  {
    "id": 18,
    "par": 30,
    "name": {
      "de": "19. Punsch-Labyrinth",
      "en": "19. Punch Labyrinth"
    },
    "hint": {
      "de": "Vorsicht vor dem Glühwein — greife die Lebkuchen rechtzeitig!",
      "en": "Mind the mulled wine — grab gingerbread cookies before getting dizzy!"
    },
    "rows": [
      "XXXXXXXXXXXXXX",
      "X-O-+-B--X--SX",
      "X-X-X-+-Xl---X",
      "X-*-#-I--X-+-X",
      "X---X-B--X-X-X",
      "X-+-B-*-H--B-X",
      "X-X-X-X--X-*-X",
      "X-P-R-#--t--ZX",
      "XXXXXXXXXXXXXX"
    ]
  },
  {
    "id": 19,
    "par": 40,
    "name": {
      "de": "20. Glühwein-Probe",
      "en": "20. Mulled Wine Tasting"
    },
    "hint": {
      "de": "Bei 4 Glühwein dreht sich deine Steuerung um 90°! Lebkuchen helfen!",
      "en": "4 mulled wines rotate controls 90°! Gingerbread sobers you right up!"
    },
    "rows": [
      "XXXXXXXXXXXXXX",
      "X-O-+--+-X--SX",
      "X-X-X--X-l---X",
      "X-+-+--*-X---X",
      "X---X-I--X-*-X",
      "X-#-X----X---X",
      "X-*-X--P-X-P-X",
      "X---+----X--ZX",
      "XXXXXXXXXXXXXX"
    ]
  },
  {
    "id": 20,
    "par": 29,
    "name": {
      "de": "21. Glühwein-Rutschbahn",
      "en": "21. Dizzy Ice Run"
    },
    "hint": {
      "de": "Trinke nicht zu viel vor dem Glatteis — oder kontere mit Lebkuchen!",
      "en": "Don’t overdo the mulled wine before the ice — grab gingerbread to recover!"
    },
    "rows": [
      "XXXXXXXXXXXXXX",
      "X-O-+-~~~-X--X",
      "X---X-~#~-l-SX",
      "X-*-+-~I~-X-bX",
      "XXXXLXXXX-X--X",
      "X-+-B-~~~-X-HX",
      "X-R-#-~*~-t--X",
      "X-P-B-~~~---ZX",
      "XXXXXXXXXXXXXX"
    ]
  },
  {
    "id": 21,
    "par": 53,
    "name": {
      "de": "22. Rot & Blau",
      "en": "22. Red & Blue Vault"
    },
    "hint": {
      "de": "Öffne erst die rote Tür, hol dir das zweite Geschenk und schalte Blau frei!",
      "en": "Open the red gate first, fetch the second gift, then unlock blue!"
    },
    "rows": [
      "XXXXXXXXXXXXXX",
      "X-O--X---X--ZX",
      "X-#--X-I-l---X",
      "X-*-XX-*-X-t-X",
      "X--------XXXXX",
      "X-P--l-#-X-S-X",
      "X----X---t---X",
      "X-*--X-R-X-P-X",
      "XXXXXXXXXXXXXX"
    ]
  },
  {
    "id": 22,
    "par": 31,
    "name": {
      "de": "23. Das große Dorf",
      "en": "23. Grand Village Roof"
    },
    "hint": {
      "de": "Vorletzte Hürde: Alle Gefahren zusammen — nutze Zurück bei Bedarf!",
      "en": "Penultimate rooftop: every hazard combined — Undo is your friend!"
    },
    "rows": [
      "XXXXXXXXXXXXXX",
      "X-O-~~-X-+-bSX",
      "X---~#-l-X-X-X",
      "X-I-~~-X-H---X",
      "XXXLXXXX-*-X-X",
      "X-+-B--X-V-a-X",
      "X-R-#--t-B-*-X",
      "X-P----X----ZX",
      "XXXXXXXXXXXXXX"
    ]
  },
  {
    "id": 23,
    "par": 31,
    "name": {
      "de": "24. Heiligabend-Finale",
      "en": "24. Christmas Eve Finale"
    },
    "hint": {
      "de": "Das große Finale über den Dächern — rette Weihnachten, Santa Sanchez!",
      "en": "The grand finale across the snowy rooftops — save Christmas, Santa Sanchez!"
    },
    "rows": [
      "XXXXXXXXXXXXXX",
      "X-O-~~~-X-+-SX",
      "X---~#~-l-+--X",
      "X-I-~~~-X-*-BX",
      "XXXLXXXX--H--X",
      "X-*--B--X-b--X",
      "X-R--#--t--*-X",
      "X-P-----X---ZX",
      "XXXXXXXXXXXXXX"
    ]
  }
];
