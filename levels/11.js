// Legend: X=Wall  P=Pine  O=Start  S=Key  Z=Chimney  #=Gift
//         I=RedSwitch  L/l=RedGate (h/v)  R=BlueSwitch  T/t=BlueGate (h/v)
//         ~=Ice  B=Cracked  *=Cookie  +=Gluhwein  a/b=Laser (h/v)  H/V=Dog (h/v)
window.LSX_REGISTER_LEVEL({
  id: 10,
  chapter: 2,
  par: 68,
  difficulty: "Medium+",
  name: { de: "11. Lichter-Tresor", en: "11. Lantern Vault" },
  hint: {
    de: "Beide Farben öffnen getrennte Kammern — rot für den Schlüssel, blau für den Schornstein!",
    en: "Both colors open separate vaults — red for the key, blue for the chimney!",
  },
  map: `
    XXXXXXXXXXXXXX
    X-O--#-b-X--SX
    X---X----l---X
    X-I---I--X-b-X
    X---a--#-XXXXX
    X-P-#--R-X---X
    X---X----t---X
    X-*----*-X--ZX
    XXXXXXXXXXXXXX
  `,
});
