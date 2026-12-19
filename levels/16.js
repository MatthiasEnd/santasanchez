// Legend: X=Wall  P=Pine  O=Start  S=Key  Z=Chimney  #=Gift
//         I=RedSwitch  L/l=RedGate (h/v)  R=BlueSwitch  T/t=BlueGate (h/v)
//         ~=Ice  B=Cracked  *=Cookie  +=Gluhwein  a/b=Laser (h/v)  H/V=Dog (h/v)
window.LSX_REGISTER_LEVEL({
  id: 15,
  chapter: 3,
  par: 138,
  difficulty: "Expert",
  name: { de: "16. Mitternachtswache", en: "16. Midnight Watch" },
  hint: {
    de: "Zwei Wachhunde, vier Schalter, drei Geschenke: Rot öffnet den Schlüssel, danach muss Blau aus den Resten gebaut werden.",
    en: "Two watchdogs, four switches, three gifts: red unlocks the key, then blue must be rebuilt from the pieces.",
  },
  map: `
    XXXXXXXXXXXXXX
    XS-l--*P---tZX
    XPPPR-RP--IPPX
    XP+----V+--*PX
    XO--P+------PX
    XP--##-P-*I-PX
    XPP--#-H--PPPX
    XPPPPPPPPPPPPX
    XXXXXXXXXXXXXX
  `,
});
