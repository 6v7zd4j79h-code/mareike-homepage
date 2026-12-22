/* Woher kam sie? Wandert beim Klick auf den Kaufknopf zu Stripe, scripts/verkaeufe.py zählt es. Gleicher Code wie „Verkaufsquelle“ in assets/app.js. */
(function(){
  var MERKER = 'mk-quelle';
  function sauber(q){ return String(q).toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60); }
  function lesen(){ try { return sessionStorage.getItem(MERKER); } catch(e){ return null; } }
  function merken(q){ try { sessionStorage.setItem(MERKER, q); } catch(e){} }

  var q = null;
  try {
    var p = new URLSearchParams(location.search);
    q = p.get('quelle') || p.get('utm_source');
  } catch(e){}
  if(q){
    q = sauber(q);
    if(q) merken(q);
  } else if(!lesen()){
    var r = document.referrer || '';
    var fremd = r && r.indexOf(location.hostname) < 0;
    if(fremd){
      if(/instagram/i.test(r)) merken('instagram');
      else if(/facebook|fb\.me|fb\.com/i.test(r)) merken('facebook');
      else if(/linkedin|lnkd/i.test(r)) merken('linkedin');
      else if(/google\./i.test(r)) merken('google');
      else if(/brevo|sendibt|sendinblue/i.test(r)) merken('newsletter');
      else merken('andere-seite');
    }
  }

  // Erst beim Klick anhängen, damit es auch für Knöpfe gilt, die erst
  // später zum Link werden (Countdown-Kaufknopf).
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a[href^="https://buy.stripe.com/"]');
    if(!a) return;
    try {
      var u = new URL(a.href);
      u.searchParams.set('client_reference_id', lesen() || 'direkt');
      a.href = u.toString();
    } catch(err){}
  }, true);
})();
