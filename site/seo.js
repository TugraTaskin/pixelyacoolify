// Pixelya – çerez onayı (Google Consent Mode v2) ve otomatik telif yılı.
// Varsayılan "reddedildi" durumu her sayfanın <head> bölümünde, Google etiketinden önce ayarlanır.
(function () {
    var KEY = 'pixelya_cerez_tercihi';

    function readChoice() {
        try { return localStorage.getItem(KEY); } catch (e) { return null; }
    }
    function saveChoice(v) {
        try { localStorage.setItem(KEY, v); } catch (e) {}
    }
    function apply(v) {
        if (typeof gtag !== 'function') return;
        var s = v === 'kabul' ? 'granted' : 'denied';
        gtag('consent', 'update', {
            ad_storage: s,
            ad_user_data: s,
            ad_personalization: s,
            analytics_storage: s
        });
    }

    function buildBanner() {
        var el = document.createElement('div');
        el.className = 'cookie-banner';
        el.setAttribute('role', 'dialog');
        el.setAttribute('aria-live', 'polite');
        el.setAttribute('aria-label', 'Çerez tercihleri');
        el.hidden = true;
        el.innerHTML =
            '<p>Sitemizi çalıştırmak için zorunlu çerezleri, izin verirseniz site kullanımını analiz etmek ve reklamlarımızı ölçmek için Google Analytics ve Google Ads çerezlerini kullanıyoruz. ' +
            'Ayrıntılar: <a href="/cerez-politikasi">Çerez Politikası</a>.</p>' +
            '<div class="cookie-banner-actions">' +
            '<button type="button" class="btn-cyan" data-cerez="kabul">Kabul Et</button>' +
            '<button type="button" class="btn-outline" data-cerez="red">Yalnızca Zorunlu</button>' +
            '</div>';
        el.addEventListener('click', function (e) {
            var b = e.target.closest('button[data-cerez]');
            if (!b) return;
            var v = b.getAttribute('data-cerez');
            saveChoice(v);
            apply(v);
            el.hidden = true;
        });
        document.body.appendChild(el);
        return el;
    }

    document.addEventListener('DOMContentLoaded', function () {
        var banner = buildBanner();
        if (!readChoice()) banner.hidden = false;

        document.querySelectorAll('.cookie-settings-link').forEach(function (btn) {
            btn.addEventListener('click', function () { banner.hidden = false; });
        });

        document.querySelectorAll('.js-year').forEach(function (n) {
            n.textContent = String(new Date().getFullYear());
        });
    });
})();

// Görsel büyütme (sosyal kanıt ekran görüntüsü)
(function () {
    var box, img, lastFocus;
    function build() {
        box = document.createElement('div');
        box.className = 'lightbox'; box.hidden = true;
        box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Büyütülmüş görsel');
        box.innerHTML = '<div class="lightbox-bar"><span>Meta Reklam Yöneticisi ekran görüntüsü<span class="lightbox-swipe"> &middot; Yana kaydırarak inceleyin</span></span>' +
            '<button type="button" class="lightbox-close" aria-label="Kapat">&times;</button></div>' +
            '<div class="lightbox-stage"><img alt=""></div>';
        img = box.querySelector('img');
        box.addEventListener('click', function (e) {
            if (e.target === box || e.target.classList.contains('lightbox-stage') || e.target.closest('.lightbox-close')) close();
        });
        document.body.appendChild(box);
    }
    function open(src, alt) {
        if (!box) build();
        lastFocus = document.activeElement;
        img.src = src; img.alt = alt || '';
        box.hidden = false; document.body.classList.add('lightbox-open');
        box.querySelector('.lightbox-close').focus();
    }
    function close() {
        if (!box || box.hidden) return;
        box.hidden = true; document.body.classList.remove('lightbox-open');
        if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    document.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('.zoomable');
        if (!b) return;
        var i = b.querySelector('img');
        open(b.getAttribute('data-zoom-src') || (i && i.src), i && i.alt);
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
})();
