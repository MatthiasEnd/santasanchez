// Legend: X=Wall  P=Pine  O=Start  S=Key  Z=Chimney  #=Gift
//         I=RedSwitch  L/l=RedGate (h/v)  R=BlueSwitch  T/t=BlueGate (h/v)
//         ~=Ice  B=Cracked  *=Cookie  +=Gluhwein  a/b=Laser (h/v)  H/V=Dog (h/v)
window.LSX_REGISTER_LEVEL({
  id: 2,
  chapter: 1,
  par: 25,
  difficulty: "Easy",
  name: { de: "3. Der Eisteich", en: "3. The Frozen Pond" },
  hint: {
    de: "Auf Eis rutscht alles bis zum nächsten Hindernis: lass die Tanne im Teich dein Geschenk bremsen.",
    en: "On ice everything slides until it hits something: let the pine in the pond stop your gift.",
  },
  map: `
    XXXXXXXXXXXXXX
    XPPPPPIPPPPSPX
    XP-O-~~~~~PlPX
    XP--#~~P~~---X
    XPP--~~~~~---X
    XP-*-~~~~~--ZX
    XPP------PPPPX
    XPPPPP--PPPPPX
    XXXXXXXXXXXXXX
  `,
});
