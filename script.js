document.addEventListener('DOMContentLoaded', function () {
  const carouselEl = document.getElementById('workCarousel');
  const slides = Array.from(carouselEl.querySelectorAll('.carousel-item'));
  const dots = document.getElementById('carouselDots');
  const slideNumber = document.getElementById('slideNumber');
  const visibleCount = document.getElementById('visibleCount');
  const search = document.getElementById('workSearch');
  const empty = document.getElementById('filterEmpty');
  let activeFilter = 'all';
  let query = '';
  let visibleSlides = slides.slice();
  let currentIndex = 0;

  function showSlide(index) {
    if (!visibleSlides.length) return;
    currentIndex = (index + visibleSlides.length) % visibleSlides.length;
    slides.forEach(slide => {
      slide.classList.remove('active');
      slide.style.display = 'none';
    });
    const activeSlide = visibleSlides[currentIndex];
    activeSlide.classList.add('active');
    activeSlide.style.display = 'block';
    Array.from(dots.children).forEach((dot, i) => dot.classList.toggle('active', i === currentIndex));
    slideNumber.innerHTML = String(currentIndex + 1).padStart(2, '0') + ' <small>/ ' + String(visibleSlides.length).padStart(2, '0') + '</small>';
  }

  function makeDots() {
    dots.innerHTML = '';
    visibleSlides.forEach((slide, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', 'Перейти к работе ' + (index + 1));
      button.addEventListener('click', () => showSlide(index));
      dots.appendChild(button);
    });
  }

  function applyFilters() {
    const activeSlide = visibleSlides[currentIndex];
    visibleSlides = slides.filter(slide => {
      const categoryMatch = activeFilter === 'all' || slide.dataset.category === activeFilter;
      const textMatch = (slide.dataset.title + ' ' + slide.textContent).toLowerCase().includes(query);
      return categoryMatch && textMatch;
    });
    visibleCount.textContent = visibleSlides.length;
    empty.classList.toggle('d-none', visibleSlides.length !== 0);
    carouselEl.querySelector('.carousel-inner').classList.toggle('d-none', visibleSlides.length === 0);
    carouselEl.querySelector('.carousel-controls').classList.toggle('d-none', visibleSlides.length === 0);
    makeDots();
    if (visibleSlides.length) {
      const retainedIndex = visibleSlides.indexOf(activeSlide);
      showSlide(retainedIndex >= 0 ? retainedIndex : 0);
    } else {
      slides.forEach(slide => { slide.classList.remove('active'); slide.style.display = 'none'; });
      slideNumber.innerHTML = '— <small>/ —</small>';
    }
  }

  document.getElementById('prevWork').addEventListener('click', () => showSlide(currentIndex - 1));
  document.getElementById('nextWork').addEventListener('click', () => showSlide(currentIndex + 1));
  document.querySelectorAll('[data-filter]').forEach(button => {
    button.addEventListener('click', function () {
      document.querySelectorAll('[data-filter]').forEach(item => item.classList.remove('active'));
      this.classList.add('active');
      activeFilter = this.dataset.filter;
      applyFilters();
    });
  });
  search.addEventListener('input', function () {
    query = this.value.trim().toLowerCase();
    applyFilters();
  });

  const modal = document.getElementById('detailsModal');
  modal.addEventListener('show.bs.modal', function (event) {
    const trigger = event.relatedTarget;
    document.getElementById('detailsModalLabel').textContent = trigger.dataset.title || 'О работе';
    document.getElementById('detailsModalBody').textContent = trigger.dataset.description || '';
  });

  const toastEl = document.getElementById('welcomeToast');
  if (toastEl) new bootstrap.Toast(toastEl, { delay: 4200 }).show();

  document.querySelectorAll('#navbarContent .nav-link').forEach(link => {
    link.addEventListener('click', () => {
      const menu = document.getElementById('navbarContent');
      if (menu.classList.contains('show')) bootstrap.Collapse.getOrCreateInstance(menu).hide();
    });
  });

  applyFilters();
});
