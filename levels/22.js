// Legend: X=Wall  P=Pine  O=Start  S=Key  Z=Chimney  #=Gift
//         I=RedSwitch  L/l=RedGate (h/v)  R=BlueSwitch  T/t=BlueGate (h/v)
//         ~=Ice  B=Cracked  *=Cookie  +=Gluhwein  a/b=Laser (h/v)  H/V=Dog (h/v)
window.LSX_REGISTER_LEVEL({
  id: 21,
  chapter: 4,
  par: 133,
  difficulty: "Grandmaster",
  name: { de: "22. Der Zuckerschlosser", en: "22. The Candy Locksmith" },
  hint: {
    de: "Vor dem Schlüsseltor liegt ein blauer Schalter: drei Geschenke müssen erst Rot und dann Blau bedienen.",
    en: "A blue switch guards the key gate's doorstep: three gifts must serve red first and blue after.",
  },
  map: `
    XXXXXXXXXXXXXX
    XPPP--PPPPPPPX
    XP-O-+-#--PPPX
    XPPIP-##P+RlSX
    XP----P+--RPPX
    XP-*------*tZX
    XPPI-P----PPPX
    XPPPP---PPPPPX
    XXXXXXXXXXXXXX
  `,
});
