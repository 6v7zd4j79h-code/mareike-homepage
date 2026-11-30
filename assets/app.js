window.REQUIRED_CODE_ERROR_MESSAGE = 'Wähle bitte einen Ländervorwahl aus.';
  window.LOCALE = 'de';
  window.EMAIL_INVALID_MESSAGE = window.SMS_INVALID_MESSAGE = "Die eingegebenen Informationen sind nicht gültig. Bitte überprüfe das Feldformat und versuche es erneut.";
  window.REQUIRED_ERROR_MESSAGE = "Dieses Feld darf nicht leer sein. ";
  window.GENERIC_INVALID_MESSAGE = "Die eingegebenen Informationen sind nicht gültig. Bitte überprüfe das Feldformat und versuche es erneut.";
  window.INVALID_NUMBER = "Die eingegebenen Informationen sind nicht gültig. Bitte überprüfe das Feldformat und versuche es erneut.";
  window.INVALID_DATE = "Bitte gib ein gültiges Datum ein";
  window.REQUIRED_MULTISELECT_MESSAGE = 'Wähle bitte mindestens eine Option aus';
  window.translation = {
    common: {
      selectedList: '{quantity} Liste ausgewählt',
      selectedLists: '{quantity} Listen ausgewählt',
      selectedOption: '{quantity} ausgewählt',
      selectedOptions: '{quantity} ausgewählt',
    }
  };
  var AUTOHIDE = Boolean(0);

