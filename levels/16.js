// Legend: X=Wall  P=Pine  O=Start  S=Key  Z=Chimney  #=Gift
//         I=RedSwitch  L/l=RedGate (h/v)  R=BlueSwitch  T/t=BlueGate (h/v)
//         ~=Ice  B=Cracked  *=Cookie  +=Gluhwein  a/b=Laser (h/v)  H/V=Dog (h/v)
window.LSX_REGISTER_LEVEL({
  id: 15,
  chapter: 3,
  par: 43,
  difficulty: "Hard+",
  name: { de: "16. Doppel-Schleuse", en: "16. Twin Airlock" },
  hint: {
    de: "Erst Rot für den Schlüssel, dann Blau für den Schornstein — teile den Raum!",
    en: "Red opens the key, blue opens the chimney — share the central hall!",
  },
  map: `
    XXXXXXXXXXXXXX
    X-O--X---X--SX
    X-#--#---l---X
    X--I-X-I-X-*-X
    X--X-----XXXXX
    X-#--X-R-X---X
    X----X---t---X
    X--*-X---X--ZX
    XXXXXXXXXXXXXX
  `,
});
