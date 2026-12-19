// Legend: X=Wall  P=Pine  O=Start  S=Key  Z=Chimney  #=Gift
//         I=RedSwitch  L/l=RedGate (h/v)  R=BlueSwitch  T/t=BlueGate (h/v)
//         ~=Ice  B=Cracked  *=Cookie  +=Gluhwein  a/b=Laser (h/v)  H/V=Dog (h/v)
window.LSX_REGISTER_LEVEL({
  id: 6,
  chapter: 2,
  par: 40,
  difficulty: "Medium",
  name: { de: "7. Enger Durchgang", en: "7. Narrow Squeeze" },
  hint: {
    de: "Welches Geschenk zuerst? Ein falscher Schub versperrt die gesamte Halle!",
    en: "Which gift goes first? One wrong push blocks the whole hall!",
  },
  map: `
    XXXXXXXXXXXXXX
    X-O------X--ZX
    X--#--#--l---X
    X--X--X--X-*-X
    X--I--I--X-S-X
    X--*-----X---X
    X--X--X--X-P-X
    X--------X---X
    XXXXXXXXXXXXXX
  `,
});
