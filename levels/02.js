// Legend: X=Wall  P=Pine  O=Start  S=Key  Z=Chimney  #=Gift
//         I=RedSwitch  L/l=RedGate (h/v)  R=BlueSwitch  T/t=BlueGate (h/v)
//         ~=Ice  B=Cracked  *=Cookie  +=Gluhwein  a/b=Laser (h/v)  H/V=Dog (h/v)
window.LSX_REGISTER_LEVEL({
  id: 1,
  chapter: 1,
  par: 35,
  difficulty: "Easy",
  name: { de: "2. Zwei Farben", en: "2. Two Colors" },
  hint: {
    de: "Erst Rot öffnen, dann Blau freischalten — kein Tor lässt sich umlaufen!",
    en: "Open red first, then unlock blue — neither gate can be bypassed!",
  },
  map: `
    XXXXXXXXXXXXXX
    X-O--X---X--SX
    X-#--l---t---X
    X--I-X-R-X-*-X
    X----X-#-X---X
    X-P--X---X-P-X
    X--*-X---X---X
    X----X-*-X--ZX
    XXXXXXXXXXXXXX
  `,
});
