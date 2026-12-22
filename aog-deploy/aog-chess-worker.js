importScripts('aog-chess.js', 'aog-chess-ai.js');
onmessage = function (e) { postMessage(AOGChessAI.best(e.data.state, e.data.level)); };
