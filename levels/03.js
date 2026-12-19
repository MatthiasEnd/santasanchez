// Legend: X=Wall  P=Pine  O=Start  S=Key  Z=Chimney  #=Gift
//         I=RedSwitch  L/l=RedGate (h/v)  R=BlueSwitch  T/t=BlueGate (h/v)
//         ~=Ice  B=Cracked  *=Cookie  +=Gluhwein  a/b=Laser (h/v)  H/V=Dog (h/v)
window.LSX_REGISTER_LEVEL({
  id: 2,
  chapter: 1,
  par: 50,
  difficulty: "Easy",
  name: { de: "3. Eis-Stopper", en: "3. Ice Bumper" },
  hint: {
    de: "Schiebe das Geschenk über das Glatteis genau gegen die Wand auf den Schalter.",
    en: "Bank the gift across the ice so it stops right against the wall on the switch.",
  },
  map: `
    XXXXXXXXXXXXXX
    X-O---*--X--SX
    X-X-~~~~-l---X
    X-#-~~~~-X-*-X
    X---~~X~-X---X
    X-P-~~XI-X---X
    X---~~~--X-P-X
    X-*------X--ZX
    XXXXXXXXXXXXXX
  `,
});
