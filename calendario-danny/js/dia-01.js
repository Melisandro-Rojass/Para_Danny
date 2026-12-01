/**
 * PROYECTO: 15 DÍAS PARA DANNY ♡ - LÓGICA DEL DÍA 1
 * Ruta: js/dia-01.js
 * Funcionalidad: Animación de entrada de estrofas y navegación por teclado.
 */

(function () {
  'use strict';

  // Navegación accesible: si el usuario presiona Escape, regresa al calendario
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      const backBtn = document.getElementById('btn-back-calendar') || document.getElementById('btn-return-calendar');
      if (backBtn && backBtn.href) {
        window.location.href = backBtn.href;
      }
    }
  });

  // Efecto suave de clic en el botón de retorno
  const returnBtn = document.getElementById('btn-return-calendar');
  if (returnBtn) {
    returnBtn.addEventListener('click', function (e) {
      const card = document.querySelector('.dedicated-poem-card');
      if (card) {
        card.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
        card.style.opacity = '0.9';
        card.style.transform = 'scale(0.99)';
      }
    });
  }

})();
