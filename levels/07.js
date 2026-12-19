// Legend: X=Wall  P=Pine  O=Start  S=Key  Z=Chimney  #=Gift
//         I=RedSwitch  L/l=RedGate (h/v)  R=BlueSwitch  T/t=BlueGate (h/v)
//         ~=Ice  B=Cracked  *=Cookie  +=Gluhwein  a/b=Laser (h/v)  H/V=Dog (h/v)
window.LSX_REGISTER_LEVEL({
  id: 6,
  chapter: 2,
  par: 74,
  difficulty: "Medium",
  name: { de: "7. Geschenke unter der Tanne", en: "7. Gifts Under the Pine" },
  hint: {
    de: "Neu: Glühwein verdunkelt und schwankt dir die Sicht! Mit Lebkuchen wird es wieder klar.",
    en: "New: Mulled wine dims your lantern and sways your view! Gingerbread clears your head again.",
  },
  map: `
    XXXXXXXXXXXXXX
    XS-l---+PPPPPX
    XPPP#P#-P*PPPX
    XPO--------PPX
    XP---P*----PPX
    XPP-+----+PPPX
    XPPP-P-+IPPPPX
    XPPPPPPR--tZPX
    XXXXXXXXXXXXXX
  `,
});
