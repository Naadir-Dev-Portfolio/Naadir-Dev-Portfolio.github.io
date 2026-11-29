/* Employer-facing concept layer.
   The original project engine remains untouched in main.js. */
(() => {
  'use strict';

  const root = document.getElementById('featured-projects-grid');
  const portfolio = window.__PORTFOLIO;
  const selections = window.__FEATURED_PROJECTS;

  if (!root) return;

  const escapeHtml = value => String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');

  const manifestSection = key =>
    portfolio?.MANIFEST?.find(section => section.key === key);

  const resolveSelection = selection => {
    const section = manifestSection(selection.section);
    const category = section?.categories?.find(item => item.key === selection.category);
    const projects = portfolio?.DATA?.[selection.section]?.[selection.category] || [];
    const project = projects.find(item => item.title === selection.title);
    return project ? { project, section, category } : null;
  };

  const imageFor = project =>
    project.imgFeatured || project.img || project.imgs?.[0] || '';

  const videoFor = project => {
    if (project.video) return project.video;
    return project.videoId ? `https://www.youtube.com/watch?v=${project.videoId}` : '';
  };

  const projectLinks = project => [
    project.demo ? { label: 'Live project', href: project.demo } : null,
    videoFor(project) ? { label: 'Watch video', href: videoFor(project) } : null,
    project.details ? { label: 'View project', href: project.details } : null,
    project.code ? { label: 'View code', href: project.code } : null
  ].filter(Boolean);

  const resolved = Array.isArray(selections)
    ? selections.map(resolveSelection).filter(Boolean)
    : [];

  if (!portfolio || !Array.isArray(selections) || !resolved.length) {
    root.innerHTML = '<p class="featured-projects-error">Featured projects could not be loaded. Check the entries in <code>assets/js/featured-projects.js</code>.</p>';
    return;
  }

  const slides = resolved.map(({ project, section, category }, index) => {
    const tags = (project.tags || []).slice(0, 4);
    const links = projectLinks(project).slice(0, 3);
    const primaryLink = links[0];
    const secondaryLinks = links.slice(1);
    const imageSrc = imageFor(project);
    const visualLabel = tags.slice(0, 3).join(' / ') || category?.label || 'Project study';

    return `
      <article
        class="project-showcase__slide${index === 0 ? ' is-active' : ''}"
        role="group"
        aria-roledescription="slide"
        aria-label="${escapeHtml(project.title)}"
        aria-hidden="${index === 0 ? 'false' : 'true'}"
      >
        <figure class="project-showcase__media${imageSrc ? ' has-image' : ''}">
          <div class="project-showcase__visual" aria-hidden="true">
            <span>${escapeHtml(section?.label || 'Portfolio project')}</span>
            <strong>${escapeHtml(category?.label || 'Project study')}</strong>
            <small>${escapeHtml(visualLabel)}</small>
          </div>
          ${imageSrc ? `<img src="${escapeHtml(imageSrc)}" alt="Preview of ${escapeHtml(project.title)}" loading="${index === 0 ? 'eager' : 'lazy'}">` : ''}
          <figcaption class="project-showcase__sr-only">Project preview for ${escapeHtml(project.title)}</figcaption>
        </figure>

        <div class="project-showcase__content">
          <p class="project-showcase__eyebrow">
            ${escapeHtml(section?.label || 'Project')}
            <span aria-hidden="true">/</span>
            ${escapeHtml(category?.label || 'Independent work')}
          </p>
          <h3>${escapeHtml(project.title)}</h3>
          <p class="project-showcase__copy">${escapeHtml(project.desc)}</p>

          ${tags.length ? `
            <p class="project-showcase__stack" aria-label="Built with ${escapeHtml(tags.join(', '))}">
              ${tags.map(tag => `<span>${escapeHtml(tag)}</span>`).join('')}
            </p>` : ''}

          <div class="project-showcase__links">
            ${primaryLink ? `
              <a class="project-showcase__primary-link" href="${escapeHtml(primaryLink.href)}" target="_blank" rel="noreferrer">
                ${escapeHtml(primaryLink.label)}
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 7l5 5-5 5"/></svg>
              </a>` : ''}
            ${secondaryLinks.map(link => `
              <a class="project-showcase__text-link" href="${escapeHtml(link.href)}" target="_blank" rel="noreferrer">
                ${escapeHtml(link.label)}<span aria-hidden="true"> ↗</span>
              </a>`).join('')}
          </div>
        </div>
      </article>`;
  }).join('');

  const dots = resolved.map(({ project }, index) => `
    <button
      class="project-showcase__dot${index === 0 ? ' is-active' : ''}"
      type="button"
      aria-label="Show ${escapeHtml(project.title)}"
      aria-current="${index === 0 ? 'true' : 'false'}"
    ><span aria-hidden="true"></span></button>`).join('');

  root.innerHTML = `
    <div class="container project-showcase" role="region" aria-roledescription="carousel" aria-label="My work" tabindex="0">
      <div class="section-head project-showcase__header">
        <h2 class="section-title">My Work</h2>
      </div>

      <div class="project-showcase__viewport">
        <div class="project-showcase__slides">${slides}</div>
      </div>

      <div class="project-showcase__controls" aria-label="Featured project controls">
        <button class="project-showcase__arrow project-showcase__arrow--prev" type="button" aria-label="Previous featured project">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H6M11 7l-5 5 5 5"/></svg>
        </button>
        <div class="project-showcase__dots" aria-label="Choose featured project">${dots}</div>
        <button class="project-showcase__arrow project-showcase__arrow--next" type="button" aria-label="Next featured project">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 7l5 5-5 5"/></svg>
        </button>
      </div>
    </div>`;

  const showcase = root.querySelector('.project-showcase');
  const slideElements = [...root.querySelectorAll('.project-showcase__slide')];
  const dotElements = [...root.querySelectorAll('.project-showcase__dot')];
  const nextButton = root.querySelector('.project-showcase__arrow--next');
  const previousButton = root.querySelector('.project-showcase__arrow--prev');
  const viewport = root.querySelector('.project-showcase__viewport');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let activeIndex = 0;
  let pointerStartX = null;
  let pointerStartY = null;
  let isAnimating = false;

  const syncState = nextIndex => {
    activeIndex = nextIndex;

    slideElements.forEach((slide, index) => {
      const isActive = index === activeIndex;
      slide.setAttribute('aria-hidden', String(!isActive));
      slide.querySelectorAll('a').forEach(link => {
        link.tabIndex = isActive ? 0 : -1;
      });
    });

    dotElements.forEach((dot, index) => {
      const isActive = index === activeIndex;
      dot.classList.toggle('is-active', isActive);
      dot.setAttribute('aria-current', String(isActive));
    });
  };

  const render = (requestedIndex, requestedDirection = 0) => {
    const nextIndex = (requestedIndex + slideElements.length) % slideElements.length;
    if (nextIndex === activeIndex || isAnimating) return;

    const oldSlide = slideElements[activeIndex];
    const nextSlide = slideElements[nextIndex];
    const direction = requestedDirection || (nextIndex > activeIndex ? 1 : -1);

    nextSlide.classList.add('is-active');
    oldSlide.classList.add('is-leaving');
    syncState(nextIndex);

    if (reducedMotion || typeof nextSlide.animate !== 'function') {
      oldSlide.classList.remove('is-active', 'is-leaving');
      return;
    }

    isAnimating = true;
    const distance = 24 * direction;
    const oldAnimation = oldSlide.animate([
      { opacity: 1, transform: 'translateX(0)' },
      { opacity: 0, transform: `translateX(${-distance}px)` }
    ], {
      duration: 260,
      easing: 'cubic-bezier(.4, 0, 1, 1)',
      fill: 'both'
    });

    const nextAnimation = nextSlide.animate([
      { opacity: 0, transform: `translateX(${distance}px)` },
      { opacity: 1, transform: 'translateX(0)' }
    ], {
      duration: 470,
      delay: 70,
      easing: 'cubic-bezier(.22, 1, .36, 1)',
      fill: 'both'
    });

    const nextMedia = nextSlide.querySelector('.project-showcase__media');
    const mediaAnimation = nextMedia.animate([
      { transform: 'scale(.985)', filter: 'saturate(.88)' },
      { transform: 'scale(1)', filter: 'saturate(1)' }
    ], {
      duration: 560,
      delay: 60,
      easing: 'cubic-bezier(.22, 1, .36, 1)',
      fill: 'both'
    });

    const animations = [oldAnimation, nextAnimation, mediaAnimation];
    Promise.allSettled(animations.map(animation => animation.finished)).then(() => {
      oldSlide.classList.remove('is-active', 'is-leaving');
      animations.forEach(animation => animation.cancel());
      isAnimating = false;
    });
  };

  nextButton.addEventListener('click', () => render(activeIndex + 1, 1));
  previousButton.addEventListener('click', () => render(activeIndex - 1, -1));

  dotElements.forEach((dot, index) => {
    dot.addEventListener('click', () => {
      render(index, index > activeIndex ? 1 : -1);
    });
  });

  showcase.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      render(activeIndex + 1, 1);
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      render(activeIndex - 1, -1);
    }
  });

  viewport.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    pointerStartX = event.clientX;
    pointerStartY = event.clientY;
  });

  viewport.addEventListener('pointerup', event => {
    if (pointerStartX === null || pointerStartY === null) return;
    const deltaX = event.clientX - pointerStartX;
    const deltaY = event.clientY - pointerStartY;
    pointerStartX = null;
    pointerStartY = null;

    if (Math.abs(deltaX) > 55 && Math.abs(deltaX) > Math.abs(deltaY)) {
      render(deltaX < 0 ? activeIndex + 1 : activeIndex - 1, deltaX < 0 ? 1 : -1);
    }
  });

  viewport.addEventListener('pointercancel', () => {
    pointerStartX = null;
    pointerStartY = null;
  });

  root.querySelectorAll('.project-showcase__media img').forEach(image => {
    image.addEventListener('error', () => {
      image.hidden = true;
      image.closest('.project-showcase__media')?.classList.remove('has-image');
    });
  });

  if (slideElements.length < 2) {
    root.querySelector('.project-showcase__controls').hidden = true;
  }

  syncState(0);

  const archive = document.querySelector('.project-archive-details');
  archive?.addEventListener('toggle', () => {
    if (archive.open) window.dispatchEvent(new Event('resize'));
  });
})();
