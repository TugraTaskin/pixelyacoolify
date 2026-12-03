// Pixelya – arayüz davranışları (Kasım 2026 tasarım yenilemesi)

// Gezinme çubuğu: sayfa kaydırılınca arka plan kazanır
(function () {
    var nav = document.querySelector('.navbar');
    if (!nav) return;
    function onScroll() { nav.classList.toggle('is-scrolled', window.scrollY > 24); }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
})();

// Mobil menü
(function () {
    var btn = document.querySelector('.mobile-menu-btn');
    var nav = document.querySelector('.nav-links');
    if (!btn || !nav) return;
    function setOpen(open) {
        document.body.classList.toggle('nav-open', open);
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        btn.setAttribute('aria-label', open ? 'Menüyü kapat' : 'Menüyü aç');
    }
    btn.addEventListener('click', function () { setOpen(!document.body.classList.contains('nav-open')); });
    nav.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function (e) { if (e.defaultPrevented) return; setOpen(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 860) setOpen(false); });
})();

// Kaydırınca beliren öğeler
(function () {
    var items = document.querySelectorAll('.reveal');
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) { items.forEach(function (el) { el.classList.add('is-visible'); }); return; }
    var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
            if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
        });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
})();

// ===================== Google Ads ölçüm ayarları =====================
// Google etiketi her sayfanın <head> bölümünde yüklü (AW-18469853881).
// Form dönüşümü, kullanıcı tesekkurler.html sayfasına ulaştığında sayılır.
// İsteğe bağlı: Google Ads'teki "Potansiyel müşteri formu gönderimi" işleminin
// etiketini (ör. 'AbCdEfGhIjk') aşağıya yazarsanız teşekkür sayfası ayrıca
// doğrudan dönüşüm etkinliği de gönderir. Boş kalırsa hiçbir şey bozulmaz.
const GOOGLE_ADS_ID = 'AW-18469853881';
const GOOGLE_ADS_FORM_LABEL = 'k1mhCJzz0oMdELm1judE';
// "WhatsApp / Telefon tıklaması" dönüşüm işleminin etiketi. Boşsa dönüşüm gönderilmez.
const GOOGLE_ADS_CLICK_LABEL = 'XJG1CKTUsMQdELm1judE';

function trackEvent(name, params) {
    if (typeof gtag === 'function') gtag('event', name, params || {});
}

// Kullanıcı Google Ads reklamından geldiyse (gclid) bunu oturum boyunca hatırla
(function rememberAdClick() {
    try {
        const p = new URLSearchParams(window.location.search);
        if (p.get('gclid')) sessionStorage.setItem('pixelya_gclid', p.get('gclid'));
    } catch (e) { /* storage kapalıysa sessizce geç */ }
})();

// WhatsApp ve telefon tıklamalarını etkinlik olarak ölç (ikincil dönüşüm için)
document.addEventListener('click', (e) => {
    const link = e.target.closest && e.target.closest('a[href]');
    if (!link) return;
    const href = link.getAttribute('href') || '';
    let kind = null;
    if (href.includes('wa.me/')) { kind = 'whatsapp'; trackEvent('whatsapp_click', { link_url: href.split('?')[0] }); }
    else if (href.startsWith('tel:')) { kind = 'phone'; trackEvent('phone_click', { link_url: href }); }
    if (kind && GOOGLE_ADS_CLICK_LABEL && typeof gtag === 'function') {
        gtag('event', 'conversion', { send_to: GOOGLE_ADS_ID + '/' + GOOGLE_ADS_CLICK_LABEL, value: 1.0, currency: 'TRY' });
    }
});

