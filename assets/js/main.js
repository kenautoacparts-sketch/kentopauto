/* ==========================================================================
   KenTop — interactions
   1. Sticky header state
   2. Mobile navigation
   3. Scroll spy for nav links
   4. Smooth scroll with fixed-header offset
   5. Accordion (tech support)
   6. Scroll reveal
   7. Quote form -> WhatsApp handoff
   ========================================================================== */
(function () {
  'use strict';

  var header = document.getElementById('siteHeader');
  var navToggle = document.getElementById('navToggle');
  var nav = document.getElementById('primaryNav');
  var backdrop = document.getElementById('navBackdrop');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));
  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------- 1. header state */
  var lastY = window.scrollY;
  function onScroll() {
    var y = window.scrollY;
    if (y > 24) header.classList.add('is-stuck');
    else header.classList.remove('is-stuck');
    lastY = y;
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------------------------------------------- 2. mobile nav */
  function openNav() {
    nav.classList.add('is-open');
    navToggle.setAttribute('aria-expanded', 'true');
    navToggle.setAttribute('aria-label', 'Close menu');
    backdrop.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeNav() {
    nav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open menu');
    backdrop.hidden = true;
    document.body.style.overflow = '';
  }
  navToggle.addEventListener('click', function () {
    if (nav.classList.contains('is-open')) closeNav();
    else openNav();
  });
  backdrop.addEventListener('click', closeNav);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      closeNav();
      navToggle.focus();
    }
  });
  window.addEventListener('resize', function () {
    if (window.innerWidth > 980 && nav.classList.contains('is-open')) closeNav();
  });

  /* ---------------------------------------------- 4. smooth scroll w/ offset */
  function scrollToTarget(id) {
    var el = document.getElementById(id);
    if (!el) return;
    var headerH = header.offsetHeight + 4;
    var top = el.getBoundingClientRect().top + window.scrollY - headerH + 1;
    window.scrollTo({ top: top, behavior: prefersReduced ? 'auto' : 'smooth' });
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var href = link.getAttribute('href');
      if (!href || href === '#') return;
      var id = href.slice(1);
      if (!document.getElementById(id)) return;
      e.preventDefault();
      var wasOpen = nav.classList.contains('is-open');
      if (wasOpen) closeNav();
      // let the nav close before measuring
      window.setTimeout(function () {
        scrollToTarget(id);
        history.replaceState(null, '', '#' + id);
      }, wasOpen ? 180 : 0);
    });
  });

  /* ---------------------------------------------- 3. scroll spy */
  var sections = navLinks
    .map(function (l) {
      var href = l.getAttribute('href') || '';
      /* only in-page anchors are valid CSS selectors; "/blog/" would throw
         and abort the rest of this script (tabs, modal, form) */
      if (href.charAt(0) !== '#' || href.length < 2) return null;
      try { return document.querySelector(href); } catch (e) { return null; }
    })
    .filter(Boolean);

  function setActive(id) {
    navLinks.forEach(function (l) {
      var isActive = l.getAttribute('href') === '#' + id;
      l.classList.toggle('is-active', isActive);
      if (isActive) l.setAttribute('aria-current', 'true');
      else l.removeAttribute('aria-current');
    });
  }

  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(
      function (entries) {
        var visible = entries
          .filter(function (en) { return en.isIntersecting; })
          .sort(function (a, b) { return b.intersectionRatio - a.intersectionRatio; });
        if (visible.length) setActive(visible[0].target.id);
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: [0, 0.15, 0.4, 0.75] }
    );
    sections.forEach(function (s) { spy.observe(s); });
  }


  /* ----------------------- 4b. product navigation: category -> family -> brand */
  (function () {
    var nav = document.getElementById('productNav');
    if (!nav) return;

    var list = document.getElementById('pcList');
    var grid = document.getElementById('evapGrid');
    var body = nav.querySelector('.pc-body');
    var empty = document.getElementById('pcEmpty');
    var emptyTitle = document.getElementById('pcEmptyTitle');
    var emptyText = document.getElementById('pcEmptyText');
    if (!list || !grid) return;

    var cards = Array.prototype.slice.call(grid.querySelectorAll('.product-card'));

    var BRANDS_COMMERCIAL = ['Toyota', 'Nissan', 'Mitsubishi', 'Isuzu', 'Hyundai', 'Ford',
      'Mercedes-Benz Trucks', 'Volvo Trucks', 'MAN', 'Scania', 'DAF', 'Iveco',
      'Tata Motors', 'Ashok Leyland', 'Sinotruk', 'Foton', 'Shacman'];

    var BRANDS_PASSENGER = ['Toyota', 'Nissan', 'Mitsubishi', 'Honda', 'Hyundai', 'Kia', 'Ford',
      'Chevrolet', 'BMW', 'Mercedes-Benz', 'MG', 'Jetour', 'Geely', 'BYD'];

    var CATS = [
      { id: 'parking', label: 'Parking A/C', subs: [] },
      { id: 'evaporator', label: 'Evaporator', subs: [
        { id: 'universal', label: 'Universal' },
        { id: 'commercial', label: 'Commercial', brands: BRANDS_COMMERCIAL },
        { id: 'passenger', label: 'Passenger', brands: BRANDS_PASSENGER }
      ] },
      { id: 'compressor', label: 'Compressor', subs: [
        { id: 'universal', label: 'Universal' },
        { id: 'commercial', label: 'Commercial', brands: BRANDS_COMMERCIAL },
        { id: 'passenger', label: 'Passenger', brands: BRANDS_PASSENGER }
      ] },
      { id: 'condenser', label: 'Condenser', subs: [
        { id: 'universal', label: 'Universal' },
        { id: 'commercial', label: 'Commercial', brands: BRANDS_COMMERCIAL },
        { id: 'passenger', label: 'Passenger', brands: BRANDS_PASSENGER }
      ] }
    ];

    var state = { cat: 'evaporator', sub: 'universal', brand: null };
    var expanded = {};

    function catById(id) {
      for (var i = 0; i < CATS.length; i++) { if (CATS[i].id === id) return CATS[i]; }
      return null;
    }
    function subById(cat, id) {
      if (!cat) return null;
      for (var i = 0; i < cat.subs.length; i++) { if (cat.subs[i].id === id) return cat.subs[i]; }
      return null;
    }
    function slug(value) {
      return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    }
    function countFor(catId, subId, brandSlug) {
      var n = 0;
      cards.forEach(function (card) {
        if (card.getAttribute('data-cat') !== catId) return;
        if (subId && card.getAttribute('data-sub') !== subId) return;
        if (brandSlug && card.getAttribute('data-brand') !== brandSlug) return;
        n++;
      });
      return n;
    }

    function syncLevel1() {
      Array.prototype.forEach.call(nav.querySelectorAll('.pc-l1-btn'), function (btn) {
        var on = btn.getAttribute('data-cat') === state.cat;
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }

    function renderList() {
      var cat = catById(state.cat);
      var keepFocus = list.contains(document.activeElement);
      list.innerHTML = '';

      if (!cat || !cat.subs.length) {
        list.hidden = true;
        if (body) body.classList.add('is-flat');
        return;
      }
      list.hidden = false;
      if (body) body.classList.remove('is-flat');

      cat.subs.forEach(function (sub) {
        var isCurrent = state.sub === sub.id;
        var isOpen = !!expanded[cat.id + ':' + sub.id];

        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pc-l2';
        btn.setAttribute('data-sub', sub.id);
        btn.setAttribute('aria-current', isCurrent ? 'true' : 'false');

        var text = document.createElement('span');
        text.className = 'pc-l2-t';
        text.textContent = sub.label;
        btn.appendChild(text);

        var count = countFor(cat.id, sub.id, null);
        if (count) {
          var num = document.createElement('b');
          num.className = 'pc-l2-n';
          num.textContent = count;
          btn.appendChild(num);
        }

        if (sub.brands) {
          btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
          btn.setAttribute('aria-controls', 'pcBrands-' + cat.id + '-' + sub.id);

          var caret = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
          caret.setAttribute('class', 'pc-l2-caret');
          caret.setAttribute('viewBox', '0 0 12 12');
          caret.setAttribute('aria-hidden', 'true');
          var arrow = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          arrow.setAttribute('d', 'M2.5 4.5L6 8l3.5-3.5');
          arrow.setAttribute('fill', 'none');
          arrow.setAttribute('stroke', 'currentColor');
          arrow.setAttribute('stroke-width', '1.5');
          arrow.setAttribute('stroke-linecap', 'round');
          arrow.setAttribute('stroke-linejoin', 'round');
          caret.appendChild(arrow);
          btn.appendChild(caret);
        }

        btn.addEventListener('click', function () { pickSub(sub); });
        list.appendChild(btn);

        if (sub.brands && isOpen) {
          var ul = document.createElement('ul');
          ul.className = 'pc-l3';
          ul.id = 'pcBrands-' + cat.id + '-' + sub.id;

          /* 列表抬头：明确这串品牌属于商用车还是乘用车，避免两组看成同一个列表 */
          var cap = document.createElement('li');
          cap.className = 'pc-l3-cap';
          cap.textContent = sub.label + ' brands';
          ul.appendChild(cap);

          sub.brands.forEach(function (brand) {
            var brandSlug = slug(brand);
            var li = document.createElement('li');
            var b = document.createElement('button');
            b.type = 'button';
            b.setAttribute('aria-current', (state.brand === brandSlug) ? 'true' : 'false');
            var name = document.createElement('span');
            name.textContent = brand;
            b.appendChild(name);
            var num = document.createElement('b');
            num.className = 'pc-l3-n';
            num.textContent = countFor(cat.id, sub.id, brandSlug);
            b.appendChild(num);
            b.addEventListener('click', function () {
              state.brand = brandSlug;
              apply(true);
            });
            li.appendChild(b);
            ul.appendChild(li);
          });

          list.appendChild(ul);
        }
      });

      if (keepFocus) {
        var current = list.querySelector('.pc-l2[aria-current="true"]');
        if (current) current.focus();
      }
    }

    function pickSub(sub) {
      var key = state.cat + ':' + sub.id;
      var same = state.sub === sub.id && !state.brand;
      if (sub.brands) {
        var open = same ? !expanded[key] : true;
        /* 互斥展开：同一时间只开一个二级标签的品牌列表。
           否则 Commercial 的 16 个品牌和 Passenger 的 14 个品牌连成一列，
           Toyota 会出现两次，看起来像把两组同步成了一份。 */
        Object.keys(expanded).forEach(function (k) {
          if (k.indexOf(state.cat + ':') === 0) expanded[k] = false;
        });
        expanded[key] = open;
      }
      state.sub = sub.id;
      state.brand = null;
      apply();
    }

    function pickCat(id) {
      var cat = catById(id);
      state.cat = id;
      // land on the first family that actually holds models
      var firstWithItems = null;
      if (cat && cat.subs.length) {
        for (var i = 0; i < cat.subs.length; i++) {
          if (countFor(cat.id, cat.subs[i].id, null) > 0) { firstWithItems = cat.subs[i]; break; }
        }
      }
      state.sub = cat && cat.subs.length ? (firstWithItems || cat.subs[0]).id : null;
      state.brand = null;
      expanded = {};
      syncLevel1();
      apply();
    }

    function apply(keepFocus) {
      var cat = catById(state.cat);
      var sub = subById(cat, state.sub);
      var brandLabel = null;

      if (sub && sub.brands && state.brand) {
        sub.brands.forEach(function (b) { if (slug(b) === state.brand) brandLabel = b; });
      }

      var shown = 0;
      cards.forEach(function (card) {
        var ok = card.getAttribute('data-cat') === state.cat;
        if (ok && state.sub) ok = card.getAttribute('data-sub') === state.sub;
        if (ok && state.brand) ok = card.getAttribute('data-brand') === state.brand;
        card.hidden = !ok;
        if (ok) shown++;
      });

      /* 分区标题：商用车 / 乘用车各一块，跟随当前二级标签显隐 */
      Array.prototype.forEach.call(grid.querySelectorAll('.pc-group-head'), function (h) {
        h.hidden = h.getAttribute('data-group') !== state.sub;
      });

      if (empty) {
        empty.hidden = shown > 0;
        if (!shown && emptyTitle) {
          var what = brandLabel || (sub && sub.id !== 'universal' ? sub.label : '');
          emptyTitle.textContent = what ? (what + ' ' + cat.label.toLowerCase() + ' models are not listed yet') : (cat.label + ' models are not listed yet');
        }
        if (!shown && emptyText) {
          emptyText.textContent = state.cat === 'parking'
            ? 'Parking A/C units are being added to the catalogue. Tell us the vehicle type, voltage and quantity — we will send the current list and a FOB Guangzhou quote within 24 hours.'
            : 'Our engineers match units from the range we already ship. Send the vehicle type, voltage and quantity and you will get a matched proposal within 24 hours.';
        }
      }

      renderList();

      if (keepFocus) {
        var active = list.querySelector('.pc-l3 button[aria-current="true"]');
        if (!active) active = list.querySelector('.pc-l2[aria-current="true"]');
        if (active) active.focus();
      }
    }

    Array.prototype.forEach.call(nav.querySelectorAll('.pc-l1-btn'), function (btn) {
      btn.addEventListener('click', function () { pickCat(btn.getAttribute('data-cat')); });
    });

    syncLevel1();
    apply();
  })();


  /* ---------------------------------------------- 4c. product detail modal */
  /* 产品卡弹窗总开关（Ken 2026-12-08：暂时关闭）。
     改回 true 即恢复弹窗，其余代码原样保留。
     关闭时卡片不再显示手型光标与「View specs」浮层，标题链接照常进型号页。 */
  var PMODAL_ENABLED = true;
  if (!PMODAL_ENABLED) document.body.classList.add('no-pmodal');
  var pmodal = PMODAL_ENABLED ? document.getElementById('productModal') : null;

  if (pmodal) {
    var pmData = {};
    try {
      pmData = JSON.parse(document.getElementById('productData').textContent);
    } catch (err) { pmData = {}; }

    var pmImg = document.getElementById('pmImg');
    var pmEmpty = document.getElementById('pmEmpty');
    var pmCode = document.getElementById('pmCode');
    var pmTitle = document.getElementById('pmTitle');
    var pmDesc = document.getElementById('pmDesc');
    var pmSpecs = document.getElementById('pmSpecs');
    var pmNote = document.getElementById('pmNote');
    var pmQuote = document.getElementById('pmQuote');
    var pmClose = pmodal.querySelector('.pmodal-close');
    var pmLastFocus = null;

    // catalogue cards carry their own data — no extra JSON entry needed
    function dataFromCard(id) {
      var cardEl = document.querySelector('.product-card[data-pid="' + id + '"]');
      if (!cardEl) return null;
      var h3 = cardEl.querySelector('h3');
      var specDl = cardEl.querySelector('.pc-specs');
      var descEl = cardEl.querySelector('.product-desc') ||
        (specDl ? specDl.querySelector('div:first-child dd') : null);
      var img = cardEl.querySelector('.product-media img');
      var oe = cardEl.getAttribute('data-oe') || '';
      var brandName = cardEl.getAttribute('data-brand-name') || '';
      return {
        code: brandName,
        title: h3 ? h3.textContent.trim() : '',
        desc: descEl ? descEl.textContent.trim() : '',
        img: img ? img.getAttribute('src') : '',
        alt: img ? img.getAttribute('alt') : '',
        specs: [
          ['Brand', cardEl.getAttribute('data-brand-name') || ''],
          ['Model', cardEl.getAttribute('data-model') || ''],
          ['Year range', cardEl.getAttribute('data-years') || ''],
          ['Part', cardEl.getAttribute('data-part') || ''],
          ['Reference', cardEl.getAttribute('data-code') || ''],
          ['OE reference', oe || 'To be confirmed on enquiry']
        ],
        note: 'Year ranges are reference values for the main production generations. Send your VIN or OE number and we will confirm the matching unit before you order.',
        quote: 'please quote the ' + (brandName ? brandName + ' ' : '') +
          (h3 ? h3.textContent.trim() : '') +
          ' (' + (cardEl.getAttribute('data-years') || '') + ') — FOB Guangzhou.'
      };
    }

    function openModal(pid) {
      var d = pmData[pid] || dataFromCard(pid);
      if (!d) return;
      pmLastFocus = document.activeElement;

      pmCode.textContent = d.code || '';
      pmTitle.textContent = d.title || '';
      pmDesc.textContent = d.desc || '';

      if (d.img) {
        pmImg.src = d.img;
        pmImg.alt = d.alt || d.title || '';
        pmImg.hidden = false;
        pmEmpty.hidden = true;
      } else {
        pmImg.removeAttribute('src');
        pmImg.hidden = true;
        pmEmpty.hidden = false;
      }

      pmSpecs.innerHTML = '';
      (d.specs || []).forEach(function (row) {
        var tr = document.createElement('tr');
        var th = document.createElement('th');
        th.setAttribute('scope', 'row');
        th.textContent = row[0];
        var td = document.createElement('td');
        td.textContent = row[1];
        tr.appendChild(th);
        tr.appendChild(td);
        pmSpecs.appendChild(tr);
      });

      pmNote.textContent = d.note || 'Specifications from the 2026 factory datasheet — confirm final configuration with our engineers before ordering.';
      pmQuote.href = 'https://wa.me/8618826277971?text=' +
        encodeURIComponent('Hello KenTop, ' + (d.quote || ('please quote the ' + (d.code || '') + ' (FOB Guangzhou).')));

      pmodal.hidden = false;
      document.body.style.overflow = 'hidden';
      pmClose.focus();
    }

    function closeModal() {
      pmodal.hidden = true;
      document.body.style.overflow = '';
      if (pmLastFocus) pmLastFocus.focus();
    }

    document.querySelectorAll('.product-card[data-pid]').forEach(function (card) {
      card.setAttribute('tabindex', '0');
      card.setAttribute('role', 'button');
      card.setAttribute('aria-haspopup', 'dialog');
      card.addEventListener('click', function (e) {
        if (e.target.closest('a')) return;
        openModal(card.getAttribute('data-pid'));
      });
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openModal(card.getAttribute('data-pid'));
        }
      });
    });

    pmodal.querySelectorAll('[data-pm-close]').forEach(function (el) {
      el.addEventListener('click', closeModal);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !pmodal.hidden) closeModal();
    });

    // minimal focus trap
    pmodal.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      var focusables = Array.prototype.filter.call(
        pmodal.querySelectorAll('button, a[href]'),
        function (el) { return el.offsetParent !== null; }
      );
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
  }


  /* ---------------------------------------------- 4d. hero banner carousel (follow-finger drag) */
  var hc = document.getElementById('heroCarousel');
  if (hc) {
    var hcTrack = hc.querySelector('.hc-track');
    var hcSlides = Array.prototype.slice.call(hc.querySelectorAll('.hc-slide'));
    var hcDots = Array.prototype.slice.call(hc.querySelectorAll('.hc-dot'));
    var hcIdx = 0;
    var hcTimer = null;

    function hcApply(dx) {
      var base = -hcIdx * 100;
      hcTrack.style.transform = dx
        ? 'translateX(calc(' + base + '% + ' + dx + 'px))'
        : 'translateX(' + base + '%)';
    }

    function hcGo(i) {
      hcIdx = (i + hcSlides.length) % hcSlides.length;
      hcApply(0);
      hcSlides.forEach(function (sl, j) { sl.classList.toggle('is-active', j === hcIdx); });
      hcDots.forEach(function (d, j) {
        d.classList.toggle('is-active', j === hcIdx);
        if (j === hcIdx) d.setAttribute('aria-current', 'true');
        else d.removeAttribute('aria-current');
      });
    }
    function hcPlay() {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      hcStop();
      hcTimer = window.setInterval(function () { hcGo(hcIdx + 1); }, 6000);
    }
    function hcStop() { if (hcTimer) { window.clearInterval(hcTimer); hcTimer = null; } }

    hcDots.forEach(function (d, j) {
      d.addEventListener('click', function () { hcGo(j); hcPlay(); });
    });

    var hcPrev = hc.querySelector('.hc-prev');
    var hcNext = hc.querySelector('.hc-next');
    if (hcPrev) hcPrev.addEventListener('click', function () { hcGo(hcIdx - 1); hcPlay(); });
    if (hcNext) hcNext.addEventListener('click', function () { hcGo(hcIdx + 1); hcPlay(); });

    // unified mouse / touch / pen drag — slides follow the pointer in real time
    var hcDragX = null;
    var hcDragDX = 0;
    var hcCaptured = false;
    var hcSuppressClick = false;

    hc.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      // let the arrows / dots handle their own clicks
      if (e.target.closest('.hc-arrow, .hc-dot')) return;
      hcDragX = e.clientX;
      hcDragDX = 0;
      hcCaptured = false;
      hc.classList.add('is-grabbing');
      hcStop();
    });

    hc.addEventListener('pointermove', function (e) {
      if (hcDragX === null) return;
      hcDragDX = e.clientX - hcDragX;
      if (!hcCaptured && Math.abs(hcDragDX) > 5) {
        hcCaptured = true;
        hcTrack.classList.add('is-dragging');
        try { hc.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
      }
      if (!hcCaptured) return;
      var dx = hcDragDX;
      // soft resistance when dragging past the first / last slide
      if ((hcIdx === 0 && dx > 0) || (hcIdx === hcSlides.length - 1 && dx < 0)) dx = dx / 3;
      hcApply(dx);
    });

    function hcEndDrag() {
      if (hcDragX === null) return;
      hc.classList.remove('is-grabbing');
      hcTrack.classList.remove('is-dragging');
      var moved = Math.abs(hcDragDX) > 8;
      var w = hcTrack.clientWidth || 1;
      var threshold = Math.min(80, w * 0.15);
      if (hcCaptured) {
        var atStart = hcIdx === 0 && hcDragDX > 0;
        var atEnd = hcIdx === hcSlides.length - 1 && hcDragDX < 0;
        if (atStart || atEnd) { hcApply(0); hcPlay(); }   // no wrap past the ends
        else if (hcDragDX < -threshold) { hcSuppressClick = true; hcGo(hcIdx + 1); hcPlay(); }
        else if (hcDragDX > threshold) { hcSuppressClick = true; hcGo(hcIdx - 1); hcPlay(); }
        else { hcApply(0); hcPlay(); }
      } else if (moved) {
        hcApply(0);
      }
      hcDragX = null;
      hcDragDX = 0;
      hcCaptured = false;
    }
    hc.addEventListener('pointerup', hcEndDrag);
    hc.addEventListener('pointercancel', hcEndDrag);

    // a real drag should not end with a click on whatever sits under the pointer
    hc.addEventListener('click', function (e) {
      if (hcSuppressClick) {
        e.preventDefault();
        e.stopPropagation();
        hcSuppressClick = false;
      }
    }, true);

    hc.addEventListener('mouseenter', hcStop);
    hc.addEventListener('mouseleave', hcPlay);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) hcStop(); else hcPlay();
    });
    hcApply(0);
    hcPlay();
  }

  /* ---------------------------------------------- 5. accordion */
  var accItems = Array.prototype.slice.call(document.querySelectorAll('.acc-item'));
  accItems.forEach(function (item) {
    var btn = item.querySelector('.acc-trigger');
    var panel = item.querySelector('.acc-panel');
    if (!btn || !panel) return;

    // keep panels in the a11y tree consistent on load
    var open = btn.getAttribute('aria-expanded') === 'true';
    item.classList.toggle('is-open', open);
    panel.setAttribute('aria-hidden', open ? 'false' : 'true');

    btn.addEventListener('click', function () {
      var isOpen = item.classList.contains('is-open');

      accItems.forEach(function (other) {
        var ob = other.querySelector('.acc-trigger');
        var op = other.querySelector('.acc-panel');
        if (other === item) return;
        other.classList.remove('is-open');
        ob.setAttribute('aria-expanded', 'false');
        op.setAttribute('aria-hidden', 'true');
      });

      item.classList.toggle('is-open', !isOpen);
      btn.setAttribute('aria-expanded', String(!isOpen));
      panel.setAttribute('aria-hidden', isOpen ? 'true' : 'false');
    });
  });

  /* ---------------------------------------------- 6. reveal on scroll */
  var revealTargets = [
    '.section-head',
    '.home-banner',
    '.stat-card',
    '.acc-item',
    '.post-card',
    '.products-note',
    '.tech-note'
  ];

  if (!prefersReduced && 'IntersectionObserver' in window) {
    var targets = [];
    revealTargets.forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (el) { targets.push(el); });
    });

    targets.forEach(function (el, i) {
      el.classList.add('reveal');
      el.style.transitionDelay = Math.min(i % 4, 3) * 70 + 'ms';
    });

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }
    );
    targets.forEach(function (el) { io.observe(el); });
  }

  /* ---------------------------------------------- 7. quote form */
  var form = document.getElementById('quoteForm');
  var success = document.getElementById('formSuccess');
  var submitBtn = document.getElementById('submitBtn');

  if (form) {
    var fields = {
      name: { el: document.getElementById('name'), test: function (v) { return v.trim().length >= 2; } },
      email: { el: document.getElementById('email'), test: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); } },
      whatsapp: { el: document.getElementById('whatsapp'), test: function (v) { return v.replace(/[^\d]/g, '').length >= 7; } },
      message: { el: document.getElementById('message'), test: function (v) { return v.trim().length >= 8; } }
    };

    function validateField(key) {
      var f = fields[key];
      if (!f || !f.el) return true;
      var ok = f.test(f.el.value);
      var wrap = f.el.closest('.field');
      var err = wrap ? wrap.querySelector('[data-error-for="' + key + '"]') : null;
      if (wrap) wrap.classList.toggle('has-error', !ok);
      if (err) err.hidden = ok;
      f.el.setAttribute('aria-invalid', ok ? 'false' : 'true');
      return ok;
    }

    Object.keys(fields).forEach(function (key) {
      var el = fields[key].el;
      if (!el) return;
      el.addEventListener('blur', function () { validateField(key); });
      el.addEventListener('input', function () {
        var wrap = el.closest('.field');
        if (wrap && wrap.classList.contains('has-error')) validateField(key);
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      // honeypot
      var hp = document.getElementById('website');
      if (hp && hp.value.trim() !== '') return;

      var valid = Object.keys(fields)
        .map(function (key) { return validateField(key); })
        .indexOf(false) === -1;
      if (!valid) {
        var firstBad = form.querySelector('.field.has-error input, .field.has-error textarea');
        if (firstBad) firstBad.focus();
        return;
      }

      var data = {
        name: fields.name.el.value.trim(),
        company: (document.getElementById('company').value || '').trim(),
        email: fields.email.el.value.trim(),
        whatsapp: fields.whatsapp.el.value.trim(),
        message: fields.message.el.value.trim()
      };

      var lines = [
        'New quote request — KenTop website',
        '',
        'Name: ' + data.name,
        data.company ? 'Company: ' + data.company : null,
        'Email: ' + data.email,
        'WhatsApp: ' + data.whatsapp,
        '',
        'Inquiry: ' + data.message
      ].filter(Boolean).join('\n');

      var waURL = 'https://wa.me/8618826277971?text=' + encodeURIComponent(lines);

      submitBtn.disabled = true;
      submitBtn.style.opacity = '.75';

      /* keep a copy of the lead on the server before handing off to WhatsApp,
         so an abandoned chat still reaches the sales inbox */
      try {
        fetch('/api/inquiry', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'quote',
            name: data.name,
            company: data.company,
            email: data.email,
            whatsapp: data.whatsapp,
            message: data.message,
            page: location.pathname,
            referrer: document.referrer,
            utm: location.search.replace(/^\?/, '')
          }),
          keepalive: true
        }).catch(function () {});
      } catch (e) {}

      success.hidden = false;
      window.open(waURL, '_blank', 'noopener');
      form.reset();
      Object.keys(fields).forEach(function (key) {
        var wrap = fields[key].el.closest('.field');
        if (wrap) wrap.classList.remove('has-error');
      });
      window.setTimeout(function () {
        submitBtn.disabled = false;
        submitBtn.style.opacity = '';
      }, 1200);
    });
  }

  /* ---------------------------------------------- 4f. banner viewer: tap to open, pinch / double-tap to zoom */
  var lb = document.getElementById('bannerLightbox');
  if (lb) {
    var lbStage = document.getElementById('lbStage');
    var lbImg = document.getElementById('lbImg');
    var lbGhost = document.getElementById('lbGhost');
    var lbIndex = document.getElementById('lbIndex');
    var lbTotal = document.getElementById('lbTotal');
    var lbClose = document.getElementById('lbClose');
    var lbPrev = document.getElementById('lbPrev');
    var lbNext = document.getElementById('lbNext');
    var hcZoomBtn = document.getElementById('hcZoom');
    var lbImgs = Array.prototype.slice.call(document.querySelectorAll('.hc-slide img'));
    var lbCount = lbImgs.length;
    var lbCur = 0;
    var lbScale = 1, lbX = 0, lbY = 0;
    var lbMin = 1, lbMax = 5;
    var lbPointers = new Map();
    var lbPinchStart = 0, lbPinchScale = 1;
    var lbPinchX = 0, lbPinchY = 0, lbPinchMX = 0, lbPinchMY = 0;
    var lbDrag = null, lbLastTap = 0, lbTapX = 0, lbTapY = 0;
    var lbLastFocus = null;
    var lbAnimT = 0;

    function lbClamp() {
      var r = lbImg.getBoundingClientRect();
      var baseW = r.width / (lbScale || 1);
      var baseH = r.height / (lbScale || 1);
      var maxX = Math.max(0, (baseW * lbScale - lbStage.clientWidth) / 2);
      var maxY = Math.max(0, (baseH * lbScale - lbStage.clientHeight) / 2);
      lbX = Math.min(maxX, Math.max(-maxX, lbX));
      lbY = Math.min(maxY, Math.max(-maxY, lbY));
    }
    function lbApply(live) {
      lbImg.classList.toggle('is-live', !!live);
      lbImg.style.transform = 'translate3d(' + lbX + 'px,' + lbY + 'px,0) scale(' + lbScale + ')';
    }
    function lbReset() {
      lbScale = 1; lbX = 0; lbY = 0;
      lbApply(false);
    }
    function lbSlide(prevSrc, dir) {
      if (!lbGhost || !prevSrc) return;
      clearTimeout(lbAnimT);
      lbGhost.setAttribute('src', prevSrc);
      lbGhost.hidden = false;
      lbGhost.classList.remove('lb-out-l', 'lb-out-r');
      lbImg.classList.remove('lb-in-l', 'lb-in-r');
      void lbGhost.offsetWidth;
      if (dir > 0) {
        lbGhost.classList.add('lb-out-l');
        lbImg.classList.add('lb-in-r');
      } else {
        lbGhost.classList.add('lb-out-r');
        lbImg.classList.add('lb-in-l');
      }
      lbAnimT = setTimeout(function () {
        lbGhost.hidden = true;
        lbGhost.classList.remove('lb-out-l', 'lb-out-r');
        lbImg.classList.remove('lb-in-l', 'lb-in-r');
      }, 420);
    }
    function lbShow(i, dir) {
      if (!lbCount) return;
      var prevSrc = lbImg.getAttribute('src');
      lbCur = (i + lbCount) % lbCount;
      var src = lbImgs[lbCur].getAttribute('src');
      lbImg.setAttribute('src', src);
      lbImg.setAttribute('alt', lbImgs[lbCur].getAttribute('alt') || 'Banner image');
      if (lbIndex) lbIndex.textContent = String(lbCur + 1);
      if (lbTotal) lbTotal.textContent = String(lbCount);
      lbReset();
      if (dir && prevSrc && prevSrc !== src) lbSlide(prevSrc, dir);
    }
    function lbOpen(i) {
      lbLastFocus = document.activeElement;
      lb.hidden = false;
      document.body.classList.add('lb-open');
      lbShow(i);
      if (lbClose) lbClose.focus();
    }
    function lbHide() {
      lb.hidden = true;
      document.body.classList.remove('lb-open');
      lbPointers.clear();
      lbDrag = null;
      if (lbLastFocus && lbLastFocus.focus) lbLastFocus.focus();
    }

    if (lbClose) lbClose.addEventListener('click', lbHide);
    if (lbPrev) lbPrev.addEventListener('click', function () { lbShow(lbCur - 1, -1); });
    if (lbNext) lbNext.addEventListener('click', function () { lbShow(lbCur + 1, 1); });

    // iOS Safari ignores touch-action for pinch — block its page-zoom gestures while viewing
    ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (t) {
      lb.addEventListener(t, function (e) { e.preventDefault(); }, { passive: false });
    });

    // open from any banner slide, or from the "Tap to enlarge" badge
    lbImgs.forEach(function (im, i) {
      var fig = im.closest('.hc-slide');
      if (!fig) return;
      fig.addEventListener('click', function () { lbOpen(i); });
      im.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); lbOpen(i); }
      });
    });
    if (hcZoomBtn) hcZoomBtn.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      var active = document.querySelector('.hc-slide.is-active');
      var i = active ? lbImgs.indexOf(active.querySelector('img')) : 0;
      lbOpen(i < 0 ? 0 : i);
    });

    // swipe down to close (scale 1x) — handled in pointer end; keep click for zoom only

    function lbDistance(a, b) {
      var dx = a.x - b.x, dy = a.y - b.y;
      return Math.sqrt(dx * dx + dy * dy);
    }
    // Map has no length, so slice/Array.from on its iterator is unreliable — collect by hand
    function lbPointList() {
      var out = [];
      lbPointers.forEach(function (p) { out.push(p); });
      return out;
    }
    function lbStageOffset(clientX, clientY) {
      var r = lbStage.getBoundingClientRect();
      return { x: clientX - r.left - r.width / 2, y: clientY - r.top - r.height / 2 };
    }

    lbStage.addEventListener('pointerdown', function (e) {
      lbPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      try { lbStage.setPointerCapture(e.pointerId); } catch (err) {}
      if (lbPointers.size === 2) {
        var pts = lbPointList();
        lbPinchStart = lbDistance(pts[0], pts[1]) || 1;
        lbPinchScale = lbScale;
        lbPinchX = lbX; lbPinchY = lbY;
        var mid = lbStageOffset((pts[0].x + pts[1].x) / 2, (pts[0].y + pts[1].y) / 2);
        lbPinchMX = mid.x; lbPinchMY = mid.y;
        lbDrag = null;
      } else if (lbPointers.size === 1) {
        lbDrag = { x: e.clientX, y: e.clientY, startX: lbX, startY: lbY, moved: false };
        lbStage.classList.add('is-grabbing');
      }
    });

    lbStage.addEventListener('pointermove', function (e) {
      if (!lbPointers.has(e.pointerId)) return;
      lbPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (lbPointers.size >= 2 && lbPinchStart > 0) {
        var pts = lbPointList();
        if (pts.length < 2) return;
        var d = lbDistance(pts[0], pts[1]);
        var next = Math.min(lbMax, Math.max(lbMin, lbPinchScale * (d / lbPinchStart)));
        if (next < 1.005) next = 1;
        // keep the spot that was under the first midpoint pinned to the current midpoint
        var cx = (pts[0].x + pts[1].x) / 2, cy = (pts[0].y + pts[1].y) / 2;
        var m = lbStageOffset(cx, cy);
        var px = (lbPinchMX - lbPinchX) / (lbPinchScale || 1);
        var py = (lbPinchMY - lbPinchY) / (lbPinchScale || 1);
        lbScale = next;
        lbX = m.x - px * next;
        lbY = m.y - py * next;
        lbClamp();
        lbApply(true);
        return;
      }
      if (!lbDrag) return;
      var dx = e.clientX - lbDrag.x;
      var dy = e.clientY - lbDrag.y;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) lbDrag.moved = true;
      if (lbScale > 1.02) {
        lbX = lbDrag.startX + dx;
        lbY = lbDrag.startY + dy;
        lbClamp();
        lbApply(true);
      }
    });

    function lbEndPointer(e) {
      if (!lbPointers.has(e.pointerId)) return;
      lbPointers.delete(e.pointerId);

      if (lbPointers.size === 1 && lbPinchStart > 0) {
        // one finger left after a pinch: keep panning from where it is
        lbPinchStart = 0;
        var rest = lbPointList()[0];
        if (rest) {
          lbDrag = { x: rest.x, y: rest.y, startX: lbX, startY: lbY, moved: true };
          lbLastTap = 0;
        }
      }
      if (lbPointers.size < 2) lbPinchStart = 0;

      if (lbPointers.size === 0) {
        lbStage.classList.remove('is-grabbing');
        if (lbDrag) {
          if (!lbDrag.moved) {
            // double tap / double click toggles zoom
            var now = Date.now();
            var near = Math.abs(e.clientX - lbTapX) < 32 && Math.abs(e.clientY - lbTapY) < 32;
            if (now - lbLastTap < 320 && near) {
              if (lbScale > 1.05) { lbReset(); }
              else {
                var stageR = lbStage.getBoundingClientRect();
                var cx = e.clientX - stageR.left - stageR.width / 2;
                var cy = e.clientY - stageR.top - stageR.height / 2;
                lbScale = 2.6;
                lbX = -cx * (lbScale - 1);
                lbY = -cy * (lbScale - 1);
                lbClamp();
                lbApply(false);
              }
              lbLastTap = 0;
            } else {
              lbLastTap = now; lbTapX = e.clientX; lbTapY = e.clientY;
            }
          } else if (lbScale <= 1.02) {
            var sw = e.clientX - lbDrag.x;
            var sh = e.clientY - lbDrag.y;
            // swipe down to close
            if (sh > 90 && Math.abs(sh) > Math.abs(sw) * 1.4) { lbHide(); return; }
            // horizontal swipe at 1x switches banner
            if (Math.abs(sw) > 55) lbShow(sw < 0 ? lbCur + 1 : lbCur - 1, sw < 0 ? 1 : -1);
          }
          if (lbScale <= 1.02) lbReset();
        }
        lbDrag = null;
      }
    }
    lbStage.addEventListener('pointerup', lbEndPointer);
    lbStage.addEventListener('pointercancel', lbEndPointer);

    // wheel zoom on desktop
    lbStage.addEventListener('wheel', function (e) {
      e.preventDefault();
      lbScale = Math.min(lbMax, Math.max(lbMin, lbScale * Math.exp(-e.deltaY * 0.0016)));
      lbClamp();
      lbApply(false);
    }, { passive: false });

    // keyboard support
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') { lbHide(); }
      else if (e.key === 'ArrowRight') { lbShow(lbCur + 1, 1); }
      else if (e.key === 'ArrowLeft') { lbShow(lbCur - 1, -1); }
    });
  }

  /* ---------------------------------------------- back to top */
  var toTop = document.getElementById('toTop');
  if (toTop) {
    var topTick = false;
    function syncToTop() {
      toTop.classList.toggle('is-visible', (window.pageYOffset || window.scrollY) > 420);
    }
    window.addEventListener('scroll', function () {
      if (topTick) return;
      topTick = true;
      window.requestAnimationFrame(function () { syncToTop(); topTick = false; });
    }, { passive: true });
    syncToTop();
    toTop.addEventListener('click', function () {
      var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
  }

  /* ---------------------------------------------- copy email on click */
  var copyToast = document.createElement('div');
  copyToast.className = 'copy-toast';
  copyToast.setAttribute('role', 'status');
  document.body.appendChild(copyToast);
  var toastTimer = null;
  function showToast(msg) {
    copyToast.textContent = msg;
    copyToast.classList.add('is-show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { copyToast.classList.remove('is-show'); }, 2200);
  }
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy') ? resolve() : reject(new Error('copy failed')); }
      catch (err) { reject(err); }
      document.body.removeChild(ta);
    });
  }
  Array.prototype.forEach.call(document.querySelectorAll('a[href^="mailto:"]'), function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var email = a.getAttribute('href').replace(/^mailto:/i, '').trim();
      copyText(email).then(function () {
        showToast('Email address copied: ' + email);
      }).catch(function () {
        showToast(email);
      });
    });
  });

  /* ---------------------------------------------- misc */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
