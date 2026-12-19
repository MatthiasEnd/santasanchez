// Legend: X=Wall  P=Pine  O=Start  S=Key  Z=Chimney  #=Gift
//         I=RedSwitch  L/l=RedGate (h/v)  R=BlueSwitch  T/t=BlueGate (h/v)
//         ~=Ice  B=Cracked  *=Cookie  +=Gluhwein  a/b=Laser (h/v)  H/V=Dog (h/v)
window.LSX_REGISTER_LEVEL({
  id: 17,
  chapter: 3,
  par: 148,
  difficulty: "Expert",
  name: { de: "18. Doppelt verschnürt", en: "18. Twice Tied" },
  hint: {
    de: "Nur zwei Geschenke für vier Schalter: baue Rot, hole den Schlüssel und schnüre dann alles für Blau neu.",
    en: "Only two gifts for four switches: build red, grab the key, then retie everything for blue.",
  },
  map: `
    XXXXXXXXXXXXXX
    XPPP-+--PPPPPX
    XS-l--IP*--PPX
    XPPP#------PPX
    XO-#-P*PP--PPX
    XP+----PPI+tZX
    XPP--*-RR-PPPX
    XPPPP---PPPPPX
    XXXXXXXXXXXXXX
  `,
});
