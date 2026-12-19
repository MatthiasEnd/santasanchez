// Legend: X=Wall  P=Pine  O=Start  S=Key  Z=Chimney  #=Gift
//         I=RedSwitch  L/l=RedGate (h/v)  R=BlueSwitch  T/t=BlueGate (h/v)
//         ~=Ice  B=Cracked  *=Cookie  +=Gluhwein  a/b=Laser (h/v)  H/V=Dog (h/v)
window.LSX_REGISTER_LEVEL({
  id: 7,
  chapter: 2,
  par: 65,
  difficulty: "Medium",
  name: { de: "8. Die Schleuse", en: "8. The Airlock" },
  hint: {
    de: "Ein Geschenk hält das rote Tor offen, das andere muss hindurch zum blauen Schalter.",
    en: "One gift holds the red gate open while the other rides through to the blue switch.",
  },
  map: `
    XXXXXXXXXXXXXX
    XPP----PP--SPX
    XP-O-I--l---PX
    XP------P---PX
    XPP-#-P-PR--PX
    XP--#P--PP-PPX
    XPP-----PPtPPX
    XPPPPPPPPPZPPX
    XXXXXXXXXXXXXX
  `,
});
