// Legend: X=Wall  P=Pine  O=Start  S=Key  Z=Chimney  #=Gift
//         I=RedSwitch  L/l=RedGate (h/v)  R=BlueSwitch  T/t=BlueGate (h/v)
//         ~=Ice  B=Cracked  *=Cookie  +=Gluhwein  a/b=Laser (h/v)  H/V=Dog (h/v)
window.LSX_REGISTER_LEVEL({
  id: 20,
  chapter: 4,
  par: 56,
  difficulty: "Expert",
  name: { de: "21. Blizzard-Bande", en: "21. Blizzard Ricochet" },
  hint: {
    de: "Drei Geschenke über Eisbanden: erst Rot (Schlüssel), dann Blau (Schornstein)!",
    en: "Three gifts across ice lanes: red for the key, then blue for the chimney!",
  },
  map: `
    XXXXXXXXXXXXXX
    X-O-#~~--X--SX
    X---~X~--l---X
    X-#~~I~#-X-*-X
    X--~X~X--XXXXX
    X---~I~--X---X
    X-*-~~~R-t---X
    X----~~~-X--ZX
    XXXXXXXXXXXXXX
  `,
});
