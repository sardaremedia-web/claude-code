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
