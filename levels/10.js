// Legend: X=Wall  P=Pine  O=Start  S=Key  Z=Chimney  #=Gift
//         I=RedSwitch  L/l=RedGate (h/v)  R=BlueSwitch  T/t=BlueGate (h/v)
//         ~=Ice  B=Cracked  *=Cookie  +=Gluhwein  a/b=Laser (h/v)  H/V=Dog (h/v)
window.LSX_REGISTER_LEVEL({
  id: 9,
  chapter: 2,
  par: 40,
  difficulty: "Medium+",
  name: { de: "10. Rissige Kammer", en: "10. Fractured Hall" },
  hint: {
    de: "Jedes brüchige Feld trägt dich nur einmal — plane beide Geschenke voraus!",
    en: "Every cracked tile holds only once — plan both gifts ahead!",
  },
  map: `
    XXXXXXXXXXXXXX
    X-O-B----X--SX
    X-#-X--#-l---X
    X---B-I--X-*-X
    X-*-X----X---X
    X---B-I--X-P-X
    X-P-X----X---X
    X---B-*--X--ZX
    XXXXXXXXXXXXXX
  `,
});
