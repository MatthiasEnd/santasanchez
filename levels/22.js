// Legend: X=Wall  P=Pine  O=Start  S=Key  Z=Chimney  #=Gift
//         I=RedSwitch  L/l=RedGate (h/v)  R=BlueSwitch  T/t=BlueGate (h/v)
//         ~=Ice  B=Cracked  *=Cookie  +=Gluhwein  a/b=Laser (h/v)  H/V=Dog (h/v)
window.LSX_REGISTER_LEVEL({
  id: 21,
  chapter: 4,
  par: 73,
  difficulty: "Expert",
  name: { de: "22. Bruch-Schleuse", en: "22. Shattered Airlock" },
  hint: {
    de: "Brüchiger Schnee + Glühwein + 3 Geschenke — jede Brücke zählt nur einmal!",
    en: "Cracked snow + mulled wine + 3 gifts — every single bridge counts once!",
  },
  map: `
    XXXXXXXXXXXXXX
    X-O-#-X+-X--SX
    X---X-X--l---X
    X-I-#--I-X-*-X
    X-+-X-X--XXXXX
    X-R-#--R-X---X
    X-*-B-+--t---X
    X---X----X--ZX
    XXXXXXXXXXXXXX
  `,
});
