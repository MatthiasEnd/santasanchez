// Legend: X=Wall  P=Pine  O=Start  S=Key  Z=Chimney  #=Gift
//         I=RedSwitch  L/l=RedGate (h/v)  R=BlueSwitch  T/t=BlueGate (h/v)
//         ~=Ice  B=Cracked  *=Cookie  +=Gluhwein  a/b=Laser (h/v)  H/V=Dog (h/v)
window.LSX_REGISTER_LEVEL({
  id: 13,
  chapter: 3,
  par: 48,
  difficulty: "Hard",
  name: { de: "14. Gefrorenes Lager", en: "14. Frozen Warehouse" },
  hint: {
    de: "Drei Geschenke auf halbgefrorenem Dach — rot öffnet den Schlüssel, blau das Ziel!",
    en: "Three gifts on a half-frozen roof — red unlocks the key, blue the chimney!",
  },
  map: `
    XXXXXXXXXXXXXX
    X-O--X---X--SX
    X-#~~#---l---X
    X--~X~-I-X-*-X
    X--~~~-I-XXXXX
    X-#~~X---X---X
    X--~~~-R-t---X
    X--*-----X--ZX
    XXXXXXXXXXXXXX
  `,
});
