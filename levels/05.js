// Legend: X=Wall  P=Pine  O=Start  S=Key  Z=Chimney  #=Gift
//         I=RedSwitch  L/l=RedGate (h/v)  R=BlueSwitch  T/t=BlueGate (h/v)
//         ~=Ice  B=Cracked  *=Cookie  +=Gluhwein  a/b=Laser (h/v)  H/V=Dog (h/v)
window.LSX_REGISTER_LEVEL({
  id: 4,
  chapter: 1,
  par: 34,
  difficulty: "Medium",
  name: { de: "5. Dünner Schnee", en: "5. Thin Snow" },
  hint: {
    de: "Rissiger Schnee hält nur einmal: nimm das Geschenk mit über die Brücke, sonst bist du abgeschnitten.",
    en: "Cracked snow holds only once: bring the gift across the bridge with you or you are cut off.",
  },
  map: `
    XXXXXXXXXXXXXX
    XPP---PPPPS-PX
    XP-O--PPPPPLPX
    XP--#--PP----X
    XP-----BB----X
    XP-*---PP-B--X
    XPP----PP-I-ZX
    XPPPPPPPPPPPPX
    XXXXXXXXXXXXXX
  `,
});
