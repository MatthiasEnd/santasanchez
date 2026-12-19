// Legend: X=Wall  P=Pine  O=Start  S=Key  Z=Chimney  #=Gift
//         I=RedSwitch  L/l=RedGate (h/v)  R=BlueSwitch  T/t=BlueGate (h/v)
//         ~=Ice  B=Cracked  *=Cookie  +=Gluhwein  a/b=Laser (h/v)  H/V=Dog (h/v)
window.LSX_REGISTER_LEVEL({
  id: 18,
  chapter: 4,
  par: 58,
  difficulty: "Very Hard",
  name: { de: "19. Vier-Ecken-Kreuz", en: "19. Four-Corner Cross" },
  hint: {
    de: "3 Geschenke für 4 Schalter — Rot öffnet den Schlüssel, Blau den Schornstein!",
    en: "3 gifts for 4 switches — red opens the key, blue opens the chimney!",
  },
  map: `
    XXXXXXXXXXXXXX
    X-O--X---X--SX
    X--#-X-#-l---X
    X-X-I--I-X-*-X
    X---#--X-XXXXX
    X-X-R--R-X---X
    X---X----t---X
    X--*--X--X--ZX
    XXXXXXXXXXXXXX
  `,
});
