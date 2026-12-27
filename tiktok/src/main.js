/* ---------------- Start ---------------- */
showMenu();
requestAnimationFrame(now => { frame(now); try { tt.reportScene({ sceneId: 9999 }); } catch (e) {} });   // tells TikTok the game is ready to play
