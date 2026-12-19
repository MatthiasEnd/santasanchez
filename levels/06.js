// Legend: X=Wall  P=Pine  O=Start  S=Key  Z=Chimney  #=Gift
//         I=RedSwitch  L/l=RedGate (h/v)  R=BlueSwitch  T/t=BlueGate (h/v)
//         ~=Ice  B=Cracked  *=Cookie  +=Gluhwein  a/b=Laser (h/v)  H/V=Dog (h/v)
window.LSX_REGISTER_LEVEL({
  id: 5,
  chapter: 1,
  par: 58,
  difficulty: "Medium-",
  name: { de: "6. Funken & Wache", en: "6. Sparks & Guard" },
  hint: {
    de: "Öffne erst Rot für den Schlüssel, dann Blau für den Schornstein — Wachhund & Laser beachten!",
    en: "Unlock red for the key, then blue for the chimney — mind the dog & laser!",
  },
  map: `
    XXXXXXXXXXXXXX
    X-O--X-*---bSX
    X-#--l-------X
    X--I-X---H---X
    X-P--XXXXXXXXX
    X----X---X---X
    X-*--R-X-t---X
    X--#---X-X--ZX
    XXXXXXXXXXXXXX
  `,
});
