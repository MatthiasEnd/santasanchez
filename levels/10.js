// Legend: X=Wall  P=Pine  O=Start  S=Key  Z=Chimney  #=Gift
//         I=RedSwitch  L/l=RedGate (h/v)  R=BlueSwitch  T/t=BlueGate (h/v)
//         ~=Ice  B=Cracked  *=Cookie  +=Gluhwein  a/b=Laser (h/v)  H/V=Dog (h/v)
window.LSX_REGISTER_LEVEL({
  id: 9,
  chapter: 2,
  par: 90,
  difficulty: "Hard",
  name: { de: "10. Hinterste zuerst", en: "10. Furthest First" },
  hint: {
    de: "Manche Geschenke müssen weiter reisen, als es scheint: welcher Schalter wird zuerst belegt?",
    en: "Some gifts have to travel further than it seems: which switch should be filled first?",
  },
  map: `
    XXXXXXXXXXXXXX
    XPP--RIPP--tZX
    XP-O-+-P-#-PPX
    XPP---PP--#-PX
    XSl-P------*PX
    XPP---+-----PX
    XPP*---P--+PPX
    XPPPP*-PPPPPPX
    XXXXXXXXXXXXXX
  `,
});
