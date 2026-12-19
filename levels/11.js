// Legend: X=Wall  P=Pine  O=Start  S=Key  Z=Chimney  #=Gift
//         I=RedSwitch  L/l=RedGate (h/v)  R=BlueSwitch  T/t=BlueGate (h/v)
//         ~=Ice  B=Cracked  *=Cookie  +=Gluhwein  a/b=Laser (h/v)  H/V=Dog (h/v)
window.LSX_REGISTER_LEVEL({
  id: 10,
  chapter: 2,
  par: 103,
  difficulty: "Hard",
  name: { de: "11. Rissige Brücken", en: "11. Cracked Bridges" },
  hint: {
    de: "Jeder rissige Fleck trägt dich nur einmal: plane die Wege beider Geschenke, bevor du losläufst.",
    en: "Each cracked patch carries you only once: plan both gifts' routes before you set off.",
  },
  map: `
    XXXXXXXXXXXXXX
    XPPP-*-PPS-lPX
    XP-O##B--PP--X
    XPP-----BP--RX
    XP--B--P---BPX
    XPP--P-B--P-PX
    XZt-----I-B-PX
    XPPPPP--PPPPPX
    XXXXXXXXXXXXXX
  `,
});
