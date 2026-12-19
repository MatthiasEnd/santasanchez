// Legend: X=Wall  P=Pine  O=Start  S=Key  Z=Chimney  #=Gift
//         I=RedSwitch  L/l=RedGate (h/v)  R=BlueSwitch  T/t=BlueGate (h/v)
//         ~=Ice  B=Cracked  *=Cookie  +=Gluhwein  a/b=Laser (h/v)  H/V=Dog (h/v)
window.LSX_REGISTER_LEVEL({
  id: 11,
  chapter: 2,
  par: 53,
  difficulty: "Hard-",
  name: { de: "12. Hund & Schalter", en: "12. Hound & Switches" },
  hint: {
    de: "Schiebe genau zwischen den Runden des Wachhundes — erst Schlüssel, dann Schornstein.",
    en: "Push between the watchdog’s patrols — key behind red, chimney behind blue.",
  },
  map: `
    XXXXXXXXXXXXXX
    X-O-#----X--SX
    X---X-H--l---X
    X-I-#-I--X---X
    X--------XXXXX
    X-P---#--X-b-X
    X---*-R--t---X
    X--------X--ZX
    XXXXXXXXXXXXXX
  `,
});
