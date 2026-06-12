/* ═══════════════════════════════════════════════
   RunTrack · Presentación de defensa
   Navegación + gráficos Chart.js + animaciones
   ═══════════════════════════════════════════════ */

(function () {
  'use strict';

  const slides = Array.from(document.querySelectorAll('.slide'));
  const total = slides.length;
  const contador = document.getElementById('contador');
  const progreso = document.getElementById('progreso');
  const btnPrev = document.getElementById('btnPrev');
  const btnNext = document.getElementById('btnNext');
  const btnFull = document.getElementById('btnFull');
  const dotsWrap = document.getElementById('dots');

  let actual = 0;
  let chartFlujo = null;
  let donaInversion = null;

  /* ── Crear puntos de navegación ── */
  slides.forEach(function (_, i) {
    const d = document.createElement('button');
    d.title = 'Diapositiva ' + (i + 1);
    d.addEventListener('click', function () { mostrar(i); });
    dotsWrap.appendChild(d);
  });
  const dots = Array.from(dotsWrap.children);

  /* ── Navegación principal ── */
  function mostrar(indice) {
    if (indice < 0 || indice > total - 1 || indice === actual && slides[actual].classList.contains('active')) {
      if (indice < 0 || indice > total - 1) return;
    }

    slides[actual].classList.remove('active');
    actual = indice;
    const slide = slides[actual];
    slide.classList.add('active');

    // Reiniciar animaciones de los elementos .reveal
    slide.querySelectorAll('.reveal').forEach(function (el) {
      el.style.animation = 'none';
      void el.offsetHeight; // forzar reflow
      el.style.animation = '';
    });

    contador.textContent = (actual + 1) + ' / ' + total;
    progreso.style.width = (((actual + 1) / total) * 100) + '%';
    dots.forEach(function (d, i) { d.classList.toggle('activo', i === actual); });

    // Gráficos: crearlos al entrar a su diapositiva
    if (slide.id === 's8') setTimeout(crearDona, 350);
    if (slide.id === 's9') setTimeout(crearFlujo, 350);
  }

  function siguiente() { mostrar(actual + 1); }
  function anterior()  { mostrar(actual - 1); }

  btnNext.addEventListener('click', siguiente);
  btnPrev.addEventListener('click', anterior);
  btnFull.addEventListener('click', pantallaCompleta);

  function pantallaCompleta() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(function () {});
    } else {
      document.exitFullscreen();
    }
  }

  /* ── Teclado ── */
  document.addEventListener('keydown', function (e) {
    switch (e.key) {
      case 'ArrowRight':
      case 'PageDown':
      case ' ':
        e.preventDefault(); siguiente(); break;
      case 'ArrowLeft':
      case 'PageUp':
        e.preventDefault(); anterior(); break;
      case 'Home':
        e.preventDefault(); mostrar(0); break;
      case 'End':
        e.preventDefault(); mostrar(total - 1); break;
      case 'f':
      case 'F':
        pantallaCompleta(); break;
    }
  });

  /* ── Gestos táctiles ── */
  let touchX = null;
  document.addEventListener('touchstart', function (e) {
    touchX = e.changedTouches[0].clientX;
  }, { passive: true });

  document.addEventListener('touchend', function (e) {
    if (touchX === null) return;
    const delta = e.changedTouches[0].clientX - touchX;
    if (Math.abs(delta) > 60) (delta < 0 ? siguiente : anterior)();
    touchX = null;
  }, { passive: true });

  /* ══════════════ GRÁFICOS (Chart.js) ══════════════ */

  /* Dona: distribución de la inversión (D8) */
  function crearDona() {
    if (donaInversion || typeof Chart === 'undefined') return;
    const ctx = document.getElementById('donaInversion');
    if (!ctx) return;

    donaInversion = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Equipo propio', 'Gastos preoperativos', 'Capital de trabajo', 'Contingencia'],
        datasets: [{
          data: [4800, 2600, 4766, 634],
          backgroundColor: ['#3b82f6', '#f97316', '#10b981', '#8b5cf6'],
          borderWidth: 3,
          borderColor: '#ffffff',
          hoverOffset: 10
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '62%',
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: function (c) {
                const pct = (c.parsed / 12800 * 100).toFixed(1);
                return ' Bs. ' + c.parsed.toLocaleString('es-BO') + ' (' + pct + '%)';
              }
            }
          }
        },
        animation: { animateRotate: true, duration: 900 }
      }
    });
  }

  /* Barras: flujo de caja proyectado (D9) */
  function crearFlujo() {
    if (chartFlujo || typeof Chart === 'undefined') return;
    const ctx = document.getElementById('chartFlujo');
    if (!ctx) return;

    const grad = ctx.getContext('2d').createLinearGradient(0, 0, 0, 260);
    grad.addColorStop(0, '#10b981');
    grad.addColorStop(1, '#059669');

    chartFlujo = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Año 1', 'Año 2', 'Año 3'],
        datasets: [{
          label: 'Flujo neto (Bs.)',
          data: [738, 11568, 23088],
          backgroundColor: grad,
          borderRadius: 12,
          maxBarThickness: 110
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: function (c) { return ' Bs. ' + c.parsed.y.toLocaleString('es-BO'); }
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            grid: { color: 'rgba(100,116,139,.12)' },
            ticks: {
              color: '#64748b',
              callback: function (v) { return v.toLocaleString('es-BO'); }
            }
          },
          x: {
            grid: { display: false },
            ticks: { color: '#0f172a', font: { weight: 700, size: 13 } }
          }
        },
        animation: { duration: 900, easing: 'easeOutQuart' }
      }
    });
  }

  /* Estado inicial */
  mostrar(0);
})();
