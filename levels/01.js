// Legend: X=Wall  P=Pine  O=Start  S=Key  Z=Chimney  #=Gift
//         I=RedSwitch  L/l=RedGate (h/v)  R=BlueSwitch  T/t=BlueGate (h/v)
//         ~=Ice  B=Cracked  *=Cookie  +=Gluhwein  a/b=Laser (h/v)  H/V=Dog (h/v)
window.LSX_REGISTER_LEVEL({
  id: 0,
  chapter: 1,
  par: 34,
  difficulty: "Tutorial",
  name: { de: "1. Erster Schnee", en: "1. First Snowfall" },
  hint: {
    de: "Schiebe das Geschenk auf den roten Schalter: dann öffnet sich das Zuckerstangen-Tor zum Schlüssel.",
    en: "Push the gift onto the red switch to open the candy-cane gate to the key.",
  },
  map: `
    XXXXXXXXXXXXXX
    XPP----PPPPPPX
    XP-O-----PP-SX
    XP---#---l--PX
    XP-------PP-PX
    XPP---I--PPPPX
    XP-*--------PX
    XPPP----PP-ZPX
    XXXXXXXXXXXXXX
  `,
});
