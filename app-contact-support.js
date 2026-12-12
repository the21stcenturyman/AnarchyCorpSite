/* =====================================================================
   APPS: CONTACT + FINANCIAL SUPPORT
   =====================================================================
   Every link/button here pulls its URL from content/links.js.
   To change where a button goes, edit content/links.js — not this
   file. To add a brand-new contact button, see the instructions at
   the top of content/links.js.
   ===================================================================== */
window.AC_APPS = window.AC_APPS || {};

window.AC_APPS.contact = function contact() {
  const l = AC_CONFIG.links;
  AC.makeWin('contact', 'ANARCHY CORP CONTACT', `<div class="contact-page"><div class="page-kicker">COMMUNICATIONS TERMINAL // SECURE-ish</div><h2>ANARCHY CORP CONTACT</h2><p>Choose a terminal. Each button opens the service in a new tab.</p><div class="contact-grid"><a class="contact-link" href="${l.youtube}" target="_blank" rel="noopener"><span class="link-icon">▶</span><span><b>YouTube</b><small>@anarchycorp</small></span><em>OPEN ↗</em></a><a class="contact-link" href="${l.email}"><span class="link-icon">@</span><span><b>Email</b><small>contact@anarchycorp.site</small></span><em>MAIL</em></a><a class="contact-link" href="${l.achan}" target="_blank" rel="noopener"><span class="link-icon">A</span><span><b>Achan</b><small>achan.site</small></span><em>OPEN ↗</em></a><a class="contact-link" href="${l.instagram}" target="_blank" rel="noopener"><span class="link-icon">◎</span><span><b>Instagram</b><small>@anarchy_corp</small></span><em>OPEN ↗</em></a><a class="contact-link" href="${l.coffee}" target="_blank" rel="noopener"><span class="link-icon">☕</span><span><b>Buy Me a Coffee</b><small>anarchycorp</small></span><em>SUPPORT</em></a><a class="contact-link" href="${l.creators}" target="_blank" rel="noopener"><span class="link-icon">◇</span><span><b>Creators.sa</b><small>anarchycorp</small></span><em>OPEN ↗</em></a><a class="contact-link" href="${l.telegram}" target="_blank" rel="noopener"><span class="link-icon">✈</span><span><b>Telegram</b><small>t.me/vchws1</small></span><em>OPEN ↗</em></a></div></div>`);
};

window.AC_APPS.support = function support() {
  AC.makeWin('support', 'Financial support', `<div class="support-page"><div class="page-kicker">ANARCHY CORP // SUPPORT TERMINAL</div><h2>KEEP THE MACHINE RUNNING</h2><p>Every bit of support helps keep the archive, media, and little blackbox alive.</p><div class="support-grid"><a class="support-card" href="${AC_CONFIG.links.coffee}" target="_blank" rel="noopener"><span class="link-icon">☕</span><span><b>BUY ME A COFFEE</b><small>Direct support for ANARCHY CORP</small></span><em>SUPPORT ↗</em></a><a class="support-card" href="${AC_CONFIG.links.creators}" target="_blank" rel="noopener"><span class="link-icon">◇</span><span><b>CREATORS.SA</b><small>Support terminal / creators page</small></span><em>OPEN ↗</em></a></div><div class="support-foot">STATUS: ACCEPTING SIGNALS <span>THANK YOU.</span></div></div>`);
};