(function(){
    // Die Navigation besteht jetzt aus echten Links auf echte Unterseiten.
    // Die frühere Umschaltung per JavaScript wird nicht mehr gebraucht.
    var BASIS = document.body.getAttribute('data-basis') || '';
    function gehZu(name){ location.href = BASIS + (name === 'home' ? '' : name + '/'); }

    // background music: discreet manual toggle, never autoplays
    (function(){
      var music = document.getElementById('bg-music');
      var btn = document.getElementById('bg-music-toggle');
      var iconOff = document.getElementById('bg-music-icon-off');
      var iconOn = document.getElementById('bg-music-icon-on');
      if(!music || !btn) return;
      music.volume = 0.35;
      var playing = false;
      btn.addEventListener('click', function(){
        if(playing){
          music.pause();
          playing = false;
        } else {
          music.play().catch(function(){});
          playing = true;
        }
        btn.classList.toggle('is-playing', playing);
        btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
        btn.setAttribute('aria-label', playing ? 'Hintergrundmusik stumm schalten' : 'Hintergrundmusik abspielen');
        if(iconOff) iconOff.style.display = playing ? 'none' : '';
        if(iconOn) iconOn.style.display = playing ? '' : 'none';
      });
      // Video mit Ton startet: Hintergrundmusik anhalten, damit nichts übereinander läuft
      document.querySelectorAll('video[data-mit-ton]').forEach(function(v){
        v.addEventListener('play', function(){ if(playing) btn.click(); });
      });
    })();

    // freebie pop-up: appears once per browser session when the visitor scrolls down to the footer
    (function(){
      var overlay = document.getElementById('rfm-popup-overlay');
      if(!overlay) return;
      var alreadyShown = false;
      try{ alreadyShown = sessionStorage.getItem('rfm_popup_shown') === '1'; }catch(e){}

      function openPopup(){
        overlay.classList.add('is-open');
        try{ sessionStorage.setItem('rfm_popup_shown', '1'); }catch(e){}
      }
      function closePopup(){ overlay.classList.remove('is-open'); }

      var closeBtn = document.getElementById('rfm-popup-close');
      var dismissBtn = document.getElementById('rfm-popup-dismiss');
      var ctaBtn = document.getElementById('rfm-popup-cta');
      if(closeBtn){ closeBtn.addEventListener('click', closePopup); }
      if(dismissBtn){ dismissBtn.addEventListener('click', closePopup); }
      if(ctaBtn){
        ctaBtn.addEventListener('click', function(){
          closePopup();
          gehZu('audio-optin');
        });
      }
      overlay.addEventListener('click', function(e){
        if(e.target === overlay){ closePopup(); }
      });
      document.addEventListener('keydown', function(e){
        if(e.key === 'Escape'){ closePopup(); }
      });

      if(alreadyShown) return;
      var footerEl = document.querySelector('footer.site');
      if(!footerEl || !('IntersectionObserver' in window)) return;
      var popupObserver = new IntersectionObserver(function(entries){
        entries.forEach(function(entry){
          if(entry.isIntersecting){
            openPopup();
            popupObserver.disconnect();
          }
        });
      }, {threshold:0.15});
      popupObserver.observe(footerEl);
    })();

    // scroll reveal: fade/rise elements into place as they enter the viewport
    var revealTargets = Array.prototype.slice.call(document.querySelectorAll(
      '.stack-head, .prose, .pillars .pillar, .offer-row, .split > div, .collage, .stat, .page-hero .script, .page-hero h2, .pull, .strip .cell, .offers .offer'
    ));
    revealTargets.forEach(function(el){ el.classList.add('reveal'); });
    ['.pillars', '.offer-rows', '.stats', '.strip', '.offers'].forEach(function(sel){
      var el = document.querySelector(sel);
      if(el){ el.classList.add('reveal-group'); }
    });

    if('IntersectionObserver' in window){
      var io = new IntersectionObserver(function(entries){
        entries.forEach(function(entry){
          if(entry.isIntersecting){
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      }, {threshold:0, rootMargin:'0px 0px -40px 0px'});
      revealTargets.forEach(function(el){ io.observe(el); });
    } else {
      revealTargets.forEach(function(el){ el.classList.add('is-in'); });
    }

    // header gains a subtle shadow once the page scrolls
    var siteHeader = document.querySelector('header.site');
    function onScroll(){
      if(siteHeader){ siteHeader.classList.toggle('is-scrolled', window.scrollY > 12); }
    }
    window.addEventListener('scroll', onScroll, {passive:true});
    onScroll();
    if('ResizeObserver' in window){
    } else {
    }
    document.querySelectorAll('[data-goto]').forEach(function(btn){
    });
  })();

// ============================================================
// Darstellung anpassen: Schrift, Kontrast, Bewegung.
// Die Auswahl bleibt im Browser der Besucherin gespeichert,
// es wird nichts uebertragen. Eingebaut am 18.09.2026.
// ============================================================
(function(){
  var SCHLUESSEL = 'rfm-ansicht';
  var wurzel = document.documentElement;
  var knopf  = document.getElementById('ansicht-toggle');
  var panel  = document.getElementById('ansicht-panel');
  if(!knopf || !panel) return;

  var standard = { schrift:'normal', kontrast:'aus', bewegung:'normal' };

  function lesen(){
    try{
      var roh = localStorage.getItem(SCHLUESSEL);
      if(!roh) return Object.assign({}, standard);
      return Object.assign({}, standard, JSON.parse(roh));
    }catch(e){ return Object.assign({}, standard); }
  }
  function schreiben(w){
    try{ localStorage.setItem(SCHLUESSEL, JSON.stringify(w)); }catch(e){}
  }

  function anwenden(w){
    ['schrift','kontrast','bewegung'].forEach(function(art){
      var wert = w[art];
      if(wert && wert !== standard[art]) wurzel.setAttribute('data-'+art, wert);
      else wurzel.removeAttribute('data-'+art);
      panel.querySelectorAll('[data-'+art+']').forEach(function(b){
        b.setAttribute('aria-pressed', b.getAttribute('data-'+art) === wert ? 'true' : 'false');
      });
    });
  }

  var wahl = lesen();
  anwenden(wahl);

  panel.querySelectorAll('button[data-schrift], button[data-kontrast], button[data-bewegung]').forEach(function(b){
    b.addEventListener('click', function(){
      ['schrift','kontrast','bewegung'].forEach(function(art){
        if(b.hasAttribute('data-'+art)) wahl[art] = b.getAttribute('data-'+art);
      });
      anwenden(wahl);
      schreiben(wahl);
    });
  });

  function oeffnen(auf){
    panel.hidden = !auf;
    knopf.setAttribute('aria-expanded', auf ? 'true' : 'false');
    if(auf){
      var erster = panel.querySelector('button');
      if(erster) erster.focus();
    }
  }
  knopf.addEventListener('click', function(){ oeffnen(panel.hidden); });
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && !panel.hidden){ oeffnen(false); knopf.focus(); }
  });
  document.addEventListener('click', function(e){
    if(panel.hidden) return;
    if(!panel.contains(e.target) && !knopf.contains(e.target)) oeffnen(false);
  });
})();

