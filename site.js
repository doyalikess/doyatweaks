/* =====================================================================
       EDIT THIS PART — the rest of the site builds itself from it
       ===================================================================== */
    var CONFIG = {
      // Your YouTube channel link, e.g. 'https://www.youtube.com/@yourhandle'
      channelUrl: 'https://www.youtube.com/channel/UCacli-RSMIHSnTvIhrsFC2A',

      // Your Discord invite link (Support page and footer)
      discordUrl: 'https://discord.gg/P7uMYQFjuc',

      // Your logo: the file logo.jpg that sits next to this site's files.
      logoUrl: 'logo.jpg',

      // Your key server (the Cloudflare Worker). The thank-you page asks it for the buyer's key.
      keyServer: 'https://doyakeys.doyalike100k.workers.dev',

      // Visitor stats: your Cloudflare Web Analytics token. Leave '' for no stats.
      analyticsToken: '',
      // The discount pop-up for Ultimate Tweaks. It only shows when "code" is filled in.
      // The code must be a real promotion code in Stripe (Product catalog > Coupons), and the Ultimate payment link
      // must have "Allow promotion codes" switched on. Set code to '' to turn the pop-up off.
      promo: { code: 'DOYA10', percent: 10 },

      // Seconds a step takes to tick off after the visitor opens it
      waitSeconds: 8,

      // Greyed-out "Soon" items for the top bar, e.g. ['Premium', 'Discord']. Leave as [] for none.
      comingSoonLinks: [],

      // Animations play for every visitor. Set this to true to switch them off for visitors
      // whose computer has animations turned off in its settings.
      respectReducedMotion: false,

      // How many "coming soon" placeholder cards to show on the home page
      comingSoonCards: 2,

      // Tweaks shown per page on the home page
      perPage: 6
    };

    // One block per tweak. Copy a block to add another tweak later.
    var TWEAKS = [
      {
        slug: 'doya-mouse-panel',
        title: 'Doya Mouse Panel',
        blurb: 'A free mouse script: acceleration off for 1:1 aim, extra mouse tweaks and USB power saving off, with a restore.',
        tags: ['Mouse', 'Aim', 'Input'],
        added: '2026-12-20',
        videoUrl: '',                             // add the video link when it's up
        downloadUrl: 'https://doyatweaks.store/downloads/DoyaMousePanel.bat'
      },
      {
        slug: 'nvidia-tweaking-pack',
        title: 'NVIDIA Tweaking Pack',
        blurb: 'NVIDIA tweaks for NVIDIA graphics cards, aimed at more FPS and less input delay.',
        tags: ['NVIDIA', 'GPU', 'FPS'],
        added: '2026-12-18',
        videoUrl: '',                             // add the video link when it's up
        downloadUrl: 'https://doyatweaks.store/downloads/NVIDIA-Tweaking-Pack.zip'
      },
      {
        slug: 'doya-tweaks-utility',
        title: 'Doya Tweaks Utility',
        blurb: 'A free script with the basic tweaks in a simple menu, and an undo. The full app is Ultimate.',
        tags: ['Windows', 'FPS', 'Utility'],
        added: '2026-12-18',
        videoUrl: '',                             // add the video link when it's up
        downloadUrl: 'https://doyatweaks.store/downloads/DoyaTweaks.bat'
      },
      {
        slug: 'potato-graphics',                  // used in the link: yoursite.com/#/potato-graphics
        title: 'Potato Graphics',
        blurb: 'Strip your game down to the bare minimum for the most frames your PC can push.',
        tags: ['Graphics', 'FPS'],
        added: '2026-12-18',                      // year-month-day, shown on the card
        videoUrl: 'https://www.youtube.com/watch?v=4EkU7xPceSc',
        downloadUrl: 'https://doyatweaks.store/downloads/Potato-Graphics-Pack.zip'
      },
      {
        slug: 'legacy-performance-mode',
        title: 'Legacy Performance Mode',
        blurb: 'The old-school performance mode setup, for when you want the lightest game possible.',
        tags: ['Performance', 'FPS'],
        added: '2026-12-18',
        videoUrl: 'https://www.youtube.com/watch?v=OPbnttT0Qe4',
        downloadUrl: 'https://pastebin.com/uEwGPahP'
      },
      {
        slug: 'game-user-settings',
        title: 'Game User Settings',
        blurb: 'A ready-made GameUserSettings file tuned for frames. Drop it in and play.',
        tags: ['Settings', 'FPS'],
        added: '2026-12-18',
        videoUrl: 'https://www.youtube.com/watch?v=ZC6AJPc2Ch0',
        downloadUrl: 'https://doyatweaks.store/downloads/GameUserSettings.ini'
      }
    ];
    /* ===================================================================== */

    (function () {
      // the visitor's own choice (the "Animations" button in the corner) is remembered in this browser
      var staticMode = false; try { staticMode = localStorage.getItem('doya_static') === '1'; } catch (e) {}
      var reduce = staticMode || (!!CONFIG.respectReducedMotion && matchMedia('(prefers-reduced-motion: reduce)').matches);
      if (staticMode) document.documentElement.classList.add('static');
      if (reduce) { var calm = document.createElement('style'); calm.textContent = "*, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; } h1 .ch, .rise, .reveal { opacity: 1; transform: none; filter: none; } .marquee-track { animation: none; } .cursor-glow { display: none; } .node.pending .wait { animation-duration: var(--wait, 8s) !important; } .rise, .reveal, .foot-grid > *, .medal { opacity: 1 !important; transform: none !important; filter: none !important; } .ripple { display: none; }"; document.head.appendChild(calm); }
      var $ = function (id) { return document.getElementById(id); };
      var app = $('app'), toastEl = $('toast'), toastTimer;
      var timers = {};          // slug -> { step: secondsLeft }
      var lastSlug = null;

      // no right-click menu, no dragging, no highlighting
      ['contextmenu', 'dragstart', 'selectstart'].forEach(function (ev) { document.addEventListener(ev, function (e) { if (!/^(INPUT|SELECT|OPTION)$/.test(e.target.tagName || '')) e.preventDefault(); }); });

      var PATHS = location.protocol !== 'file:';
      function urlFor(slug) { return PATHS ? (slug ? '/' + slug + '/' : '/') : '#/' + slug; }
      function go(slug) { if (PATHS) { history.pushState(null, '', urlFor(slug)); route(); } else location.hash = '#/' + slug; }
      // files that sit next to the site (logo, screenshots) work from every page
      function asset(u) { return PATHS && u && !/^(https?:|data:|\/)/.test(u) ? '/' + u : u; }
      function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
      function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2800); }
      /* ---- the "Animations" button: switches the whole site between animated and still, and remembers it ---- */
      (function () {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'anim-toggle' + (staticMode ? ' off' : '');
        b.setAttribute('aria-pressed', String(!staticMode));
        b.title = staticMode ? 'Animations are off. Click to turn them on.' : 'Animations are on. Click to turn them off.';
        b.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          (staticMode ? '<path d="M7 5v14M17 5v14"/>' : '<path d="M4 12c2.5-6 5.5-6 8 0s5.5 6 8 0"/>') + '</svg><span>Animations ' + (staticMode ? 'off' : 'on') + '</span>';
        b.addEventListener('click', function () {
          try { localStorage.setItem('doya_static', staticMode ? '0' : '1'); } catch (e) { toast('Your browser blocked saving this setting.'); return; }
          location.reload();
        });
        document.body.appendChild(b);
      })();

      /* ---- private statistics: tells the key server that something happened, so /stats in Discord can count it.
              Only a name and a page are sent. No cookies, nothing about the visitor. Does nothing in the local preview. ---- */
      function track(name, item) {
        try {
          if (!CONFIG.keyServer || location.protocol === 'file:') return;
          var body = new FormData(); body.append('name', name); body.append('item', String(item || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 40));
          var url = CONFIG.keyServer.replace(/\/$/, '') + '/track';
          if (!(navigator.sendBeacon && navigator.sendBeacon(url, body))) fetch(url, { method: 'POST', body: body, keepalive: true }).catch(function () {});
        } catch (e) {}
      }
      // clicks on Buy buttons, paid app downloads and Discord links, wherever they are on the site
      document.addEventListener('click', function (ev) {
        var a = ev.target.closest && ev.target.closest('a[href]'); if (!a) return;
        var href = a.getAttribute('href') || '';
        PRODUCTS.forEach(function (p) {
          if (p.buyUrl && href.indexOf(p.buyUrl) === 0) { track('buy', p.slug); if (href.indexOf('prefilled_promo_code') > 0) track('promo_click', ''); }
          else if (p.downloadUrl && href === p.downloadUrl) track('appdl', p.slug);
        });
        if (CONFIG.discordUrl && href === CONFIG.discordUrl) track('discord', '');
      }, true);

      /* ---- the discount pop-up: shows once per visit, after a random wait, and stays away once closed ---- */
      function promoLink(p) { return p.buyUrl + (p.buyUrl.indexOf('?') < 0 ? '?' : '&') + 'prefilled_promo_code=' + encodeURIComponent(CONFIG.promo.code); }
      function promoInit() {
        var pr = CONFIG.promo, u = PRODUCTS[0], potato = findProduct('potato-graphics-app');
        if (new URLSearchParams(location.search).get('session_id')) return;          // just paid: no offer
        try { if (sessionStorage.getItem('doya_promo_seen')) return; } catch (e) {}
        var el = document.createElement('div'); el.className = 'promo'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Offer');
        document.body.appendChild(el);
        var kind = '';
        function closed(k) { try { return localStorage.getItem(k === 'potato' ? 'doya_promo_closed_potato' : 'doya_promo_closed') === (k === 'potato' ? '1' : pr.code); } catch (e) { return false; } }
        function close(forGood) { el.classList.remove('show'); try { if (forGood) localStorage.setItem(kind === 'potato' ? 'doya_promo_closed_potato' : 'doya_promo_closed', kind === 'potato' ? '1' : pr.code); } catch (e) {} }

        // somewhere between 8 and 25 seconds after the page opens. What it offers depends on the page the visitor is on then:
        // on the free Potato Graphics page it is the one-click Potato Graphics app; everywhere else the Ultimate discount code.
        setTimeout(function () {
          var slug = slugNow();
          if (slug === 'potato-graphics-app') return;                                 // already looking at it
          if (slug === 'potato-graphics' && potato && !potato.soon && !potato.paused) kind = 'potato';
          else if (pr && pr.code && u.buyUrl && !u.paused) kind = 'ultimate';
          else return;
          if (closed(kind)) return;

          if (kind === 'potato') {
            el.innerHTML = '<button type="button" class="x" aria-label="Close">&times;</button>' +
              '<span class="pct">One-click version</span>' +
              '<h3>' + esc(potato.title) + '</h3>' +
              '<p>An app that does this for you on any graphics card, with a one-click restore. ' + esc(potato.price) + ', lifetime key.</p>' +
              '<a class="btn primary" href="#/' + esc(potato.slug) + '">See the app</a>';
            el.querySelector('.btn').addEventListener('click', function () { track('promo_click', 'potato'); close(true); });
          } else {
            el.innerHTML = '<button type="button" class="x" aria-label="Close">&times;</button>' +
              '<span class="pct">' + esc(String(pr.percent)) + '% off</span>' +
              '<h3>' + esc(u.name || u.title) + '</h3>' +
              '<p>Use this code at checkout and pay ' + esc(String(pr.percent)) + '% less.</p>' +
              '<div class="codebox"><b>' + esc(pr.code) + '</b><button type="button" class="cp">Copy</button></div>' +
              '<a class="btn primary" target="_blank" rel="noopener" href="' + esc(promoLink(u)) + '">Get ' + esc(String(pr.percent)) + '% off</a>';
            el.querySelector('.btn').addEventListener('click', function () { close(true); });
            el.querySelector('.cp').addEventListener('click', function () {
              if (navigator.clipboard) navigator.clipboard.writeText(pr.code).then(function () { toast('Code copied'); }, function () { toast('Select the code and copy it by hand.'); });
              else toast('Select the code and copy it by hand.');
            });
          }
          el.querySelector('.x').addEventListener('click', function () { close(true); });
          fixLinks(el);
          el.classList.add('show'); track('promo_show', kind === 'potato' ? 'potato' : '');
          try { sessionStorage.setItem('doya_promo_seen', '1'); } catch (e) {}
        }, 8000 + Math.random() * 17000);
      }
      /* ---- offers on the free tweak pages.
              The paid app that does the same job as the free tweak (if there is one) comes first, then Ultimate. ---- */
      function appFor(t) {
        // the free Potato Graphics files have a one-click paid app
        var p = t.slug === 'potato-graphics' ? findProduct('potato-graphics-app') : null;
        return p && !p.soon && !p.paused ? p : null;
      }
      // the small card that appears under the Download button the moment the file is unlocked
      function afterOffer(t) {
        var app = appFor(t), p = app || PRODUCTS[0];
        return '<a class="after-offer" id="after-offer" href="#/' + esc(p.slug) + '">' +
          '<span><b>' + (app ? 'Want this done in one click?' : 'Want every tweak in one app?') + '</b>' +
          '<small>' + (app ? esc(app.title) + ' is an app that applies it for you on any graphics card, with a one-click restore. ' + esc(app.price) + ', lifetime key.'
                           : esc(PRODUCTS[0].title) + ': 202 tweaks with one-click undo and a built-in benchmark. ' + esc(PRODUCTS[0].price) + ', lifetime key.') + '</small></span>' +
          '<span class="go">' + (app ? 'See the app' : 'See Ultimate') + ARROW + '</span></a>';
      }
      // the wide strips at the bottom of the page
      function offerStrips(t) {
        var app = appFor(t), u = PRODUCTS[0], out = '';
        if (app) out += '<a class="upsell reveal" href="#/' + esc(app.slug) + '">' +
          '<span><b>Skip the manual steps</b><small>' + esc(app.title) + ' is an app that finds your graphics card and Fortnite by itself and applies potato graphics in one click. Turn it off again any time. ' + esc(app.price) + ', one payment.</small></span>' +
          '<span class="btn primary sm">See the app' + ARROW + '</span></a>';
        out += '<a class="upsell reveal" href="#/ultimate"' + (app ? ' style="margin-top:14px"' : '') + '>' +
          '<span><b>Want every tweak in one app?</b><small>' + esc(u.title) + ' has 202 tweaks with a one-click undo, a per-game boost and a built-in benchmark. ' + esc(u.price) + ', one payment.</small></span>' +
          '<span class="btn ' + (app ? '' : 'primary ') + 'sm">See Ultimate' + ARROW + '</span></a>';
        return out;
      }
      function vid(url) { var m = (url || '').match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/); return m ? m[1] : null; }
      function subUrl() { return CONFIG.channelUrl ? CONFIG.channelUrl + (CONFIG.channelUrl.indexOf('?') < 0 ? '?sub_confirmation=1' : '') : ''; }
      function load(slug) { try { var s = JSON.parse(localStorage.getItem('doya_gate_' + slug) || '{}'); return { sub: !!s.sub, like: !!s.like }; } catch (e) { return { sub: false, like: false }; } }
      function save(slug, st) { try { localStorage.setItem('doya_gate_' + slug, JSON.stringify(st)); } catch (e) {} }
      // old addresses that still have to open the right tweak (links in videos and chats)
      var OLD_SLUGS = { 'nvidia-tweaking-panel': 'nvidia-tweaking-pack' };
      function find(slug) { slug = OLD_SLUGS[slug] || slug; return TWEAKS.filter(function (t) { return t.slug === slug; })[0]; }

      function splitTitle(text, hlFrom, hlTo) {
        var i = 0;
        return text.split(' ').map(function (word, wi) {
          return '<span class="w' + (wi >= hlFrom && wi < (hlTo || 99) ? ' hl' : '') + '">' + word.split('').map(function (c) { return '<span class="ch" style="--i:' + (i++) + '">' + esc(c) + '</span>'; }).join('') + '</span>';
        }).join(' ');
      }
      function artHtml(title) {
        var w = title.split(' '), first = w.shift();
        return '<div class="art"><b>' + esc(first) + (w.length ? '<span>' + esc(w.join(' ')) + '</span>' : '') + '</b></div>';
      }
      function thumbInto(box, id) {
        if (!id) return;
        var img = box.querySelector('img');
        img.onload = function () {
          if (img.naturalWidth > 200) { box.classList.add('has'); var amb = document.querySelector('.ambient'); if (amb && box.classList.contains('stage')) amb.style.backgroundImage = 'url(' + img.src + ')'; }
          else if (img.src.indexOf('maxres') > -1) img.src = 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg';
        };
        img.src = 'https://i.ytimg.com/vi/' + id + '/maxresdefault.jpg';
      }
      function spotlight(scope) {
        scope.querySelectorAll('.tile[data-slug], .node, .stage').forEach(function (el) {
          el.addEventListener('pointermove', function (e) {
            var r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
            el.style.setProperty('--mx', x + 'px'); el.style.setProperty('--my', y + 'px');
            if (e.pointerType === 'mouse' && !reduce) { el.style.setProperty('--ry', ((x / r.width - .5) * 9).toFixed(2) + 'deg'); el.style.setProperty('--rx', ((.5 - y / r.height) * 9).toFixed(2) + 'deg'); }
          });
          el.addEventListener('pointerleave', function () { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
        });
      }
      function reveals(scope) {
        var io = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: 0.1 });
        scope.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
      }

      var ARROW = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m0 0-6-6m6 6-6 6"/></svg>';
      var OUT = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';
      var PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 8 5.5z"/></svg>';
      var TICK = '<svg class="i-b" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path class="tick" d="m5 12.5 4.5 4.5L19 7.5"/></svg>';

      /* ============================ HOME ============================ */
      var DL = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 20h14"/></svg>';
      var SHARE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg>';
      var CHEV = '<svg class="chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
      // Tag icons. A tag gets the icon whose keyword appears in its name; anything else gets the plain tag icon.
      var TAG_ICONS = [
        [/graphic|visual|texture/i, '#c084fc', '<rect x="3" y="4" width="18" height="12" rx="2.5"/><path d="M8 20h8M12 16v4"/>'],
        [/utility|tool/i, '#2dd4bf', '<path d="M14.500 6.500a4 4 0 0 0-5.200 5.200L3.500 17.500l3 3 5.800-5.800a4 4 0 0 0 5.200-5.200l-2.700 2.700-2.300-.700-.700-2.300z"/>'],
        [/setting|config|preset/i, '#fb923c', '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M5.300 18.700l2.100-2.100M16.600 7.400l2.100-2.100"/>'],
        [/perform/i, '#22d3ee', '<path d="M4 16a8 8 0 1 1 16 0"/><path d="m12 16 4-5"/><circle cx="12" cy="16" r="1.300" fill="currentColor" stroke="none"/>'],
        [/fps|boost|perform|speed/i, '#facc15', '<path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12z" fill="currentColor" stroke="none"/>'],
        [/windows|pc|system/i, '#38bdf8', '<path d="M3 5.5 10.5 4.4v7H3zM12 4.2 21 3v8.4h-9zM3 12.9h7.5v7L3 18.8zM12 12.9h9V21l-9-1.2z" fill="currentColor" stroke="none"/>'],
        [/network|ping|internet|latency/i, '#34d399', '<path d="M2.5 9a14 14 0 0 1 19 0M5.8 12.6a9 9 0 0 1 12.4 0M9 16.1a4.3 4.3 0 0 1 6 0"/><circle cx="12" cy="19.4" r="1.2" fill="currentColor" stroke="none"/>'],
        [/fortnite|game|valorant|minecraft|cod|warzone/i, '#fb7185', '<path d="M7 8h10a4 4 0 0 1 4 4.4l-.5 3.4a2.4 2.4 0 0 1-4.3 1.1L15 15H9l-1.200 1.9a2.4 2.4 0 0 1-4.3-1.1L3 12.400A4 4 0 0 1 7 8z"/><path d="M8 11v3M6.500 12.500h3"/>'],
        [/extra|additional|bonus|pack/i, '#a78bfa', '<rect x="3.500" y="8" width="17" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12M12 8S10.500 3.500 8 4.500 9 8 12 8zm0 0s1.500-4.500 4-3.500S15 8 12 8z"/>'],
        [/guide|tutorial|how/i, '#60a5fa', '<path d="M4 5.500A2.500 2.500 0 0 1 6.500 3H20v15H6.500A2.500 2.500 0 0 0 4 20.500zM4 20.500A2.500 2.500 0 0 0 6.500 21H20"/>']
      ];
      function chip(g) {
        var hit = TAG_ICONS.filter(function (t) { return t[0].test(g); })[0];
        var color = hit ? hit[1] : '', path = hit ? hit[2] : '<path d="M3 12.200V4.500A1.500 1.500 0 0 1 4.500 3h7.700a2 2 0 0 1 1.400.6l7 7a2 2 0 0 1 0 2.800l-7.200 7.200a2 2 0 0 1-2.800 0l-7-7a2 2 0 0 1-.6-1.400z"/><circle cx="8" cy="8" r="1.400" fill="currentColor" stroke="none"/>';
        return '<span class="chip"' + (color ? ' style="--c:' + color + '"' : '') + '><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>' + esc(g) + '</span>';
      }
      function when(d) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
      function share(t) {
        var url = PATHS ? location.origin + urlFor(t.slug) : location.href.split('#')[0] + '#/' + t.slug, data = { title: t.title + ' — Doya Tweaks', url: url };
        if (navigator.share) { navigator.share(data).catch(function () {}); return; }
        if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { toast('Link copied'); }, function () { toast('Could not copy the link'); });
        else toast('Could not copy the link');
      }

      function home() {
        document.title = 'Doya Tweaks — Free Tweaks';
        var q = '', tag = '', sort = 'new', page = 1, PER = CONFIG.perPage || 6, n = TWEAKS.length;
        var tags = []; TWEAKS.forEach(function (t) { (t.tags || []).forEach(function (g) { if (tags.indexOf(g) < 0) tags.push(g); }); });
        var heading = n + ' Free Tweak' + (n === 1 ? '' : 's') + ' Available';

        app.innerHTML =
          '<section class="home-hero wrap">' +
            '<div class="medal rise"><span class="orbit"></span><span class="orbit two"></span><span class="mark"><b>D</b><img class="logo-img" alt="" draggable="false"></span></div>' +
            '<h1 aria-label="' + heading + '"><span aria-hidden="true">' + splitTitle(heading, 0, 3) + '</span></h1>' +
            '<p class="lede rise" style="--d:.5s">Pick a tweak, watch the video, then unlock the download with a sub and a like.</p>' +
            '<div class="toolbar rise" style="--d:.62s">' +
              '<label class="field search"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="q" type="search" placeholder="Search tweaks…" autocomplete="off" aria-label="Search tweaks"></label>' +
              '<label class="field sel"><select id="tag" aria-label="Filter by tag"><option value="">Filter by tag</option>' + tags.map(function (g) { return '<option>' + esc(g) + '</option>'; }).join('') + '</select>' + CHEV + '</label>' +
              '<label class="field sel"><select id="sort" aria-label="Sort"><option value="new">Sort by date</option><option value="old">Oldest first</option><option value="az">A to Z</option></select>' + CHEV + '</label>' +
            '</div>' +
          '</section>' +
          '<section class="grid wrap" id="grid"></section><div class="pager wrap" id="pager"></div>';
        logos(app);

        function draw() {
          var list = TWEAKS.filter(function (t) {
            var hay = (t.title + ' ' + t.blurb + ' ' + (t.tags || []).join(' ')).toLowerCase();
            return (!q || hay.indexOf(q) > -1) && (!tag || (t.tags || []).indexOf(tag) > -1);
          });
          list.sort(function (a, b) {
            if (sort === 'az') return a.title.localeCompare(b.title);
            var da = when(a.added) || 0, db = when(b.added) || 0; return sort === 'old' ? da - db : db - da;
          });
          var pages = Math.max(1, Math.ceil(list.length / PER)); page = Math.min(page, pages);
          var slice = list.slice((page - 1) * PER, page * PER), filtering = q || tag;

          var html = slice.map(function (t, i) {
            var st = load(t.slug), done = (st.sub ? 1 : 0) + (st.like ? 1 : 0), d = when(t.added);
            return '<article class="tile reveal" data-slug="' + esc(t.slug) + '" tabindex="0" role="link" aria-label="' + esc(t.title) + '" style="--d:' + (i * 0.07) + 's">' +
              '<span class="media" data-vid="' + (vid(t.videoUrl) || '') + '"' + (t.slug === lastSlug ? ' style="view-transition-name:media"' : '') + '><img alt="" draggable="false">' + artHtml(t.title) + '<span class="play"><span style="width:20px;height:20px;display:block">' + PLAY + '</span></span></span>' +
              '<span class="tile-body"><h3>' + esc(t.title) + '</h3><p>' + esc(t.blurb) + '</p>' +
              '<span class="chips">' + (t.tags || []).map(chip).join('') + '</span>' +
              (d ? '<span class="added">Added: ' + d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) + '</span>' : '') +
              '<span class="tile-foot"><button type="button" class="get">' + DL + 'Download</button><button type="button" class="share-btn" aria-label="Share ' + esc(t.title) + '">' + SHARE + '</button>' +
              '<span class="status' + (done === 2 ? ' ok' : '') + '">' + (done === 2 ? 'Unlocked' : done === 1 ? '1 / 2 done' : 'Free') + '</span></span></span></article>';
          }).join('');
          if (!list.length) html = '<div class="empty">No tweaks match that. Try a different search.</div>';
          if (!filtering && page === pages) for (var k = 0; k < CONFIG.comingSoonCards; k++)
            html += '<div class="tile soon reveal" style="--d:' + ((slice.length + k) * 0.07) + 's"><span class="plus"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></span><h3>More tweaks coming soon</h3><p>Subscribe so you don\'t miss the next one.</p></div>';
          var grid = $('grid'); grid.innerHTML = html;

          grid.querySelectorAll('.tile[data-slug]').forEach(function (el) {
            var t = find(el.dataset.slug), media = el.querySelector('.media');
            thumbInto(media, media.dataset.vid);
            function open() { grid.querySelectorAll('.media').forEach(function (m) { m.style.viewTransitionName = ''; }); media.style.viewTransitionName = 'media'; go(t.slug); }
            el.addEventListener('click', function (e) { if (e.target.closest('.share-btn')) { share(t); return; } open(); });
            el.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target === el) open(); });
          });

          var pg = '';
          if (pages > 1) {
            pg = '<div class="pager-row"><button class="pg" data-p="' + (page - 1) + '"' + (page === 1 ? ' disabled' : '') + '>‹ Previous</button>';
            for (var i = 1; i <= pages; i++) pg += '<button class="pg' + (i === page ? ' on' : '') + '" data-p="' + i + '">' + i + '</button>';
            pg += '<button class="pg" data-p="' + (page + 1) + '"' + (page === pages ? ' disabled' : '') + '>Next ›</button></div>';
          }
          if (list.length) pg += '<small>Showing ' + ((page - 1) * PER + 1) + '-' + ((page - 1) * PER + slice.length) + ' of ' + list.length + ' tweak' + (list.length === 1 ? '' : 's') + '</small>';
          $('pager').innerHTML = pg;
          $('pager').querySelectorAll('.pg').forEach(function (b) { b.addEventListener('click', function () { page = +b.dataset.p; draw(); window.scrollTo({ top: 0, behavior: 'smooth' }); }); });
          spotlight(grid); reveals(grid);
        }

        $('q').addEventListener('input', function (e) { q = e.target.value.trim().toLowerCase(); page = 1; draw(); });
        $('tag').addEventListener('change', function (e) { tag = e.target.value; page = 1; draw(); });
        $('sort').addEventListener('change', function (e) { sort = e.target.value; draw(); });
        draw();
      }

      /* ============================ DETAIL ============================ */
      function detail(t) {
        document.title = t.title + ' — Doya Tweaks';
        var id = vid(t.videoUrl), state = load(t.slug), lastCount = -1;
        timers[t.slug] = {};
        // a step only counts after the visitor has been away on YouTube for at least AWAY_MIN seconds
        var AWAY_MIN = 3, redo = {}, away = { key: null, hiddenAt: 0, timer: 0, never: {} };

        function step(key, num, title, desc, iconA, delay) {
          return '<button type="button" class="node" data-step="' + key + '">' +
            '<span class="icon">' + iconA + TICK + '</span>' +
            '<span class="node-text"><span class="num">STEP ' + num + '</span><h3>' + title + '</h3><p>' + desc + '</p></span>' +
            '<span class="pill">Open</span><span class="go"><span class="go-label"></span></span>' +
            '<span class="wait"></span></button>';
        }
        var ICON_SUB = '<svg class="i-a" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="5" width="19" height="14" rx="4.5"/><path d="m10 9.2 4.6 2.8-4.6 2.8z" fill="currentColor"/></svg>';
        var ICON_LIKE = '<svg class="i-a" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 10.5v10M7 10.5H4.5A1.5 1.5 0 0 0 3 12v7a1.5 1.5 0 0 0 1.5 1.5H7m0-10 3.6-7.2a.5.5 0 0 1 .45-.3 2.45 2.45 0 0 1 2.45 2.45V9h5.1a2 2 0 0 1 1.97 2.35l-1.2 7a2 2 0 0 1-1.97 1.65H7"/></svg>';

        app.innerHTML =
          '<section class="detail wrap">' +
            '<div class="detail-head">' +
              '<div>' +
                '<div class="head-line"><button type="button" class="back" id="back"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5m0 0 6 6m-6-6 6-6"/></svg>All tweaks</button>' +
                  '<span class="tag rise"><i></i>Free download</span></div>' +
                '<h1 aria-label="' + esc(t.title) + '"><span aria-hidden="true">' + splitTitle(t.title, 1) + '</span></h1>' +
                '<p class="lede rise" style="--d:.4s">' + esc(t.blurb) + '</p>' +
              '</div>' +
              '<div class="chips rise" style="--d:.5s">' + (t.tags || []).map(chip).join('') + '</div>' +
            '</div>' +
            '<div class="detail-grid">' +

              /* LEFT: the video */
              '<div class="detail-main">' +
                '<div class="stage-wrap" style="--d:.45s"><div class="ambient"></div>' +
                  '<button type="button" class="stage' + (id ? '' : ' novideo') + '" id="stage" style="view-transition-name:media" aria-label="Play the ' + esc(t.title) + ' video">' +
                    '<img alt="" draggable="false">' + artHtml(t.title) + '<span class="shade"></span>' +
                    '<span class="big-play"><span style="width:34px;height:34px;display:block;margin-left:4px">' + PLAY + '</span></span>' +
                    '<span class="cap"><small>' + (id ? 'Watch the video' : 'Video coming soon') + '</small><span>' + (id ? 'See it in action and how to install it' : '') + '</span></span>' +
                  '</button></div>' +
                '<div class="chan rise" style="--d:.6s">' +
                  '<span class="mark"><b>D</b><img class="logo-img" alt="" draggable="false"></span>' +
                  '<span class="chan-name"><b>Doya Tweaks</b><small>A sub keeps the free tweaks coming.</small></span>' +
                  '<a class="btn primary sm" id="chan-sub" target="_blank" rel="noopener">Subscribe</a>' +
                  (id ? '<a class="btn sm" href="' + esc(t.videoUrl) + '" target="_blank" rel="noopener">Watch on YouTube' + OUT + '</a>' : '') +
                '</div>' +
              '</div>' +

              /* RIGHT: sub + like, then download */
              '<aside class="panel rise" style="--d:.3s">' +
                '<div class="panel-head"><div><span class="kicker">2 quick steps</span><h2>Unlock the download</h2></div>' +
                  '<div class="ring"><svg viewBox="0 0 44 44"><circle class="ring-bg" cx="22" cy="22" r="18"/><circle class="ring-fg" id="ringfg" cx="22" cy="22" r="18"/></svg><span><b id="count">0</b>/2</span></div></div>' +
                '<div class="track">' +
                  step('sub', '01', 'Subscribe', 'To Doya Tweaks', ICON_SUB, .4) +
                  step('like', '02', id ? 'Like the video' : 'Like a video', id ? 'On YouTube' : 'Any Doya Tweaks video', ICON_LIKE, .48) +
                '</div>' +
                '<button type="button" class="node final" id="download" aria-disabled="true">' +
                  '<span class="icon"><svg class="i-a" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4.5" y="11" width="15" height="9.5" rx="2.5"/><path class="shackle" d="M8 11V7.5a4 4 0 0 1 8 0V11"/></svg>' +
                  '<svg class="i-b" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 20h14"/></svg></span>' +
                  '<span class="node-text"><h3 id="dl-label">Download</h3><p id="dl-desc"></p></span>' +
                  '<span class="pill" id="dl-pill">Locked</span><span class="sheen"></span></button>' +
                '<p class="hint" id="hint" role="status" aria-live="polite"></p>' +
                afterOffer(t) +
                '<p class="host" id="host"></p>' +
                '<div class="rate-box"><div><b>Rate this tweak</b><small id="rate-now">No ratings yet</small></div><div class="rate-pick" id="rate-pick"></div></div>' +
              '</aside>' +
            '</div>' +
            offerStrips(t) +
          '</section>';

        logos(app); reveals(app);
        function showRating(d) { var r = d.items && d.items[t.slug]; if (r && r.count && $('rate-now')) $('rate-now').innerHTML = '<span class="rated sm">' + ratingLine(r, 'rating') + '</span>'; }
        withRatings(showRating);
        // you can rate once you have unlocked the download
        ratePicker($('rate-pick'), 'doya_rate_' + t.slug, function () {
          var st = load(t.slug);
          if (!(st.sub && st.like)) { toast('Unlock the download first, then rate it'); return {}; }
          return { item: t.slug };
        }, showRating);
        $('chan-sub').href = subUrl() || '#';
        var local = t.downloadUrl && !/^[a-z]+:/i.test(t.downloadUrl);   // a file sitting next to this page
        try { $('host').textContent = !t.downloadUrl ? '' : local ? 'Direct download from Doya Tweaks' : (/doyatweaks\.store$/.test(new URL(t.downloadUrl).hostname) ? 'Direct download from Doya Tweaks' : 'File is hosted on ' + new URL(t.downloadUrl).hostname.replace(/^www\./, '')); } catch (e) {}
        if (t.paused) $('host').textContent = 'This download is being updated. Check back soon.';
        var stage = $('stage'), dl = $('download'), hint = $('hint');
        var steps = Array.prototype.slice.call(app.querySelectorAll('.node[data-step]')), dots = app.querySelectorAll('.dot');
        // no video for this tweak yet: the like step opens the channel's videos instead
        var links = { sub: subUrl(), like: t.videoUrl || (CONFIG.channelUrl ? CONFIG.channelUrl + '/videos' : '') };
        var openLabel = { sub: 'Open channel', like: 'Open video' };

        thumbInto(stage, id);
        stage.addEventListener('click', function () {
          if (!id || stage.classList.contains('playing')) return;
          // YouTube refuses to play inside a page opened straight from a file (its "Error 153").
          // It plays on the page once the site is on a real web address.
          if (location.protocol === 'file:') { window.open(t.videoUrl, '_blank', 'noopener'); toast('Opened on YouTube. It plays right here once the site is online.'); return; }
          stage.classList.add('playing');
          var f = document.createElement('iframe');
          f.referrerPolicy = 'strict-origin-when-cross-origin';
          f.src = 'https://www.youtube.com/embed/' + id + '?autoplay=1&rel=0&playsinline=1';
          f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
          f.allowFullscreen = true; f.title = t.title + ' video';
          stage.appendChild(f);
        });
        $('back').addEventListener('click', function () { go('free'); });

        function render(celebrate) {
          if (!document.body.contains(dl)) return;   // visitor left this page
          var n = 0, nextMarked = false, pend = timers[t.slug];
          steps.forEach(function (el, idx) {
            var key = el.dataset.step, done = state[key], pending = !done && pend[key] > 0;
            if (done) n++;
            el.classList.toggle('done', done); el.classList.toggle('pending', pending);
            var isNext = !done && !pending && !nextMarked; if (!done) nextMarked = true;
            el.classList.toggle('next', isNext);
            
            el.classList.toggle('redo', !done && !pending && !!redo[key]);
            el.querySelector('.pill').textContent = done ? 'Done' : pending ? 'On YouTube' : redo[key] ? 'Redo' : 'Open';
            el.querySelector('.go-label').textContent = done ? 'Open again' : pending ? 'Checking…' : openLabel[key];
          });
          var ready = n === 2;
          $('ringfg').style.strokeDashoffset = (113.1 * (1 - n / 2)).toFixed(1);
          dl.closest('.panel').classList.toggle('unlocked', ready);
          if (n !== lastCount) { var c = $('count'); c.textContent = n; c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); lastCount = n; }
          dl.classList.toggle('ready', ready); dl.setAttribute('aria-disabled', String(!ready));
          $('dl-pill').textContent = ready ? 'Unlocked' : 'Locked';
          $('dl-label').textContent = ready ? 'Download now' : 'Download';
          $('dl-desc').textContent = ready ? 'Your file is ready' : 'Finish both steps first';
          hint.classList.toggle('ok', ready);
          if (!hint.dataset.msg) hint.textContent = ready ? 'Unlocked. Thanks for the support!' : n === 1 ? 'One more step to go.' : '';
          var offer = $('after-offer'); if (offer) offer.classList.toggle('show', ready);
          if (ready && celebrate) setTimeout(function () { burst(dl); }, 350);
        }

        function doWhat(key) { return key === 'sub' ? 'Subscribe' : 'Like the video'; }
        function finish(key, ok, why) {
          timers[t.slug][key] = 0; clearTimeout(away.timer); away.key = null; away.hiddenAt = 0;
          if (ok) {
            redo[key] = false; delete hint.dataset.msg;
            state = load(t.slug); state[key] = true; save(t.slug, state); render(true);
            if (state.sub && state.like) track('unlock', t.slug);
          } else {
            redo[key] = true; hint.dataset.msg = '1'; hint.classList.remove('ok'); hint.textContent = why;
            render(); toast(why);
          }
        }
        function onVis() {
          if (!document.body.contains(dl)) { document.removeEventListener('visibilitychange', onVis); return; }
          if (!away.key) return;
          if (document.hidden) { away.hiddenAt = Date.now(); return; }
          if (!away.hiddenAt) return;
          var secs = (Date.now() - away.hiddenAt) / 1000, key = away.key;
          if (secs >= AWAY_MIN) finish(key, true);
          else finish(key, false, 'You were back after ' + Math.max(1, Math.round(secs)) + 's. ' + doWhat(key) + ' on YouTube, then come back here. Press Redo to try again.');
        }
        document.addEventListener('visibilitychange', onVis);

        steps.forEach(function (el) {
          el.addEventListener('click', function () {
            var key = el.dataset.step, pend = timers[t.slug];
            if (links[key]) window.open(links[key], '_blank', 'noopener');
            else toast(key === 'sub' ? 'Channel link not set yet (add channelUrl in CONFIG)' : 'Video link not set yet (add videoUrl in TWEAKS)');
            if (state[key]) return;
            if (away.key && away.key !== key) pend[away.key] = 0;
            if (!redo[key] && !pend[key]) track(key === 'sub' ? 'sub' : 'like', t.slug);
            pend[key] = 1; away.key = key; away.hiddenAt = document.hidden ? Date.now() : 0;
            delete hint.dataset.msg;
            render();
            clearTimeout(away.timer);
            // YouTube never opened (the page was never left): ask again once, then let it count
            away.timer = setTimeout(function () {
              if (away.key !== key || away.hiddenAt) return;
              away.never[key] = (away.never[key] || 0) + 1;
              if (away.never[key] >= 2) finish(key, true);
              else finish(key, false, 'YouTube did not open. Press Redo and ' + doWhat(key).toLowerCase() + ' there.');
            }, 15000);
          });
        });

        dl.addEventListener('click', function () {
          if (!(state.sub && state.like)) { dl.classList.remove('shake'); void dl.offsetWidth; dl.classList.add('shake'); toast('Do steps 01 and 02 first'); return; }
          if (t.paused) { toast('This download is being updated. Check back soon.'); return; }
          if (!t.downloadUrl) { toast('Download link not set yet (add downloadUrl in TWEAKS)'); return; }
          track('download', t.slug);
          var onSite = local; try { onSite = onSite || /(^|\.)doyatweaks\.store$/.test(new URL(t.downloadUrl).hostname); } catch (e) {}
          if (onSite) { var a = document.createElement('a'); a.href = t.downloadUrl; a.download = ''; document.body.appendChild(a); a.click(); a.remove(); toast('Downloading ' + t.title); return; }
          window.location.href = t.downloadUrl;
        });

        spotlight(app); reveals(app); render();
      }

      /* ============================ SUPPORT ============================ */
      // Questions and answers shown on the Support page. Edit, add or remove freely.
      var FAQ = [
        ['How do I get a download?', 'Open a tweak, press Open on step 01 and subscribe on YouTube, then press Open on step 02 and like the video. Each step ticks off when you come back to this page, and then the download button unlocks.'],
        ['A step says Redo', 'You came back from YouTube in under 3 seconds. Press Redo, subscribe or like on YouTube, then come back.'],
        ['The download button still says locked', 'Both steps need to show Done. Press Open on each one, do it on YouTube and come back to this page.'],
        ['Is it really free?', 'Yes. Every tweak here is free. The sub and the like are how you support the channel.'],
        ['The video will not play on the page', 'Press Watch on YouTube under the video and it opens there instead.'],
        ['A download link is broken or the file is gone', 'Tell us in the Discord which tweak it is and it will get fixed.'],
        ['How do I install a tweak?', 'Each tweak\'s video shows how to install it step by step. Watch it before you download.']
      ];
      var DISCORD = '<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.6 5.6A17 17 0 0 0 15.400 4.300l-.5 1a15.700 15.700 0 0 0-5.800 0l-.5-1A17 17 0 0 0 4.400 5.600C1.700 9.600 1 13.500 1.300 17.400a17.200 17.200 0 0 0 5.200 2.600l1.100-1.800a11 11 0 0 1-1.800-.9l.4-.3a12.200 12.200 0 0 0 11.600 0l.4.3c-.6.4-1.200.7-1.800.9l1.100 1.800a17.200 17.200 0 0 0 5.200-2.600c.4-4.500-.7-8.400-3.100-11.800zM8.700 15.100c-1 0-1.900-1-1.900-2.200s.8-2.200 1.900-2.200 1.900 1 1.900 2.200-.8 2.200-1.900 2.200zm6.600 0c-1 0-1.900-1-1.900-2.200s.8-2.200 1.900-2.200 1.900 1 1.900 2.200-.8 2.200-1.900 2.200z"/></svg>';
      /* ---- reviews: written by buyers, checked against their license key on the key server ---- */
      var CHECK_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
      var KEY_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 9.3-9.3M17 6l3 3M15 8l2 2"/></svg>';
      var RV_NAMES = { ultimate: 'Doya Tweaks Ultimate', potato: 'Potato Graphics Pro', personal: 'Personal Optimization' };
      var RV_SLUG = { ultimate: 'ultimate', potato: 'potato-graphics-app', personal: 'personal-optimization' };
      var RV_ERRORS = {
        key: 'That does not look like a key. Copy it from your thank-you page or from the app.',
        notbought: 'We could not find that key. Copy it exactly from your thank-you page or from the app.',
        revoked: 'That key was refunded or turned off, so it cannot leave a review.',
        notused: 'Activate this key in the app first, then come back and write your review.',
        short: 'Write a little more (at least 10 letters).',
        long: 'Keep it under 600 letters.',
        link: 'Links are not allowed in reviews.',
        name: 'Use only letters, numbers and spaces in your name (24 at most).',
        stars: 'Pick from 1 to 5 stars.'
      };
      var REVIEW_DATA = null;
      function withReviews(done, fresh) {
        if (REVIEW_DATA && !fresh) return done(REVIEW_DATA);
        fetch(CONFIG.keyServer.replace(/\/$/, '') + '/reviews', { cache: fresh ? 'no-store' : 'default' }).then(function (r) { return r.json(); })
          .then(function (d) { if (d && d.ok) { REVIEW_DATA = d; done(d); } else done(null); }).catch(function () { done(null); });
      }
      function reviews() {
        document.title = 'Reviews — Doya Tweaks';
        var want = new URLSearchParams(location.search).get('product') || 'all', stars = 0;
        app.innerHTML =
          '<section class="rv wrap">' +
            '<div class="tag rise"><i></i>Reviews</div>' +
            '<h1 aria-label="What people say"><span aria-hidden="true">' + splitTitle('What people say', 1) + '</span></h1>' +
            '<p class="lede rise" style="--d:.4s">Every review here comes from a real license key, checked by the key server. <b>Verified purchase</b> means the key was bought on this site; <b>Key from Doya</b> means it was given out by Doya.</p>' +
            '<div class="rv-sum rise" style="--d:.5s" id="rv-sum"><span class="rv-wait">Loading reviews…</span></div>' +
            '<div class="rv-cols">' +
              '<div><div class="rv-filter" id="rv-filter" role="tablist"></div><div class="rv-list" id="rv-list"></div></div>' +
              '<form class="rv-form reveal" id="rv-form" novalidate>' +
                '<h2>Write a review</h2>' +
                '<p class="rv-note">Paste your license key so we know it is real. Your key is only checked, never shown.</p>' +
                '<label class="rv-lab" for="rv-key">License key</label>' +
                '<input class="rv-in mono" id="rv-key" autocomplete="off" spellcheck="false" placeholder="DOYA-XXXXX-XXXXX-XXXXX-XXXXX" maxlength="64">' +
                '<span class="rv-lab">Your rating</span>' +
                '<div class="rate-pick rv-stars" id="rv-stars">' + [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" data-n="' + n + '" aria-label="' + n + ' star' + (n > 1 ? 's' : '') + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + STAR_PATH + '"/></svg></button>'; }).join('') + '</div>' +
                '<label class="rv-lab" for="rv-name">Name <small>(optional)</small></label>' +
                '<input class="rv-in" id="rv-name" autocomplete="nickname" maxlength="24" placeholder="Leave empty to stay anonymous">' +
                '<label class="rv-lab" for="rv-text">Your review</label>' +
                '<textarea class="rv-in" id="rv-text" rows="5" maxlength="600" placeholder="What did it do for your PC or your game?"></textarea>' +
                '<div class="rv-row"><small id="rv-count">0 / 600</small><button type="submit" class="btn primary sm" id="rv-send">Post review</button></div>' +
                '<p class="rv-msg" id="rv-msg" role="status"></p>' +
                '<p class="rv-fine">One review per key. Post again with the same key to change yours. No links.</p>' +
              '</form>' +
            '</div>' +
          '</section>';
        var keyIn = $('rv-key'), textIn = $('rv-text'), btns = $('rv-stars').querySelectorAll('button');
        try { var k = sessionStorage.getItem('doya_review_key'); if (k) keyIn.value = k; } catch (e) {}
        function paint(n) { btns.forEach(function (b) { b.classList.toggle('on', +b.dataset.n <= n); }); }
        $('rv-stars').addEventListener('pointerleave', function () { paint(stars); });
        btns.forEach(function (b) {
          b.addEventListener('pointerenter', function () { paint(+b.dataset.n); });
          b.addEventListener('click', function () { stars = +b.dataset.n; paint(stars); });
        });
        textIn.addEventListener('input', function () { $('rv-count').textContent = textIn.value.length + ' / 600'; });
        function msg(t, good) { var m = $('rv-msg'); m.textContent = t; m.className = 'rv-msg' + (good ? ' good' : t ? ' bad' : ''); }

        function draw(d) {
          if (!d) { $('rv-sum').innerHTML = '<span class="rv-wait">Could not load reviews right now. Try again in a minute.</span>'; $('rv-list').innerHTML = ''; return; }
          var t = d.totals || {}, all = t.all || { count: 0, average: 0 };
          $('rv-sum').innerHTML = all.count
            ? '<div class="rv-big"><b>' + all.average.toFixed(1) + '</b>' + starsHtml(all.average) + '<span>from ' + all.count + ' review' + (all.count === 1 ? '' : 's') + '</span></div>' +
              Object.keys(RV_NAMES).filter(function (p) { return t[p]; }).map(function (p) {
                return '<a class="rv-prod" href="#/' + RV_SLUG[p] + '"><span>' + esc(RV_NAMES[p]) + '</span>' + starsHtml(t[p].average) + '<small>' + t[p].average.toFixed(1) + ' · ' + t[p].count + '</small></a>';
              }).join('')
            : '<span class="rv-wait">No reviews yet. Bought something? Be the first.</span>';
          var kinds = ['all'].concat(Object.keys(RV_NAMES).filter(function (p) { return t[p]; }));
          if (kinds.indexOf(want) < 0) want = 'all';
          $('rv-filter').innerHTML = kinds.length > 2 ? kinds.map(function (p) {
            return '<button type="button" role="tab" data-p="' + p + '" aria-selected="' + (p === want) + '" class="' + (p === want ? 'on' : '') + '">' + (p === 'all' ? 'All' : esc(RV_NAMES[p])) + '</button>';
          }).join('') : '';
          $('rv-filter').querySelectorAll('button').forEach(function (b) { b.addEventListener('click', function () { want = b.dataset.p; draw(d); }); });
          var list = d.reviews.filter(function (r) { return want === 'all' || r.product === want; });
          $('rv-list').innerHTML = list.length ? list.map(function (r) {
            return '<article class="rv-card">' +
              '<div class="rv-top">' + starsHtml(r.stars) + (r.verified === false ? '<span class="rv-ver free" title="This key was given out by Doya, not bought on this site">' + KEY_SVG + 'Key from Doya</span>' : '<span class="rv-ver">' + CHECK_SVG + 'Verified purchase</span>') + '</div>' +
              '<p>' + esc(r.text) + '</p>' +
              '<div class="rv-foot"><b>' + esc(r.name || (r.verified === false ? 'Doya Tweaks user' : 'Verified buyer')) + '</b><span>' + esc(RV_NAMES[r.product] || '') + '</span><time>' + new Date(r.date * 1000).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) + (r.edited ? ' · edited' : '') + '</time></div>' +
            '</article>';
          }).join('') : '';
        }
        withReviews(draw, true);

        $('rv-form').addEventListener('submit', function (e) {
          e.preventDefault();
          var key = keyIn.value.trim(), text = textIn.value.replace(/\s+/g, ' ').trim();
          if (!/^[A-Za-z]{4}-[A-Za-z0-9-]{8,60}$/.test(key)) { msg(RV_ERRORS.key); return keyIn.focus(); }
          if (!stars) return msg('Pick how many stars you give it.');
          if (text.length < 10) { msg(RV_ERRORS.short); return textIn.focus(); }
          var body = new URLSearchParams({ key: key, stars: stars, name: $('rv-name').value.trim(), text: text });
          $('rv-send').disabled = true; msg('Checking your key…', true);
          fetch(CONFIG.keyServer.replace(/\/$/, '') + '/review', { method: 'POST', body: body }).then(function (r) { return r.json(); }).then(function (d) {
            $('rv-send').disabled = false;
            if (!d || !d.ok) return msg(RV_ERRORS[d && d.error] || 'Could not post your review. Try again later.');
            REVIEW_DATA = { ok: true, totals: d.totals, reviews: d.reviews };
            want = 'all'; draw(REVIEW_DATA);
            msg('Thanks, your review is up. Post again with the same key to change it.', true);
            try { sessionStorage.removeItem('doya_review_key'); } catch (e) {}
            toast('Review posted');
          }).catch(function () { $('rv-send').disabled = false; msg('Could not reach the server. Check your internet and try again.'); });
        });
        logos(app); reveals(app);
      }

      function support() {
        document.title = 'Support — Doya Tweaks';
        app.innerHTML =
          '<section class="support wrap">' +
            '<div class="tag rise"><i></i>Help</div>' +
            '<h1 aria-label="Support"><span aria-hidden="true">' + splitTitle('Need a hand?', 1) + '</span></h1>' +
            '<p class="lede rise" style="--d:.4s">Quick answers to the usual questions. Still stuck? Ask in the Discord.</p>' +
            '<div class="faq">' + FAQ.map(function (f, i) {
              return '<div class="qa reveal" style="--d:' + (i * 0.05) + 's"><button type="button" class="q" aria-expanded="false"><span>' + esc(f[0]) + '</span><i aria-hidden="true"></i></button><div class="a"><div><p>' + esc(f[1]) + '</p></div></div></div>';
            }).join('') + '</div>' +
            '<div class="contact reveal">' +
              '<span class="mark"><b>D</b><img class="logo-img" alt="" draggable="false"></span>' +
              '<span class="chan-name"><b>Still need help?</b><small>Join the Discord and ask there.</small></span>' +
              '<a class="btn primary sm" id="sup-dc" target="_blank" rel="noopener">' + DISCORD + 'Join the Discord</a>' +
            '</div>' +
          '</section>';
        $('sup-dc').href = CONFIG.discordUrl || '#';
        app.querySelectorAll('.qa').forEach(function (qa) {
          qa.querySelector('.q').addEventListener('click', function () {
            var open = !qa.classList.contains('open');
            app.querySelectorAll('.qa.open').forEach(function (o) { o.classList.remove('open'); o.querySelector('.q').setAttribute('aria-expanded', 'false'); });
            qa.classList.toggle('open', open); qa.querySelector('.q').setAttribute('aria-expanded', String(open));
          });
        });
        logos(app); reveals(app);
      }

      /* ---- logo: your YouTube picture, with the letter as a fallback ---- */
      function logos(scope) {
        if (!CONFIG.logoUrl) return;
        scope.querySelectorAll('.logo-img').forEach(function (img) {
          if (img.src) return;
          img.onload = function () { img.parentNode.classList.add('has'); };
          img.src = asset(CONFIG.logoUrl);
        });
      }
      logos(document);
      if (CONFIG.logoUrl) { var ico = document.createElement('link'); ico.rel = 'icon'; ico.href = asset(CONFIG.logoUrl); document.head.appendChild(ico); }
      if (CONFIG.analyticsToken && PATHS) { var an = document.createElement('script'); an.defer = true; an.src = 'https://static.cloudflareinsights.com/beacon.min.js'; an.setAttribute('data-cf-beacon', JSON.stringify({ token: CONFIG.analyticsToken, spa: true })); document.head.appendChild(an); }

      /* ---- marquee ---- */
      (function () {
        var words = ['Free tweaks', 'More frames', 'Subscribe', 'Like', 'Download', 'Doya Tweaks'], h = words.map(function (w) { return '<span>' + w + '</span><i></i>'; }).join('');
        $('marquee').innerHTML = h + h + h + h;
      })();

      /* ---- click ripple on anything pressable, and a wave through the pixels ---- */
      document.addEventListener('pointerdown', function (e) {
        if (reduce) return;
        if (window.__wave) window.__wave(e.clientX, e.clientY + scrollY);
        var el = e.target.closest && e.target.closest('.btn, .get, .pg, .share-btn, .back, .node, .tile[data-slug], .stage:not(.playing)');
        if (!el) return;
        var r = el.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2, sp = document.createElement('span');
        sp.className = 'ripple'; sp.style.width = sp.style.height = d + 'px'; sp.style.left = (e.clientX - r.left) + 'px'; sp.style.top = (e.clientY - r.top) + 'px';
        el.appendChild(sp); setTimeout(function () { sp.remove(); }, 800);
      });
      new IntersectionObserver(function (en, io) { en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }); }, { threshold: .2 }).observe(document.querySelector('.foot-grid'));

      /* ---- cursor light, magnetic button, scroll bar ---- */
      (function () {
        var glow = $('glow'), gx = 0, gy = 0, tx = 0, ty = 0, live = false;
        if (!reduce && matchMedia('(pointer: fine)').matches) {
          addEventListener('pointermove', function (e) { tx = e.clientX; ty = e.clientY; if (!live) { live = true; gx = tx; gy = ty; glow.classList.add('on'); loop(); } });
        }
        function loop() { gx += (tx - gx) * 0.12; gy += (ty - gy) * 0.12; glow.style.transform = 'translate(' + gx.toFixed(1) + 'px,' + gy.toFixed(1) + 'px)'; requestAnimationFrame(loop); }

        document.querySelectorAll('.magnetic').forEach(function (el) {
          el.addEventListener('pointermove', function (e) { if (reduce) return; var r = el.getBoundingClientRect(); el.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .3).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * .4).toFixed(1) + 'px)'; });
          el.addEventListener('pointerleave', function () { el.style.transform = ''; });
        });

        var hdr = $('hdr'), bar = $('progress');
        function onScroll() {
          var max = document.documentElement.scrollHeight - innerHeight;
          bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, scrollY / max) : 0) + ')';
          hdr.classList.toggle('scrolled', scrollY > 24);
        }
        addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); onScroll();
      })();

      /* ============================ PREMIUM ============================ */
      // Paid products. To change the price or the text, edit here.
      var PRODUCTS = [{
        slug: 'ultimate',
        title: 'Doya Tweaks Ultimate',
        // the short name shown on the product card and the buy box
        name: 'Ultimate Tweaks',
        // the badge on the product card and the buy box (keep it true: based on your own test)
        claim: 'Up to 2x FPS in our own test',
        price: '$20',
        priceNote: 'One payment. Lifetime key for one PC.',
        blurb: 'Every tweak in one clean app, with an undo for each one.',
        tagline: 'Every tweak. One app. One-click undo.',
        tags: ['202 tweaks', 'Undo', 'Benchmark'],
        // screenshots of the app; the first one is the big picture on the home page
        // box: the product box picture (Products card and first picture on the product page)
        box: 'shots/box.webp',
        shots: ['shots/home.webp', 'shots/benchmark.webp', 'shots/windows.webp', 'shots/gaming.webp', 'shots/power.webp', 'shots/startup.webp', 'shots/cleaner.webp'],
        ticks: ['202 tweaks with one-click undo', 'Built-in benchmark and game FPS recorder', 'Lifetime key, Windows 10 and 11'],
        // buyUrl: your Stripe payment link (https://buy.stripe.com/...). Left empty, Buy opens your Discord.
        // the "Before vs. After" block under the Buy button. Only put in numbers you measured yourself.
        compare: {
          title: 'Before vs. After Ultimate Tweaks',
          sub: 'Fortnite, performance mode. Ryzen 7 5700X + RTX 3070 Ti.',
          tiles: [['Up to 2x', 'Average FPS', '200-300 to 500 FPS'], ['-60%', 'Ping', '50 to 20 ms'], ['202', 'Tweaks', 'All with undo']],
          note: 'Our own test. Results vary from PC to PC.'
        },
        buyUrl: 'https://buy.stripe.com/00w8wP1IKcV670bam9bZe08',
        // downloadUrl: the installer link. Buyers see it on the thank-you page and the product page.
        downloadUrl: 'https://doyatweaks.store/downloads/DoyaTweaksUltimate-Setup-2.7.0.exe',
        // videoUrl: a YouTube video that shows the app. Left empty, no video section.
        videoUrl: ''
      }, {
        slug: 'personal-optimization',
        title: 'Personal Optimization',
        name: 'Personal Optimization',
        // a service, not an app: Buy becomes Book, and there is no key or download
        service: true,
        flag: 'Done for you',
        price: '$50',
        priceNote: 'One payment. One one-on-one session.',
        barNote: 'one session',
        blurb: 'A one-on-one session where we tune your PC by hand, live with you.',
        tagline: 'We tune your PC with you, one on one.',
        tags: ['One-on-one', 'Remote', 'Done for you'],
        box: 'shots/box-personal.webp',
        shots: [],
        ticks: ['One-on-one remote session', 'Windows, driver and game settings', 'Tuned by hand for your PC'],
        three: [["<svg width=\"20\" height=\"20\" viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M 232 120 L 223.66 120 C 222.39 105.02 217.62 90.54 209.73 77.73 C 201.85 64.93 191.07 54.15 178.27 46.27 C 165.46 38.38 150.98 33.61 136 32.34 L 136 24 C 136 22.6 135.63 21.22 134.93 20 C 134.23 18.78 133.22 17.77 132 17.07 C 130.78 16.37 129.4 16 128 16 C 126.6 16 125.22 16.37 124 17.07 C 122.78 17.77 121.77 18.78 121.07 20 C 120.37 21.22 120 22.6 120 24 L 120 32.34 C 105.02 33.61 90.54 38.38 77.73 46.27 C 64.93 54.15 54.15 64.93 46.27 77.73 C 38.38 90.54 33.61 105.02 32.34 120 L 24 120 C 22.6 120 21.22 120.37 20 121.07 C 18.78 121.77 17.77 122.78 17.07 124 C 16.37 125.22 16 126.6 16 128 C 16 129.4 16.37 130.78 17.07 132 C 17.77 133.22 18.78 134.23 20 134.93 C 21.22 135.63 22.6 136 24 136 L 32.34 136 C 33.61 150.98 38.38 165.46 46.27 178.27 C 54.15 191.07 64.93 201.85 77.73 209.73 C 90.54 217.62 105.02 222.39 120 223.66 L 120 232 C 120 233.4 120.37 234.78 121.07 236 C 121.77 237.22 122.78 238.23 124 238.93 C 125.22 239.63 126.6 240 128 240 C 129.4 240 130.78 239.63 132 238.93 C 133.22 238.23 134.23 237.22 134.93 236 C 135.63 234.78 136 233.4 136 232 L 136 223.66 C 150.98 222.39 165.46 217.62 178.27 209.73 C 191.07 201.85 201.85 191.07 209.73 178.27 C 217.62 165.46 222.39 150.98 223.66 136 L 232 136 C 233.4 136 234.78 135.63 236 134.93 C 237.22 134.23 238.23 133.22 238.93 132 C 239.63 130.78 240 129.4 240 128 C 240 126.6 239.63 125.22 238.93 124 C 238.23 122.78 237.22 121.77 236 121.07 C 234.78 120.37 233.4 120 232 120 Z M 200 136 L 207.6 136 C 206.36 148.17 202.35 159.89 195.88 170.27 C 189.41 180.65 180.65 189.41 170.27 195.88 C 159.89 202.35 148.17 206.36 136 207.6 L 136 200 C 136 198.6 135.63 197.22 134.93 196 C 134.23 194.78 133.22 193.77 132 193.07 C 130.78 192.37 129.4 192 128 192 C 126.6 192 125.22 192.37 124 193.07 C 122.78 193.77 121.77 194.78 121.07 196 C 120.37 197.22 120 198.6 120 200 L 120 207.6 C 107.83 206.36 96.11 202.35 85.73 195.88 C 75.35 189.41 66.59 180.65 60.12 170.27 C 53.65 159.89 49.64 148.17 48.4 136 L 56 136 C 57.4 136 58.78 135.63 60 134.93 C 61.22 134.23 62.23 133.22 62.93 132 C 63.63 130.78 64 129.4 64 128 C 64 126.6 63.63 125.22 62.93 124 C 62.23 122.78 61.22 121.77 60 121.07 C 58.78 120.37 57.4 120 56 120 L 48.4 120 C 49.64 107.83 53.65 96.11 60.12 85.73 C 66.59 75.35 75.35 66.59 85.73 60.12 C 96.11 53.65 107.83 49.64 120 48.4 L 120 56 C 120 57.4 120.37 58.78 121.07 60 C 121.77 61.22 122.78 62.23 124 62.93 C 125.22 63.63 126.6 64 128 64 C 129.4 64 130.78 63.63 132 62.93 C 133.22 62.23 134.23 61.22 134.93 60 C 135.63 58.78 136 57.4 136 56 L 136 48.4 C 148.17 49.64 159.89 53.65 170.27 60.12 C 180.65 66.59 189.41 75.35 195.88 85.73 C 202.35 96.11 206.36 107.83 207.6 120 L 200 120 C 198.6 120 197.22 120.37 196 121.07 C 194.78 121.77 193.77 122.78 193.07 124 C 192.37 125.22 192 126.6 192 128 C 192 129.4 192.37 130.78 193.07 132 C 193.77 133.22 194.78 134.23 196 134.93 C 197.22 135.63 198.6 136 200 136 Z M 168 128 C 168 135.02 166.15 141.92 162.64 148 C 159.13 154.08 154.08 159.13 148 162.64 C 141.92 166.15 135.02 168 128 168 C 120.98 168 114.08 166.15 108 162.64 C 101.92 159.13 96.87 154.08 93.36 148 C 89.85 141.92 88 135.02 88 128 C 88 120.98 89.85 114.08 93.36 108 C 96.87 101.92 101.92 96.87 108 93.36 C 114.08 89.85 120.98 88 128 88 C 135.02 88 141.92 89.85 148 93.36 C 154.08 96.87 159.13 101.92 162.64 108 C 166.15 114.08 168 120.98 168 128 Z\"/></svg>", "Tuned by hand", "For your hardware"], ["<svg width=\"20\" height=\"20\" viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M 208 40 L 48 40 C 43.79 40 39.65 41.11 36 43.22 C 32.35 45.32 29.32 48.35 27.22 52 C 25.11 55.65 24 59.79 24 64 L 24 176 C 24 180.21 25.11 184.35 27.22 188 C 29.32 191.65 32.35 194.68 36 196.78 C 39.65 198.89 43.79 200 48 200 L 120 200 L 120 216 L 96 216 C 94.6 216 93.22 216.37 92 217.07 C 90.78 217.77 89.77 218.78 89.07 220 C 88.37 221.22 88 222.6 88 224 C 88 225.4 88.37 226.78 89.07 228 C 89.77 229.22 90.78 230.23 92 230.93 C 93.22 231.63 94.6 232 96 232 L 160 232 C 161.4 232 162.78 231.63 164 230.93 C 165.22 230.23 166.23 229.22 166.93 228 C 167.63 226.78 168 225.4 168 224 C 168 222.6 167.63 221.22 166.93 220 C 166.23 218.78 165.22 217.77 164 217.07 C 162.78 216.37 161.4 216 160 216 L 136 216 L 136 200 L 208 200 C 212.21 200 216.35 198.89 220 196.78 C 223.65 194.68 226.68 191.65 228.78 188 C 230.89 184.35 232 180.21 232 176 L 232 64 C 232 59.79 230.89 55.65 228.78 52 C 226.68 48.35 223.65 45.32 220 43.22 C 216.35 41.11 212.21 40 208 40 Z M 208 184 L 48 184 C 46.6 184 45.22 183.63 44 182.93 C 42.78 182.23 41.77 181.22 41.07 180 C 40.37 178.78 40 177.4 40 176 L 40 160 L 216 160 L 216 176 C 216 177.4 215.63 178.78 214.93 180 C 214.23 181.22 213.22 182.23 212 182.93 C 210.78 183.63 209.4 184 208 184 Z\"/></svg>", "Live session", "You watch it all"], ["<svg width=\"20\" height=\"20\" viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M 208 40 L 48 40 C 45.19 40 42.43 40.74 40 42.14 C 37.57 43.55 35.55 45.57 34.14 48 C 32.74 50.43 32 53.19 32 56 L 32 112 C 32 164.72 57.52 196.67 78.93 214.19 C 101.99 233.05 124.93 239.45 125.93 239.72 C 126.61 239.91 127.32 240 128.03 240 C 128.74 240 129.45 239.91 130.13 239.72 C 131.13 239.45 154.04 233.05 177.13 214.19 C 198.48 196.67 224 164.72 224 112 L 224 56 C 224 53.19 223.26 50.43 221.86 48 C 220.45 45.57 218.43 43.55 216 42.14 C 213.57 40.74 210.81 40 208 40 Z M 173.68 109.66 L 117.68 165.66 C 116.94 166.4 116.05 166.99 115.08 167.4 C 114.11 167.8 113.07 168.01 112.02 168.01 C 110.97 168.01 109.93 167.8 108.96 167.4 C 107.99 166.99 107.1 166.4 106.36 165.66 L 82.36 141.66 C 81.37 140.67 80.65 139.43 80.29 138.07 C 79.92 136.71 79.92 135.29 80.29 133.93 C 80.65 132.57 81.37 131.33 82.36 130.34 C 83.35 129.35 84.59 128.63 85.95 128.27 C 87.31 127.9 88.73 127.9 90.09 128.27 C 91.45 128.63 92.69 129.35 93.68 130.34 L 112 148.69 L 162.34 98.34 C 163.33 97.35 164.57 96.63 165.93 96.27 C 167.29 95.9 168.71 95.9 170.07 96.27 C 171.43 96.63 172.67 97.35 173.66 98.34 C 174.65 99.33 175.37 100.57 175.73 101.93 C 176.1 103.29 176.1 104.71 175.73 106.07 C 175.37 107.43 174.65 108.67 173.66 109.66 Z\"/></svg>", "Restore point", "Made before we start"]],
        features: [["<svg width=\"20\" height=\"20\" viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M 232 120 L 223.66 120 C 222.39 105.02 217.62 90.54 209.73 77.73 C 201.85 64.93 191.07 54.15 178.27 46.27 C 165.46 38.38 150.98 33.61 136 32.34 L 136 24 C 136 22.6 135.63 21.22 134.93 20 C 134.23 18.78 133.22 17.77 132 17.07 C 130.78 16.37 129.4 16 128 16 C 126.6 16 125.22 16.37 124 17.07 C 122.78 17.77 121.77 18.78 121.07 20 C 120.37 21.22 120 22.6 120 24 L 120 32.34 C 105.02 33.61 90.54 38.38 77.73 46.27 C 64.93 54.15 54.15 64.93 46.27 77.73 C 38.38 90.54 33.61 105.02 32.34 120 L 24 120 C 22.6 120 21.22 120.37 20 121.07 C 18.78 121.77 17.77 122.78 17.07 124 C 16.37 125.22 16 126.6 16 128 C 16 129.4 16.37 130.78 17.07 132 C 17.77 133.22 18.78 134.23 20 134.93 C 21.22 135.63 22.6 136 24 136 L 32.34 136 C 33.61 150.98 38.38 165.46 46.27 178.27 C 54.15 191.07 64.93 201.85 77.73 209.73 C 90.54 217.62 105.02 222.39 120 223.66 L 120 232 C 120 233.4 120.37 234.78 121.07 236 C 121.77 237.22 122.78 238.23 124 238.93 C 125.22 239.63 126.6 240 128 240 C 129.4 240 130.78 239.63 132 238.93 C 133.22 238.23 134.23 237.22 134.93 236 C 135.63 234.78 136 233.4 136 232 L 136 223.66 C 150.98 222.39 165.46 217.62 178.27 209.73 C 191.07 201.85 201.85 191.07 209.73 178.27 C 217.62 165.46 222.39 150.98 223.66 136 L 232 136 C 233.4 136 234.78 135.63 236 134.93 C 237.22 134.23 238.23 133.22 238.93 132 C 239.63 130.78 240 129.4 240 128 C 240 126.6 239.63 125.22 238.93 124 C 238.23 122.78 237.22 121.77 236 121.07 C 234.78 120.37 233.4 120 232 120 Z M 200 136 L 207.6 136 C 206.36 148.17 202.35 159.89 195.88 170.27 C 189.41 180.65 180.65 189.41 170.27 195.88 C 159.89 202.35 148.17 206.36 136 207.6 L 136 200 C 136 198.6 135.63 197.22 134.93 196 C 134.23 194.78 133.22 193.77 132 193.07 C 130.78 192.37 129.4 192 128 192 C 126.6 192 125.22 192.37 124 193.07 C 122.78 193.77 121.77 194.78 121.07 196 C 120.37 197.22 120 198.6 120 200 L 120 207.6 C 107.83 206.36 96.11 202.35 85.73 195.88 C 75.35 189.41 66.59 180.65 60.12 170.27 C 53.65 159.89 49.64 148.17 48.4 136 L 56 136 C 57.4 136 58.78 135.63 60 134.93 C 61.22 134.23 62.23 133.22 62.93 132 C 63.63 130.78 64 129.4 64 128 C 64 126.6 63.63 125.22 62.93 124 C 62.23 122.78 61.22 121.77 60 121.07 C 58.78 120.37 57.4 120 56 120 L 48.4 120 C 49.64 107.83 53.65 96.11 60.12 85.73 C 66.59 75.35 75.35 66.59 85.73 60.12 C 96.11 53.65 107.83 49.64 120 48.4 L 120 56 C 120 57.4 120.37 58.78 121.07 60 C 121.77 61.22 122.78 62.23 124 62.93 C 125.22 63.63 126.6 64 128 64 C 129.4 64 130.78 63.63 132 62.93 C 133.22 62.23 134.23 61.22 134.93 60 C 135.63 58.78 136 57.4 136 56 L 136 48.4 C 148.17 49.64 159.89 53.65 170.27 60.12 C 180.65 66.59 189.41 75.35 195.88 85.73 C 202.35 96.11 206.36 107.83 207.6 120 L 200 120 C 198.6 120 197.22 120.37 196 121.07 C 194.78 121.77 193.77 122.78 193.07 124 C 192.37 125.22 192 126.6 192 128 C 192 129.4 192.37 130.78 193.07 132 C 193.77 133.22 194.78 134.23 196 134.93 C 197.22 135.63 198.6 136 200 136 Z M 168 128 C 168 135.02 166.15 141.92 162.64 148 C 159.13 154.08 154.08 159.13 148 162.64 C 141.92 166.15 135.02 168 128 168 C 120.98 168 114.08 166.15 108 162.64 C 101.92 159.13 96.87 154.08 93.36 148 C 89.85 141.92 88 135.02 88 128 C 88 120.98 89.85 114.08 93.36 108 C 96.87 101.92 101.92 96.87 108 93.36 C 114.08 89.85 120.98 88 128 88 C 135.02 88 141.92 89.85 148 93.36 C 154.08 96.87 159.13 101.92 162.64 108 C 166.15 114.08 168 120.98 168 128 Z\"/></svg>", "Tuned for your PC", "Settings picked for your hardware and the games you play, not a one-size list."], ["<svg width=\"20\" height=\"20\" viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M 208 40 L 48 40 C 43.79 40 39.65 41.11 36 43.22 C 32.35 45.32 29.32 48.35 27.22 52 C 25.11 55.65 24 59.79 24 64 L 24 176 C 24 180.21 25.11 184.35 27.22 188 C 29.32 191.65 32.35 194.68 36 196.78 C 39.65 198.89 43.79 200 48 200 L 120 200 L 120 216 L 96 216 C 94.6 216 93.22 216.37 92 217.07 C 90.78 217.77 89.77 218.78 89.07 220 C 88.37 221.22 88 222.6 88 224 C 88 225.4 88.37 226.78 89.07 228 C 89.77 229.22 90.78 230.23 92 230.93 C 93.22 231.63 94.6 232 96 232 L 160 232 C 161.4 232 162.78 231.63 164 230.93 C 165.22 230.23 166.23 229.22 166.93 228 C 167.63 226.78 168 225.4 168 224 C 168 222.6 167.63 221.22 166.93 220 C 166.23 218.78 165.22 217.77 164 217.07 C 162.78 216.37 161.4 216 160 216 L 136 216 L 136 200 L 208 200 C 212.21 200 216.35 198.89 220 196.78 C 223.65 194.68 226.68 191.65 228.78 188 C 230.89 184.35 232 180.21 232 176 L 232 64 C 232 59.79 230.89 55.65 228.78 52 C 226.68 48.35 223.65 45.32 220 43.22 C 216.35 41.11 212.21 40 208 40 Z M 208 184 L 48 184 C 46.6 184 45.22 183.63 44 182.93 C 42.78 182.23 41.77 181.22 41.07 180 C 40.37 178.78 40 177.4 40 176 L 40 160 L 216 160 L 216 176 C 216 177.4 215.63 178.78 214.93 180 C 214.23 181.22 213.22 182.23 212 182.93 C 210.78 183.63 209.4 184 208 184 Z\"/></svg>", "Done live with you", "We connect with remote desktop while you watch, and you can stop it at any time."], ["<svg width=\"20\" height=\"20\" viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M 247.44 173.75 C 247.44 173.7 247.44 173.66 247.44 173.61 L 231.05 89.44 C 231.05 89.38 231.05 89.32 231.05 89.26 C 229.37 80.1 225.59 71.45 220 64.01 C 214.4 56.56 207.16 50.51 198.83 46.35 C 190.5 42.18 181.31 40.01 172 40 L 83.89 40 C 74.55 40 65.34 42.18 57 46.37 C 48.65 50.56 41.4 56.64 35.83 64.14 C 30.25 71.63 26.51 80.32 24.89 89.52 L 8.58 173.61 C 8.58 173.66 8.58 173.7 8.58 173.75 C 7.52 179.76 8.01 185.95 10 191.72 C 11.98 197.49 15.41 202.66 19.94 206.75 C 24.48 210.83 29.98 213.7 35.93 215.07 C 41.88 216.44 48.08 216.28 53.95 214.6 C 59.82 212.92 65.16 209.77 69.48 205.46 L 69.83 205.09 L 109.52 160 L 146.52 160 L 186.23 205.09 C 186.34 205.22 186.46 205.34 186.58 205.46 C 189.92 208.79 193.89 211.44 198.25 213.25 C 202.61 215.06 207.28 215.99 212 216 C 217.25 216 222.45 214.84 227.21 212.62 C 231.97 210.4 236.18 207.16 239.56 203.13 C 242.94 199.11 245.39 194.39 246.75 189.31 C 248.11 184.24 248.34 178.92 247.43 173.75 Z M 104 112 L 96 112 L 96 120 C 96 121.4 95.63 122.78 94.93 124 C 94.23 125.22 93.22 126.23 92 126.93 C 90.78 127.63 89.4 128 88 128 C 86.6 128 85.22 127.63 84 126.93 C 82.78 126.23 81.77 125.22 81.07 124 C 80.37 122.78 80 121.4 80 120 L 80 112 L 72 112 C 70.6 112 69.22 111.63 68 110.93 C 66.78 110.23 65.77 109.22 65.07 108 C 64.37 106.78 64 105.4 64 104 C 64 102.6 64.37 101.22 65.07 100 C 65.77 98.78 66.78 97.77 68 97.07 C 69.22 96.37 70.6 96 72 96 L 80 96 L 80 88 C 80 86.6 80.37 85.22 81.07 84 C 81.77 82.78 82.78 81.77 84 81.07 C 85.22 80.37 86.6 80 88 80 C 89.4 80 90.78 80.37 92 81.07 C 93.22 81.77 94.23 82.78 94.93 84 C 95.63 85.22 96 86.6 96 88 L 96 96 L 104 96 C 105.4 96 106.78 96.37 108 97.07 C 109.22 97.77 110.23 98.78 110.93 100 C 111.63 101.22 112 102.6 112 104 C 112 105.4 111.63 106.78 110.93 108 C 110.23 109.22 109.22 110.23 108 110.93 C 106.78 111.63 105.4 112 104 112 Z M 144 104 C 144 102.6 144.37 101.22 145.07 100 C 145.77 98.78 146.78 97.77 148 97.07 C 149.22 96.37 150.6 96 152 96 L 176 96 C 177.4 96 178.78 96.37 180 97.07 C 181.22 97.77 182.23 98.78 182.93 100 C 183.63 101.22 184 102.6 184 104 C 184 105.4 183.63 106.78 182.93 108 C 182.23 109.22 181.22 110.23 180 110.93 C 178.78 111.63 177.4 112 176 112 L 152 112 C 150.6 112 149.22 111.63 148 110.93 C 146.78 110.23 145.77 109.22 145.07 108 C 144.37 106.78 144 105.4 144 104 Z M 228.37 191.47 C 226.87 193.63 224.96 195.47 222.75 196.88 C 220.53 198.29 218.06 199.25 215.47 199.7 C 212.34 200.25 209.12 200.04 206.09 199.11 C 203.05 198.17 200.28 196.53 198 194.31 L 167.8 160 L 172 160 C 182.21 160 192.26 157.4 201.18 152.43 C 210.11 147.46 217.62 140.3 223 131.62 L 231.74 176.62 C 232.19 179.2 232.12 181.83 231.54 184.38 C 230.96 186.93 229.88 189.34 228.37 191.47 Z\"/></svg>", "Your games set up", "Windows, graphics driver and in-game settings set for more frames and less input delay."], ["<svg width=\"20\" height=\"20\" viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M 208 40 L 48 40 C 45.19 40 42.43 40.74 40 42.14 C 37.57 43.55 35.55 45.57 34.14 48 C 32.74 50.43 32 53.19 32 56 L 32 112 C 32 164.72 57.52 196.67 78.93 214.19 C 101.99 233.05 124.93 239.45 125.93 239.72 C 126.61 239.91 127.32 240 128.03 240 C 128.74 240 129.45 239.91 130.13 239.72 C 131.13 239.45 154.04 233.05 177.13 214.19 C 198.48 196.67 224 164.72 224 112 L 224 56 C 224 53.19 223.26 50.43 221.86 48 C 220.45 45.57 218.43 43.55 216 42.14 C 213.57 40.74 210.81 40 208 40 Z M 173.68 109.66 L 117.68 165.66 C 116.94 166.4 116.05 166.99 115.08 167.4 C 114.11 167.8 113.07 168.01 112.02 168.01 C 110.97 168.01 109.93 167.8 108.96 167.4 C 107.99 166.99 107.1 166.4 106.36 165.66 L 82.36 141.66 C 81.37 140.67 80.65 139.43 80.29 138.07 C 79.92 136.71 79.92 135.29 80.29 133.93 C 80.65 132.57 81.37 131.33 82.36 130.34 C 83.35 129.35 84.59 128.63 85.95 128.27 C 87.31 127.9 88.73 127.9 90.09 128.27 C 91.45 128.63 92.69 129.35 93.68 130.34 L 112 148.69 L 162.34 98.34 C 163.33 97.35 164.57 96.63 165.93 96.27 C 167.29 95.9 168.71 95.9 170.07 96.27 C 171.43 96.63 172.67 97.35 173.66 98.34 C 174.65 99.33 175.37 100.57 175.73 101.93 C 176.1 103.29 176.1 104.71 175.73 106.07 C 175.37 107.43 174.65 108.67 173.66 109.66 Z\"/></svg>", "Restore point first", "A Windows restore point is made before anything changes, so you can always go back."]],
        faq: [
          ['How do I book?', 'Press Book now and pay by card on the Stripe checkout page. You get a booking code on screen right after you pay. Show that code to an admin in the Discord and we pick a time with you.'],
          ['What is the booking code?', 'It looks like BOOK-XXXXX-XXXXX-XXXXX and proves you paid. Each code is good for one session.'],
          ['What do I need?', 'A Windows 10 or 11 PC, an internet connection, and a free remote desktop app that we tell you about when you book.'],
          ['Can I watch what you do?', 'Yes. You see your screen the whole time and can stop the session whenever you want.'],
          ['Is it safe?', 'We make a Windows restore point before changing anything, so your PC can always go back to how it was.'],
          ['Do I need Ultimate Tweaks for this?', 'No. The session is done by hand and does not need the app.']
        ],
        // buyUrl: leave empty to book in the Discord, or put a payment link here
        buyUrl: 'https://buy.stripe.com/4gM14n3QS1co0BN51PbZe09',
        downloadUrl: '',
        videoUrl: ''
      }, {
        slug: 'potato-graphics-app',
        title: 'Potato Graphics Pro',
        name: 'Potato Graphics Pro',
        // the name the program itself shows in its window, used on the thank-you page
        appName: 'Potato Graphics',
        // keys for this product start with this (the thank-you page uses it to show the right steps)
        keyPrefix: 'SPUD-',
        // no "Free or Ultimate" table on this page
        noCompare: true,
        // add  soon: true,  here to show "Coming soon" instead of the Buy button
        flag: 'Any GPU',
        price: '$10',
        priceNote: 'One payment. Lifetime key for one PC.',
        blurb: 'The one-click app: potato graphics for Fortnite on NVIDIA, AMD and Intel.',
        tagline: 'The app that does potato graphics for you. Any graphics card, one click.',
        tags: ['Fortnite', 'Any GPU', 'Restore'],
        box: 'shots/box-potato.webp',
        shots: ['shots/potato-app.webp'],
        ticks: ['Works on NVIDIA, AMD and Intel', 'Finds your card and Fortnite by itself', 'One-click restore'],
        three: [["<svg width=\"20\" height=\"20\" viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M 104 104 L 152 104 L 152 152 L 104 152 Z M 240 152 C 240 153.4 239.63 154.78 238.93 156 C 238.23 157.22 237.22 158.23 236 158.93 C 234.78 159.63 233.4 160 232 160 L 216 160 L 216 200 C 216 202.81 215.26 205.57 213.86 208 C 212.45 210.43 210.43 212.45 208 213.86 C 205.57 215.26 202.81 216 200 216 L 160 216 L 160 232 C 160 233.4 159.63 234.78 158.93 236 C 158.23 237.22 157.22 238.23 156 238.93 C 154.78 239.63 153.4 240 152 240 C 150.6 240 149.22 239.63 148 238.93 C 146.78 238.23 145.77 237.22 145.07 236 C 144.37 234.78 144 233.4 144 232 L 144 216 L 112 216 L 112 232 C 112 233.4 111.63 234.78 110.93 236 C 110.23 237.22 109.22 238.23 108 238.93 C 106.78 239.63 105.4 240 104 240 C 102.6 240 101.22 239.63 100 238.93 C 98.78 238.23 97.77 237.22 97.07 236 C 96.37 234.78 96 233.4 96 232 L 96 216 L 56 216 C 53.19 216 50.43 215.26 48 213.86 C 45.57 212.45 43.55 210.43 42.14 208 C 40.74 205.57 40 202.81 40 200 L 40 160 L 24 160 C 22.6 160 21.22 159.63 20 158.93 C 18.78 158.23 17.77 157.22 17.07 156 C 16.37 154.78 16 153.4 16 152 C 16 150.6 16.37 149.22 17.07 148 C 17.77 146.78 18.78 145.77 20 145.07 C 21.22 144.37 22.6 144 24 144 L 40 144 L 40 112 L 24 112 C 22.6 112 21.22 111.63 20 110.93 C 18.78 110.23 17.77 109.22 17.07 108 C 16.37 106.78 16 105.4 16 104 C 16 102.6 16.37 101.22 17.07 100 C 17.77 98.78 18.78 97.77 20 97.07 C 21.22 96.37 22.6 96 24 96 L 40 96 L 40 56 C 40 53.19 40.74 50.43 42.14 48 C 43.55 45.57 45.57 43.55 48 42.14 C 50.43 40.74 53.19 40 56 40 L 96 40 L 96 24 C 96 22.6 96.37 21.22 97.07 20 C 97.77 18.78 98.78 17.77 100 17.07 C 101.22 16.37 102.6 16 104 16 C 105.4 16 106.78 16.37 108 17.07 C 109.22 17.77 110.23 18.78 110.93 20 C 111.63 21.22 112 22.6 112 24 L 112 40 L 144 40 L 144 24 C 144 22.6 144.37 21.22 145.07 20 C 145.77 18.78 146.78 17.77 148 17.07 C 149.22 16.37 150.6 16 152 16 C 153.4 16 154.78 16.37 156 17.07 C 157.22 17.77 158.23 18.78 158.93 20 C 159.63 21.22 160 22.6 160 24 L 160 40 L 200 40 C 202.81 40 205.57 40.74 208 42.14 C 210.43 43.55 212.45 45.57 213.86 48 C 215.26 50.43 216 53.19 216 56 L 216 96 L 232 96 C 233.4 96 234.78 96.37 236 97.07 C 237.22 97.77 238.23 98.78 238.93 100 C 239.63 101.22 240 102.6 240 104 C 240 105.4 239.63 106.78 238.93 108 C 238.23 109.22 237.22 110.23 236 110.93 C 234.78 111.63 233.4 112 232 112 L 216 112 L 216 144 L 232 144 C 233.4 144 234.78 144.37 236 145.07 C 237.22 145.77 238.23 146.78 238.93 148 C 239.63 149.22 240 150.6 240 152 Z M 168 96 C 168 94.6 167.63 93.22 166.93 92 C 166.23 90.78 165.22 89.77 164 89.07 C 162.78 88.37 161.4 88 160 88 L 96 88 C 94.6 88 93.22 88.37 92 89.07 C 90.78 89.77 89.77 90.78 89.07 92 C 88.37 93.22 88 94.6 88 96 L 88 160 C 88 161.4 88.37 162.78 89.07 164 C 89.77 165.22 90.78 166.23 92 166.93 C 93.22 167.63 94.6 168 96 168 L 160 168 C 161.4 168 162.78 167.63 164 166.93 C 165.22 166.23 166.23 165.22 166.93 164 C 167.63 162.78 168 161.4 168 160 Z\"/></svg>", "Any graphics card", "NVIDIA, AMD, Intel"], ["<svg width=\"20\" height=\"20\" viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M 213.85 125.46 L 101.85 245.46 C 100.9 246.47 99.71 247.22 98.39 247.63 C 97.07 248.04 95.66 248.1 94.31 247.81 C 92.96 247.51 91.7 246.87 90.67 245.95 C 89.64 245.02 88.87 243.85 88.43 242.54 C 87.99 241.22 87.9 239.82 88.16 238.46 L 102.82 165.13 L 45.19 143.49 C 43.95 143.03 42.85 142.26 41.98 141.27 C 41.11 140.28 40.49 139.08 40.2 137.8 C 39.9 136.51 39.93 135.17 40.27 133.89 C 40.62 132.62 41.28 131.45 42.19 130.49 L 154.19 10.49 C 155.14 9.48 156.33 8.73 157.65 8.32 C 158.97 7.91 160.38 7.85 161.73 8.14 C 163.08 8.44 164.34 9.08 165.37 10 C 166.4 10.93 167.17 12.1 167.61 13.41 C 168.05 14.73 168.14 16.13 167.88 17.49 L 153.18 90.9 L 210.81 112.51 C 212.04 112.98 213.13 113.74 214 114.73 C 214.86 115.72 215.47 116.9 215.77 118.18 C 216.06 119.46 216.04 120.8 215.7 122.07 C 215.36 123.34 214.71 124.5 213.81 125.46 Z\"/></svg>", "One click", "Finds everything itself"], ["<svg width=\"20\" height=\"20\" viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M 224 128 C 224 142.96 220.5 157.72 213.79 171.09 C 207.07 184.46 197.32 196.08 185.32 205.01 C 173.32 213.94 159.4 219.95 144.66 222.55 C 129.93 225.14 114.79 224.26 100.46 219.97 C 86.12 215.67 72.99 208.09 62.11 197.82 C 61.09 196.85 60.34 195.64 59.94 194.29 C 59.53 192.94 59.49 191.51 59.82 190.15 C 60.15 188.78 60.82 187.52 61.79 186.5 C 62.76 185.48 63.97 184.73 65.32 184.33 C 66.67 183.92 68.1 183.88 69.46 184.21 C 70.83 184.54 72.09 185.21 73.11 186.18 C 83.26 195.76 95.74 202.51 109.31 205.77 C 122.88 209.03 137.07 208.69 150.46 204.77 C 163.85 200.86 175.99 193.5 185.67 183.45 C 195.34 173.39 202.22 160.97 205.61 147.44 C 209 133.9 208.79 119.71 205.01 106.28 C 201.22 92.85 193.98 80.64 184.02 70.87 C 174.05 61.1 161.71 54.1 148.2 50.58 C 134.7 47.06 120.51 47.13 107.04 50.79 C 93.57 54.44 81.3 61.56 71.43 71.43 C 67.9 75 64.58 78.51 61.35 82 L 77.66 98.34 C 78.55 99.23 79.22 100.32 79.61 101.53 C 80 102.73 80.11 104 79.91 105.25 C 79.71 106.5 79.22 107.68 78.48 108.7 C 77.73 109.73 76.76 110.56 75.63 111.13 C 74.51 111.7 73.26 112 72 112 L 32 112 C 30.6 112 29.22 111.63 28 110.93 C 26.78 110.23 25.77 109.22 25.07 108 C 24.37 106.78 24 105.4 24 104 L 24 64 C 24 62.74 24.3 61.49 24.87 60.37 C 25.44 59.24 26.27 58.27 27.3 57.52 C 28.32 56.78 29.5 56.29 30.75 56.09 C 32 55.89 33.27 56 34.47 56.39 C 35.68 56.78 36.77 57.45 37.66 58.34 L 50 70.7 C 53.22 67.21 56.54 63.7 60.06 60.15 C 70.77 49.42 83.87 41.38 98.28 36.69 C 112.69 32 128.01 30.79 142.98 33.15 C 157.95 35.52 172.15 41.39 184.41 50.3 C 196.68 59.21 206.66 70.89 213.54 84.4 C 220.42 97.9 224 112.84 224 128 Z M 128 72 C 126.6 72 125.22 72.37 124 73.07 C 122.78 73.77 121.77 74.78 121.07 76 C 120.37 77.22 120 78.6 120 80 L 120 128 C 120 129.38 120.36 130.74 121.04 131.94 C 121.72 133.14 122.7 134.15 123.88 134.86 L 163.88 158.86 C 165.08 159.58 166.46 159.98 167.86 160 C 169.27 160.03 170.65 159.68 171.88 159 C 173.11 158.32 174.14 157.32 174.86 156.12 C 175.58 154.92 175.98 153.54 176 152.14 C 176.03 150.73 175.68 149.35 175 148.12 C 174.32 146.89 173.32 145.86 172.12 145.14 L 136 123.47 L 136 80 C 136 78.6 135.63 77.22 134.93 76 C 134.23 74.78 133.22 73.77 132 73.07 C 130.78 72.37 129.4 72 128 72 Z\"/></svg>", "Restore", "Back to normal any time"]],
        features: [["<svg width=\"20\" height=\"20\" viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M 104 104 L 152 104 L 152 152 L 104 152 Z M 240 152 C 240 153.4 239.63 154.78 238.93 156 C 238.23 157.22 237.22 158.23 236 158.93 C 234.78 159.63 233.4 160 232 160 L 216 160 L 216 200 C 216 202.81 215.26 205.57 213.86 208 C 212.45 210.43 210.43 212.45 208 213.86 C 205.57 215.26 202.81 216 200 216 L 160 216 L 160 232 C 160 233.4 159.63 234.78 158.93 236 C 158.23 237.22 157.22 238.23 156 238.93 C 154.78 239.63 153.4 240 152 240 C 150.6 240 149.22 239.63 148 238.93 C 146.78 238.23 145.77 237.22 145.07 236 C 144.37 234.78 144 233.4 144 232 L 144 216 L 112 216 L 112 232 C 112 233.4 111.63 234.78 110.93 236 C 110.23 237.22 109.22 238.23 108 238.93 C 106.78 239.63 105.4 240 104 240 C 102.6 240 101.22 239.63 100 238.93 C 98.78 238.23 97.77 237.22 97.07 236 C 96.37 234.78 96 233.4 96 232 L 96 216 L 56 216 C 53.19 216 50.43 215.26 48 213.86 C 45.57 212.45 43.55 210.43 42.14 208 C 40.74 205.57 40 202.81 40 200 L 40 160 L 24 160 C 22.6 160 21.22 159.63 20 158.93 C 18.78 158.23 17.77 157.22 17.07 156 C 16.37 154.78 16 153.4 16 152 C 16 150.6 16.37 149.22 17.07 148 C 17.77 146.78 18.78 145.77 20 145.07 C 21.22 144.37 22.6 144 24 144 L 40 144 L 40 112 L 24 112 C 22.6 112 21.22 111.63 20 110.93 C 18.78 110.23 17.77 109.22 17.07 108 C 16.37 106.78 16 105.4 16 104 C 16 102.6 16.37 101.22 17.07 100 C 17.77 98.78 18.78 97.77 20 97.07 C 21.22 96.37 22.6 96 24 96 L 40 96 L 40 56 C 40 53.19 40.74 50.43 42.14 48 C 43.55 45.57 45.57 43.55 48 42.14 C 50.43 40.74 53.19 40 56 40 L 96 40 L 96 24 C 96 22.6 96.37 21.22 97.07 20 C 97.77 18.78 98.78 17.77 100 17.07 C 101.22 16.37 102.6 16 104 16 C 105.4 16 106.78 16.37 108 17.07 C 109.22 17.77 110.23 18.78 110.93 20 C 111.63 21.22 112 22.6 112 24 L 112 40 L 144 40 L 144 24 C 144 22.6 144.37 21.22 145.07 20 C 145.77 18.78 146.78 17.77 148 17.07 C 149.22 16.37 150.6 16 152 16 C 153.4 16 154.78 16.37 156 17.07 C 157.22 17.77 158.23 18.78 158.93 20 C 159.63 21.22 160 22.6 160 24 L 160 40 L 200 40 C 202.81 40 205.57 40.74 208 42.14 C 210.43 43.55 212.45 45.57 213.86 48 C 215.26 50.43 216 53.19 216 56 L 216 96 L 232 96 C 233.4 96 234.78 96.37 236 97.07 C 237.22 97.77 238.23 98.78 238.93 100 C 239.63 101.22 240 102.6 240 104 C 240 105.4 239.63 106.78 238.93 108 C 238.23 109.22 237.22 110.23 236 110.93 C 234.78 111.63 233.4 112 232 112 L 216 112 L 216 144 L 232 144 C 233.4 144 234.78 144.37 236 145.07 C 237.22 145.77 238.23 146.78 238.93 148 C 239.63 149.22 240 150.6 240 152 Z M 168 96 C 168 94.6 167.63 93.22 166.93 92 C 166.23 90.78 165.22 89.77 164 89.07 C 162.78 88.37 161.4 88 160 88 L 96 88 C 94.6 88 93.22 88.37 92 89.07 C 90.78 89.77 89.77 90.78 89.07 92 C 88.37 93.22 88 94.6 88 96 L 88 160 C 88 161.4 88.37 162.78 89.07 164 C 89.77 165.22 90.78 166.23 92 166.93 C 93.22 167.63 94.6 168 96 168 L 160 168 C 161.4 168 162.78 167.63 164 166.93 C 165.22 166.23 166.23 165.22 166.93 164 C 167.63 162.78 168 161.4 168 160 Z\"/></svg>", "Finds your graphics card", "The app sees if you have NVIDIA, AMD or Intel and picks the right method by itself."], ["<svg width=\"20\" height=\"20\" viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M 216 72 L 131.31 72 L 104 44.69 C 102.52 43.2 100.76 42.02 98.82 41.21 C 96.87 40.41 94.79 39.99 92.69 40 L 40 40 C 37.19 40 34.43 40.74 32 42.14 C 29.57 43.55 27.55 45.57 26.14 48 C 24.74 50.43 24 53.19 24 56 L 24 200.62 C 24.01 203.32 24.72 205.97 26.07 208.31 C 27.42 210.64 29.36 212.58 31.7 213.93 C 34.04 215.28 36.69 216 39.39 216 L 216.89 216 C 219.54 216 222.15 215.3 224.44 213.97 C 226.74 212.64 228.64 210.74 229.97 208.44 C 231.3 206.15 232 203.54 232 200.89 L 232 88 C 232 85.19 231.26 82.43 229.86 80 C 228.45 77.57 226.43 75.55 224 74.14 C 221.57 72.74 218.81 72 216 72 Z M 40 56 L 92.69 56 L 108.69 72 L 40 72 Z\"/></svg>", "Finds Fortnite", "It finds your Fortnite folder on any drive. No paths to type."], ["<svg width=\"20\" height=\"20\" viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M 220 169.09 L 128 222.74 L 36 169.09 C 34.79 168.49 33.46 168.2 32.11 168.26 C 30.76 168.31 29.45 168.71 28.3 169.4 C 27.14 170.1 26.19 171.08 25.51 172.24 C 24.84 173.41 24.47 174.73 24.44 176.07 C 24.41 177.42 24.72 178.76 25.34 179.95 C 25.96 181.14 26.88 182.16 28 182.91 L 124 238.91 C 124.81 239.38 125.7 239.71 126.63 239.88 C 127.56 240.04 128.5 240.04 129.43 239.88 C 130.36 239.71 131.25 239.38 132.06 238.91 L 228.06 182.91 C 229.11 182.31 230.02 181.48 230.71 180.49 C 231.4 179.49 231.85 178.35 232.03 177.15 C 232.21 175.95 232.12 174.73 231.76 173.57 C 231.4 172.41 230.78 171.35 229.95 170.47 C 229.12 169.59 228.1 168.9 226.97 168.47 C 225.84 168.04 224.62 167.87 223.41 167.98 C 222.21 168.09 221.04 168.47 220 169.09 Z M 220 121.09 L 128 174.74 L 36 121.09 C 34.79 120.49 33.46 120.2 32.11 120.26 C 30.76 120.31 29.45 120.71 28.3 121.4 C 27.14 122.1 26.19 123.08 25.51 124.24 C 24.84 125.41 24.47 126.73 24.44 128.07 C 24.41 129.42 24.72 130.76 25.34 131.95 C 25.96 133.14 26.88 134.16 28 134.91 L 124 190.91 C 124.81 191.38 125.7 191.71 126.63 191.88 C 127.56 192.04 128.5 192.04 129.43 191.88 C 130.36 191.71 131.25 191.38 132.06 190.91 L 228.06 134.91 C 229.11 134.31 230.02 133.48 230.71 132.49 C 231.4 131.49 231.85 130.35 232.03 129.15 C 232.21 127.95 232.12 126.73 231.76 125.57 C 231.4 124.41 230.78 123.35 229.95 122.47 C 229.12 121.59 228.1 120.9 226.97 120.47 C 225.84 120.04 224.62 119.87 223.41 119.98 C 222.21 120.09 221.04 120.47 220 121.09 Z M 28 86.91 L 124 142.91 C 124.81 143.38 125.7 143.71 126.63 143.88 C 127.56 144.04 128.5 144.04 129.43 143.88 C 130.36 143.71 131.25 143.38 132.06 142.91 L 228.06 86.91 C 229.27 86.21 230.27 85.2 230.97 83.98 C 231.66 82.77 232.03 81.4 232.03 80 C 232.03 78.6 231.66 77.23 230.97 76.02 C 230.27 74.8 229.27 73.79 228.06 73.09 L 132.06 17.09 C 131.25 16.62 130.36 16.29 129.43 16.12 C 128.5 15.96 127.56 15.96 126.63 16.12 C 125.7 16.29 124.81 16.62 124 17.09 L 28 73.09 C 26.79 73.79 25.79 74.8 25.09 76.02 C 24.4 77.23 24.03 78.6 24.03 80 C 24.03 81.4 24.4 82.77 25.09 83.98 C 25.79 85.2 26.79 86.21 28 86.91 Z\"/></svg>", "Three NVIDIA presets", "Recommended, Balanced or Potato. Pick how low the texture detail goes."], ["<svg width=\"20\" height=\"20\" viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M 224 128 C 224 142.96 220.5 157.72 213.79 171.09 C 207.07 184.46 197.32 196.08 185.32 205.01 C 173.32 213.94 159.4 219.95 144.66 222.55 C 129.93 225.14 114.79 224.26 100.46 219.97 C 86.12 215.67 72.99 208.09 62.11 197.82 C 61.09 196.85 60.34 195.64 59.94 194.29 C 59.53 192.94 59.49 191.51 59.82 190.15 C 60.15 188.78 60.82 187.52 61.79 186.5 C 62.76 185.48 63.97 184.73 65.32 184.33 C 66.67 183.92 68.1 183.88 69.46 184.21 C 70.83 184.54 72.09 185.21 73.11 186.18 C 83.26 195.76 95.74 202.51 109.31 205.77 C 122.88 209.03 137.07 208.69 150.46 204.77 C 163.85 200.86 175.99 193.5 185.67 183.45 C 195.34 173.39 202.22 160.97 205.61 147.44 C 209 133.9 208.79 119.71 205.01 106.28 C 201.22 92.85 193.98 80.64 184.02 70.87 C 174.05 61.1 161.71 54.1 148.2 50.58 C 134.7 47.06 120.51 47.13 107.04 50.79 C 93.57 54.44 81.3 61.56 71.43 71.43 C 67.9 75 64.58 78.51 61.35 82 L 77.66 98.34 C 78.55 99.23 79.22 100.32 79.61 101.53 C 80 102.73 80.11 104 79.91 105.25 C 79.71 106.5 79.22 107.68 78.48 108.7 C 77.73 109.73 76.76 110.56 75.63 111.13 C 74.51 111.7 73.26 112 72 112 L 32 112 C 30.6 112 29.22 111.63 28 110.93 C 26.78 110.23 25.77 109.22 25.07 108 C 24.37 106.78 24 105.4 24 104 L 24 64 C 24 62.74 24.3 61.49 24.87 60.37 C 25.44 59.24 26.27 58.27 27.3 57.52 C 28.32 56.78 29.5 56.29 30.75 56.09 C 32 55.89 33.27 56 34.47 56.39 C 35.68 56.78 36.77 57.45 37.66 58.34 L 50 70.7 C 53.22 67.21 56.54 63.7 60.06 60.15 C 70.77 49.42 83.87 41.38 98.28 36.69 C 112.69 32 128.01 30.79 142.98 33.15 C 157.95 35.52 172.15 41.39 184.41 50.3 C 196.68 59.21 206.66 70.89 213.54 84.4 C 220.42 97.9 224 112.84 224 128 Z M 128 72 C 126.6 72 125.22 72.37 124 73.07 C 122.78 73.77 121.77 74.78 121.07 76 C 120.37 77.22 120 78.6 120 80 L 120 128 C 120 129.38 120.36 130.74 121.04 131.94 C 121.72 133.14 122.7 134.15 123.88 134.86 L 163.88 158.86 C 165.08 159.58 166.46 159.98 167.86 160 C 169.27 160.03 170.65 159.68 171.88 159 C 173.11 158.32 174.14 157.32 174.86 156.12 C 175.58 154.92 175.98 153.54 176 152.14 C 176.03 150.73 175.68 149.35 175 148.12 C 174.32 146.89 173.32 145.86 172.12 145.14 L 136 123.47 L 136 80 C 136 78.6 135.63 77.22 134.93 76 C 134.23 74.78 133.22 73.77 132 73.07 C 130.78 72.37 129.4 72 128 72 Z\"/></svg>", "One-click restore", "On AMD and Intel the files are moved to a backup, not deleted. Restore puts them all back."]],
        faq: [["How do I get my key?", "Press Buy it now and pay by card on the Stripe checkout page. Your key shows on screen right after you pay."], ["Which games does it work with?", "Fortnite only, for now."], ["What does it do on NVIDIA?", "It sets Fortnite's texture detail in your NVIDIA driver, using NVIDIA Profile Inspector. Only the Fortnite profile is changed, and Restore sets it back to the NVIDIA defaults."], ["What does it do on AMD and Intel?", "It moves high-detail texture packs and unused files out of your Fortnite folder into a backup folder. Restore moves every file back."], ["Is it allowed?", "The NVIDIA method only changes driver settings. The AMD and Intel method changes Fortnite's own files, which Epic's rules do not allow, so you use it at your own risk. The app tells you this before it does anything."], ["Is the free Potato Graphics still there?", "Yes. The free manual files stay free. This app does the same job for you in one click, with a restore."], ["Does my Ultimate key work in it?", "No. Potato Graphics has its own key, and it does not open Doya Tweaks Ultimate."], ["Can I use my key on two PCs?", "No. A key locks to the first PC it is activated on."]],
        buyUrl: 'https://buy.stripe.com/fZueVdcnof3e0BN3XLbZe0a',
        // downloadUrl: the installer link
        downloadUrl: 'https://doyatweaks.store/downloads/PotatoGraphics-Setup-1.0.0.exe',
        videoUrl: ''
      }];
      // Your own measured results, shown on the home page as before/after cards. Only real numbers from your tests.
      // Add them like this (the % is worked out for you):
      //   { label: 'Boost your FPS', before: '240', after: '310', note: 'Fortnite, Ryzen 7 5700X + RTX 3070 Ti' },
      //   { label: 'Reduce ping', before: '52', after: '38', unit: 'ms', note: 'Same server, wired' },
      //   { label: 'Input latency', before: '8.2', after: '5.1', unit: 'ms', note: 'Measured with ...' }
      // Leave the list empty and the section does not show.
      var RESULTS = [
        { label: 'Boost your FPS', before: '200-300', after: '500', unit: ' FPS', note: 'Fortnite, performance mode. Ryzen 7 5700X + RTX 3070 Ti. Results vary from PC to PC.' },
        { label: 'Lower your ping', before: '50', after: '20', unit: ' ms', note: 'Same server, with the 5 network tweaks on. Results vary from connection to connection.' }
      ];
      // Real reviews only. Add them like this: { name: 'Alex', text: 'What they wrote.' }
      // Leave the list empty and the reviews section does not show.
      var REVIEWS = [];
      var FEATURES = [['<svg width="20" height="20" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M 213.85 125.46 L 101.85 245.46 C 100.9 246.47 99.71 247.22 98.39 247.63 C 97.07 248.04 95.66 248.1 94.31 247.81 C 92.96 247.51 91.7 246.87 90.67 245.95 C 89.64 245.02 88.87 243.85 88.43 242.54 C 87.99 241.22 87.9 239.82 88.16 238.46 L 102.82 165.13 L 45.19 143.49 C 43.95 143.03 42.85 142.26 41.98 141.27 C 41.11 140.28 40.49 139.08 40.2 137.8 C 39.9 136.51 39.93 135.17 40.27 133.89 C 40.62 132.62 41.28 131.45 42.19 130.49 L 154.19 10.49 C 155.14 9.48 156.33 8.73 157.65 8.32 C 158.97 7.91 160.38 7.85 161.73 8.14 C 163.08 8.44 164.34 9.08 165.37 10 C 166.4 10.93 167.17 12.1 167.61 13.41 C 168.05 14.73 168.14 16.13 167.88 17.49 L 153.18 90.9 L 210.81 112.51 C 212.04 112.98 213.13 113.74 214 114.73 C 214.86 115.72 215.47 116.9 215.77 118.18 C 216.06 119.46 216.04 120.8 215.7 122.07 C 215.36 123.34 214.71 124.5 213.81 125.46 Z"/></svg>','202 tweaks in one app','Windows, gaming, power, network and privacy tweaks. Flip a switch to apply one, or apply the recommended set in one click.'],['<svg width="20" height="20" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M 224 128 C 224 142.96 220.5 157.72 213.79 171.09 C 207.07 184.46 197.32 196.08 185.32 205.01 C 173.32 213.94 159.4 219.95 144.66 222.55 C 129.93 225.14 114.79 224.26 100.46 219.97 C 86.12 215.67 72.99 208.09 62.11 197.82 C 61.09 196.85 60.34 195.64 59.94 194.29 C 59.53 192.94 59.49 191.51 59.82 190.15 C 60.15 188.78 60.82 187.52 61.79 186.5 C 62.76 185.48 63.97 184.73 65.32 184.33 C 66.67 183.92 68.1 183.88 69.46 184.21 C 70.83 184.54 72.09 185.21 73.11 186.18 C 83.26 195.76 95.74 202.51 109.31 205.77 C 122.88 209.03 137.07 208.69 150.46 204.77 C 163.85 200.86 175.99 193.5 185.67 183.45 C 195.34 173.39 202.22 160.97 205.61 147.44 C 209 133.9 208.79 119.71 205.01 106.28 C 201.22 92.85 193.98 80.64 184.02 70.87 C 174.05 61.1 161.71 54.1 148.2 50.58 C 134.7 47.06 120.51 47.13 107.04 50.79 C 93.57 54.44 81.3 61.56 71.43 71.43 C 67.9 75 64.58 78.51 61.35 82 L 77.66 98.34 C 78.55 99.23 79.22 100.32 79.61 101.53 C 80 102.73 80.11 104 79.91 105.25 C 79.71 106.5 79.22 107.68 78.48 108.7 C 77.73 109.73 76.76 110.56 75.63 111.13 C 74.51 111.7 73.26 112 72 112 L 32 112 C 30.6 112 29.22 111.63 28 110.93 C 26.78 110.23 25.77 109.22 25.07 108 C 24.37 106.78 24 105.4 24 104 L 24 64 C 24 62.74 24.3 61.49 24.87 60.37 C 25.44 59.24 26.27 58.27 27.3 57.52 C 28.32 56.78 29.5 56.29 30.75 56.09 C 32 55.89 33.27 56 34.47 56.39 C 35.68 56.78 36.77 57.45 37.66 58.34 L 50 70.7 C 53.22 67.21 56.54 63.7 60.06 60.15 C 70.77 49.42 83.87 41.38 98.28 36.69 C 112.69 32 128.01 30.79 142.98 33.15 C 157.95 35.52 172.15 41.39 184.41 50.3 C 196.68 59.21 206.66 70.89 213.54 84.4 C 220.42 97.9 224 112.84 224 128 Z M 128 72 C 126.6 72 125.22 72.37 124 73.07 C 122.78 73.77 121.77 74.78 121.07 76 C 120.37 77.22 120 78.6 120 80 L 120 128 C 120 129.38 120.36 130.74 121.04 131.94 C 121.72 133.14 122.7 134.15 123.88 134.86 L 163.88 158.86 C 165.08 159.58 166.46 159.98 167.86 160 C 169.27 160.03 170.65 159.68 171.88 159 C 173.11 158.32 174.14 157.32 174.86 156.12 C 175.58 154.92 175.98 153.54 176 152.14 C 176.03 150.73 175.68 149.35 175 148.12 C 174.32 146.89 173.32 145.86 172.12 145.14 L 136 123.47 L 136 80 C 136 78.6 135.63 77.22 134.93 76 C 134.23 74.78 133.22 73.77 132 73.07 C 130.78 72.37 129.4 72 128 72 Z"/></svg>','Undo anything','The app saves your old setting before it changes one. Switch a tweak off and the old value comes back.'],['<svg width="20" height="20" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M 168 112 C 168 121.83 165.41 131.49 160.5 140 C 155.58 148.51 148.51 155.58 140 160.5 C 131.49 165.41 121.83 168 112 168 C 102.17 168 92.51 165.41 84 160.5 C 75.49 155.58 68.42 148.51 63.5 140 C 58.59 131.49 56 121.83 56 112 C 56 102.17 58.59 92.51 63.5 84 C 68.42 75.49 75.49 68.42 84 63.5 C 92.51 58.59 102.17 56 112 56 C 121.83 56 131.49 58.59 140 63.5 C 148.51 68.42 155.58 75.49 160.5 84 C 165.41 92.51 168 102.17 168 112 Z M 229.66 229.66 C 228.92 230.4 228.03 230.99 227.06 231.4 C 226.09 231.8 225.05 232.01 224 232.01 C 222.95 232.01 221.91 231.8 220.94 231.4 C 219.97 230.99 219.08 230.4 218.34 229.66 L 168.28 179.59 C 156.75 189.18 142.97 195.67 128.23 198.43 C 113.49 201.2 98.29 200.15 84.07 195.39 C 69.85 190.63 57.08 182.32 46.98 171.24 C 36.88 160.16 29.77 146.68 26.34 132.09 C 22.9 117.49 23.26 102.26 27.36 87.84 C 31.47 73.42 39.2 60.28 49.8 49.69 C 60.41 39.09 73.55 31.38 87.97 27.28 C 102.4 23.19 117.63 22.85 132.22 26.3 C 146.82 29.74 160.29 36.86 171.36 46.97 C 182.43 57.09 190.73 69.86 195.48 84.09 C 200.22 98.31 201.25 113.51 198.48 128.25 C 195.7 142.98 189.2 156.76 179.6 168.28 L 229.66 218.34 C 230.4 219.08 230.99 219.97 231.4 220.94 C 231.8 221.91 232.01 222.95 232.01 224 C 232.01 225.05 231.8 226.09 231.4 227.06 C 230.99 228.03 230.4 228.92 229.66 229.66 Z M 112 184 C 124.64 184 137.06 180.67 148 174.35 C 158.94 168.03 168.03 158.94 174.35 148 C 180.67 137.06 184 124.64 184 112 C 184 99.36 180.67 86.94 174.35 76 C 168.03 65.06 158.94 55.97 148 49.65 C 137.06 43.33 124.64 40 112 40 C 99.36 40 86.94 43.33 76 49.65 C 65.06 55.97 55.97 65.06 49.65 76 C 43.33 86.94 40 99.36 40 112 C 40.01 124.63 43.35 137.04 49.67 147.98 C 55.99 158.92 65.08 168.01 76.02 174.33 C 86.96 180.65 99.37 183.99 112 184 Z"/></svg>','See what changes','Every tweak has a Details view that lists the exact settings it touches, so nothing is hidden.'],['<svg width="20" height="20" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M 232 120 L 223.66 120 C 222.39 105.02 217.62 90.54 209.73 77.73 C 201.85 64.93 191.07 54.15 178.27 46.27 C 165.46 38.38 150.98 33.61 136 32.34 L 136 24 C 136 22.6 135.63 21.22 134.93 20 C 134.23 18.78 133.22 17.77 132 17.07 C 130.78 16.37 129.4 16 128 16 C 126.6 16 125.22 16.37 124 17.07 C 122.78 17.77 121.77 18.78 121.07 20 C 120.37 21.22 120 22.6 120 24 L 120 32.34 C 105.02 33.61 90.54 38.38 77.73 46.27 C 64.93 54.15 54.15 64.93 46.27 77.73 C 38.38 90.54 33.61 105.02 32.34 120 L 24 120 C 22.6 120 21.22 120.37 20 121.07 C 18.78 121.77 17.77 122.78 17.07 124 C 16.37 125.22 16 126.6 16 128 C 16 129.4 16.37 130.78 17.07 132 C 17.77 133.22 18.78 134.23 20 134.93 C 21.22 135.63 22.6 136 24 136 L 32.34 136 C 33.61 150.98 38.38 165.46 46.27 178.27 C 54.15 191.07 64.93 201.85 77.73 209.73 C 90.54 217.62 105.02 222.39 120 223.66 L 120 232 C 120 233.4 120.37 234.78 121.07 236 C 121.77 237.22 122.78 238.23 124 238.93 C 125.22 239.63 126.6 240 128 240 C 129.4 240 130.78 239.63 132 238.93 C 133.22 238.23 134.23 237.22 134.93 236 C 135.63 234.78 136 233.4 136 232 L 136 223.66 C 150.98 222.39 165.46 217.62 178.27 209.73 C 191.07 201.85 201.85 191.07 209.73 178.27 C 217.62 165.46 222.39 150.98 223.66 136 L 232 136 C 233.4 136 234.78 135.63 236 134.93 C 237.22 134.23 238.23 133.22 238.93 132 C 239.63 130.78 240 129.4 240 128 C 240 126.6 239.63 125.22 238.93 124 C 238.23 122.78 237.22 121.77 236 121.07 C 234.78 120.37 233.4 120 232 120 Z M 200 136 L 207.6 136 C 206.36 148.17 202.35 159.89 195.88 170.27 C 189.41 180.65 180.65 189.41 170.27 195.88 C 159.89 202.35 148.17 206.36 136 207.6 L 136 200 C 136 198.6 135.63 197.22 134.93 196 C 134.23 194.78 133.22 193.77 132 193.07 C 130.78 192.37 129.4 192 128 192 C 126.6 192 125.22 192.37 124 193.07 C 122.78 193.77 121.77 194.78 121.07 196 C 120.37 197.22 120 198.6 120 200 L 120 207.6 C 107.83 206.36 96.11 202.35 85.73 195.88 C 75.35 189.41 66.59 180.65 60.12 170.27 C 53.65 159.89 49.64 148.17 48.4 136 L 56 136 C 57.4 136 58.78 135.63 60 134.93 C 61.22 134.23 62.23 133.22 62.93 132 C 63.63 130.78 64 129.4 64 128 C 64 126.6 63.63 125.22 62.93 124 C 62.23 122.78 61.22 121.77 60 121.07 C 58.78 120.37 57.4 120 56 120 L 48.4 120 C 49.64 107.83 53.65 96.11 60.12 85.73 C 66.59 75.35 75.35 66.59 85.73 60.12 C 96.11 53.65 107.83 49.64 120 48.4 L 120 56 C 120 57.4 120.37 58.78 121.07 60 C 121.77 61.22 122.78 62.23 124 62.93 C 125.22 63.63 126.6 64 128 64 C 129.4 64 130.78 63.63 132 62.93 C 133.22 62.23 134.23 61.22 134.93 60 C 135.63 58.78 136 57.4 136 56 L 136 48.4 C 148.17 49.64 159.89 53.65 170.27 60.12 C 180.65 66.59 189.41 75.35 195.88 85.73 C 202.35 96.11 206.36 107.83 207.6 120 L 200 120 C 198.6 120 197.22 120.37 196 121.07 C 194.78 121.77 193.77 122.78 193.07 124 C 192.37 125.22 192 126.6 192 128 C 192 129.4 192.37 130.78 193.07 132 C 193.77 133.22 194.78 134.23 196 134.93 C 197.22 135.63 198.6 136 200 136 Z M 168 128 C 168 135.02 166.15 141.92 162.64 148 C 159.13 154.08 154.08 159.13 148 162.64 C 141.92 166.15 135.02 168 128 168 C 120.98 168 114.08 166.15 108 162.64 C 101.92 159.13 96.87 154.08 93.36 148 C 89.85 141.92 88 135.02 88 128 C 88 120.98 89.85 114.08 93.36 108 C 96.87 101.92 101.92 96.87 108 93.36 C 114.08 89.85 120.98 88 128 88 C 135.02 88 141.92 89.85 148 93.36 C 154.08 96.87 159.13 101.92 162.64 108 C 166.15 114.08 168 120.98 168 128 Z"/></svg>','Per-game boost','Add a game and it gets high CPU priority and your high-performance graphics card every time it starts.'],['<svg width="20" height="20" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M 101.85 191.14 C 97.34 201 82.29 224 40 224 C 38.6 224 37.22 223.63 36 222.93 C 34.78 222.23 33.77 221.22 33.07 220 C 32.37 218.78 32 217.4 32 216 C 32 173.71 55 158.66 64.86 154.15 C 66.14 153.57 67.55 153.33 68.94 153.47 C 70.34 153.6 71.68 154.1 72.82 154.91 C 73.97 155.73 74.88 156.83 75.46 158.11 C 76.04 159.39 76.28 160.8 76.14 162.19 C 76.01 163.59 75.51 164.93 74.7 166.07 C 73.88 167.22 72.78 168.13 71.5 168.71 C 65.07 171.64 50.88 181.07 48.38 207.62 C 74.93 205.12 84.38 190.93 87.29 184.5 C 87.79 183.41 88.53 182.44 89.45 181.67 C 90.38 180.9 91.46 180.35 92.63 180.06 C 93.79 179.77 95.01 179.74 96.19 179.98 C 97.36 180.23 98.47 180.73 99.43 181.46 C 100.38 182.19 101.16 183.13 101.7 184.2 C 102.25 185.27 102.54 186.45 102.57 187.65 C 102.59 188.85 102.35 190.05 101.85 191.14 Z M 223.85 47.14 C 223.69 44.56 222.91 42.05 221.57 39.83 C 220.23 37.62 218.37 35.76 216.16 34.42 C 213.94 33.08 211.43 32.3 208.85 32.14 C 196.27 31.39 164.12 32.54 137.45 59.21 L 137.45 59.21 L 88 108.7 C 87.01 109.69 85.77 110.41 84.41 110.77 C 83.06 111.14 81.63 111.14 80.27 110.78 C 78.91 110.42 77.67 109.7 76.68 108.71 C 75.69 107.72 74.97 106.48 74.61 105.12 C 74.24 103.77 74.24 102.34 74.6 100.98 C 74.96 99.62 75.68 98.38 76.67 97.39 L 103.23 70.82 C 103.67 70.37 104.01 69.83 104.2 69.23 C 104.39 68.63 104.44 68 104.34 67.37 C 104.25 66.75 104 66.16 103.63 65.65 C 103.26 65.14 102.78 64.73 102.22 64.44 C 101.66 64.15 101.04 64 100.41 64 L 74.35 64 C 72.24 63.99 70.15 64.4 68.21 65.2 C 66.26 66 64.49 67.19 63 68.68 L 28.7 103 C 27.02 104.68 25.74 106.71 24.94 108.94 C 24.14 111.18 23.85 113.56 24.09 115.93 C 24.33 118.29 25.09 120.57 26.32 122.6 C 27.55 124.63 29.21 126.36 31.19 127.67 C 33.17 128.98 35.42 129.83 37.77 130.16 L 76.24 135.53 L 120.45 179.74 L 125.82 218.23 C 126.09 220.19 126.73 222.07 127.69 223.8 C 128.66 225.52 129.93 227.05 131.46 228.31 C 132.98 229.57 134.72 230.53 136.6 231.15 C 138.24 231.7 139.97 231.98 141.7 231.98 C 143.8 231.98 145.88 231.57 147.82 230.77 C 149.76 229.97 151.52 228.79 153 227.3 L 187.32 193 C 188.81 191.51 189.99 189.74 190.79 187.79 C 191.6 185.84 192.01 183.76 192 181.65 L 192 155.59 C 192 154.96 191.85 154.34 191.56 153.78 C 191.27 153.21 190.86 152.73 190.35 152.36 C 189.84 151.99 189.24 151.74 188.62 151.65 C 188 151.55 187.36 151.6 186.76 151.79 C 186.16 151.99 185.62 152.32 185.17 152.77 L 158.6 179.33 C 157.82 180.11 156.89 180.72 155.87 181.12 C 154.85 181.52 153.75 181.71 152.65 181.67 C 151.55 181.63 150.48 181.37 149.48 180.89 C 148.49 180.42 147.61 179.74 146.89 178.91 C 146.02 177.86 145.43 176.61 145.16 175.27 C 144.9 173.93 144.98 172.55 145.38 171.24 C 145.79 169.94 146.51 168.76 147.49 167.81 L 196.76 118.54 L 196.76 118.54 C 223.45 91.86 224.6 59.71 223.85 47.12 Z"/></svg>','Startup manager','Stop programs you do not need from starting with Windows. Nothing is deleted, so you can switch them back on.'],['<svg width="20" height="20" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M 235.29 216.7 C 212.86 205.69 200 182.12 200 152 L 200 134.69 C 200.01 132.56 199.59 130.45 198.76 128.49 C 197.94 126.53 196.73 124.75 195.21 123.26 C 193.69 121.77 191.89 120.6 189.91 119.82 L 161.26 108.36 C 159.96 107.84 158.82 106.99 157.95 105.89 C 157.09 104.79 156.52 103.48 156.32 102.1 C 156.11 100.72 156.28 99.3 156.79 98 L 179.11 41.33 C 184 28.79 178 14.21 165.34 9.51 C 161.44 8.06 157.23 7.65 153.12 8.32 C 149.01 8.98 145.15 10.71 141.91 13.32 C 138.67 15.94 136.16 19.35 134.64 23.22 L 112.25 80.08 C 111.86 81.06 111.29 81.96 110.56 82.71 C 109.82 83.47 108.95 84.08 107.98 84.49 C 107.01 84.91 105.97 85.13 104.92 85.15 C 103.87 85.16 102.82 84.97 101.84 84.58 L 73.11 73.08 C 71.16 72.29 69.08 71.9 66.98 71.92 C 64.88 71.94 62.8 72.38 60.87 73.2 C 58.94 74.03 57.19 75.23 55.73 76.74 C 34.68 98.4 24 123.71 24 152 C 23.97 166.32 26.7 180.51 32.04 193.79 C 37.38 207.08 45.22 219.21 55.15 229.53 C 55.91 230.32 56.82 230.94 57.82 231.37 C 58.83 231.79 59.91 232.01 61 232 L 232 232 C 233.35 232 234.68 231.66 235.86 231.01 C 237.05 230.36 238.05 229.42 238.77 228.28 C 239.49 227.14 239.92 225.84 240 224.49 C 240.05 223.42 239.88 222.34 239.52 221.33 C 239.15 220.32 238.59 219.39 237.86 218.6 C 237.14 217.8 236.26 217.16 235.29 216.7 Z M 115.11 216 C 109.22 210.35 104.15 203.9 100.05 196.85 C 95.95 189.8 92.85 182.2 90.85 174.29 C 90.53 172.96 89.88 171.74 88.97 170.72 C 88.05 169.71 86.9 168.94 85.62 168.48 C 84.33 168.03 82.95 167.9 81.6 168.11 C 80.52 168.31 79.48 168.72 78.57 169.34 C 77.65 169.95 76.87 170.75 76.28 171.67 C 75.69 172.6 75.29 173.64 75.12 174.73 C 74.95 175.82 75 176.93 75.28 178 C 78.77 191.78 85.02 204.7 93.64 216 L 64.44 216 C 56.62 207.28 50.47 197.2 46.29 186.26 C 42.11 175.32 39.98 163.71 40 152 C 39.9 139.48 42.54 127.09 47.73 115.7 L 185.53 170.83 C 188.53 188.89 196.08 204.33 207.42 216.02 Z"/></svg>','Cleaner','Clear temp files, the Recycle Bin and the DNS cache. Files in use are skipped.'],['<svg width="20" height="20" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M 223.68 66.15 L 135.68 18 C 133.33 16.7 130.69 16.02 128 16.02 C 125.31 16.02 122.67 16.7 120.32 18 L 32.32 66.17 C 30.65 67.08 29.16 68.29 27.91 69.73 C 26.66 71.16 25.68 72.81 25.02 74.6 C 24.35 76.38 24 78.27 24 80.17 L 24 175.81 C 24 177.71 24.35 179.6 25.02 181.38 C 25.68 183.17 26.66 184.82 27.91 186.25 C 29.16 187.69 30.65 188.9 32.32 189.81 L 120.32 237.98 C 122.67 239.28 125.31 239.96 128 239.96 C 130.69 239.96 133.33 239.28 135.68 237.98 L 223.68 189.81 C 225.35 188.9 226.84 187.69 228.09 186.25 C 229.34 184.82 230.32 183.17 230.98 181.38 C 231.65 179.6 232 177.71 232 175.81 L 232 80.18 C 232 78.27 231.66 76.38 230.99 74.6 C 230.33 72.81 229.34 71.16 228.1 69.71 C 226.85 68.27 225.35 67.07 223.68 66.15 Z M 128 32 L 208.35 76 L 178.57 92.29 L 98.22 48.29 Z M 128 120 L 47.65 76 L 81.56 57.43 L 161.91 101.43 Z M 216 175.85 L 216 175.85 L 136 219.64 L 136 133.83 L 168 116.32 L 168 152 C 168 153.4 168.37 154.78 169.07 156 C 169.77 157.22 170.78 158.23 172 158.93 C 173.22 159.63 174.6 160 176 160 C 177.4 160 178.78 159.63 180 158.93 C 181.22 158.23 182.23 157.22 182.93 156 C 183.63 154.78 184 153.4 184 152 L 184 107.56 L 216 90.05 L 216 175.81 Z"/></svg>','App remover','Uninstall the apps that came with Windows, like Copilot, Clipchamp and Solitaire.'],['<svg width="20" height="20" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M 104 104 L 152 104 L 152 152 L 104 152 Z M 240 152 C 240 153.4 239.63 154.78 238.93 156 C 238.23 157.22 237.22 158.23 236 158.93 C 234.78 159.63 233.4 160 232 160 L 216 160 L 216 200 C 216 202.81 215.26 205.57 213.86 208 C 212.45 210.43 210.43 212.45 208 213.86 C 205.57 215.26 202.81 216 200 216 L 160 216 L 160 232 C 160 233.4 159.63 234.78 158.93 236 C 158.23 237.22 157.22 238.23 156 238.93 C 154.78 239.63 153.4 240 152 240 C 150.6 240 149.22 239.63 148 238.93 C 146.78 238.23 145.77 237.22 145.07 236 C 144.37 234.78 144 233.4 144 232 L 144 216 L 112 216 L 112 232 C 112 233.4 111.63 234.78 110.93 236 C 110.23 237.22 109.22 238.23 108 238.93 C 106.78 239.63 105.4 240 104 240 C 102.6 240 101.22 239.63 100 238.93 C 98.78 238.23 97.77 237.22 97.07 236 C 96.37 234.78 96 233.4 96 232 L 96 216 L 56 216 C 53.19 216 50.43 215.26 48 213.86 C 45.57 212.45 43.55 210.43 42.14 208 C 40.74 205.57 40 202.81 40 200 L 40 160 L 24 160 C 22.6 160 21.22 159.63 20 158.93 C 18.78 158.23 17.77 157.22 17.07 156 C 16.37 154.78 16 153.4 16 152 C 16 150.6 16.37 149.22 17.07 148 C 17.77 146.78 18.78 145.77 20 145.07 C 21.22 144.37 22.6 144 24 144 L 40 144 L 40 112 L 24 112 C 22.6 112 21.22 111.63 20 110.93 C 18.78 110.23 17.77 109.22 17.07 108 C 16.37 106.78 16 105.4 16 104 C 16 102.6 16.37 101.22 17.07 100 C 17.77 98.78 18.78 97.77 20 97.07 C 21.22 96.37 22.6 96 24 96 L 40 96 L 40 56 C 40 53.19 40.74 50.43 42.14 48 C 43.55 45.57 45.57 43.55 48 42.14 C 50.43 40.74 53.19 40 56 40 L 96 40 L 96 24 C 96 22.6 96.37 21.22 97.07 20 C 97.77 18.78 98.78 17.77 100 17.07 C 101.22 16.37 102.6 16 104 16 C 105.4 16 106.78 16.37 108 17.07 C 109.22 17.77 110.23 18.78 110.93 20 C 111.63 21.22 112 22.6 112 24 L 112 40 L 144 40 L 144 24 C 144 22.6 144.37 21.22 145.07 20 C 145.77 18.78 146.78 17.77 148 17.07 C 149.22 16.37 150.6 16 152 16 C 153.4 16 154.78 16.37 156 17.07 C 157.22 17.77 158.23 18.78 158.93 20 C 159.63 21.22 160 22.6 160 24 L 160 40 L 200 40 C 202.81 40 205.57 40.74 208 42.14 C 210.43 43.55 212.45 45.57 213.86 48 C 215.26 50.43 216 53.19 216 56 L 216 96 L 232 96 C 233.4 96 234.78 96.37 236 97.07 C 237.22 97.77 238.23 98.78 238.93 100 C 239.63 101.22 240 102.6 240 104 C 240 105.4 239.63 106.78 238.93 108 C 238.23 109.22 237.22 110.23 236 110.93 C 234.78 111.63 233.4 112 232 112 L 216 112 L 216 144 L 232 144 C 233.4 144 234.78 144.37 236 145.07 C 237.22 145.77 238.23 146.78 238.93 148 C 239.63 149.22 240 150.6 240 152 Z M 168 96 C 168 94.6 167.63 93.22 166.93 92 C 166.23 90.78 165.22 89.77 164 89.07 C 162.78 88.37 161.4 88 160 88 L 96 88 C 94.6 88 93.22 88.37 92 89.07 C 90.78 89.77 89.77 90.78 89.07 92 C 88.37 93.22 88 94.6 88 96 L 88 160 C 88 161.4 88.37 162.78 89.07 164 C 89.77 165.22 90.78 166.23 92 166.93 C 93.22 167.63 94.6 168 96 168 L 160 168 C 161.4 168 162.78 167.63 164 166.93 C 165.22 166.23 166.23 165.22 166.93 164 C 167.63 162.78 168 161.4 168 160 Z"/></svg>','Live stats','Processor, memory and disk use on the home screen, updated every second.']];
      var COMPARE = [
        ['Tweaks from the videos', 1, 1],
        ['All tweaks in one app', 0, 1],
        ['One-click undo for every tweak', 0, 1],
        ['See exactly what each tweak changes', 0, 1],
        ['Per-game boost', 0, 1],
        ['Startup manager, cleaner and app remover', 0, 1],
        ['Live processor, memory and disk stats', 0, 1]
      ];
      function pmFaq() {
        var stripe = !!PRODUCTS[0].buyUrl;
        return [
          ['How do I buy it?', stripe ? 'Press Buy and pay by card on the Stripe checkout page. Your key shows on screen right after you pay. It looks like DOYA-XXXXX-XXXXX-XXXXX-XXXXX.' : 'Press Buy and it opens the Discord. Buy a key there, and you get a key that looks like DOYA-XXXXX-XXXXX-XXXXX-XXXXX.'],
          ['Is it a one-time payment?', 'Yes. You pay once and the key does not run out.'],
          ['How do I use my key?', 'Install Doya Tweaks Ultimate, start it, paste your key and press Activate. The app remembers it, so you only do this once.'],
          ['Is it safe?', 'The app changes Windows settings, the same ones you could change by hand. It saves your old settings first, and it has a button that makes a Windows restore point before you start.'],
          ['Can I get banned for using it?', 'The app only changes Windows settings. It does not touch game files and does not run inside your games. We cannot speak for every anti-cheat, so check your game\'s rules if you are unsure.'],
          ['Windows shows a blue warning when I install it', 'That is Windows SmartScreen. It shows for new programs that are not signed with a paid certificate. Click More info, then Run anyway.'],
          ['Can I use my key on two PCs?', 'No. A key locks to the first PC it is activated on.'],
          ['I got a new PC. What now?', 'Ask in the Discord and an admin can move your key to the new PC.'],
          ['Can I undo the tweaks?', 'Yes. Switch a tweak off and the old value comes back, or press Undo everything.'],
          ['Does it work on my Windows?', 'It runs on Windows 10 and Windows 11.']
        ];
      }
      function buyNote(p) { if (p.service) return p.buyUrl ? 'Secure checkout by Stripe. You get a booking code to show in the Discord.' : 'Booking opens the Discord. We pick a time with you and you pay there.'; return p.buyUrl ? 'Secure checkout by Stripe. Your key shows on screen right after you pay.' : 'Buy opens the Discord. You get a key there, then paste it into the app.'; }
      function buyStep(p) { return p.buyUrl ? 'Press Buy and pay by card. Your key shows on screen right away.' : 'Press Buy. It opens the Discord, where you buy your key.'; }
      function findProduct(slug) { return PRODUCTS.filter(function (p) { return p.slug === slug; })[0]; }
      function buyLink(p) { return p.buyUrl || CONFIG.discordUrl || '#'; }
      function featHtml(list) {
        return list.map(function (f, i) { return '<div class="pm-feat reveal" style="--d:' + (i % 3 * 0.07) + 's"><span class="ic">' + f[0] + '</span><h3>' + esc(f[1]) + '</h3><p>' + esc(f[2]) + '</p></div>'; }).join('');
      }
      function faqHtml(list) {
        return '<div class="faq">' + list.map(function (f, i) {
          return '<div class="qa reveal" style="--d:' + (i * 0.05) + 's"><button type="button" class="q" aria-expanded="false"><span>' + esc(f[0]) + '</span><i aria-hidden="true"></i></button><div class="a"><div><p>' + esc(f[1]) + '</p></div></div></div>';
        }).join('') + '</div>';
      }
      function faqWire() {
        app.querySelectorAll('.qa').forEach(function (qa) {
          qa.querySelector('.q').addEventListener('click', function () {
            var open = !qa.classList.contains('open');
            app.querySelectorAll('.qa.open').forEach(function (o) { o.classList.remove('open'); o.querySelector('.q').setAttribute('aria-expanded', 'false'); });
            qa.classList.toggle('open', open); qa.querySelector('.q').setAttribute('aria-expanded', String(open));
          });
        });
      }
      function shotsOf(p) { return (p.shots || []).filter(Boolean).map(asset); }

      /* ---- one product card (paid or free) ---- */
      function cardHtml(item, i) {
        if (item.price) {
          var sh = item.box ? asset(item.box) : shotsOf(item)[0];
          return '<a class="pc ' + (item === PRODUCTS[0] ? 'main' : 'paid') + (i === 1 ? ' left' : '') + ' reveal" href="#/' + esc(item.slug) + '" style="--d:' + (i * 0.07) + 's" data-kind="paid">' +
            (item === PRODUCTS[0] ? '<span class="flag">' + esc(item.flag || 'Best product') + '</span>' : '') +
            '<div class="media' + (item.box ? ' boxed' : '') + '">' + (sh ? '<img class="shot" src="' + esc(sh) + '" alt="' + esc(item.title) + '" draggable="false">' : artHtml(item.title)) + '</div>' +
            '<h3>' + esc(item.name || item.title) + '</h3>' + (item.claim ? '<div class="claim sm"><span>' + RES_ICONS.fps + '</span>' + esc(item.claim) + '</div>' : '') + '<p>' + esc(item.blurb) + '</p>' +
            '<div class="chips">' + (item.tags || []).map(function (g) { return '<span>' + esc(g) + '</span>'; }).join('') + '</div>' +
            '<div class="cost">' + esc(item.price) + '</div>' +
            '<span class="btn primary">' + (item.soon ? 'Coming soon' : 'View details') + ARROW + '</span></a>';
        }
        return '<a class="pc cy reveal" href="#/' + esc(item.slug) + '" style="--d:' + (i * 0.07) + 's" data-kind="free" data-vid="' + (vid(item.videoUrl) || '') + '">' +
          '<div class="media">' + artHtml(item.title) + '<img alt="" draggable="false"></div>' +
          '<h3>' + esc(item.title) + '</h3><p>' + esc(item.blurb) + '</p>' +
          '<div class="chips">' + (item.tags || []).slice(0, 3).map(function (g) { return '<span>' + esc(g) + '</span>'; }).join('') + '</div>' +
          '<div class="cost">Free</div>' +
          '<span class="btn">View details' + ARROW + '</span></a>';
      }

      /* ---- after paying: show the buyer their key ---- */
      function thanks(sessionId) {
        document.title = 'Thank you — Doya Tweaks';
        var p = PRODUCTS[0], tries = 0;
        app.innerHTML =
          '<section class="pm wrap"><div class="ty">' +
            '<div class="tag rise"><i></i>Thank you</div>' +
            '<h1 aria-label="You are in"><span aria-hidden="true">' + splitTitle('You are in', 2) + '</span></h1>' +
            '<p class="lede rise" style="--d:.4s" id="ty-lede">Getting your key. This takes a few seconds.</p>' +
            '<div class="ty-key rise" style="--d:.5s"><span id="ty-key" class="wait">· · · · ·</span><button type="button" class="btn primary sm" id="ty-copy" hidden>Copy</button></div>' +
            '<div class="pm-steps" id="ty-book" style="margin-top:28px" hidden>' +
              '<div class="pm-step"><h3>Copy your code</h3><p>This code proves you paid. This page shows it again any time you open this link.</p></div>' +
              '<div class="pm-step"><h3>Open the Discord</h3><p>Join the Discord and open a ticket or message an admin.</p>' +
                '<a class="btn sm" style="margin-top:14px" target="_blank" rel="noopener" href="' + esc(CONFIG.discordUrl || '#') + '">Open the Discord</a></div>' +
              '<div class="pm-step"><h3>Show your code</h3><p>Send the code to an admin. We check it and pick a time for your session with you.</p></div>' +
            '</div>' +
            '<div class="pm-steps" id="ty-app" style="margin-top:28px">' +
              '<div class="pm-step"><h3>Save your key</h3><p>Copy it somewhere safe. This page shows it again any time you open this link.</p></div>' +
              '<div class="pm-step" id="ty-install"><h3>Install the app</h3><p>' + (p.paused ? 'The installer is being updated. Keep your key safe; the download will be on this page soon.' : p.downloadUrl ? 'Download the installer and run it.' : 'Get the installer in the Discord and run it.') + '</p>' +
                (p.paused ? '' : '<a class="btn sm" style="margin-top:14px" target="_blank" rel="noopener" href="' + esc(p.downloadUrl || CONFIG.discordUrl || '#') + '">' + (p.downloadUrl ? 'Download the installer' : 'Open the Discord') + '</a>') + '</div>' +
              '<div class="pm-step"><h3>Paste your key</h3><p id="ty-paste">Start Doya Tweaks Ultimate, paste the key and press Activate.</p></div>' +
            '</div>' +
            '<a class="rv-ty" id="ty-review" href="#/reviews" hidden><span><b>Tried it? Write a review</b><small>Your key proves you bought it. It is never shown.</small></span>' + ARROW + '</a>' +
            '<div class="rate-box wide" id="ty-rate" hidden><div><b>How is Doya Tweaks Ultimate?</b><small>Come back to this page once you have tried it and leave a rating.</small></div><div class="rate-pick" id="ty-pick"></div></div>' +
          '</div></section>';
        var box = $('ty-key'), lede = $('ty-lede'), copy = $('ty-copy');
        function show(key) {
          box.textContent = key; box.classList.remove('wait'); copy.hidden = false;
          $('ty-review').hidden = false;
          $('ty-review').onclick = function () { try { sessionStorage.setItem('doya_review_key', key); } catch (e) {} };
          try { localStorage.setItem('doya_key_' + sessionId, key); } catch (e) {}
          if (/^BOOK-/.test(key)) {
            // a Personal Optimization booking: a code to show in the Discord, not an app key
            document.title = 'Booking confirmed — Doya Tweaks';
            lede.textContent = 'Your payment went through. This is your booking code for Personal Optimization.';
            $('ty-app').hidden = true; $('ty-book').hidden = false;
            return burst(box);
          }
          lede.textContent = 'Your payment went through. This is your lifetime key.';
          var other = PRODUCTS.filter(function (x) { return x.keyPrefix && key.indexOf(x.keyPrefix) === 0; })[0];
          if (other) {
            // a key for another app (Potato Graphics): show that app's download and name, and no Ultimate rating
            $('ty-install').innerHTML = '<h3>Install the app</h3><p>' + (other.downloadUrl ? 'Download the installer and run it.' : 'Get the installer in the Discord and run it.') + '</p>' +
              '<a class="btn sm" style="margin-top:14px" target="_blank" rel="noopener" href="' + esc(other.downloadUrl || CONFIG.discordUrl || '#') + '">' + (other.downloadUrl ? 'Download the installer' : 'Open the Discord') + '</a>';
            $('ty-paste').textContent = 'Start ' + other.appName + ', paste the key and press Activate.';
            return burst(box);
          }
          $('ty-rate').hidden = false;
          ratePicker($('ty-pick'), 'doya_rate_app_' + sessionId, function () { return { session_id: sessionId }; });
          burst(box);
        }
        function fail(msg) { box.textContent = 'No key yet'; lede.textContent = msg; }
        copy.addEventListener('click', function () {
          if (navigator.clipboard) navigator.clipboard.writeText(box.textContent).then(function () { toast('Key copied'); }, function () { toast('Could not copy. Select the key and copy it by hand.'); });
          else toast('Select the key and copy it by hand.');
        });
        function ask() {
          fetch(CONFIG.keyServer.replace(/\/$/, '') + '/claim?session_id=' + encodeURIComponent(sessionId), { cache: 'no-store' })
            .then(function (r) { return r.json(); })
            .then(function (d) {
              if (d && d.ok && d.key) return show(d.key);
              var e = d && d.error;
              if ((e === 'unpaid' || e === 'stripe') && ++tries < 8) { lede.textContent = 'Waiting for your payment to finish.'; return setTimeout(ask, 3000); }
              fail(e === 'unpaid' ? 'Your payment has not finished yet. Reload this page in a minute.' : 'We could not find a key for this order. Ask in the Discord and show your Stripe receipt.');
            })
            .catch(function () { if (++tries < 4) return setTimeout(ask, 3000); fail('Could not reach the key server. Check your internet and reload this page.'); });
        }
        var saved = null; try { saved = localStorage.getItem('doya_key_' + sessionId); } catch (e) {}
        if (saved) show(saved); else ask();
      }

      /* ---- ratings: real ones only, read from the key server ---- */
      var STAR_PATH = 'M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.5 9.5l6.6-.9z', RATINGS = null;
      function starRow() { return [1, 2, 3, 4, 5].map(function () { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + STAR_PATH + '"/></svg>'; }).join(''); }
      // five stars, filled up to the average (4.5 fills four and a half)
      function starsHtml(avg) { return '<span class="stars" role="img" aria-label="' + avg + ' out of 5"><span class="st-bg">' + starRow() + '</span><span class="st-fg" style="width:' + Math.max(0, Math.min(100, avg / 5 * 100)) + '%">' + starRow() + '</span></span>'; }
      function ratingLine(r, word) { return starsHtml(r.average) + '<b>' + r.average.toFixed(1) + '</b><span>from ' + r.count.toLocaleString('en-US') + ' ' + word + (r.count === 1 ? '' : 's') + '</span>'; }
      function withRatings(done, fresh) {
        if (RATINGS && !fresh) return done(RATINGS);
        fetch(CONFIG.keyServer.replace(/\/$/, '') + '/ratings', { cache: fresh ? 'no-store' : 'default' }).then(function (r) { return r.json(); })
          .then(function (d) { if (d && d.ok && d.all) { RATINGS = d; done(d); } }).catch(function () {});
      }
      // five clickable stars; send(stars) posts the rating and returns the new totals
      function ratePicker(box, saveKey, fields, after) {
        var mine = 0; try { mine = +localStorage.getItem(saveKey) || 0; } catch (e) {}
        box.innerHTML = [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" data-n="' + n + '" aria-label="' + n + ' star' + (n > 1 ? 's' : '') + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + STAR_PATH + '"/></svg></button>'; }).join('');
        var btns = box.querySelectorAll('button');
        function paint(n) { btns.forEach(function (b) { b.classList.toggle('on', +b.dataset.n <= n); }); }
        paint(mine);
        box.addEventListener('pointerleave', function () { paint(mine); });
        btns.forEach(function (b) {
          b.addEventListener('pointerenter', function () { paint(+b.dataset.n); });
          b.addEventListener('click', function () {
            var n = +b.dataset.n, body = new URLSearchParams(fields());
            if (!body.toString()) { paint(mine); return; }     // not allowed to rate yet
            if (n > 3) { closeWhy(); return send(n, body); }
            askWhy(n);                                          // 3 stars or less: say what went wrong first
          });
        });

        var host = box.closest('.rate-box') || box, why = null, picked = 0;
        function closeWhy() { if (why) { why.remove(); why = null; } picked = 0; }
        function askWhy(n) {
          picked = n;
          if (!why) {
            why = document.createElement('form');
            why.className = 'rate-why';
            why.innerHTML = '<label for="why-' + saveKey + '"><b>What went wrong?</b><small>A rating of 3 stars or less needs a short reason. Only Doya sees it.</small></label>' +
              '<textarea id="why-' + saveKey + '" maxlength="300" rows="3" placeholder="For example: my FPS did not change, or it broke something"></textarea>' +
              '<div class="rate-why-row"><small class="rate-why-n">0 / 300</small><button type="button" class="btn sm" data-x>Cancel</button><button type="submit" class="btn primary sm">Send rating</button></div>';
            host.insertAdjacentElement('afterend', why);
            var ta = why.querySelector('textarea'), count = why.querySelector('.rate-why-n');
            ta.addEventListener('input', function () { count.textContent = ta.value.length + ' / 300'; });
            why.querySelector('[data-x]').addEventListener('click', function () { closeWhy(); paint(mine); });
            why.addEventListener('submit', function (e) {
              e.preventDefault();
              var text = ta.value.replace(/\s+/g, ' ').trim();
              if (text.length < 10) { toast('Write a few words about what went wrong (at least 10 letters)'); ta.focus(); return; }
              var body = new URLSearchParams(fields());
              if (!body.toString()) return;
              body.set('reason', text);
              send(picked, body);
            });
          }
          paint(n);
          why.querySelector('textarea').focus();
        }
        box.addEventListener('pointerleave', function () { if (picked) paint(picked); });

        function send(n, body) {
          body.set('stars', n);
          fetch(CONFIG.keyServer.replace(/\/$/, '') + '/rate', { method: 'POST', body: body }).then(function (r) { return r.json(); }).then(function (d) {
            if (d && d.error === 'reason') { askWhy(n); return toast('Please write what went wrong first'); }
            if (!d || !d.ok) return toast('Could not save your rating. Try again later.');
            mine = n; closeWhy(); paint(n); RATINGS = d; try { localStorage.setItem(saveKey, n); } catch (e) {}
            toast('Thanks for rating'); if (after) after(d);
          }).catch(function () { toast('Could not reach the server. Try again later.'); });
        }
      }

      /* ---- one before/after card, built from your own numbers in RESULTS ---- */
      var RES_ICONS = { fps: '<svg width="22" height="22" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M 240 152 L 240 176 C 240 178.81 239.26 181.57 237.86 184 C 236.45 186.43 234.43 188.45 232 189.86 C 229.57 191.26 226.81 192 224 192 L 115.93 192 C 115.34 192 114.76 191.87 114.23 191.62 C 113.69 191.37 113.22 191.01 112.85 190.55 C 112.47 190.1 112.2 189.57 112.05 189 C 111.91 188.43 111.89 187.83 112 187.25 C 112.11 186.67 112.34 186.13 112.69 185.65 L 174.27 101 C 175.12 99.88 175.66 98.56 175.85 97.16 C 176.04 95.77 175.86 94.35 175.35 93.05 C 174.83 91.74 173.99 90.59 172.9 89.7 C 172.05 89.04 171.08 88.56 170.05 88.29 C 169.01 88.01 167.93 87.95 166.87 88.1 C 165.81 88.25 164.79 88.61 163.88 89.16 C 162.96 89.71 162.16 90.44 161.53 91.31 L 89.53 190.37 C 89.15 190.88 88.66 191.3 88.09 191.58 C 87.52 191.87 86.89 192.01 86.25 192 L 32 192 C 29.19 192 26.43 191.26 24 189.86 C 21.57 188.45 19.55 186.43 18.14 184 C 16.74 181.57 16 178.81 16 176 L 16 153.13 C 16 151.34 16 149.56 16.13 147.8 C 16.16 147.12 16.37 146.46 16.73 145.88 C 17.09 145.31 17.59 144.83 18.19 144.5 C 18.78 144.17 19.45 144 20.13 144 L 48 144 C 49.1 144 50.18 143.78 51.19 143.34 C 52.2 142.91 53.1 142.27 53.85 141.47 C 54.6 140.67 55.18 139.73 55.55 138.69 C 55.92 137.66 56.07 136.56 56 135.47 C 55.88 134.11 55.42 132.79 54.67 131.65 C 53.91 130.51 52.88 129.58 51.66 128.94 C 50.45 128.3 49.1 127.98 47.73 128 L 23.92 128 C 23.31 128 22.71 127.86 22.16 127.59 C 21.61 127.32 21.13 126.93 20.76 126.45 C 20.39 125.97 20.13 125.4 20.01 124.81 C 19.88 124.21 19.9 123.59 20.05 123 C 32.05 79.16 69.71 45.87 115.57 40.72 C 116.13 40.66 116.7 40.72 117.23 40.89 C 117.77 41.07 118.26 41.35 118.68 41.73 C 119.1 42.11 119.43 42.57 119.66 43.08 C 119.89 43.6 120 44.16 120 44.72 L 120 72 C 120 73.1 120.22 74.18 120.66 75.19 C 121.09 76.2 121.73 77.1 122.53 77.85 C 123.33 78.6 124.27 79.18 125.31 79.55 C 126.34 79.92 127.44 80.07 128.53 80 C 129.89 79.88 131.21 79.42 132.35 78.67 C 133.49 77.91 134.42 76.88 135.06 75.66 C 135.7 74.45 136.02 73.1 136 71.73 L 136 44.67 C 136 44.11 136.11 43.55 136.34 43.03 C 136.57 42.52 136.9 42.06 137.32 41.68 C 137.74 41.3 138.23 41.02 138.77 40.84 C 139.3 40.67 139.87 40.61 140.43 40.67 C 155.29 42.34 169.67 46.97 182.72 54.28 C 195.77 61.59 207.23 71.43 216.42 83.23 C 225.61 95.04 232.34 108.56 236.23 123 C 236.38 123.59 236.4 124.21 236.27 124.81 C 236.15 125.41 235.89 125.97 235.52 126.45 C 235.14 126.94 234.66 127.33 234.11 127.59 C 233.56 127.86 232.96 128 232.35 128 L 208.27 128 C 206.9 127.98 205.55 128.31 204.34 128.95 C 203.13 129.58 202.1 130.52 201.35 131.66 C 200.59 132.8 200.14 134.11 200.02 135.47 C 199.95 136.56 200.1 137.66 200.47 138.69 C 200.84 139.73 201.42 140.67 202.17 141.47 C 202.92 142.27 203.82 142.91 204.83 143.34 C 205.84 143.78 206.92 144 208.02 144 L 235.94 144 C 236.63 144 237.3 144.18 237.9 144.51 C 238.5 144.85 239 145.33 239.36 145.92 C 239.72 146.51 239.92 147.17 239.94 147.86 C 240 149.23 240 150.61 240 152 Z"/></svg>', ping: '<svg width="22" height="22" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M 244.35 92.8 L 140.35 218.23 C 138.85 220.05 136.96 221.5 134.82 222.5 C 132.69 223.5 130.36 224.01 128 224 L 128 224 C 125.65 224.01 123.33 223.49 121.2 222.49 C 119.07 221.5 117.19 220.04 115.69 218.23 L 11.65 92.8 C 10.28 91.16 9.26 89.27 8.65 87.22 C 8.04 85.18 7.86 83.03 8.11 80.91 C 8.36 78.79 9.04 76.73 10.1 74.88 C 11.16 73.02 12.58 71.4 14.28 70.1 C 30.51 57.75 48.66 48.15 68 41.67 C 87.34 35.19 107.61 31.92 128 32 C 148.39 31.92 168.66 35.19 188 41.67 C 207.34 48.15 225.49 57.75 241.72 70.1 C 243.42 71.4 244.84 73.02 245.9 74.88 C 246.96 76.73 247.64 78.79 247.89 80.91 C 248.14 83.03 247.96 85.18 247.35 87.22 C 246.74 89.27 245.72 91.16 244.35 92.8 Z"/></svg>', input: '<svg width="22" height="22" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M 144 16 L 112 16 C 100.77 16.01 89.74 18.98 80.01 24.6 C 70.29 30.21 62.21 38.29 56.6 48.01 C 50.98 57.74 48.01 68.77 48 80 L 48 176 C 48.01 187.23 50.98 198.26 56.6 207.99 C 62.21 217.71 70.29 225.79 80.01 231.4 C 89.74 237.02 100.77 239.99 112 240 L 144 240 C 155.23 239.99 166.26 237.02 175.99 231.4 C 185.71 225.79 193.79 217.71 199.4 207.99 C 205.02 198.26 207.99 187.23 208 176 L 208 80 C 207.99 68.77 205.02 57.74 199.4 48.01 C 193.79 38.29 185.71 30.21 175.99 24.6 C 166.26 18.98 155.23 16.01 144 16 Z M 136 112 C 136 113.4 135.63 114.78 134.93 116 C 134.23 117.22 133.22 118.23 132 118.93 C 130.78 119.63 129.4 120 128 120 C 126.6 120 125.22 119.63 124 118.93 C 122.78 118.23 121.77 117.22 121.07 116 C 120.37 114.78 120 113.4 120 112 L 120 64 C 120 62.6 120.37 61.22 121.07 60 C 121.77 58.78 122.78 57.77 124 57.07 C 125.22 56.37 126.6 56 128 56 C 129.4 56 130.78 56.37 132 57.07 C 133.22 57.77 134.23 58.78 134.93 60 C 135.63 61.22 136 62.6 136 64 Z"/></svg>' };
      function resultHtml(r, i) {
        var before = parseFloat(r.before), after = parseFloat(r.after), unit = r.unit || '';
        // a percentage only when both values are exact numbers (not a range like 200-300)
        var exact = /^\d+(\.\d+)?$/, pct = exact.test(r.before) && exact.test(r.after) && before > 0 ? Math.round((after - before) / before * 100) : null;
        var kind = /ping/i.test(r.label) ? 'ping' : /input|latenc|delay/i.test(r.label) ? 'input' : 'fps';
        return '<div class="res reveal" style="--d:' + (i * 0.08) + 's">' +
          '<span class="ic">' + RES_ICONS[kind] + '</span><h3>' + esc(r.label) + '</h3>' +
          '<div class="ba"><span><small>Before</small><b>' + esc(r.before) + esc(unit) + '</b></span><span class="aft"><small>After</small><b>' + esc(r.after) + esc(unit) + '</b></span></div>' +
          (pct === null ? '' : '<em>' + (pct > 0 ? '+' : '') + pct + '%</em>') +
          (r.note ? '<p>' + esc(r.note) + '</p>' : '') + '</div>';
      }

      /* ---- the big before/after panel for your first result ---- */
      function mid(v) { var n = String(v).match(/\d+(\.\d+)?/g); if (!n) return 0; return n.length > 1 ? (parseFloat(n[0]) + parseFloat(n[1])) / 2 : parseFloat(n[0]); }
      function fpsPanel(r) {
        var unit = (r.unit || '').trim(), b = mid(r.before), a = mid(r.after), lower = a < b;
        var kind = /ping/i.test(r.label) ? 'ping' : /input|latenc|delay/i.test(r.label) ? 'input' : 'fps';
        var exact = /^\d+(\.\d+)?$/, pct = exact.test(r.before) && exact.test(r.after) && b > 0 ? Math.round((a - b) / b * 100) : null;
        var share = Math.max(8, Math.min(92, (lower ? a / b : b / a) * 100));
        return '<div class="fp">' +
          '<div class="fp-head"><span class="ic">' + RES_ICONS[kind] + '</span><div><h3>' + esc(r.label) + '</h3><small>Measured on our own PC</small></div>' +
            (pct !== null ? '<em class="fp-pct">' + (pct > 0 ? '+' : '') + pct + '%</em>' : '') + '</div>' +
          '<div class="fp-nums"><div><small>Without</small><b>' + esc(r.before) + '</b><span>' + esc(unit) + '</span></div><i>' + ARROW + '</i><div class="hot"><small>With tweaks</small><b>' + esc(r.after) + '</b><span>' + esc(unit) + '</span></div></div>' +
          (lower
            ? '<div class="fp-bar low"><span style="width:' + share.toFixed(0) + '%">' + esc(r.after) + ' ' + esc(unit) + '</span><u>' + (b - a) + ' ' + esc(unit) + ' less</u></div>'
            : '<div class="fp-bar"><span style="width:' + share.toFixed(0) + '%">' + esc(r.before) + '</span><u>' + esc(r.after) + '</u></div>') +
          (r.note ? '<p>' + esc(r.note) + '</p>' : '') +
        '</div>';
      }

      /* ---- the home page ---- */
      function landing() {
        document.title = 'Doya Tweaks — Tune your PC for gaming';
        var main = PRODUCTS[0], shots = shotsOf(main), vids = TWEAKS.filter(function (t) { return vid(t.videoUrl); }).slice(0, 3);
        app.innerHTML =
          '<section class="pm wrap">' +
            '<div class="pm-hero">' +
              '<div class="tag rise"><i></i>Built for more FPS</div>' +
              '<h1 aria-label="Tune Your PC For Gaming"><span aria-hidden="true">' + splitTitle('Tune Your PC For Gaming', 1, 3) + '</span></h1>' +
              '<p class="lede rise" style="--d:.4s">More FPS, lower input delay and a cleaner Windows, built for competitive play.</p>' +
              '<div class="pm-cta rise" style="--d:.52s"><a class="btn primary lg" href="#/products">View products</a><a class="btn lg" href="#/free">Try for free' + ARROW + '</a></div>' +
              '<div class="rated" id="rated" hidden></div>' +
              '<a class="proof" id="proof" target="_blank" rel="noopener" hidden><span class="mark"><b>D</b><img class="logo-img" alt="" draggable="false"></span>' + DISCORD + '<span><b id="dc-n"></b> members in the Discord</span><span class="live"><i></i><span id="dc-on"></span> online</span></a>' +
            '</div>' +
            (shots[0] ? '<div class="lp-shot"><img src="' + esc(shots[0]) + '" alt="The Doya Tweaks Ultimate app, Home screen" draggable="false"></div>' : '') +

            '<div class="lp-num reveal">01</div><h2 class="pm-h2 reveal" style="margin-top:6px">What changes</h2>' +
            '<p class="pm-sub reveal">What Doya Tweaks Ultimate does for your PC.</p>' +
            (RESULTS.length ? '<div class="fp-row reveal">' + RESULTS.slice(0, 2).map(fpsPanel).join('') + '</div>' : '') +
            '<div class="also reveal"><small>Also inside</small>' + '<span><svg width="16" height="16" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M 144 16 L 112 16 C 100.77 16.01 89.74 18.98 80.01 24.6 C 70.29 30.21 62.21 38.29 56.6 48.01 C 50.98 57.74 48.01 68.77 48 80 L 48 176 C 48.01 187.23 50.98 198.26 56.6 207.99 C 62.21 217.71 70.29 225.79 80.01 231.4 C 89.74 237.02 100.77 239.99 112 240 L 144 240 C 155.23 239.99 166.26 237.02 175.99 231.4 C 185.71 225.79 193.79 217.71 199.4 207.99 C 205.02 198.26 207.99 187.23 208 176 L 208 80 C 207.99 68.77 205.02 57.74 199.4 48.01 C 193.79 38.29 185.71 30.21 175.99 24.6 C 166.26 18.98 155.23 16.01 144 16 Z M 136 112 C 136 113.4 135.63 114.78 134.93 116 C 134.23 117.22 133.22 118.23 132 118.93 C 130.78 119.63 129.4 120 128 120 C 126.6 120 125.22 119.63 124 118.93 C 122.78 118.23 121.77 117.22 121.07 116 C 120.37 114.78 120 113.4 120 112 L 120 64 C 120 62.6 120.37 61.22 121.07 60 C 121.77 58.78 122.78 57.77 124 57.07 C 125.22 56.37 126.6 56 128 56 C 129.4 56 130.78 56.37 132 57.07 C 133.22 57.77 134.23 58.78 134.93 60 C 135.63 61.22 136 62.6 136 64 Z"/></svg>1:1 Mouse Aim Tweak</span><span><svg width="16" height="16" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M 213.85 125.46 L 101.85 245.46 C 100.9 246.47 99.71 247.22 98.39 247.63 C 97.07 248.04 95.66 248.1 94.31 247.81 C 92.96 247.51 91.7 246.87 90.67 245.95 C 89.64 245.02 88.87 243.85 88.43 242.54 C 87.99 241.22 87.9 239.82 88.16 238.46 L 102.82 165.13 L 45.19 143.49 C 43.95 143.03 42.85 142.26 41.98 141.27 C 41.11 140.28 40.49 139.08 40.2 137.8 C 39.9 136.51 39.93 135.17 40.27 133.89 C 40.62 132.62 41.28 131.45 42.19 130.49 L 154.19 10.49 C 155.14 9.48 156.33 8.73 157.65 8.32 C 158.97 7.91 160.38 7.85 161.73 8.14 C 163.08 8.44 164.34 9.08 165.37 10 C 166.4 10.93 167.17 12.1 167.61 13.41 C 168.05 14.73 168.14 16.13 167.88 17.49 L 153.18 90.9 L 210.81 112.51 C 212.04 112.98 213.13 113.74 214 114.73 C 214.86 115.72 215.47 116.9 215.77 118.18 C 216.06 119.46 216.04 120.8 215.7 122.07 C 215.36 123.34 214.71 124.5 213.81 125.46 Z"/></svg>Hidden Ultimate Power Plan</span><span><svg width="16" height="16" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M 104 104 L 152 104 L 152 152 L 104 152 Z M 240 152 C 240 153.4 239.63 154.78 238.93 156 C 238.23 157.22 237.22 158.23 236 158.93 C 234.78 159.63 233.4 160 232 160 L 216 160 L 216 200 C 216 202.81 215.26 205.57 213.86 208 C 212.45 210.43 210.43 212.45 208 213.86 C 205.57 215.26 202.81 216 200 216 L 160 216 L 160 232 C 160 233.4 159.63 234.78 158.93 236 C 158.23 237.22 157.22 238.23 156 238.93 C 154.78 239.63 153.4 240 152 240 C 150.6 240 149.22 239.63 148 238.93 C 146.78 238.23 145.77 237.22 145.07 236 C 144.37 234.78 144 233.4 144 232 L 144 216 L 112 216 L 112 232 C 112 233.4 111.63 234.78 110.93 236 C 110.23 237.22 109.22 238.23 108 238.93 C 106.78 239.63 105.4 240 104 240 C 102.6 240 101.22 239.63 100 238.93 C 98.78 238.23 97.77 237.22 97.07 236 C 96.37 234.78 96 233.4 96 232 L 96 216 L 56 216 C 53.19 216 50.43 215.26 48 213.86 C 45.57 212.45 43.55 210.43 42.14 208 C 40.74 205.57 40 202.81 40 200 L 40 160 L 24 160 C 22.6 160 21.22 159.63 20 158.93 C 18.78 158.23 17.77 157.22 17.07 156 C 16.37 154.78 16 153.4 16 152 C 16 150.6 16.37 149.22 17.07 148 C 17.77 146.78 18.78 145.77 20 145.07 C 21.22 144.37 22.6 144 24 144 L 40 144 L 40 112 L 24 112 C 22.6 112 21.22 111.63 20 110.93 C 18.78 110.23 17.77 109.22 17.07 108 C 16.37 106.78 16 105.4 16 104 C 16 102.6 16.37 101.22 17.07 100 C 17.77 98.78 18.78 97.77 20 97.07 C 21.22 96.37 22.6 96 24 96 L 40 96 L 40 56 C 40 53.19 40.74 50.43 42.14 48 C 43.55 45.57 45.57 43.55 48 42.14 C 50.43 40.74 53.19 40 56 40 L 96 40 L 96 24 C 96 22.6 96.37 21.22 97.07 20 C 97.77 18.78 98.78 17.77 100 17.07 C 101.22 16.37 102.6 16 104 16 C 105.4 16 106.78 16.37 108 17.07 C 109.22 17.77 110.23 18.78 110.93 20 C 111.63 21.22 112 22.6 112 24 L 112 40 L 144 40 L 144 24 C 144 22.6 144.37 21.22 145.07 20 C 145.77 18.78 146.78 17.77 148 17.07 C 149.22 16.37 150.6 16 152 16 C 153.4 16 154.78 16.37 156 17.07 C 157.22 17.77 158.23 18.78 158.93 20 C 159.63 21.22 160 22.6 160 24 L 160 40 L 200 40 C 202.81 40 205.57 40.74 208 42.14 C 210.43 43.55 212.45 45.57 213.86 48 C 215.26 50.43 216 53.19 216 56 L 216 96 L 232 96 C 233.4 96 234.78 96.37 236 97.07 C 237.22 97.77 238.23 98.78 238.93 100 C 239.63 101.22 240 102.6 240 104 C 240 105.4 239.63 106.78 238.93 108 C 238.23 109.22 237.22 110.23 236 110.93 C 234.78 111.63 233.4 112 232 112 L 216 112 L 216 144 L 232 144 C 233.4 144 234.78 144.37 236 145.07 C 237.22 145.77 238.23 146.78 238.93 148 C 239.63 149.22 240 150.6 240 152 Z M 168 96 C 168 94.6 167.63 93.22 166.93 92 C 166.23 90.78 165.22 89.77 164 89.07 C 162.78 88.37 161.4 88 160 88 L 96 88 C 94.6 88 93.22 88.37 92 89.07 C 90.78 89.77 89.77 90.78 89.07 92 C 88.37 93.22 88 94.6 88 96 L 88 160 C 88 161.4 88.37 162.78 89.07 164 C 89.77 165.22 90.78 166.23 92 166.93 C 93.22 167.63 94.6 168 96 168 L 160 168 C 161.4 168 162.78 167.63 164 166.93 C 165.22 166.23 166.23 165.22 166.93 164 C 167.63 162.78 168 161.4 168 160 Z"/></svg>GPU Scheduling Tweaks</span><span><svg width="16" height="16" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M 244.35 92.8 L 140.35 218.23 C 138.85 220.05 136.96 221.5 134.82 222.5 C 132.69 223.5 130.36 224.01 128 224 L 128 224 C 125.65 224.01 123.33 223.49 121.2 222.49 C 119.07 221.5 117.19 220.04 115.69 218.23 L 11.65 92.8 C 10.28 91.16 9.26 89.27 8.65 87.22 C 8.04 85.18 7.86 83.03 8.11 80.91 C 8.36 78.79 9.04 76.73 10.1 74.88 C 11.16 73.02 12.58 71.4 14.28 70.1 C 30.51 57.75 48.66 48.15 68 41.67 C 87.34 35.19 107.61 31.92 128 32 C 148.39 31.92 168.66 35.19 188 41.67 C 207.34 48.15 225.49 57.75 241.72 70.1 C 243.42 71.4 244.84 73.02 245.9 74.88 C 246.96 76.73 247.64 78.79 247.89 80.91 C 248.14 83.03 247.96 85.18 247.35 87.22 C 246.74 89.27 245.72 91.16 244.35 92.8 Z"/></svg>Network Latency Tweaks</span><span><svg width="16" height="16" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M 232 120 L 223.66 120 C 222.39 105.02 217.62 90.54 209.73 77.73 C 201.85 64.93 191.07 54.15 178.27 46.27 C 165.46 38.38 150.98 33.61 136 32.34 L 136 24 C 136 22.6 135.63 21.22 134.93 20 C 134.23 18.78 133.22 17.77 132 17.07 C 130.78 16.37 129.4 16 128 16 C 126.6 16 125.22 16.37 124 17.07 C 122.78 17.77 121.77 18.78 121.07 20 C 120.37 21.22 120 22.6 120 24 L 120 32.34 C 105.02 33.61 90.54 38.38 77.73 46.27 C 64.93 54.15 54.15 64.93 46.27 77.73 C 38.38 90.54 33.61 105.02 32.34 120 L 24 120 C 22.6 120 21.22 120.37 20 121.07 C 18.78 121.77 17.77 122.78 17.07 124 C 16.37 125.22 16 126.6 16 128 C 16 129.4 16.37 130.78 17.07 132 C 17.77 133.22 18.78 134.23 20 134.93 C 21.22 135.63 22.6 136 24 136 L 32.34 136 C 33.61 150.98 38.38 165.46 46.27 178.27 C 54.15 191.07 64.93 201.85 77.73 209.73 C 90.54 217.62 105.02 222.39 120 223.66 L 120 232 C 120 233.4 120.37 234.78 121.07 236 C 121.77 237.22 122.78 238.23 124 238.93 C 125.22 239.63 126.6 240 128 240 C 129.4 240 130.78 239.63 132 238.93 C 133.22 238.23 134.23 237.22 134.93 236 C 135.63 234.78 136 233.4 136 232 L 136 223.66 C 150.98 222.39 165.46 217.62 178.27 209.73 C 191.07 201.85 201.85 191.07 209.73 178.27 C 217.62 165.46 222.39 150.98 223.66 136 L 232 136 C 233.4 136 234.78 135.63 236 134.93 C 237.22 134.23 238.23 133.22 238.93 132 C 239.63 130.78 240 129.4 240 128 C 240 126.6 239.63 125.22 238.93 124 C 238.23 122.78 237.22 121.77 236 121.07 C 234.78 120.37 233.4 120 232 120 Z M 200 136 L 207.6 136 C 206.36 148.17 202.35 159.89 195.88 170.27 C 189.41 180.65 180.65 189.41 170.27 195.88 C 159.89 202.35 148.17 206.36 136 207.6 L 136 200 C 136 198.6 135.63 197.22 134.93 196 C 134.23 194.78 133.22 193.77 132 193.07 C 130.78 192.37 129.4 192 128 192 C 126.6 192 125.22 192.37 124 193.07 C 122.78 193.77 121.77 194.78 121.07 196 C 120.37 197.22 120 198.6 120 200 L 120 207.6 C 107.83 206.36 96.11 202.35 85.73 195.88 C 75.35 189.41 66.59 180.65 60.12 170.27 C 53.65 159.89 49.64 148.17 48.4 136 L 56 136 C 57.4 136 58.78 135.63 60 134.93 C 61.22 134.23 62.23 133.22 62.93 132 C 63.63 130.78 64 129.4 64 128 C 64 126.6 63.63 125.22 62.93 124 C 62.23 122.78 61.22 121.77 60 121.07 C 58.78 120.37 57.4 120 56 120 L 48.4 120 C 49.64 107.83 53.65 96.11 60.12 85.73 C 66.59 75.35 75.35 66.59 85.73 60.12 C 96.11 53.65 107.83 49.64 120 48.4 L 120 56 C 120 57.4 120.37 58.78 121.07 60 C 121.77 61.22 122.78 62.23 124 62.93 C 125.22 63.63 126.6 64 128 64 C 129.4 64 130.78 63.63 132 62.93 C 133.22 62.23 134.23 61.22 134.93 60 C 135.63 58.78 136 57.4 136 56 L 136 48.4 C 148.17 49.64 159.89 53.65 170.27 60.12 C 180.65 66.59 189.41 75.35 195.88 85.73 C 202.35 96.11 206.36 107.83 207.6 120 L 200 120 C 198.6 120 197.22 120.37 196 121.07 C 194.78 121.77 193.77 122.78 193.07 124 C 192.37 125.22 192 126.6 192 128 C 192 129.4 192.37 130.78 193.07 132 C 193.77 133.22 194.78 134.23 196 134.93 C 197.22 135.63 198.6 136 200 136 Z M 168 128 C 168 135.02 166.15 141.92 162.64 148 C 159.13 154.08 154.08 159.13 148 162.64 C 141.92 166.15 135.02 168 128 168 C 120.98 168 114.08 166.15 108 162.64 C 101.92 159.13 96.87 154.08 93.36 148 C 89.85 141.92 88 135.02 88 128 C 88 120.98 89.85 114.08 93.36 108 C 96.87 101.92 101.92 96.87 108 93.36 C 114.08 89.85 120.98 88 128 88 C 135.02 88 141.92 89.85 148 93.36 C 154.08 96.87 159.13 101.92 162.64 108 C 166.15 114.08 168 120.98 168 128 Z"/></svg>Per-Game CPU Priority</span><span><svg width="16" height="16" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M 223.68 66.15 L 135.68 18 C 133.33 16.7 130.69 16.02 128 16.02 C 125.31 16.02 122.67 16.7 120.32 18 L 32.32 66.17 C 30.65 67.08 29.16 68.29 27.91 69.73 C 26.66 71.16 25.68 72.81 25.02 74.6 C 24.35 76.38 24 78.27 24 80.17 L 24 175.81 C 24 177.71 24.35 179.6 25.02 181.38 C 25.68 183.17 26.66 184.82 27.91 186.25 C 29.16 187.69 30.65 188.9 32.32 189.81 L 120.32 237.98 C 122.67 239.28 125.31 239.96 128 239.96 C 130.69 239.96 133.33 239.28 135.68 237.98 L 223.68 189.81 C 225.35 188.9 226.84 187.69 228.09 186.25 C 229.34 184.82 230.32 183.17 230.98 181.38 C 231.65 179.6 232 177.71 232 175.81 L 232 80.18 C 232 78.27 231.66 76.38 230.99 74.6 C 230.33 72.81 229.34 71.16 228.1 69.71 C 226.85 68.27 225.35 67.07 223.68 66.15 Z M 128 32 L 208.35 76 L 178.57 92.29 L 98.22 48.29 Z M 128 120 L 47.65 76 L 81.56 57.43 L 161.91 101.43 Z M 216 175.85 L 216 175.85 L 136 219.64 L 136 133.83 L 168 116.32 L 168 152 C 168 153.4 168.37 154.78 169.07 156 C 169.77 157.22 170.78 158.23 172 158.93 C 173.22 159.63 174.6 160 176 160 C 177.4 160 178.78 159.63 180 158.93 C 181.22 158.23 182.23 157.22 182.93 156 C 183.63 154.78 184 153.4 184 152 L 184 107.56 L 216 90.05 L 216 175.81 Z"/></svg>Windows Debloat</span><span><svg width="16" height="16" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M 101.85 191.14 C 97.34 201 82.29 224 40 224 C 38.6 224 37.22 223.63 36 222.93 C 34.78 222.23 33.77 221.22 33.07 220 C 32.37 218.78 32 217.4 32 216 C 32 173.71 55 158.66 64.86 154.15 C 66.14 153.57 67.55 153.33 68.94 153.47 C 70.34 153.6 71.68 154.1 72.82 154.91 C 73.97 155.73 74.88 156.83 75.46 158.11 C 76.04 159.39 76.28 160.8 76.14 162.19 C 76.01 163.59 75.51 164.93 74.7 166.07 C 73.88 167.22 72.78 168.13 71.5 168.71 C 65.07 171.64 50.88 181.07 48.38 207.62 C 74.93 205.12 84.38 190.93 87.29 184.5 C 87.79 183.41 88.53 182.44 89.45 181.67 C 90.38 180.9 91.46 180.35 92.63 180.06 C 93.79 179.77 95.01 179.74 96.19 179.98 C 97.36 180.23 98.47 180.73 99.43 181.46 C 100.38 182.19 101.16 183.13 101.7 184.2 C 102.25 185.27 102.54 186.45 102.57 187.65 C 102.59 188.85 102.35 190.05 101.85 191.14 Z M 223.85 47.14 C 223.69 44.56 222.91 42.05 221.57 39.83 C 220.23 37.62 218.37 35.76 216.16 34.42 C 213.94 33.08 211.43 32.3 208.85 32.14 C 196.27 31.39 164.12 32.54 137.45 59.21 L 137.45 59.21 L 88 108.7 C 87.01 109.69 85.77 110.41 84.41 110.77 C 83.06 111.14 81.63 111.14 80.27 110.78 C 78.91 110.42 77.67 109.7 76.68 108.71 C 75.69 107.72 74.97 106.48 74.61 105.12 C 74.24 103.77 74.24 102.34 74.6 100.98 C 74.96 99.62 75.68 98.38 76.67 97.39 L 103.23 70.82 C 103.67 70.37 104.01 69.83 104.2 69.23 C 104.39 68.63 104.44 68 104.34 67.37 C 104.25 66.75 104 66.16 103.63 65.65 C 103.26 65.14 102.78 64.73 102.22 64.44 C 101.66 64.15 101.04 64 100.41 64 L 74.35 64 C 72.24 63.99 70.15 64.4 68.21 65.2 C 66.26 66 64.49 67.19 63 68.68 L 28.7 103 C 27.02 104.68 25.74 106.71 24.94 108.94 C 24.14 111.18 23.85 113.56 24.09 115.93 C 24.33 118.29 25.09 120.57 26.32 122.6 C 27.55 124.63 29.21 126.36 31.19 127.67 C 33.17 128.98 35.42 129.83 37.77 130.16 L 76.24 135.53 L 120.45 179.74 L 125.82 218.23 C 126.09 220.19 126.73 222.07 127.69 223.8 C 128.66 225.52 129.93 227.05 131.46 228.31 C 132.98 229.57 134.72 230.53 136.6 231.15 C 138.24 231.7 139.97 231.98 141.7 231.98 C 143.8 231.98 145.88 231.57 147.82 230.77 C 149.76 229.97 151.52 228.79 153 227.3 L 187.32 193 C 188.81 191.51 189.99 189.74 190.79 187.79 C 191.6 185.84 192.01 183.76 192 181.65 L 192 155.59 C 192 154.96 191.85 154.34 191.56 153.78 C 191.27 153.21 190.86 152.73 190.35 152.36 C 189.84 151.99 189.24 151.74 188.62 151.65 C 188 151.55 187.36 151.6 186.76 151.79 C 186.16 151.99 185.62 152.32 185.17 152.77 L 158.6 179.33 C 157.82 180.11 156.89 180.72 155.87 181.12 C 154.85 181.52 153.75 181.71 152.65 181.67 C 151.55 181.63 150.48 181.37 149.48 180.89 C 148.49 180.42 147.61 179.74 146.89 178.91 C 146.02 177.86 145.43 176.61 145.16 175.27 C 144.9 173.93 144.98 172.55 145.38 171.24 C 145.79 169.94 146.51 168.76 147.49 167.81 L 196.76 118.54 L 196.76 118.54 C 223.45 91.86 224.6 59.71 223.85 47.12 Z"/></svg>Startup Cleaner</span><span><svg width="16" height="16" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M 208 40 L 48 40 C 45.19 40 42.43 40.74 40 42.14 C 37.57 43.55 35.55 45.57 34.14 48 C 32.74 50.43 32 53.19 32 56 L 32 112 C 32 164.72 57.52 196.67 78.93 214.19 C 101.99 233.05 124.93 239.45 125.93 239.72 C 126.61 239.91 127.32 240 128.03 240 C 128.74 240 129.45 239.91 130.13 239.72 C 131.13 239.45 154.04 233.05 177.13 214.19 C 198.48 196.67 224 164.72 224 112 L 224 56 C 224 53.19 223.26 50.43 221.86 48 C 220.45 45.57 218.43 43.55 216 42.14 C 213.57 40.74 210.81 40 208 40 Z M 173.68 109.66 L 117.68 165.66 C 116.94 166.4 116.05 166.99 115.08 167.4 C 114.11 167.8 113.07 168.01 112.02 168.01 C 110.97 168.01 109.93 167.8 108.96 167.4 C 107.99 166.99 107.1 166.4 106.36 165.66 L 82.36 141.66 C 81.37 140.67 80.65 139.43 80.29 138.07 C 79.92 136.71 79.92 135.29 80.29 133.93 C 80.65 132.57 81.37 131.33 82.36 130.34 C 83.35 129.35 84.59 128.63 85.95 128.27 C 87.31 127.9 88.73 127.9 90.09 128.27 C 91.45 128.63 92.69 129.35 93.68 130.34 L 112 148.69 L 162.34 98.34 C 163.33 97.35 164.57 96.63 165.93 96.27 C 167.29 95.9 168.71 95.9 170.07 96.27 C 171.43 96.63 172.67 97.35 173.66 98.34 C 174.65 99.33 175.37 100.57 175.73 101.93 C 176.1 103.29 176.1 104.71 175.73 106.07 C 175.37 107.43 174.65 108.67 173.66 109.66 Z"/></svg>Privacy Tweaks</span>' + '</div>' +

            (vids.length ? '<div class="lp-num reveal">02</div><h2 class="pm-h2 reveal" style="margin-top:6px">Watch it in action</h2>' +
              '<p class="pm-sub reveal">Every tweak has a video that shows what it does and how to set it up.</p>' +
              '<div class="vd-grid">' + vids.map(function (t, i) {
                return '<a class="vd reveal" href="#/' + esc(t.slug) + '" style="--d:' + (i * 0.08) + 's" data-vid="' + vid(t.videoUrl) + '"><div class="media">' + artHtml(t.title) + '<img alt="" draggable="false"><span class="vd-play">' + PLAY + '</span></div><b>' + esc(t.title) + '</b><small>' + esc(t.blurb) + '</small></a>'; }).join('') + '</div>' +
              '<div class="pm-cta reveal" style="margin-top:26px"><a class="btn" id="lp-yt" target="_blank" rel="noopener">More videos on YouTube' + OUT + '</a></div>' : '') +

            '<div class="lp-num reveal">03</div><h2 class="pm-h2 reveal" style="margin-top:6px">Recommended</h2>' +
            '<p class="pm-sub reveal">Our best product, with everything in one place.</p>' +
            '<div class="pm-card reveal">' +
              '<div>' +
                '<span class="pm-badge">Best product</span>' +
                '<h2>Doya Tweaks <em>Ultimate</em></h2>' +
                '<p>' + esc(main.blurb) + '</p>' +
                '<ul class="pm-ticks">' + main.ticks.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +
                '<div class="pm-price"><b>' + esc(main.price) + '</b><span>' + esc(main.priceNote) + '</span></div>' +
                '<div class="pm-cta"><a class="btn primary" href="#/' + esc(main.slug) + '">View details' + ARROW + '</a><a class="btn" href="#/products">All products</a></div>' +
              '</div>' +
              (shots.length ? '<a class="pm-card-shot" href="#/' + esc(main.slug) + '" aria-label="' + esc(main.title) + '"><img src="' + esc(shots[2] || shots[0]) + '" alt="" draggable="false"></a>' : '') +
            '</div>' +

            '<div class="lp-num reveal">04</div><h2 class="pm-h2 reveal" style="margin-top:6px">How it works</h2>' +
            '<div class="pm-steps">' +
              '<div class="pm-step reveal"><h3>Buy a key</h3><p>' + esc(buyStep(main)) + '</p></div>' +
              '<div class="pm-step reveal" style="--d:.08s"><h3>Install the app</h3><p>Run the installer and start Doya Tweaks Ultimate.</p></div>' +
              '<div class="pm-step reveal" style="--d:.16s"><h3>Paste your key</h3><p>Press Activate and you are in. The app remembers your key.</p></div>' +
            '</div>' +

            '<h2 class="pm-h2 reveal">Questions</h2>' +
            faqHtml(pmFaq()) +

            '<div class="lp-end cy reveal">' +
              '<div><h2>Not ready to buy?</h2><p>The free tweaks stay free. Watch the video, drop a sub and a like, and the download is yours.</p></div>' +
              '<a class="btn primary lg" href="#/free">Try the free tweaks' + ARROW + '</a>' +
            '</div>' +
          '</section>';
        app.querySelectorAll('.vd[data-vid]').forEach(function (c) { thumbInto(c.querySelector('.media'), c.dataset.vid); });
        if ($('lp-yt')) $('lp-yt').href = CONFIG.channelUrl || '#';
        logos(app);
        // real ratings (free tweaks and buyers together); nothing shows until someone has rated
        withRatings(function (d) { var el = $('rated'); if (el && d.all.count > 0) { el.innerHTML = ratingLine(d.all, 'rating'); el.hidden = false; } });
        // the real member count, read live from Discord; the line stays hidden if Discord does not answer
        var code = (CONFIG.discordUrl || '').split('/').pop();
        if (code) fetch('https://discord.com/api/v9/invites/' + encodeURIComponent(code) + '?with_counts=true').then(function (r) { return r.json(); }).then(function (d) {
          var n = d && d.approximate_member_count, proof = $('proof');
          if (!n || !proof) return;
          $('dc-n').textContent = (n >= 1000 ? Math.floor(n / 100) * 100 : n).toLocaleString('en-US') + (n >= 1000 ? '+' : '');
          $('dc-on').textContent = (d.approximate_presence_count || 0).toLocaleString('en-US');
          proof.href = CONFIG.discordUrl; proof.hidden = false;
        }).catch(function () {});
        faqWire(); reveals(app);
      }

      /* ---- the products page: every product, paid and free ---- */
      function products() {
        document.title = 'Products — Doya Tweaks';
        app.innerHTML =
          '<section class="pm wrap">' +
            '<div class="pm-hero">' +
              '<div class="tag rise"><i></i>Products</div>' +
              '<h1 aria-label="Our Products" style="font-size:clamp(38px,5.4vw,68px)"><span aria-hidden="true">' + splitTitle('Our Products', 1) + '</span></h1>' +
              '<p class="lede rise" style="--d:.4s">Tune your PC yourself with the app, or let us do it for you.</p>' +
            '</div>' +
            '<div class="pc-grid">' + PRODUCTS.map(cardHtml).join('') + '</div>' +
            '<p class="pm-sub reveal" style="margin-top:34px">Looking for the free tweaks? <a href="#/free" style="color:var(--accent);font-weight:700">See the free tweaks</a></p>' +
          '</section>';
        reveals(app);
      }

      /* ---- a paid product's own page: screenshots left, buy box right ---- */
      function product(p) {
        document.title = p.title + ' — Doya Tweaks';
        var shots = (p.box ? [asset(p.box)] : []).concat(shotsOf(p));
        app.innerHTML =
          '<section class="pm wrap">' +
            '<a class="pm-back rise" href="#/products">' + ARROW.replace('<svg ', '<svg style="transform:rotate(180deg)" ') + 'Products</a>' +
            '<div class="pm-detail">' +
              '<div>' +
                (shots.length ? '<div class="gal-main rise"><img id="gal" src="' + esc(shots[0]) + '" alt="' + esc(p.title) + ' screenshot" draggable="false"></div>' +
                  (shots.length > 1 ? '<div class="gal-thumbs rise" style="--d:.15s">' + shots.map(function (u, i) { return '<button type="button" class="' + (i ? '' : 'on') + '" data-i="' + i + '" aria-label="Picture ' + (i + 1) + '"><img src="' + esc(u) + '" alt="" draggable="false"' + (p.box && !i ? ' class="boxthumb"' : '') + '></button>'; }).join('') + '</div>' : '') : '') +
                (vid(p.videoUrl) ? '<h2 class="pm-h2 reveal" style="text-align:left;margin-top:56px">See it in action</h2>' +
                  (PATHS ? '<div class="pm-video reveal"><iframe src="https://www.youtube-nocookie.com/embed/' + vid(p.videoUrl) + '?rel=0" title="' + esc(p.title) + ' video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>'
                         : '<p class="pm-sub reveal" style="text-align:left;margin-left:0"><a class="btn" href="' + esc(p.videoUrl) + '" target="_blank" rel="noopener">Watch the video on YouTube</a></p>') : '') +
                '<h2 class="pm-h2 reveal" style="text-align:left;margin-top:56px">' + (p.service ? 'What you get' : 'What is inside') + '</h2>' +
                '<div class="pm-grid">' + featHtml(p.features || FEATURES) + '</div>' +
              '</div>' +
              '<aside class="pm-buy rise" style="--d:.25s">' +
                '<span class="eyebrow">Doya Tweaks</span>' +
                '<h1>' + esc(p.name || p.title) + '</h1>' +
                '<div class="rated sm" id="buy-rated" hidden></div>' +
                '<a class="rv-link" id="buy-reviews" href="#/reviews" hidden></a>' +
                (p.claim ? '<div class="claim"><span>' + RES_ICONS.fps + '</span>' + esc(p.claim) + '</div>' : '') +
                '<p class="tagline">' + esc(p.tagline) + '</p>' +
                '<p class="desc">' + esc(p.blurb) + '</p>' +
                '<div class="pm-three">' + (p.three ? p.three.map(function (x) { return '<div>' + x[0] + '<b>' + esc(x[1]) + '</b><span>' + esc(x[2]) + '</span></div>'; }).join('') : '<div><svg width="20" height="20" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M 213.85 125.46 L 101.85 245.46 C 100.9 246.47 99.71 247.22 98.39 247.63 C 97.07 248.04 95.66 248.1 94.31 247.81 C 92.96 247.51 91.7 246.87 90.67 245.95 C 89.64 245.02 88.87 243.85 88.43 242.54 C 87.99 241.22 87.9 239.82 88.16 238.46 L 102.82 165.13 L 45.19 143.49 C 43.95 143.03 42.85 142.26 41.98 141.27 C 41.11 140.28 40.49 139.08 40.2 137.8 C 39.9 136.51 39.93 135.17 40.27 133.89 C 40.62 132.62 41.28 131.45 42.19 130.49 L 154.19 10.49 C 155.14 9.48 156.33 8.73 157.65 8.32 C 158.97 7.91 160.38 7.85 161.73 8.14 C 163.08 8.44 164.34 9.08 165.37 10 C 166.4 10.93 167.17 12.1 167.61 13.41 C 168.05 14.73 168.14 16.13 167.88 17.49 L 153.18 90.9 L 210.81 112.51 C 212.04 112.98 213.13 113.74 214 114.73 C 214.86 115.72 215.47 116.9 215.77 118.18 C 216.06 119.46 216.04 120.8 215.7 122.07 C 215.36 123.34 214.71 124.5 213.81 125.46 Z"/></svg><b>202 tweaks</b><span>Windows, gaming, power, network, privacy</span></div><div><svg width="20" height="20" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M 224 128 C 224 142.96 220.5 157.72 213.79 171.09 C 207.07 184.46 197.32 196.08 185.32 205.01 C 173.32 213.94 159.4 219.95 144.66 222.55 C 129.93 225.14 114.79 224.26 100.46 219.97 C 86.12 215.67 72.99 208.09 62.11 197.82 C 61.09 196.85 60.34 195.64 59.94 194.29 C 59.53 192.94 59.49 191.51 59.82 190.15 C 60.15 188.78 60.82 187.52 61.79 186.5 C 62.76 185.48 63.97 184.73 65.32 184.33 C 66.67 183.92 68.1 183.88 69.46 184.21 C 70.83 184.54 72.09 185.21 73.11 186.18 C 83.26 195.76 95.74 202.51 109.31 205.77 C 122.88 209.03 137.07 208.69 150.46 204.77 C 163.85 200.86 175.99 193.5 185.67 183.45 C 195.34 173.39 202.22 160.97 205.61 147.44 C 209 133.9 208.79 119.71 205.01 106.28 C 201.22 92.85 193.98 80.64 184.02 70.87 C 174.05 61.1 161.71 54.1 148.2 50.58 C 134.7 47.06 120.51 47.13 107.04 50.79 C 93.57 54.44 81.3 61.56 71.43 71.43 C 67.9 75 64.58 78.51 61.35 82 L 77.66 98.34 C 78.55 99.23 79.22 100.32 79.61 101.53 C 80 102.73 80.11 104 79.91 105.25 C 79.71 106.5 79.22 107.68 78.48 108.7 C 77.73 109.73 76.76 110.56 75.63 111.13 C 74.51 111.7 73.26 112 72 112 L 32 112 C 30.6 112 29.22 111.63 28 110.93 C 26.78 110.23 25.77 109.22 25.07 108 C 24.37 106.78 24 105.4 24 104 L 24 64 C 24 62.74 24.3 61.49 24.87 60.37 C 25.44 59.24 26.27 58.27 27.3 57.52 C 28.32 56.78 29.5 56.29 30.75 56.09 C 32 55.89 33.27 56 34.47 56.39 C 35.68 56.78 36.77 57.45 37.66 58.34 L 50 70.7 C 53.22 67.21 56.54 63.7 60.06 60.15 C 70.77 49.42 83.87 41.38 98.28 36.69 C 112.69 32 128.01 30.79 142.98 33.15 C 157.95 35.52 172.15 41.39 184.41 50.3 C 196.68 59.21 206.66 70.89 213.54 84.4 C 220.42 97.9 224 112.84 224 128 Z M 128 72 C 126.6 72 125.22 72.37 124 73.07 C 122.78 73.77 121.77 74.78 121.07 76 C 120.37 77.22 120 78.6 120 80 L 120 128 C 120 129.38 120.36 130.74 121.04 131.94 C 121.72 133.14 122.7 134.15 123.88 134.86 L 163.88 158.86 C 165.08 159.58 166.46 159.98 167.86 160 C 169.27 160.03 170.65 159.68 171.88 159 C 173.11 158.32 174.14 157.32 174.86 156.12 C 175.58 154.92 175.98 153.54 176 152.14 C 176.03 150.73 175.68 149.35 175 148.12 C 174.32 146.89 173.32 145.86 172.12 145.14 L 136 123.47 L 136 80 C 136 78.6 135.63 77.22 134.93 76 C 134.23 74.78 133.22 73.77 132 73.07 C 130.78 72.37 129.4 72 128 72 Z"/></svg><b>Undo anything</b><span>Old settings are saved first</span></div><div><svg width="20" height="20" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M 232 120 L 223.66 120 C 222.39 105.02 217.62 90.54 209.73 77.73 C 201.85 64.93 191.07 54.15 178.27 46.27 C 165.46 38.38 150.98 33.61 136 32.34 L 136 24 C 136 22.6 135.63 21.22 134.93 20 C 134.23 18.78 133.22 17.77 132 17.07 C 130.78 16.37 129.4 16 128 16 C 126.6 16 125.22 16.37 124 17.07 C 122.78 17.77 121.77 18.78 121.07 20 C 120.37 21.22 120 22.6 120 24 L 120 32.34 C 105.02 33.61 90.54 38.38 77.73 46.27 C 64.93 54.15 54.15 64.93 46.27 77.73 C 38.38 90.54 33.61 105.02 32.34 120 L 24 120 C 22.6 120 21.22 120.37 20 121.07 C 18.78 121.77 17.77 122.78 17.07 124 C 16.37 125.22 16 126.6 16 128 C 16 129.4 16.37 130.78 17.07 132 C 17.77 133.22 18.78 134.23 20 134.93 C 21.22 135.63 22.6 136 24 136 L 32.34 136 C 33.61 150.98 38.38 165.46 46.27 178.27 C 54.15 191.07 64.93 201.85 77.73 209.73 C 90.54 217.62 105.02 222.39 120 223.66 L 120 232 C 120 233.4 120.37 234.78 121.07 236 C 121.77 237.22 122.78 238.23 124 238.93 C 125.22 239.63 126.6 240 128 240 C 129.4 240 130.78 239.63 132 238.93 C 133.22 238.23 134.23 237.22 134.93 236 C 135.63 234.78 136 233.4 136 232 L 136 223.66 C 150.98 222.39 165.46 217.62 178.27 209.73 C 191.07 201.85 201.85 191.07 209.73 178.27 C 217.62 165.46 222.39 150.98 223.66 136 L 232 136 C 233.4 136 234.78 135.63 236 134.93 C 237.22 134.23 238.23 133.22 238.93 132 C 239.63 130.78 240 129.4 240 128 C 240 126.6 239.63 125.22 238.93 124 C 238.23 122.78 237.22 121.77 236 121.07 C 234.78 120.37 233.4 120 232 120 Z M 200 136 L 207.6 136 C 206.36 148.17 202.35 159.89 195.88 170.27 C 189.41 180.65 180.65 189.41 170.27 195.88 C 159.89 202.35 148.17 206.36 136 207.6 L 136 200 C 136 198.6 135.63 197.22 134.93 196 C 134.23 194.78 133.22 193.77 132 193.07 C 130.78 192.37 129.4 192 128 192 C 126.6 192 125.22 192.37 124 193.07 C 122.78 193.77 121.77 194.78 121.07 196 C 120.37 197.22 120 198.6 120 200 L 120 207.6 C 107.83 206.36 96.11 202.35 85.73 195.88 C 75.35 189.41 66.59 180.65 60.12 170.27 C 53.65 159.89 49.64 148.17 48.4 136 L 56 136 C 57.4 136 58.78 135.63 60 134.93 C 61.22 134.23 62.23 133.22 62.93 132 C 63.63 130.78 64 129.4 64 128 C 64 126.6 63.63 125.22 62.93 124 C 62.23 122.78 61.22 121.77 60 121.07 C 58.78 120.37 57.4 120 56 120 L 48.4 120 C 49.64 107.83 53.65 96.11 60.12 85.73 C 66.59 75.35 75.35 66.59 85.73 60.12 C 96.11 53.65 107.83 49.64 120 48.4 L 120 56 C 120 57.4 120.37 58.78 121.07 60 C 121.77 61.22 122.78 62.23 124 62.93 C 125.22 63.63 126.6 64 128 64 C 129.4 64 130.78 63.63 132 62.93 C 133.22 62.23 134.23 61.22 134.93 60 C 135.63 58.78 136 57.4 136 56 L 136 48.4 C 148.17 49.64 159.89 53.65 170.27 60.12 C 180.65 66.59 189.41 75.35 195.88 85.73 C 202.35 96.11 206.36 107.83 207.6 120 L 200 120 C 198.6 120 197.22 120.37 196 121.07 C 194.78 121.77 193.77 122.78 193.07 124 C 192.37 125.22 192 126.6 192 128 C 192 129.4 192.37 130.78 193.07 132 C 193.77 133.22 194.78 134.23 196 134.93 C 197.22 135.63 198.6 136 200 136 Z M 168 128 C 168 135.02 166.15 141.92 162.64 148 C 159.13 154.08 154.08 159.13 148 162.64 C 141.92 166.15 135.02 168 128 168 C 120.98 168 114.08 166.15 108 162.64 C 101.92 159.13 96.87 154.08 93.36 148 C 89.85 141.92 88 135.02 88 128 C 88 120.98 89.85 114.08 93.36 108 C 96.87 101.92 101.92 96.87 108 93.36 C 114.08 89.85 120.98 88 128 88 C 135.02 88 141.92 89.85 148 93.36 C 154.08 96.87 159.13 101.92 162.64 108 C 166.15 114.08 168 120.98 168 128 Z"/></svg><b>Per-game boost</b><span>Priority and best GPU for each game</span></div>') + '</div>' +
                '<div class="pm-price" style="margin-top:22px"><b>' + esc(p.price) + '</b><span>' + esc(p.priceNote) + '</span></div>' +
                (p.soon ? '<span class="btn primary" style="opacity:.55;cursor:default" aria-disabled="true">Coming soon</span>' : '<a class="btn primary" href="' + esc(buyLink(p)) + '" target="_blank" rel="noopener">' + (p.service ? 'Book now' : 'Buy it now') + '</a>') +
                (p.downloadUrl ? '<a class="btn" href="' + esc(p.downloadUrl) + '" target="_blank" rel="noopener">I have a key, download the app</a>' : '') +
                '<small>' + esc(p.soon ? 'Not on sale yet. Join the Discord to hear when it is out.' : buyNote(p)) + '</small>' +
                (p.soon ? '' : '<div class="pm-secure"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>Secure checkout</div>') +
                (p.compare ? '<div class="pm-cmp"><span class="k">Performance comparison</span><h3>' + esc(p.compare.title) + '</h3><p>' + esc(p.compare.sub) + '</p>' +
                  '<div class="tiles">' + p.compare.tiles.map(function (x) { return '<div><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span><i>' + esc(x[2]) + '</i></div>'; }).join('') + '</div>' +
                  '<em>' + esc(p.compare.note) + '</em></div>' : '') +
              '</aside>' +
            '</div>' +
            (REVIEWS.length ? '<h2 class="pm-h2 reveal">What buyers say</h2><div class="pm-grid">' + REVIEWS.map(function (r, i) {
              return '<div class="pm-feat reveal" style="--d:' + (i % 3 * 0.07) + 's"><p style="margin:0;color:#d8dee8">' + esc(r.text) + '</p><h3 style="font-size:14.5px">' + esc(r.name) + '</h3></div>'; }).join('') + '</div>' : '') +
            (p.service || p.noCompare ? '' : '<h2 class="pm-h2 reveal">Free or Ultimate</h2>' +
            '<div class="pm-table reveal">' +
              '<div class="pm-tr"><span></span><span>Free</span><span>Ultimate</span></div>' +
              COMPARE.map(function (r) { return '<div class="pm-tr"><span>' + esc(r[0]) + '</span><span><i class="' + (r[1] ? 'y w' : 'n') + '"></i></span><span><i class="' + (r[2] ? 'y' : 'n') + '"></i></span></div>'; }).join('') +
            '</div>') +
            '<h2 class="pm-h2 reveal">Questions</h2>' +
            faqHtml(p.faq || pmFaq()) +
            '<div class="buybar"><span><b>' + esc(p.name || p.title) + '</b><small>' + esc(p.price) + ' · ' + esc(p.barNote || 'lifetime') + '</small></span>' + (p.soon ? '<span class="btn primary" style="opacity:.55;cursor:default">Coming soon</span>' : '<a class="btn primary" href="' + esc(buyLink(p)) + '" target="_blank" rel="noopener">' + (p.service ? 'Book now' : 'Buy it now') + '</a>') + '</div>' +
          '</section>';
        withRatings(function (d) { var el = $('buy-rated'); if (el && d.buyers.count > 0) { el.innerHTML = ratingLine(d.buyers, 'buyer'); el.hidden = false; } });
        withReviews(function (d) {
          var el = $('buy-reviews'), id = Object.keys(RV_SLUG).filter(function (k) { return RV_SLUG[k] === p.slug; })[0], r = d && id && d.totals[id];
          if (!el || !id) return;
          el.href = PATHS ? '/reviews/?product=' + id : '#/reviews';
          el.innerHTML = r ? starsHtml(r.average) + '<b>' + r.average.toFixed(1) + '</b><span>' + r.count + ' written review' + (r.count === 1 ? '' : 's') + '</span>' : '<span>Read and write reviews</span>';
          el.hidden = false;
        });
        var gal = $('gal');
        app.querySelectorAll('.gal-thumbs button').forEach(function (b) {
          b.addEventListener('click', function () {
            app.querySelectorAll('.gal-thumbs button').forEach(function (o) { o.classList.toggle('on', o === b); });
            gal.classList.add('swap'); setTimeout(function () { gal.src = shots[+b.dataset.i]; gal.classList.remove('swap'); }, 200);
          });
        });
        faqWire(); reveals(app);
      }

      /* ============================ ROUTER ============================ */
      function slugNow() {
        if (PATHS) return decodeURIComponent(location.pathname).replace(/index\.html$/, '').replace(/^\/+|\/+$/g, '');
        return location.hash.replace(/^#\/?/, '');
      }
      // every link in the page is written as #/name; on the web they become real addresses like /name/
      function fixLinks(scope) {
        if (!PATHS) return;
        scope.querySelectorAll('a[href^="#/"]').forEach(function (a) { a.setAttribute('href', urlFor(a.getAttribute('href').slice(2))); });
      }
      function route() {
        var slug = slugNow(), t = find(slug);
        var paid = slug === '' && new URLSearchParams(location.search).get('session_id');
        var prod = findProduct(slug), land = slug === '' && !paid, shop = slug === 'products' || slug === 'premium', sup = slug === 'support', rev = slug === 'reviews', freeList = !paid && !land && !shop && !prod && !sup && !rev && !t;
        var draw = function () {
          window.scrollTo(0, 0);
          $('nav-home').classList.toggle('active', land);
          $('nav-products').classList.toggle('active', !!prod || shop);
          $('nav-tweaks').classList.toggle('active', freeList || !!t);
          $('nav-support').classList.toggle('active', sup);
          $('nav-reviews').classList.toggle('active', rev);
          track('view', paid ? 'thank-you' : slug || 'home');
          if (paid) thanks(paid); else if (sup) support(); else if (rev) reviews(); else if (prod) product(prod); else if (land) landing(); else if (shop) products(); else if (t) { detail(t); lastSlug = t.slug; } else home();
          fixLinks(app);
        };
        if (document.startViewTransition && !reduce) document.startViewTransition(draw);
        else { draw(); app.classList.remove('page-in'); void app.offsetWidth; app.classList.add('page-in'); }
        if (window.__wave) setTimeout(function () { window.__wave(innerWidth / 2, 240); }, 380);
      }
      if (PATHS) {
        // an old #/name link still works: it moves to the real address
        if (/^#\/./.test(location.hash)) history.replaceState(null, '', urlFor(location.hash.slice(2)));
        addEventListener('popstate', route);
        document.addEventListener('click', function (e) {
          var a = e.target.closest && e.target.closest('a[href]');
          if (!a || a.target === '_blank' || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          var href = a.getAttribute('href');
          if (!/^\/([a-z0-9-]+\/)?$/.test(href)) return;      // only this site's own pages
          e.preventDefault();
          if (href !== location.pathname || location.search) history.pushState(null, '', href);
          route();
        });
      } else {
        window.addEventListener('hashchange', route);
      }

      $('foot-sub').href = subUrl() || '#';
      $('foot-dc').href = CONFIG.discordUrl || '#';
      $('nav-soon').innerHTML = (CONFIG.comingSoonLinks || []).map(function (n) { return '<button type="button" class="soon-link" data-name="' + esc(n) + '">' + esc(n) + '<small>Soon</small></button>'; }).join('');
      document.querySelectorAll('.soon-link').forEach(function (b) { b.addEventListener('click', function () { toast(b.dataset.name + ' is coming soon'); }); });
      $('foot-yt').href = $('foot-yt2').href = CONFIG.channelUrl || '#';
      $('foot-tweaks').innerHTML = TWEAKS.map(function (t) { return '<li><a href="#/' + esc(t.slug) + '">' + esc(t.title) + '</a></li>'; }).join('') + '<li><a href="#/ultimate">Doya Tweaks Ultimate</a></li>';
      [$('foot-sub'), $('foot-yt'), $('foot-yt2')].forEach(function (a) { a.addEventListener('click', function (e) { if (!CONFIG.channelUrl) { e.preventDefault(); toast('Channel link not set yet (add channelUrl in CONFIG)'); } }); });
      $('y').textContent = new Date().getFullYear();

      /* ---- background: chunky pixels that light up near the cursor ---- */
      (function () {
        var cv = $('pixels'), ctx = cv.getContext('2d'), CELL = 32, GAP = 3, rgb = getComputedStyle(document.documentElement).getPropertyValue('--accent-rgb').trim() || '0,229,255';
        var w, h, cols, rows, cells, mx = -9999, my = -9999, sx = -9999, sy = -9999, running = false, raf, waves = [];
        window.__wave = function (x, y) { if (y < h + 300) { waves.push({ x: x, y: y, t: performance.now() }); if (waves.length > 5) waves.shift(); } };
        function size() {
          var dpr = Math.min(devicePixelRatio || 1, 2); w = cv.clientWidth; h = cv.clientHeight;
          cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          cols = Math.ceil(w / CELL); rows = Math.ceil(h / CELL); cells = [];
          for (var k = 0; k < cols * rows; k++) cells.push({ p: Math.random() * 6.283, s: 0.25 + Math.random() * 0.9 });
        }
        function frame(t) {
          sx += (mx - sx) * 0.08; sy += (my - sy) * 0.08; ctx.clearRect(0, 0, w, h);
          for (var y = 0; y < rows; y++) for (var x = 0; x < cols; x++) {
            var c = cells[y * cols + x], a = Math.pow(Math.max(0, Math.sin(t * 0.0006 * c.s + c.p)), 4) * 0.13;
            var dx = x * CELL + CELL / 2 - sx, dy = y * CELL + CELL / 2 - sy, d = Math.sqrt(dx * dx + dy * dy);
            if (d < 230) { var f = 1 - d / 230; a += f * f * 0.4; }
            for (var k = 0; k < waves.length; k++) {
              var wv = waves[k], age = t - wv.t; if (age > 1700) continue;
              var wx = x * CELL + CELL / 2 - wv.x, wy = y * CELL + CELL / 2 - wv.y, off = Math.abs(Math.sqrt(wx * wx + wy * wy) - age * 0.75);
              if (off < 80) a += (1 - off / 80) * (1 - age / 1700) * 0.55;
            }
            if (a < 0.012) continue;
            ctx.fillStyle = 'rgba(' + rgb + ',' + a.toFixed(3) + ')'; ctx.fillRect(x * CELL, y * CELL, CELL - GAP, CELL - GAP);
          }
          if (running) raf = requestAnimationFrame(frame);
        }
        function start() { if (!running && !reduce) { running = true; raf = requestAnimationFrame(frame); } }
        function stop() { running = false; cancelAnimationFrame(raf); }
        size(); if (reduce) frame(1400);
        addEventListener('resize', function () { size(); if (reduce) frame(1400); });
        addEventListener('pointermove', function (e) { mx = e.clientX; my = e.clientY + scrollY; });
        new IntersectionObserver(function (en) { en[0].isIntersecting && !document.hidden ? start() : stop(); }).observe(cv);
        document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
      })();

      /* ---- unlock celebration ---- */
      function burst(from) {
        if (reduce) return;
        var cv = $('burst'), ctx = cv.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 2);
        cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        var r = from.getBoundingClientRect(), ox = r.left + r.width / 2, oy = r.top + r.height / 2, ps = [];
        for (var k = 0; k < 120; k++) { var a = Math.random() * 6.283, v = 4 + Math.random() * 13;
          ps.push({ x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 5, s: 4 + Math.random() * 9, life: 1, d: 0.011 + Math.random() * 0.016, c: Math.random() < 0.25 ? '255,255,255' : Math.random() < 0.5 ? '0,240,255' : '0,180,216' }); }
        (function tick() {
          ctx.clearRect(0, 0, innerWidth, innerHeight); var alive = false;
          ps.forEach(function (p) { if (p.life <= 0) return; alive = true; p.vx *= 0.965; p.vy = p.vy * 0.965 + 0.34; p.x += p.vx; p.y += p.vy; p.life -= p.d;
            ctx.fillStyle = 'rgba(' + p.c + ',' + Math.max(0, p.life).toFixed(3) + ')'; ctx.fillRect(Math.round(p.x / 2) * 2, Math.round(p.y / 2) * 2, p.s, p.s); });
          if (alive) requestAnimationFrame(tick); else ctx.clearRect(0, 0, innerWidth, innerHeight);
        })();
      }

      fixLinks(document);
      route();
      promoInit();
    })();
