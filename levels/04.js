// Legend: X=Wall  P=Pine  O=Start  S=Key  Z=Chimney  #=Gift
//         I=RedSwitch  L/l=RedGate (h/v)  R=BlueSwitch  T/t=BlueGate (h/v)
//         ~=Ice  B=Cracked  *=Cookie  +=Gluhwein  a/b=Laser (h/v)  H/V=Dog (h/v)
window.LSX_REGISTER_LEVEL({
  id: 3,
  chapter: 1,
  par: 35,
  difficulty: "Easy+",
  name: { de: "4. Doppeltes Rot", en: "4. Double Red" },
  hint: {
    de: "Beide roten Schalter gleichzeitig belegen — Vorsicht vor toten Ecken!",
    en: "Hold both red switches at once — watch out for dead corners!",
  },
  map: `
    XXXXXXXXXXXXXX
    X-O------X--SX
    X--#--I--l---X
    X--*--X--X-*-X
    X---#----X---X
    X-P---I--X---X
    X-----X--X-P-X
    X--*-----X--ZX
    XXXXXXXXXXXXXX
  `,
});
