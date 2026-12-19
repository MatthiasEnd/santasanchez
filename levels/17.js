// Legend: X=Wall  P=Pine  O=Start  S=Key  Z=Chimney  #=Gift
//         I=RedSwitch  L/l=RedGate (h/v)  R=BlueSwitch  T/t=BlueGate (h/v)
//         ~=Ice  B=Cracked  *=Cookie  +=Gluhwein  a/b=Laser (h/v)  H/V=Dog (h/v)
window.LSX_REGISTER_LEVEL({
  id: 16,
  chapter: 3,
  par: 110,
  difficulty: "Expert",
  name: { de: "17. Die brüchige Galerie", en: "17. The Cracked Gallery" },
  hint: {
    de: "Rissiger Schnee trägt dich nur einmal, und Geschenke kommen nie über ein Loch: wohin darfst du zuerst treten?",
    en: "Cracked snow carries you only once and gifts never cross a hole: where may you step first?",
  },
  map: `
    XXXXXXXXXXXXXX
    XZt-----PPPPPX
    XPP-P-B--P-PPX
    XO---P--I---PX
    XP-#B#-PP-B-PX
    XPP-#--PP---PX
    XP--P-BR--I-PX
    XPPPP---PPPlSX
    XXXXXXXXXXXXXX
  `,
});
