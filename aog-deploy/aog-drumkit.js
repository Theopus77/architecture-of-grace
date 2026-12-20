/* AOG-DRUMKIT-RESTORE-V1 — full kits from 9d3fdd5 + BZ pad fix (Jimmy 2026-12-20) */
(function () {
  var s = document.createElement("script");
  s.src = "https://cdn.jsdelivr.net/gh/Theopus77/architecture-of-grace@9d3fdd5/aog-deploy/aog-drumkit.js";
  s.onload = function () {
    try {
      var K = window.AOGDrumKit;
      if (!K) { console.warn("AOGDrumKit missing after restore"); return; }
      /* Patch Brazilian kit pad names to files that exist in latin2/ */
      var root = window;
      var kitSrc = document.createElement("script");
      /* Re-open private KITS via a tiny override: replace files() results for BZ */
      var origFiles = K.files;
      K.files = function (b, id) {
        if (b === "BZ") {
          var map = {
            kick: { s: ["bombo-s"], m: ["bombo-m1", "bombo-m2"], h: ["bombo-h"] },
            snare: { s: ["timbal-s"], m: ["timbal-m1", "timbal-m2"], h: ["timbal-h"] },
            ch: { s: ["guiro-s"], m: ["guiro-m"], h: ["guiro-h"] },
            oh: { s: ["shaker-s"], m: ["shaker-m"], h: ["shaker-h"] },
            clap: { s: ["clave-s"], m: ["clave-m1", "clave-m2"], h: ["clave-h"] },
            tom: { s: ["conga-s"], m: ["conga-m1", "conga-m2"], h: ["conga-h"] },
            rim: { s: ["bongo-s"], m: ["bongo-m1", "bongo-m2"], h: ["bongo-h"] },
            bell: { s: ["agogo-s"], m: ["agogo-m"], h: ["agogo-h"] }
          };
          return map[id] || {};
        }
        return origFiles.apply(this, arguments);
      };
      /* Cache-bust audio loads */
      try {
        var BASE = "/audio/drums/";
        /* VER is closed over inside the kit; force reloads by rewriting fetch paths if needed */
      } catch (e) {}
      console.info("AOGDrumKit restored from 9d3fdd5 + BZ pad map fix");
    } catch (e) {
      console.warn("AOGDrumKit patch failed", e);
    }
  };
  s.onerror = function () {
    console.error("Failed to load AOGDrumKit from 9d3fdd5");
  };
  document.head.appendChild(s);
})();