// ============================================================
// Laufband anhalten. Bewegter Text muss sich stoppen lassen,
// sonst ist er fuer manche Menschen nicht lesbar.
// ============================================================
(function(){
  var band  = document.getElementById('laufband');
  var knopf = document.getElementById('laufband-pause');
  if(!band || !knopf) return;
  var pfad = {
    pause: '<rect x="2" y="1.5" width="3" height="9"></rect><rect x="7" y="1.5" width="3" height="9"></rect>',
    weiter: '<path d="M3 1.5 L10 6 L3 10.5 Z"></path>'
  };
  knopf.addEventListener('click', function(){
    var jetztPausiert = band.classList.toggle('pausiert');
    knopf.setAttribute('aria-pressed', jetztPausiert ? 'true' : 'false');
    knopf.setAttribute('aria-label', jetztPausiert ? 'Laufband weiterlaufen lassen' : 'Laufband anhalten');
    knopf.querySelector('svg').innerHTML = jetztPausiert ? pfad.weiter : pfad.pause;
  });
  // beim Darueberfahren und beim Anspringen mit der Tastatur anhalten
  band.addEventListener('mouseenter', function(){ band.classList.add('pausiert'); });
  band.addEventListener('mouseleave', function(){
    if(knopf.getAttribute('aria-pressed') !== 'true') band.classList.remove('pausiert');
  });
  band.addEventListener('focusin',  function(){ band.classList.add('pausiert'); });
  band.addEventListener('focusout', function(){
    if(knopf.getAttribute('aria-pressed') !== 'true') band.classList.remove('pausiert');
  });
})();

// ============================================================
// Breathing Bones: Countdown bis zum Start am 01.10.2026, 0 Uhr.
// Im Laufband auf allen Seiten und auf der App-Seite. Der
// Kaufknopf dort wird erst ab dem Start zum Link.
// ============================================================
(function(){
  var start = new Date('2026-10-01T00:00:00+02:00').getTime();
  var band = document.querySelectorAll('.bb-countdown');
  var knopf = document.getElementById('kaufen');
  var zeile = document.getElementById('bb-countdown-zeile');
  var uhrFeld = document.querySelector('[data-countdown]');
  var vorher = document.querySelector('.bb-banner-vorher');
  var nachher = document.querySelector('.bb-banner-nachher');
  if(!band.length && !knopf && !uhrFeld) return;
  function zwei(n){ return (n < 10 ? '0' : '') + n; }
  function uhrStellen(ms){
    if(!uhrFeld) return;
    var s = Math.max(0, Math.floor(ms / 1000));
    var werte = { t: Math.floor(s / 86400), h: zwei(Math.floor(s % 86400 / 3600)), m: zwei(Math.floor(s % 3600 / 60)), s: zwei(s % 60) };
    uhrFeld.querySelectorAll('[data-teil]').forEach(function(el){ el.textContent = werte[el.dataset.teil]; });
    var tagWort = uhrFeld.querySelector('[data-teil="t"] + small');
    if(tagWort) tagWort.textContent = werte.t === 1 ? 'Tag' : 'Tage';
  }
  var uhr;
  function rest(ms){
    var min = Math.ceil(ms / 60000);
    var t = Math.floor(min / 1440), h = Math.floor((min % 1440) / 60), m = min % 60;
    var teile = [];
    if(t) teile.push(t + (t === 1 ? ' Tag' : ' Tage'));
    if(h) teile.push(h + ' Std.');
    if(!t && m) teile.push(m + ' Min.');
    return 'Noch ' + teile.join(' ');
  }
  function zeigen(){
    var ms = start - Date.now();
    var offen = ms <= 0;
    band.forEach(function(el){ el.textContent = offen ? 'Jetzt da' : rest(ms); });
    if(zeile) zeile.textContent = offen ? '' : rest(ms) + ' bis zum Start';
    uhrStellen(ms);
    if(offen && vorher && nachher){ vorher.hidden = true; nachher.hidden = false; }
    if(knopf && offen && knopf.dataset.href){
      knopf.href = knopf.dataset.href;
      knopf.removeAttribute('aria-disabled');
      knopf.textContent = 'Zugang holen';
    }
    if(offen && uhr) clearInterval(uhr);
  }
  zeigen();
  if(start > Date.now()) uhr = setInterval(zeigen, uhrFeld ? 1000 : 30000);
})();

