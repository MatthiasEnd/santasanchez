// Legend: X=Wall  P=Pine  O=Start  S=Key  Z=Chimney  #=Gift
//         I=RedSwitch  L/l=RedGate (h/v)  R=BlueSwitch  T/t=BlueGate (h/v)
//         ~=Ice  B=Cracked  *=Cookie  +=Gluhwein  a/b=Laser (h/v)  H/V=Dog (h/v)
window.LSX_REGISTER_LEVEL({
  id: 4,
  chapter: 1,
  par: 25,
  difficulty: "Easy+",
  name: { de: "5. Dünner Schnee", en: "5. Thin Snow" },
  hint: {
    de: "Brüchiger Schnee bricht hinter dir weg — hole das Geschenk zuerst!",
    en: "Cracked snow breaks behind you — maneuver the gift before crossing!",
  },
  map: `
    XXXXXXXXXXXXXX
    X-O-BB---X--SX
    X-X-XX-B-l---X
    X---#--I-X-*-X
    X---X----X---X
    X-P-B-*--X---X
    X---X-B--X-P-X
    X---*-B--X--ZX
    XXXXXXXXXXXXXX
  `,
});
