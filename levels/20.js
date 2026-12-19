// Legend: X=Wall  P=Pine  O=Start  S=Key  Z=Chimney  #=Gift
//         I=RedSwitch  L/l=RedGate (h/v)  R=BlueSwitch  T/t=BlueGate (h/v)
//         ~=Ice  B=Cracked  *=Cookie  +=Gluhwein  a/b=Laser (h/v)  H/V=Dog (h/v)
window.LSX_REGISTER_LEVEL({
  id: 19,
  chapter: 4,
  par: 78,
  difficulty: "Expert",
  name: { de: "20. Der Zucker-Schlosser", en: "20. Candy Locksmith" },
  hint: {
    de: "3 Geschenke, 4 Schalter — du musst erst Rot lösen, den Schlüssel holen und dann Blau bauen!",
    en: "3 gifts, 4 switches — solve red for the key, then rebuild everything for blue!",
  },
  map: `
    XXXXXXXXXXXXXX
    X-O--#---X--SX
    X-X--X---l---X
    X-I-#--I-X-*-X
    X---X-X--XXXXX
    X-R-#--R-X---X
    X---X----t---X
    X--*-----X--ZX
    XXXXXXXXXXXXXX
  `,
});