// ============================================================
// Alle Brevo-Formulare, auch der Newsletter unten (id="sib-form"),
// schicken wir selbst im Hintergrund ab und zeigen die Meldung auf
// der Seite. Das Brevo-Skript wird nicht mehr geladen: nachgeladen
// hat es sich nicht mehr ans Formular gehaengt, der Newsletter hat
// dadurch nichts abgeschickt (gefunden 24.09.2026).
// ============================================================
(function(){
  document.querySelectorAll('form[id^="sib-form"]').forEach(function(form){
    var name = form.id === 'sib-form' ? '' : '-' + form.id.replace('sib-form-','');
    var ok = document.getElementById('success-message' + name);
    var fehler = document.getElementById('error-message' + name);
    var knopf = form.querySelector('[type="submit"]') || document.querySelector('[form="' + form.id + '"]');
    function zeige(el){ [ok, fehler].forEach(function(x){ if(x) x.style.display = (x === el) ? 'block' : 'none'; }); }
    form.addEventListener('submit', function(ev){
      ev.preventDefault();
      if(knopf) knopf.disabled = true;
      // Woher sie kam (siehe „Verkaufsquelle“ unten), landet in Brevo im Kontaktfeld QUELLE
      var daten = new FormData(form);
      var quelle = null;
      try { quelle = sessionStorage.getItem('mk-quelle'); } catch(e){}
      daten.set('QUELLE', quelle || 'direkt');
      fetch(form.getAttribute('action') + '?isAjax=1', { method:'POST', body:daten, credentials:'include' })
        .then(function(r){ return r.json(); })
        .then(function(d){
          if(d && d.success){ zeige(ok); form.style.display = 'none'; if(ok) ok.scrollIntoView({block:'center', behavior:'smooth'}); }
          else { zeige(fehler); if(knopf) knopf.disabled = false; }
        })
        .catch(function(){ zeige(fehler); if(knopf) knopf.disabled = false; });
    });
  });
})();

