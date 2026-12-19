// Legend: X=Wall  P=Pine  O=Start  S=Key  Z=Chimney  #=Gift
//         I=RedSwitch  L/l=RedGate (h/v)  R=BlueSwitch  T/t=BlueGate (h/v)
//         ~=Ice  B=Cracked  *=Cookie  +=Gluhwein  a/b=Laser (h/v)  H/V=Dog (h/v)
window.LSX_REGISTER_LEVEL({
  id: 7,
  chapter: 2,
  par: 49,
  difficulty: "Medium",
  name: { de: "8. Eis-Bande", en: "8. Ice Bank Shot" },
  hint: {
    de: "Die beiden Geschenke dienen sich gegenseitig als Stopper auf dem Eis.",
    en: "Use the two gifts as bumpers for each other on the black ice!",
  },
  map: `
    XXXXXXXXXXXXXX
    X-O--X---X--SX
    X-#--~~~-l---X
    X----~I~-X-*-X
    X-#--~~~-X---X
    X--X-~I~-X-P-X
    X--*-~~~-X---X
    X----~~~-X--ZX
    XXXXXXXXXXXXXX
  `,
});
