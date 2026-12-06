# Sardare Studio — жөндеу жоспары (3D видео)

Подкаст + фотостудия бөлмесінің ескі күйінен дайын студияға дейінгі қадамдық 3D видео.
Remotion + @remotion/three (React Three Fiber). 1920×1080, 30 fps, ≈ 5:56.

## Іске қосу

```bash
npm install
npm run studio      # алдын ала қарау
npm run render      # out/sardare-studio-zhondeu.mp4
```

GPU жоқ ортада `--gl=swangle` (бағдарламалық WebGL) қолданылады.

## Құрылым

- `src/timeline.ts` — тараулар, ұзақтықтар, камера жолдары, жөндеу кестесі
- `src/content.ts` — экрандағы барлық қазақша мәтін
- `src/scene/Room.tsx` — бөлменің 3D моделі (5,51 × 5,87 × 2,84 м) және барлық жөндеу элементтері
- `src/ui.tsx` — ақпарат панелі, тақырып экрандары, өлшем белгілері, прогресс
- `public/photos` — бөлменің нақты фотолары, `public/sardare.png` — S логотипі (крем, мөлдір)

Мәтінді өзгерту үшін `src/content.ts`, уақытты өзгерту үшін `src/timeline.ts` файлын түзетіңіз.
