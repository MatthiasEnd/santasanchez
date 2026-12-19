// Legend: X=Wall  P=Pine  O=Start  S=Key  Z=Chimney  #=Gift
//         I=RedSwitch  L/l=RedGate (h/v)  R=BlueSwitch  T/t=BlueGate (h/v)
//         ~=Ice  B=Cracked  *=Cookie  +=Gluhwein  a/b=Laser (h/v)  H/V=Dog (h/v)
window.LSX_REGISTER_LEVEL({
  id: 0,
  chapter: 1,
  par: 25,
  difficulty: "Tutorial",
  name: { de: "1. Erstes Dach", en: "1. First Rooftop" },
  hint: {
    de: "Schiebe das Geschenk auf den roten Schalter, um das Zuckerstangen-Tor zu öffnen.",
    en: "Push the gift onto the red switch to open the candy-stripe gate.",
  },
  map: `
    XXXXXXXXXXXXXX
    X-O--*---X--ZX
    X--#-----l---X
    X--X--I--X-*-X
    X--X-----X---X
    X-P---*--X-S-X
    X-----X--X---X
    X--*--X--X-P-X
    XXXXXXXXXXXXXX
  `,
});
