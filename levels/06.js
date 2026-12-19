// Legend: X=Wall  P=Pine  O=Start  S=Key  Z=Chimney  #=Gift
//         I=RedSwitch  L/l=RedGate (h/v)  R=BlueSwitch  T/t=BlueGate (h/v)
//         ~=Ice  B=Cracked  *=Cookie  +=Gluhwein  a/b=Laser (h/v)  H/V=Dog (h/v)
window.LSX_REGISTER_LEVEL({
  id: 5,
  chapter: 1,
  par: 50,
  difficulty: "Medium",
  name: { de: "6. Lichter und Wachhund", en: "6. Lights and Watchdog" },
  hint: {
    de: "Warte, bis die Lichterkette erlischt, und weiche dem Wachhund aus: ein Geschenk im Weg verkürzt seine Runde.",
    en: "Wait for the fairy lights to dim and dodge the watchdog: a gift in his lane shortens his patrol.",
  },
  map: `
    XXXXXXXXXXXXXX
    XP-O---PPb--SX
    XP--#--l-b--PX
    XP-#---PPPPPPX
    XP-----I----PX
    XPP--R--H---PX
    XP*-------PPPX
    XPPPPPPPP-tZPX
    XXXXXXXXXXXXXX
  `,
});
