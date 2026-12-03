---
name: brand-reveal
description: Вертикальный (1080x1920) брендинг-ролик 11 с «логотип → брендбук → носители → финал» по референсу. Рендер Canvas через Playwright, звук синтезом numpy.
---
# brand-reveal
1. Логотип (PDF/SVG) → `pdftocairo -svg`, вытащить белый path → `mark.d`.
2. Сцены в `scene.js` (draw(t) детерминирован): ткань с паттерном знака → сборка знака → шрифт+цвета → лайтбокс → телефон → финал на ткани.
3. Поменять бренд: константы `BRAND`, `SUB`, палитра `C`, `SWATCHES`, тексты в `header()` и `sceneFinal()`.
4. `node render.js frames` (330 кадров), `python3 sound.py`, затем
   `ffmpeg -framerate 30 -i frames/%04d.jpg -i sound.wav -c:v libx264 -crf 17 -pix_fmt yuv420p -c:a aac -ar 48000 -af loudnorm=I=-14:TP=-1.5 -shortest out.mp4`
5. Проверить контакт-лист и LUFS перед сдачей.

## Вариант 16:9 — только логотип (10 с, без текста)
`SCENE=scene16.js LIB=lib16.js VW=1920 VH=1080 DUR=10 node render.js f16`, звук `python3 sound16.py` → sound16.wav.
Сцены: световые полосы по наклону знака → сходятся в 4 полосы → знак собирается (удар 3.35 с) → объёмный знак с бликом → 4 синие полосы заливают кадр → финал белый знак на #0E3473.

## v2 — логотип собирается из 4 частей (16:9, 60 fps, motion blur)
`SCENE=scene3.js LIB=lib16.js VW=1920 VH=1080 DUR=10 FPS=60 SUB=4 node render.js f3` (SUB = субкадры для motion blur, затвор 180°).
Звук: `pip install scipy pyloudnorm`, `python3 sound3.py` → sound3.wav (−14 LUFS, true peak ≤ −1.4 dBFS).
Части знака: 4 параллелограмма (2 колонки × верх/низ), границы в `PIECES`; после сборки рисуется цельный знак, свечение — отдельным bloom-слоем.
Звук: свист каждой части (полосовой шум со свипом, панорама с её стороны) → щелчок + нота D5/F#5/A5/D6 → суб-удар + колокольный аккорд → райзер → финальный аккорд D-dur.
