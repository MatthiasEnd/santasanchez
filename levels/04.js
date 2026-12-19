// Legend: X=Wall  P=Pine  O=Start  S=Key  Z=Chimney  #=Gift
//         I=RedSwitch  L/l=RedGate (h/v)  R=BlueSwitch  T/t=BlueGate (h/v)
//         ~=Ice  B=Cracked  *=Cookie  +=Gluhwein  a/b=Laser (h/v)  H/V=Dog (h/v)
window.LSX_REGISTER_LEVEL({
  id: 3,
  chapter: 1,
  par: 45,
  difficulty: "Easy",
  name: { de: "4. Doppelt verpackt", en: "4. Double Wrapped" },
  hint: {
    de: "Zwei Geschenke, zwei Schalter: ein Geschenk in der Ecke bleibt dort für immer.",
    en: "Two gifts, two switches: a gift pushed into a corner stays there forever.",
  },
  map: `
    XXXXXXXXXXXXXX
    XPP------PPSPX
    XP-O-----PPLPX
    XP---P---I--PX
    XP---##-P---PX
    XPP-----I---PX
    XP-*----PP-ZPX
    XPPPPP--PPPPPX
    XXXXXXXXXXXXXX
  `,
});
