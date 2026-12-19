// Legend: X=Wall  P=Pine  O=Start  S=Key  Z=Chimney  #=Gift
//         I=RedSwitch  L/l=RedGate (h/v)  R=BlueSwitch  T/t=BlueGate (h/v)
//         ~=Ice  B=Cracked  *=Cookie  +=Gluhwein  a/b=Laser (h/v)  H/V=Dog (h/v)
window.LSX_REGISTER_LEVEL({
  id: 8,
  chapter: 2,
  par: 70,
  difficulty: "Medium",
  name: { de: "9. Die Schleuse", en: "9. The Airlock" },
  hint: {
    de: "Schiebe erst Rot auf für den Schlüssel, dann Blau für den Schornstein!",
    en: "Open red for the key, then re-route a gift onto blue for the chimney!",
  },
  map: `
    XXXXXXXXXXXXXX
    X-O---X--X--SX
    X--#--X--l---X
    X--X--I--X-*-X
    X-----X--XXXXX
    X-P---X--t---X
    X--#--R--X---X
    X--*--X--X--ZX
    XXXXXXXXXXXXXX
  `,
});
