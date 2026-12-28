/* The phone's back button (MainActivity calls TaqweemBack): closes the screen on top, then returns to the first tab.
   Answers true when it did something; false lets Android leave the app as usual. */
(function () {
  'use strict';
  var OV = '[role="dialog"], [role="alertdialog"], #sheet, #mSheet, .xov, .andwrap';
  var X = '#mSheetClose, #sheetClose, #chkClose, #dpX, #dqX, #kBack, .back, [data-tb], [data-in="skip"], [data-in="next"], [aria-label="بند کریں"], [aria-label="واپس"]';
  function shown(e) { return !e.hidden && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'; }
  function level(e) { var z = 0; for (; e && e !== document.body; e = e.parentElement) z = Math.max(z, parseInt(getComputedStyle(e).zIndex, 10) || 0); return z; }
  window.TaqweemBack = function () {
    try {
      var top = null, tz = -1;
      Array.prototype.forEach.call(document.querySelectorAll(OV), function (e) {
        if (!shown(e)) return;
        var z = level(e);
        if (z > tz || (z === tz && !e.contains(top)) || (top && top.contains(e))) { top = e; tz = Math.max(z, tz); }
      });
      if (top) {
        var b = Array.prototype.filter.call(top.querySelectorAll(X), shown)[0];
        if (b) { b.click(); return true; }
      }
      var n = document.querySelector('#nav [aria-current="page"], #nav [aria-selected="true"], #nav [aria-pressed="true"]'), h = document.querySelector('#nav button');
      if (n && h && n !== h) { h.click(); return true; }
    } catch (e) { /* leave it to Android */ }
    return false;
  };
})();
