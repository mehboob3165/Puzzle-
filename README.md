# Bendaway

Teer wali puzzle game (Android, AdMob ke saath).

- `app/src/main/assets/` game khud: `game.js` khel, `worlds.js` das duniyayein, `engine.js` level banane wala, `levels.js` 1000 levels ke number, `shapes.js` shaklein.
- `tools/make-levels.js` levels dobara chunta hai aur `tools/levels.csv` mein har level ki mushkil likhta hai.
- `tools/make-shapes.js` aur `tools/make-icon.js` shaklein aur icon banate hain (Playwright chahiye).
- Push hote hi GitHub APK banata hai. `main` ka nateeja `build` branch mein, doosri branch ka `build-<naam>` mein. APK baad mein sign hoti hai.
