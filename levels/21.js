// Legend: X=Wall  P=Pine  O=Start  S=Key  Z=Chimney  #=Gift
//         I=RedSwitch  L/l=RedGate (h/v)  R=BlueSwitch  T/t=BlueGate (h/v)
//         ~=Ice  B=Cracked  *=Cookie  +=Gluhwein  a/b=Laser (h/v)  H/V=Dog (h/v)
window.LSX_REGISTER_LEVEL({
  id: 20,
  chapter: 4,
  par: 88,
  difficulty: "Master",
  name: { de: "21. Schneesturm-Bande", en: "21. Blizzard Bank Shot" },
  hint: {
    de: "Vier Schalter, drei Geschenke, ein Eisfeld: manche Schüsse gelingen nur mit einem Geschenk als Bande.",
    en: "Four switches, three gifts, one ice field: some shots only work with a gift as the cushion.",
  },
  map: `
    XXXXXXXXXXXXXX
    XPP---PPPPPPPX
    XP-O##~~~~-+PX
    XPP-~~~~~~IPPX
    XSl#~~~~P~-tZX
    XPP-~~~P~~-PPX
    XP-+-~~~~I-RPX
    XPPP---*RPPPPX
    XXXXXXXXXXXXXX
  `,
});
