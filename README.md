# Eat a Brainrot

Eget spel av 8bitcat i low poly: köp brainrots från rullbandet, låt dem tjäna pengar i din bas, och ät dem som är
mindre än du för att växa. Speldesign: [DESIGN.md](DESIGN.md). App Store: Apple ID 6846432826, bundle
`io.eightbitcat.eatabrainrot`.

## Köra
```
node tools/serve.mjs            # http://localhost:8971
```
Styrning: dra var som helst (eller WASD/piltangenter), knappen nere till höger (eller mellanslag/E) köper och äter
(håll), Q säljer. Parametrar: `?bot` låter en enkel bot spela, `&fast` kör 4× fart, `&seed=N` fast slump,
`?testkop=1` låtsas köpa.

## Filer
| Fil | Vad |
|---|---|
| `js/game.js` | Logiken utan grafik (bandet, köp, inkomst, äta, rivaler). Körs också i node. |
| `js/data.js` | Brainrots, priser, kartan, husen, socklarna, krafter, slem. |
| `js/models.js` | Modeller i kod (mjuka leksaker, sammanslagna), Chomp och föremålen. `models-more-1/2/3.js` har våra egna brainrots, `models-meme-1/2/3.js` memefigurerna, `builder.js` byggklassen. |
| `js/scenery.js` | Världen: mark, stigar, band, portaler, hus, socklar, växter och Månbasen. |
| `css/ikoner.css` | Alla ikoner. Ritas av `python tools/ikoner.py`, ändra aldrig filen för hand. |
| `js/main.js` | Grafik, kamera, styrning, HUD, etiketter, rutor. |
| `js/save.js` | Sparfil `eatabrainrot.save2`, boken, dagens gåva, streak, köp. |
| `js/shop.js`, `js/notify.js` | Köp i appen (StoreKit via @capgo/native-purchases) och lokala notiser. |
| `js/i18n.js`, `js/audio.js` | Engelska/svenska, ljud (syntljud tills AI-ljuden finns). |

## Prov
```
node tools/economy.mjs [minuter] [ätkvot]          # ekonomin med en perfekt bot, utan grafik
node tools/shot.mjs start|bot|base|belt|eat|panel:<namn> [bredd] [höjd]   # skärmbild (servern måste köra)
node tools/omritning.mjs efter [scen,…|ark]         # skärmbilder av alla vyer, eller ark med alla modeller (PORT=<port>)
node tools/arkvy.mjs "set=cr&only=pizza,bus" ut.png # valda modeller på nära håll
node tools/gc-bilder.mjs                            # Game Center-bilderna
node tools/dbg.mjs "<uttryck>"                      # kör ett uttryck i sidan
```

Typsnitt: Modak och Fredoka (SIL Open Font License, `css/fonts/`).
