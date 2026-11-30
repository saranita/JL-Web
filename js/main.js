/* Navigation: Untermenü „VR-Erlebnis“ und mobiles Menü. */
(function () {
  var menueKnopf = document.querySelector('.menue-knopf');
  var hauptnav = document.getElementById('hauptnav');
  var vrKnopf = document.querySelector('.hat-untermenue > .nav-link');
  var untermenue = document.getElementById('untermenue-vr');
  var mobil = window.matchMedia('(max-width: 860px)');

  var heroBild = document.querySelector('.hero-bild');
  if (heroBild && 'IntersectionObserver' in window) {
    var mobilOderOhneHover = window.matchMedia('(max-width: 760px), (hover: none)');
    var heroBeobachter = new IntersectionObserver(function (eintraege) {
      if (mobilOderOhneHover.matches && eintraege[0].isIntersecting && eintraege[0].intersectionRatio >= 0.5) {
        heroBild.classList.add('ist-sichtbar');
        heroBeobachter.disconnect();
      }
    }, { threshold: 0.5 });
    heroBeobachter.observe(heroBild.querySelector('.hero-bild__rahmen'));
    mobilOderOhneHover.addEventListener('change', function () {
      if (mobilOderOhneHover.matches && !heroBild.classList.contains('ist-sichtbar')) {
        heroBeobachter.disconnect();
        heroBeobachter.observe(heroBild.querySelector('.hero-bild__rahmen'));
      }
    });
  } else if (heroBild) {
    console.warn('Der Bildwechsel beim Scrollen wird von diesem Browser nicht unterstützt.');
  }

  function setzeUntermenue(offen) {
    vrKnopf.setAttribute('aria-expanded', String(offen));
    untermenue.hidden = !offen;
  }

  function setzeHauptmenue(offen) {
    menueKnopf.setAttribute('aria-expanded', String(offen));
    menueKnopf.setAttribute('aria-label', offen ? 'Menü schließen' : 'Menü öffnen');
    hauptnav.classList.toggle('ist-offen', offen);
    setzeUntermenue(offen && mobil.matches);
  }

  vrKnopf.addEventListener('click', function () {
    setzeUntermenue(vrKnopf.getAttribute('aria-expanded') !== 'true');
  });

  menueKnopf.addEventListener('click', function () {
    var offen = menueKnopf.getAttribute('aria-expanded') !== 'true';
    setzeHauptmenue(offen);
    if (!offen) setzeUntermenue(false);
  });

  var item = vrKnopf.parentElement;

  // Schließen mit Escape oder Klick außerhalb
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (mobil.matches && menueKnopf.getAttribute('aria-expanded') === 'true') {
      setzeHauptmenue(false);
      menueKnopf.focus();
    } else if (vrKnopf.getAttribute('aria-expanded') === 'true') {
      setzeUntermenue(false);
      vrKnopf.focus();
    }
  });
  document.addEventListener('click', function (e) {
    if (mobil.matches) {
      if (menueKnopf.getAttribute('aria-expanded') === 'true' && !hauptnav.contains(e.target) && !menueKnopf.contains(e.target)) setzeHauptmenue(false);
    } else if (!item.contains(e.target)) {
      setzeUntermenue(false);
    }
  });
  item.addEventListener('focusout', function (e) {
    if (!mobil.matches && !item.contains(e.relatedTarget)) setzeUntermenue(false);
  });

  // Links im Menü schließen das mobile Menü
  hauptnav.addEventListener('click', function (e) {
    if (mobil.matches && e.target.closest('a')) setzeHauptmenue(false);
  });

  var karte = document.getElementById('vr-visit-map');
  var karteLaden = document.querySelector('.vr-visit__map-button');
  if (karte && karteLaden) {
    karteLaden.hidden = false;
    karteLaden.addEventListener('click', function () {
      var frame = document.createElement('iframe');
      frame.title = 'Google Maps: Jüdisches Museum Rendsburg';
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.allowFullscreen = true;
      frame.src = 'https://maps.google.com/maps?q=J%C3%BCdisches%20Museum%20Rendsburg%2C%20Prinzessinstra%C3%9Fe%207%2C%2024768%20Rendsburg&output=embed';
      karte.replaceChildren(frame);
      frame.focus();
    });
  }

  var kapitelTabs = Array.prototype.slice.call(document.querySelectorAll('.vr-chapter__trigger'));
  var kapitelTablist = document.querySelector('.vr-chapters__tabs');
  var kapitelLayout = document.querySelector('.vr-chapters__layout');
  var kapitelPanel = document.getElementById('vr-chapter-panel');
  var kapitelTitel = document.getElementById('vr-chapter-title');
  var kapitelMeta = document.getElementById('vr-chapter-meta');
  var kapitelCopy = document.getElementById('vr-chapter-copy');
  var kapitelBild = kapitelPanel && kapitelPanel.querySelector('[data-chapter-image]');
  var kapitelPlatzhalter = kapitelPanel && kapitelPanel.querySelector('[data-chapter-placeholder]');
  var vertikaleKapitelTabs = window.matchMedia('(max-width: 760px)');
  var aktiveKapitelIndex = kapitelTabs.findIndex(function (tab) {
    return tab.getAttribute('aria-selected') === 'true';
  });

  if (kapitelTabs.length && (!kapitelTablist || !kapitelLayout || !kapitelPanel || !kapitelTitel || !kapitelCopy || !kapitelBild || !kapitelPlatzhalter)) {
    console.error('Die Kapitel-Tabs oder ihr gemeinsamer Inhalt fehlen.');
  } else if (kapitelTabs.length) {
    function setzeKapitelLayout() {
      var desktop = !vertikaleKapitelTabs.matches;

      kapitelTablist.setAttribute('aria-orientation', desktop ? 'horizontal' : 'vertical');
      kapitelTabs.forEach(function (tab, index) {
        var aktiv = index === aktiveKapitelIndex;
        tab.setAttribute('data-state', aktiv ? 'active' : 'default');

        if (desktop) {
          tab.style.order = index <= aktiveKapitelIndex ? index : index + 1;
        } else {
          tab.style.removeProperty('order');
        }
      });

      if (desktop) kapitelPanel.style.order = aktiveKapitelIndex + 1;
      else kapitelPanel.style.removeProperty('order');
    }

    function waehleKapitel(tab, fokusSetzen) {
      var vorlage = document.getElementById(tab.getAttribute('data-template'));
      if (!vorlage) {
        console.error('Kapitelvorlage nicht gefunden:', tab.getAttribute('data-template'));
        return;
      }

      aktiveKapitelIndex = kapitelTabs.indexOf(tab);
      kapitelBild.hidden = aktiveKapitelIndex !== 0;
      kapitelPlatzhalter.hidden = aktiveKapitelIndex === 0;
      kapitelTabs.forEach(function (element) {
        var aktiv = element === tab;
        element.setAttribute('aria-selected', String(aktiv));
        element.tabIndex = aktiv ? 0 : -1;
      });

      kapitelTitel.textContent = tab.getAttribute('data-title');
      if (kapitelMeta) kapitelMeta.textContent = tab.getAttribute('data-meta');
      kapitelCopy.replaceChildren(vorlage.content.cloneNode(true));
      kapitelPanel.setAttribute('aria-labelledby', tab.id);
      setzeKapitelLayout();
      if (fokusSetzen) tab.focus();
    }

    kapitelTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        waehleKapitel(tab, false);
      });

      tab.addEventListener('keydown', function (e) {
        var index = kapitelTabs.indexOf(tab);
        var naechsterIndex;

        if (vertikaleKapitelTabs.matches && e.key === 'ArrowDown') naechsterIndex = (index + 1) % kapitelTabs.length;
        else if (vertikaleKapitelTabs.matches && e.key === 'ArrowUp') naechsterIndex = (index - 1 + kapitelTabs.length) % kapitelTabs.length;
        else if (!vertikaleKapitelTabs.matches && e.key === 'ArrowRight') naechsterIndex = (index + 1) % kapitelTabs.length;
        else if (!vertikaleKapitelTabs.matches && e.key === 'ArrowLeft') naechsterIndex = (index - 1 + kapitelTabs.length) % kapitelTabs.length;
        else if (e.key === 'Home') naechsterIndex = 0;
        else if (e.key === 'End') naechsterIndex = kapitelTabs.length - 1;
        else return;

        e.preventDefault();
        waehleKapitel(kapitelTabs[naechsterIndex], true);
      });
    });

    setzeKapitelLayout();
    vertikaleKapitelTabs.addEventListener('change', setzeKapitelLayout);
  }

  mobil.addEventListener('change', function () { setzeHauptmenue(false); });
  document.documentElement.classList.add('js');
})();
