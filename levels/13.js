// Legend: X=Wall  P=Pine  O=Start  S=Key  Z=Chimney  #=Gift
//         I=RedSwitch  L/l=RedGate (h/v)  R=BlueSwitch  T/t=BlueGate (h/v)
//         ~=Ice  B=Cracked  *=Cookie  +=Gluhwein  a/b=Laser (h/v)  H/V=Dog (h/v)
window.LSX_REGISTER_LEVEL({
  id: 12,
  chapter: 3,
  par: 106,
  difficulty: "Hard",
  name: { de: "13. Die Heiligen Drei Könige", en: "13. The Three Kings" },
  hint: {
    de: "Drei Geschenke stehen Schulter an Schulter: wer zuerst geht, entscheidet über die anderen beiden.",
    en: "Three gifts stand shoulder to shoulder: whichever leaves first decides the fate of the other two.",
  },
  map: `
    XXXXXXXXXXXXXX
    XS*l-I--+-t-ZX
    XPPP-P----PPPX
    XP-#---+---PPX
    XPO#-+PP----PX
    XP-#--PPI---PX
    XPP-P----PRPPX
    XPPPP*PP-PPPPX
    XXXXXXXXXXXXXX
  `,
});
