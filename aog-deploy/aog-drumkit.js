/* temporary loader while full kit file is restored */
(function(){
  var s=document.createElement("script");
  s.src="https://cdn.jsdelivr.net/gh/Theopus77/architecture-of-grace@9d3fdd5/aog-deploy/aog-drumkit.js";
  s.onload=function(){ console.info("AOGDrumKit restored from 9d3fdd5"); };
  document.head.appendChild(s);
})();
