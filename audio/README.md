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

- **Musik** (`music/game.m4a`, ACE-Step): kommer när den har gjorts. Tills dess spelar `js/audio.js` sin syntes.
- **Lyssna på alla varianter:** https://claude.ai/artifact/VVECuiVqV5ygHYdyWqoJgG
