# Ljuden i Eat a Brainrot

Alla ljudeffekter är gjorda lokalt med AI på Carls dator (2026-12-12), utan inspelade eller köpta ljud:

- **Modell:** Stable Audio Open 1.0 (Stability AI Community License: fri att använda i ett spel med under 1 miljon USD i årsintäkt).
- **Generering:** `D:\GamesProjects\ai-ljud\gen_eab_sfx.py`, med prompterna i filen och fyra varianter per ljud.
- **Val och kodning:** `eab_valj.py koda …` (trimmas, normaliseras och kodas som AAC m4a).

| Fil | Används när | Vald variant |
|---|---|---|
| sfx/chomp.m4a | slemmet tar ett bett | 3 |
| sfx/gulp.m4a | en brainrot sväljs | 3 |
| sfx/burp.m4a | rapen efter maten | 4 |
| sfx/coin.m4a | pengar hämtas | 2 |
| sfx/buy.m4a | köp från bandet | 2 |
| sfx/bump.m4a | går inte (fullt, för dyrt, för stor) | 2 |
| sfx/click.m4a | knappar | 4 |
| sfx/open.m4a | en ruta öppnas | 4 |
| sfx/star.m4a | ny sort att äta | 2 |
| sfx/win.m4a | gåva, byte klart, ny vän | 2 |
| sfx/gift.m4a | present från en kompis | 2 |

- **Musik** (`music/game.m4a`, ny 2026-12-16, Carl: «GÖR NY LÅT»): ACE-Step v1 3.5B (Apache 2.0), `gen_eab_lugn_musik.py game` tagning 1 (frö 13719), lugn italiensk kafémusik (mandolin, dragspel, nylongitarr, 88 bpm). Vald före tagning 2 med CLAP (lugn 0,59 mot 0,42). `EAB_MUS=ut-eab-lugn/musik eab_valj.py musik game=1` gör en 66,8 s slinga. Spelas med gain 0,28. Den gamla tarantellan ligger i `ai-ljud/ut-eab/musik/game_gammal.m4a`.
- **Lyssna på alla varianter:** https://claude.ai/artifact/WRmsvBe9jnbHCrXB1k2DC3
