/**
 * script.js — Çağdaş Behzat CENGİZ Kişisel Portföy
 * İçerik: Navbar, Leaflet harita (Hobilerim), OpenLayers harita (İletişim), Form
 */

/* =================================================
   1. NAVBAR — scroll efekti & mobil hamburger menü
   ================================================= */
document.addEventListener('DOMContentLoaded', function () {

  const navbar    = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');

  // Sayfayı aşağı kaydırınca navbar'a gölge ekle
  window.addEventListener('scroll', function () {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  });

  // Hamburger menü aç/kapat
  if (hamburger && navLinks) {
    const closeMenu = function () {
      hamburger.classList.remove('active');
      navLinks.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      hamburger.setAttribute('aria-label', 'Menüyü aç');
    };

    const openMenu = function () {
      hamburger.classList.add('active');
      navLinks.classList.add('open');
      hamburger.setAttribute('aria-expanded', 'true');
      hamburger.setAttribute('aria-label', 'Menüyü kapat');

      const firstLink = navLinks.querySelector('a');
      if (firstLink) firstLink.focus();
    };

    hamburger.addEventListener('click', function () {
      const isOpen = navLinks.classList.contains('open');
      if (isOpen) closeMenu();
      else openMenu();
    });

    // Mobil: herhangi bir linke tıklayınca menü kapansın
    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        closeMenu();
      });
    });

    // ESC ile menüyü kapat
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navLinks.classList.contains('open')) {
        closeMenu();
        hamburger.focus();
      }
    });

    // Dışarı tıklayınca (mobil) menüyü kapat
    document.addEventListener('click', function (e) {
      if (!navLinks.classList.contains('open')) return;
      const target = e.target;
      if (target instanceof Node && !navLinks.contains(target) && !hamburger.contains(target)) {
        closeMenu();
      }
    });
  }


  /* =================================================
     2. LEAFLET HARİTA — sadece hobilerim.html'de çalışır
        Merkez: Aksaray, Türkiye (38.3687, 34.0370)
     ================================================= */
  const leafletContainer = document.getElementById('map');

  if (leafletContainer && typeof L === 'undefined') {
    leafletContainer.innerHTML = `
      <div style="padding:18px; text-align:center; color:#a09a90; font-family:'DM Sans',sans-serif;">
        Harita şu an yüklenemedi. Lütfen internet bağlantınızı kontrol edin veya sayfayı yenileyin.
      </div>`;
  }

  if (leafletContainer && typeof L !== 'undefined') {

    // Aksaray ve çevresi — tarihi & turistik noktalar (yaklaşık koordinatlar)
    const places = [
      {
        title: '🏛️ Aksaray Merkez',
        coords: [38.3687, 34.0370],
        desc: 'Şehir merkezi. Tarihi çarşı bölgesi ve çevresi yürüyüş için keyifli.'
      },
      {
        title: '🏰 Aksaray Kalesi (Merkez)',
        coords: [38.3726, 34.0283],
        desc: 'Şehrin merkezinde, tarihî izleriyle bilinen bölge.'
      },
      {
        title: '🏞️ Ihlara Vadisi (Güzelyurt)',
        coords: [38.2242, 34.1131],
        desc: 'Melendiz Çayı boyunca kanyon yürüyüş rotaları ve kaya oyma yapılar.'
      },
      {
        title: '⛪ Selime Katedrali (Selime)',
        coords: [38.2926, 34.2518],
        desc: 'Kapadokya kaya oyma mimarisinin etkileyici örneklerinden biri.'
      },
      {
        title: '🕍 Manastır Vadisi (Güzelyurt)',
        coords: [38.2779, 34.3172],
        desc: 'Güzelyurt çevresinde, kaya oyma kiliseler ve vadiler.'
      },
      {
        title: '🌋 Hasan Dağı (Dağ Yürüyüşü)',
        coords: [38.1151, 34.1694],
        desc: 'Bölgenin sembol volkanı. Doğa yürüyüşü ve zirve tırmanışı için popüler.'
      },
      {
        title: '🕌 Sultanhanı Kervansarayı',
        coords: [38.2476, 33.5494],
        desc: 'Anadolu Selçuklu döneminin en büyük kervansaraylarından; avlusu ve taş işçiliğiyle ünlü.'
      },
      {
        title: '🕳️ Acıgöl (Krater Gölü)',
        coords: [38.5574, 33.5418],
        desc: 'Volkanik kökenli krater gölü. Fotoğraf için çok güzel manzaralar sunar.'
      }
    ];

    // Haritayı başlat
    const map = L.map('map', {
      center: places[0].coords,
      zoom: 10,
      scrollWheelZoom: false  // Sayfada kaydırmayı engellemez
    });

    // OpenStreetMap katmanı
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© <a href="https://openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> katkıda bulunanlar'
    }).addTo(map);

    // Özel marker ikonu (altın renkli)
    const goldIcon = L.divIcon({
      className: '',
      html: `<div style="
        width:44px; height:44px;
        background:linear-gradient(135deg,#c8a97e,#e0c89a);
        border-radius:50% 50% 50% 0; transform:rotate(-45deg);
        border:3px solid #0d0d0d;
        box-shadow:0 4px 16px rgba(200,169,126,.5);
        display:flex; align-items:center; justify-content:center;">
        <span style="transform:rotate(45deg);font-size:20px;line-height:1">📍</span>
      </div>`,
      iconSize: [44, 44],
      iconAnchor: [22, 44],
      popupAnchor: [0, -50]
    });

    const markers = [];
    places.forEach(function (p, idx) {
      const popupHtml = `
        <div style="font-family:'DM Sans',sans-serif; text-align:left; padding:8px 8px;">
          <div style="font-weight:700; color:#c8a97e; font-size:1rem; margin-bottom:6px;">
            ${p.title}
          </div>
          <div style="color:#b7b0a6; font-size:.9rem; line-height:1.55;">
            ${p.desc}
          </div>
          <div style="margin-top:10px; color:#7f786f; font-size:.8rem;">
            Konum: ${p.coords[0].toFixed(4)}, ${p.coords[1].toFixed(4)}
          </div>
        </div>`;

      const m = L.marker(p.coords, { icon: goldIcon }).addTo(map).bindPopup(popupHtml, { maxWidth: 260 });
      markers.push(m);

      // İlk marker'ı aç
      if (idx === 0) m.openPopup();
    });

    // Tüm konumları kapsayacak şekilde kadrajla
    const bounds = L.latLngBounds(places.map(function (p) { return p.coords; }));
    map.fitBounds(bounds.pad(0.18));

    // Animasyon/yerleşim sonrası boyutu düzelt (boş harita sorununu giderir)
    const refreshLeafletSize = function () {
      try { map.invalidateSize(); } catch (_) {}
    };
    window.addEventListener('load', refreshLeafletSize, { once: true });
    window.addEventListener('resize', refreshLeafletSize);
    setTimeout(refreshLeafletSize, 350);
  }


  /* =================================================
     3. OPENLAYERS HARİTA — sadece iletisim.html'de çalışır
        Merkez: Aksaray İl Müdürlüğü bölgesi
     ================================================= */
  const olContainer = document.getElementById('ol-map');

  if (olContainer && typeof ol !== 'undefined') {

    // Aksaray koordinatları (OpenLayers EPSG:3857 projeksiyon kullanır)
    // Önce WGS84 (lon, lat) → EPSG:3857'ye dönüştür
    const aksarayLon = 34.0292;
    const aksarayLat = 38.3693;
    const center = ol.proj.fromLonLat([aksarayLon, aksarayLat]);

    // Popup elementi
    const popupEl      = document.getElementById('ol-popup');
    const popupContent = document.getElementById('ol-popup-content');

    // Popup overlay
    const popup = new ol.Overlay({
      element: popupEl,
      positioning: 'bottom-center',
      stopEvent: false,
      offset: [0, -50]
    });

    // Haritayı oluştur
    const olMap = new ol.Map({
      target: 'ol-map',
      layers: [
        // OpenStreetMap katmanı
        new ol.layer.Tile({
          source: new ol.source.OSM()
        })
      ],
      view: new ol.View({
        center: center,
        zoom: 14
      })
    });

    olMap.addOverlay(popup);

    // Marker için vektör katmanı
    const markerFeature = new ol.Feature({
      geometry: new ol.geom.Point(center),
      name: 'Aksaray Çevre, Şehircilik ve İklim Değişikliği İl Müdürlüğü',
      desc: 'Bilgisayar Mühendisi Çağdaş Behzat CENGİZ'
    });

    // Marker stili — altın daire
    const markerStyle = new ol.style.Style({
      image: new ol.style.Circle({
        radius: 12,
        fill: new ol.style.Fill({ color: '#c8a97e' }),
        stroke: new ol.style.Stroke({ color: '#0d0d0d', width: 3 })
      }),
      text: new ol.style.Text({
        text: '🏛️',
        font: '20px sans-serif',
        offsetY: -28
      })
    });

    markerFeature.setStyle(markerStyle);

    // Vektör kaynağı ve katmanı
    const vectorSource = new ol.source.Vector({ features: [markerFeature] });
    const vectorLayer  = new ol.layer.Vector({ source: vectorSource });
    olMap.addLayer(vectorLayer);

    // Marker'a tıklayınca popup aç
    olMap.on('click', function (evt) {
      const feature = olMap.forEachFeatureAtPixel(evt.pixel, function (f) { return f; });

      if (feature) {
        const coords = feature.getGeometry().getCoordinates();
        popup.setPosition(coords);
        popupContent.innerHTML = `
          <div style="font-family:'DM Sans',sans-serif;padding:6px;text-align:center;">
            <strong style="font-size:.95rem;color:#c8a97e;">🏛️ ${feature.get('name')}</strong><br>
            <span style="font-size:.82rem;color:#888;">${feature.get('desc')}</span>
          </div>`;
        popupEl.style.display = 'block';
      } else {
        popupEl.style.display = 'none';
      }
    });

    // İmleç değişimi — feature üzerinde pointer
    olMap.on('pointermove', function (evt) {
      const hit = olMap.hasFeatureAtPixel(evt.pixel);
      olMap.getViewport().style.cursor = hit ? 'pointer' : '';
    });

    // Popup başlangıçta göster
    setTimeout(function () {
      popup.setPosition(center);
      popupContent.innerHTML = `
        <div style="font-family:'DM Sans',sans-serif;padding:6px;text-align:center;">
          <strong style="font-size:.95rem;color:#c8a97e;">🏛️ Aksaray Çevre ve Şehircilik İl Müdürlüğü</strong><br>
          <span style="font-size:.82rem;color:#888;">Benim çalıştığım yer 💛</span>
        </div>`;
      popupEl.style.display = 'block';
    }, 800);

    // Animasyon/yerleşim sonrası boyutu düzelt
    const refreshOlSize = function () {
      try { olMap.updateSize(); } catch (_) {}
    };
    window.addEventListener('load', refreshOlSize, { once: true });
    window.addEventListener('resize', refreshOlSize);
    setTimeout(refreshOlSize, 350);
  }


  /* =================================================
     4. İLETİŞİM FORMU — iletisim.html
     ================================================= */
  const contactForm = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');
  const formError   = document.getElementById('formError');

  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();

      const nameEl    = document.getElementById('name');
      const emailEl   = document.getElementById('email');
      const messageEl = document.getElementById('message');

      const name    = nameEl ? nameEl.value.trim() : '';
      const email   = emailEl ? emailEl.value.trim() : '';
      const message = messageEl ? messageEl.value.trim() : '';

      const setError = function (msg, focusEl) {
        if (formError) {
          formError.textContent = msg;
          formError.style.display = 'block';
        }
        if (focusEl && typeof focusEl.focus === 'function') focusEl.focus();
      };

      const clearError = function () {
        if (formError) {
          formError.textContent = '';
          formError.style.display = 'none';
        }
      };

      clearError();

      // Boş alan kontrolü
      if (!name || !email || !message) {
        setError('Lütfen tüm alanları doldurun.', !name ? nameEl : (!email ? emailEl : messageEl));
        return;
      }

      // E-posta format kontrolü
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        setError('Lütfen geçerli bir e-posta adresi girin.', emailEl);
        return;
      }

      // Gerçek bir backend olmadığından simüle ediyoruz
      console.log('Form verileri:', { name, email, message });

      // Formu gizle, başarı mesajını göster
      contactForm.style.display = 'none';
      if (formSuccess) formSuccess.style.display = 'block';
      if (formError) formError.style.display = 'none';
    });
  }

}); // DOMContentLoaded sonu
