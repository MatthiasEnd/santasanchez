// Legend: X=Wall  P=Pine  O=Start  S=Key  Z=Chimney  #=Gift
//         I=RedSwitch  L/l=RedGate (h/v)  R=BlueSwitch  T/t=BlueGate (h/v)
//         ~=Ice  B=Cracked  *=Cookie  +=Gluhwein  a/b=Laser (h/v)  H/V=Dog (h/v)
window.LSX_REGISTER_LEVEL({
  id: 14,
  chapter: 3,
  par: 146,
  difficulty: "Expert",
  name: { de: "15. Glühweinmarkt", en: "15. Mulled Wine Market" },
  hint: {
    de: "Vier Becher Glühwein verdrehen dir die Steuerung: Lebkuchen machen nüchtern, aber nur, wenn du schon getrunken hast.",
    en: "Four mugs of mulled wine twist your controls: gingerbread sobers you up, but only once you have had a drink.",
  },
  map: `
    XXXXXXXXXXXXXX
    XPPP*-PPPP-lSX
    XP-O-+-#--+-PX
    XPPIRP-P##--PX
    XP+-PI-P-P--PX
    XP-----+--P-PX
    XT----P---PPPX
    XZP**-PPPPPPPX
    XXXXXXXXXXXXXX
  `,
});
