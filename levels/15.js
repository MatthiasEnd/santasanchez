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
    de: "Vier Becher Glühwein verdunkeln und verschwimmen dir die Sicht: Lebkuchen machen nüchtern, aber nur, wenn du schon getrunken hast.",
    en: "Four mugs of mulled wine dim your lantern and sway your vision: gingerbread clears your head, but only once you have had a drink.",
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