// ============================================================
// Zustimmung zu externen Inhalten (Spotify).
// Beim ersten Besuch einer Seite mit Player fragt ein Banner einmal fuer die ganze Seite.
// "Erlauben": der Player laedt danach ueberall direkt.
// "Nur notwendige": nichts geht an Spotify, der Player laedt
// dann nur auf Klick. Aendern ueber "Cookie-Einstellungen" im Fuss.
// ============================================================
(function(){
  var SCHLUESSEL_Z = 'mk-zustimmung';
  function lesen(){ try{ return localStorage.getItem(SCHLUESSEL_Z); }catch(e){ return null; } }
  function schreiben(w){ try{ localStorage.setItem(SCHLUESSEL_Z, w); }catch(e){} }

  var platz = document.getElementById('spotify-platz');
  var geladen = false;
  function playerLaden(){
    if(!platz || geladen) return;
    geladen = true;
    var rahmen = document.createElement('iframe');
    rahmen.src = platz.getAttribute('data-quelle');
    rahmen.setAttribute('title', 'Podcast-Player: Seelenklang und Kämpferherz');
    rahmen.setAttribute('allow', 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture');
    rahmen.setAttribute('allowfullscreen', '');
    platz.innerHTML = '';
    platz.style.padding = '0';
    platz.style.minHeight = '0';
    platz.style.border = 'none';
    platz.appendChild(rahmen);
  }
  var knopf = document.getElementById('spotify-laden');
  if(knopf){ knopf.addEventListener('click', function(){ playerLaden(); }); }

  var banner = null;
  function bannerZu(){ if(banner){ banner.remove(); banner = null; } }
  function bannerAuf(){
    if(banner) return;
    banner = document.createElement('div');
    banner.className = 'zustimmung';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-label', 'Cookie-Einstellungen');
    banner.innerHTML =
      '<p class="zustimmung-text">Auf meiner Podcast-Seite läuft ein Player von Spotify. ' +
      'Wenn du ihn erlaubst, lädt er direkt, und Spotify kann Daten in deinem Browser speichern. ' +
      'Mehr dazu in der <a href="/datenschutz/">Datenschutzerklärung</a>. Du kannst deine Wahl jederzeit unten auf der Seite ändern.</p>' +
      '<div class="zustimmung-knoepfe">' +
      '<button type="button" class="btn line" data-wahl="nein">Nur notwendige</button>' +
      '<button type="button" class="btn line" data-wahl="ja">Spotify erlauben</button>' +
      '</div>';
    banner.addEventListener('click', function(e){
      var wahl = e.target.getAttribute && e.target.getAttribute('data-wahl');
      if(!wahl) return;
      schreiben(wahl);
      bannerZu();
      if(wahl === 'ja'){ playerLaden(); }
      else if(geladen){ location.reload(); }
    });
    document.body.appendChild(banner);
  }

  var wahl = lesen();
  if(wahl === 'ja'){ playerLaden(); }
  // Der Hinweis kommt nur dort von selbst, wo ein Player eingebaut ist (seit 18.10.2026,
  // vorher auf jeder Seite, auch auf Kaufseiten ohne Player). Ueber "Cookie-Einstellungen"
  // im Fuss laesst er sich ueberall oeffnen.
  else if(wahl !== 'nein' && platz){ bannerAuf(); }

  // Link "Cookie-Einstellungen" in jeden Seitenfuss
  var fuss = document.querySelector('footer.site .flinks');
  if(fuss){
    var link = document.createElement('button');
    link.type = 'button';
    link.className = 'flink zustimmung-link';
    link.textContent = 'Cookie-Einstellungen';
    link.addEventListener('click', bannerAuf);
    fuss.appendChild(link);
  }
})();

// ============================================================
// Menue mit zwei Aufklapp-Gruppen (seit 29.09.2026).
// Klick oder Antippen oeffnet und schliesst, Escape und ein Klick
// daneben schliessen. Am Rechner oeffnet zusaetzlich das Ueberfahren
// (per CSS), beim Verlassen mit der Maus geht die Gruppe wieder zu.
// ============================================================
(function(){
  var gruppen = Array.prototype.slice.call(document.querySelectorAll('nav.pages .dd'));
  if(!gruppen.length) return;
  var feineMaus = window.matchMedia && window.matchMedia('(hover:hover) and (pointer:fine)').matches;

  function setzen(dd, auf){
    dd.classList.toggle('offen', auf);
    var k = dd.querySelector('.dd-knopf');
    if(k) k.setAttribute('aria-expanded', auf ? 'true' : 'false');
  }
  function alleZu(ausser){
    gruppen.forEach(function(g){ if(g !== ausser) setzen(g, false); });
  }

  gruppen.forEach(function(dd){
    var knopf = dd.querySelector('.dd-knopf');
    if(!knopf) return;
    knopf.addEventListener('click', function(e){
      e.stopPropagation();
      var auf = !dd.classList.contains('offen');
      alleZu(dd);
      setzen(dd, auf);
    });
    if(feineMaus){
      dd.addEventListener('mouseleave', function(){ setzen(dd, false); });
    }
    // Wer mit der Tastatur aus der Gruppe heraus weitergeht, schliesst sie
    dd.addEventListener('focusout', function(e){
      if(e.relatedTarget && !dd.contains(e.relatedTarget)) setzen(dd, false);
    });
  });

  document.addEventListener('keydown', function(e){
    if(e.key !== 'Escape') return;
    gruppen.forEach(function(g){
      if(g.classList.contains('offen')){
        setzen(g, false);
        var k = g.querySelector('.dd-knopf');
        if(k && g.contains(document.activeElement)) k.focus();
      }
    });
  });
  document.addEventListener('click', function(e){
    gruppen.forEach(function(g){ if(!g.contains(e.target)) setzen(g, false); });
  });
})();

// ============================================================
// Verkaufsquelle: Woher kam die Käuferin?
// Kommt jemand über einen Link mit ?quelle=… (z. B. aus der Story),
// merkt sich die Seite das für den Besuch. Ohne Angabe wird aus der
// Herkunft geraten (instagram, facebook, google …). Beim Klick auf
// einen Stripe-Kaufknopf wandert die Quelle als client_reference_id
// mit zu Stripe. scripts/verkaeufe.py im Business-Ordner liest sie
// dort aus und legt sie auf den CEO-Tisch. Keine Cookies, nur
// sessionStorage, nichts Persönliches.
// ============================================================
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

// Lebendige Elemente (30.11.2026): Marker, Countdown, Sprechblase.
(function(){
  var marker = document.querySelectorAll('.marker');
  if(marker.length){
    if('IntersectionObserver' in window){
      var io = new IntersectionObserver(function(es){
        es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('an'); io.unobserve(e.target); } });
      }, {threshold:0.6});
      marker.forEach(function(m){ io.observe(m); });
    } else marker.forEach(function(m){ m.classList.add('an'); });
  }

  // Countdown bis zum nächsten Türchen (6:30 Uhr, wenn die Mail rausgeht)
  var cd = document.getElementById('countdown');
  if(cd){
    var jahr = parseInt(cd.getAttribute('data-jahr'), 10);
    var pille = document.getElementById('pille-text');
    var zwei = function(n){ return (n < 10 ? '0' : '') + n; };
    var ticken = function(){
      var jetzt = new Date(), nr = 0, wann = null;
      for(var t = 1; t <= 24; t++){
        var d = new Date(jahr, 11, t, 6, 30);
        if(d > jetzt){ nr = t; wann = d; break; }
      }
      if(!wann){ cd.hidden = true; if(pille) pille.textContent = 'Alle 24 Türchen sind offen'; return; }
      var s = Math.max(0, Math.floor((wann - jetzt)/1000));
      cd.innerHTML = 'Türchen ' + nr + ' geht auf in <b>' + zwei(Math.floor(s/3600)) + '</b>:<b>' + zwei(Math.floor(s%3600/60)) + '</b>:<b>' + zwei(s%60) + '</b>';
      cd.hidden = false;
      if(pille) pille.textContent = nr === 1 ? 'Morgen früh geht das erste Türchen auf' : (nr === 2 ? 'Türchen 1 ist offen' : 'Türchen 1 bis ' + (nr - 1) + ' sind offen');
    };
    ticken(); setInterval(ticken, 1000);
  }

  // Sprechblase unten rechts, kommt nach 12 Sekunden
  var blase = document.getElementById('blase');
  if(blase) setTimeout(function(){ blase.classList.add('zeigen'); }, 12000);
})();