// WhatsApp Contact Form Handler
function sendToWhatsApp(event) {
    event.preventDefault();

    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const company = document.getElementById('company').value;
    const budget = document.getElementById('budget').value;
    const message = document.getElementById('message').value;

    let fromAds = false;
    try { fromAds = !!sessionStorage.getItem('pixelya_gclid'); } catch (e) {}

    // Construct the WhatsApp message
    const isEn = document.documentElement.lang === 'en';
    if (isEn) {
        const enMsg = `Hello, a new enquiry from the English website!

*Name:* ${name}
*Email:* ${email}
*Company:* ${company}
*Monthly ad budget:* ${budget}${fromAds ? '\n*Source:* Google Ads' : ''}

*Message:*
${message}`;
        try { trackEvent('generate_lead', { form_name: 'contact_en', budget_range: budget }); } catch (e) {}
        window.open('https://wa.me/905400242107?text=' + encodeURIComponent(enMsg), '_blank');
        return;
    }
    const whatsappMessage = `Merhaba, yeni bir form dolduruldu!

*Ad Soyad:* ${name}
*E-posta:* ${email}
*Firma İsmi:* ${company}
*Aylık Reklam Bütçesi:* ${budget}${fromAds ? '\n*Kaynak:* Google Ads' : ''}

*Mesaj:*
${message}`;

    // Encode for URL
    const encodedMessage = encodeURIComponent(whatsappMessage);
    const whatsappUrl = `https://wa.me/905400242107?text=${encodedMessage}`;

    // Teşekkür sayfasının dönüşümü saymasına izin ver ve WhatsApp linkini yedekle
    try {
        sessionStorage.setItem('pixelya_form_sent', '1');
        sessionStorage.setItem('pixelya_wa_url', whatsappUrl);
    } catch (e) {}

    trackEvent('generate_lead', { form_name: 'iletisim', budget_range: budget });

    // WhatsApp'ı yeni sekmede aç, bu sekmeyi teşekkür sayfasına yönlendir
    window.open(whatsappUrl, '_blank');
    window.location.href = 'tesekkurler.html';
}

// Ana sayfa ilk ekran formu
function sendHeroLead(event) {
    event.preventDefault();
    const form = event.target;
    const err = form.querySelector('.lead-error');
    const val = (id) => (document.getElementById(id).value || '').trim();
    const name = val('hl-name'), phone = val('hl-phone'), service = val('hl-service'), site = val('hl-site');
    const digits = phone.replace(/\D/g, '');
    let msg = '';
    if (name.length < 2) msg = 'Lütfen adınızı yazın.';
    else if (digits.length < 10) msg = 'Lütfen geçerli bir telefon numarası yazın.';
    else if (!service) msg = 'Lütfen bir hizmet seçin.';
    else if (!document.getElementById('hl-kvkk').checked) msg = 'Devam etmek için KVKK metnini onaylayın.';
    if (msg) { err.textContent = msg; err.hidden = false; return; }
    err.hidden = true;

    let fromAds = false;
    try { fromAds = !!sessionStorage.getItem('pixelya_gclid'); } catch (e) {}
    const text = `Merhaba, ana sayfadan ön analiz talebi:

*Ad Soyad:* ${name}
*Telefon:* ${phone}
*Hizmet:* ${service}${site ? '\n*Web sitesi:* ' + site : ''}${fromAds ? '\n*Kaynak:* Google Ads' : ''}`;
    const whatsappUrl = `https://wa.me/905400242107?text=${encodeURIComponent(text)}`;
    try {
        sessionStorage.setItem('pixelya_form_sent', '1');
        sessionStorage.setItem('pixelya_wa_url', whatsappUrl);
    } catch (e) {}
    trackEvent('generate_lead', { form_name: 'ana_sayfa_ilk_ekran', service: service });
    window.open(whatsappUrl, '_blank');
    window.location.href = 'tesekkurler.html';
}

// FAQ Accordion Logic
document.addEventListener('DOMContentLoaded', () => {
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        if(question) {
            question.addEventListener('click', () => {
                const isActive = item.classList.contains('active');
                
                // Close all other items
                faqItems.forEach(otherItem => {
                    otherItem.classList.remove('active');
                });

                // Toggle current item
                if (!isActive) {
                    item.classList.add('active');
                }
            });
        }
    });
});

// Hizmetler açılır menüsü: mobilde dokununca aç/kapa
(function () {
    var dd = document.querySelector('.nav-dd');
    if (!dd) return;
    var t = dd.querySelector('.nav-dd-toggle');
    t.addEventListener('click', function (e) {
        if (window.matchMedia('(max-width: 860px)').matches && !dd.classList.contains('open')) {
            e.preventDefault(); dd.classList.add('open'); t.setAttribute('aria-expanded', 'true');
        }
    }, true);
})();
