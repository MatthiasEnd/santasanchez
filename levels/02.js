// Legend: X=Wall  P=Pine  O=Start  S=Key  Z=Chimney  #=Gift
//         I=RedSwitch  L/l=RedGate (h/v)  R=BlueSwitch  T/t=BlueGate (h/v)
//         ~=Ice  B=Cracked  *=Cookie  +=Gluhwein  a/b=Laser (h/v)  H/V=Dog (h/v)
window.LSX_REGISTER_LEVEL({
  id: 1,
  chapter: 1,
  par: 55,
  difficulty: "Easy",
  name: { de: "2. Zwei Zuckerstangen", en: "2. Two Candy Canes" },
  hint: {
    de: "Rot bewacht den Schlüssel, Blau den Kamin: jedes Tor braucht sein eigenes Geschenk.",
    en: "Red guards the key, blue guards the chimney: each gate needs its own gift.",
  },
  map: `
    XXXXXXXXXXXXXX
    XS-lPP---PPPPX
    XPP---------PX
    XP-O--PP-I--PX
    XP-------P#-PX
    XP-#--------PX
    XP----R-PP-tPX
    XPP*--PPPPPZPX
    XXXXXXXXXXXXXX
  `,
});
