/* =====================================================================
   APP: NETWORK NEIGHBORHOOD
   =====================================================================
   The "add me" / stamp images come from content/media-things.js.
   This window is mostly fixed text — if you want to add another
   friend's stamp/link, copy the pattern of the existing <a class="stamp">
   link below and point it at their site + a small image.
   ===================================================================== */
window.AC_APPS = window.AC_APPS || {};
window.AC_APPS.network = function network() {
  AC.makeWin('network', 'Network Neighborhood', `<div class="network-page"><div class="network-head"><div><h2>NETWORK NEIGHBORHOOD</h2><p>Other places on the network. More terminals will appear here.</p></div><div class="network-add"><b>ADD ME</b><code>&lt;a href="https://www.anarchycorp.site/"&gt;&lt;img src="https://anarchycorp.site/media/random/things/chaos.gif"&gt;&lt;/a&gt;</code><a href="https://www.anarchycorp.site/" target="_blank" rel="noopener noreferrer"><img src="https://anarchycorp.site/media/random/things/chaos.gif" alt="Add me to your site" loading="lazy"></a></div></div><div class="stamps"><a class="stamp" href="https://lilithdev.neocities.org/" target="_blank" rel="noopener noreferrer"><img src="https://lilithdev.neocities.org/buttons/lilithdevbtn.gif" alt="Lilithdev" loading="lazy"></a><div class="stamp-empty">YOUR STAMP<br>COULD BE HERE</div></div><div class="network-foot"><span>NETWORK STATUS: CONNECTED</span><span>PACKETS: ???</span></div></div>`);
};
