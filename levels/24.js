// Legend: X=Wall  P=Pine  O=Start  S=Key  Z=Chimney  #=Gift
//         I=RedSwitch  L/l=RedGate (h/v)  R=BlueSwitch  T/t=BlueGate (h/v)
//         ~=Ice  B=Cracked  *=Cookie  +=Gluhwein  a/b=Laser (h/v)  H/V=Dog (h/v)
window.LSX_REGISTER_LEVEL({
  id: 23,
  chapter: 4,
  par: 78,
  difficulty: "Grandmaster",
  name: { de: "24. Heiligabend-Finale", en: "24. Christmas Eve Master" },
  hint: {
    de: "Das ultimative Meisterstück: erst Rot (Schlüssel), dann die Kisten für Blau umbauen — mit Eis, Riss, Laser & Hund!",
    en: "The ultimate masterpiece: solve red for the key, rebuild for blue — with ice, cracks, laser & hound!",
  },
  map: `
    XXXXXXXXXXXXXX
    X-O--#~~-X--SX
    X-X--X-H-l---X
    X-I-#--I-X-*-X
    X---X-X--XXXXX
    X-R-#--R-X-b-X
    X--BX-~~-t---X
    X--*--+--X--ZX
    XXXXXXXXXXXXXX
  `,
});
