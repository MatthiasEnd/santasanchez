// Legend: X=Wall  P=Pine  O=Start  S=Key  Z=Chimney  #=Gift
//         I=RedSwitch  L/l=RedGate (h/v)  R=BlueSwitch  T/t=BlueGate (h/v)
//         ~=Ice  B=Cracked  *=Cookie  +=Gluhwein  a/b=Laser (h/v)  H/V=Dog (h/v)
window.LSX_REGISTER_LEVEL({
  id: 19,
  chapter: 4,
  par: 108,
  difficulty: "Master",
  name: { de: "20. Die Bruchschleuse", en: "20. The Shattered Airlock" },
  hint: {
    de: "Ein blauer Schalter wartet hinter dem roten Tor, der andere davor: und jeder rissige Schritt zählt.",
    en: "One blue switch waits behind the red gate, the other in front of it: and every cracked step counts.",
  },
  map: `
    XXXXXXXXXXXXXX
    XPP-I---P--SPX
    XP-OI---l---PX
    XP-B---BP--RPX
    XPR-P-#-P---PX
    XPB---#-PPPPPX
    XP----B#--tZPX
    XPPPPP--PPPPPX
    XXXXXXXXXXXXXX
  `,
});
