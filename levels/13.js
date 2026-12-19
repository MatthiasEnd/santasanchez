// Legend: X=Wall  P=Pine  O=Start  S=Key  Z=Chimney  #=Gift
//         I=RedSwitch  L/l=RedGate (h/v)  R=BlueSwitch  T/t=BlueGate (h/v)
//         ~=Ice  B=Cracked  *=Cookie  +=Gluhwein  a/b=Laser (h/v)  H/V=Dog (h/v)
window.LSX_REGISTER_LEVEL({
  id: 12,
  chapter: 3,
  par: 78,
  difficulty: "Hard",
  name: { de: "13. Drei Kisten", en: "13. Three-Gift Squeeze" },
  hint: {
    de: "Schlüssel hinter Rot, Schornstein hinter Blau — nutze alle drei Geschenke clever!",
    en: "Key behind red, chimney behind blue — maneuver all three gifts carefully!",
  },
  map: `
    XXXXXXXXXXXXXX
    X-O--XX--X--SX
    X-#--#X--l---X
    X--X--I--X-*-X
    X--#--I--XXXXX
    X--X-XX--X---X
    X-----R--t---X
    X--*--X--X--ZX
    XXXXXXXXXXXXXX
  `,
});
