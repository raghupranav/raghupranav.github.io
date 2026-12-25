/* ==========================================================================
   Raghu Pranav Kunapareddy — Interactive Behaviors
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'rpk-theme';
  const GITHUB_USERNAME = 'raghupranav';
  const root = document.documentElement;

  /* ------------------------------------------------------------------------
     1. Light / Dark Theme Toggle
     ------------------------------------------------------------------------ */
  const themeToggle = document.getElementById('theme-toggle');

  function applyTheme(theme, persist) {
    root.setAttribute('data-theme', theme);
    if (themeToggle) {
      const isDark = theme === 'dark';
      themeToggle.setAttribute('aria-pressed', String(isDark));
      themeToggle.setAttribute(
        'aria-label',
        isDark ? 'Switch to light theme' : 'Switch to dark theme'
      );
    }
    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, theme);
      } catch (err) {
        // Ignore storage errors in restricted environments
      }
    }
  }

  // Sync initial button state with the theme hydrated in <head>
  applyTheme(root.getAttribute('data-theme') || 'light', false);

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      const current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      applyTheme(current === 'dark' ? 'light' : 'dark', true);
    });
  }

  // Respect system preference changes if user hasn't chosen manually
  if (window.matchMedia) {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    mediaQuery.addEventListener('change', function (event) {
      try {
        if (!localStorage.getItem(STORAGE_KEY)) {
          applyTheme(event.matches ? 'dark' : 'light', false);
        }
      } catch (err) {
        applyTheme(event.matches ? 'dark' : 'light', false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Sticky Header Hairline & Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const header = document.getElementById('site-header');
  const menuToggle = document.getElementById('menu-toggle');
  const siteNav = document.getElementById('site-nav');

  function updateHeaderScroll() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  }

  updateHeaderScroll();
  window.addEventListener('scroll', updateHeaderScroll, { passive: true });

  function setMenuOpen(isOpen) {
    if (!siteNav || !menuToggle) return;
    siteNav.classList.toggle('is-open', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
  }

  if (menuToggle && siteNav) {
    menuToggle.addEventListener('click', function () {
      const nextState = !siteNav.classList.contains('is-open');
      setMenuOpen(nextState);
    });

    siteNav.querySelectorAll('.nav-link').forEach(function (link) {
      link.addEventListener('click', function () {
        setMenuOpen(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && siteNav.classList.contains('is-open')) {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });

    document.addEventListener('click', function (event) {
      if (
        siteNav.classList.contains('is-open') &&
        !siteNav.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Active Section Scroll-Spy
     ------------------------------------------------------------------------ */
  const navLinks = Array.from(document.querySelectorAll('.nav-link[data-nav]'));
  const sections = navLinks
    .map(function (link) {
      return document.getElementById(link.getAttribute('data-nav'));
    })
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length > 0) {
    const navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          const activeId = entry.target.id;
          navLinks.forEach(function (link) {
            link.classList.toggle('is-active', link.getAttribute('data-nav') === activeId);
          });
        });
      },
      {
        rootMargin: '-30% 0px -55% 0px',
        threshold: 0
      }
    );

    sections.forEach(function (section) {
      navObserver.observe(section);
    });
  }

  /* ------------------------------------------------------------------------
     4. Subtle Scroll Reveal
     ------------------------------------------------------------------------ */
  const revealElements = Array.from(document.querySelectorAll('.reveal:not(.is-visible)'));
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach(function (el) {
      el.classList.add('is-visible');
    });
  } else if (revealElements.length > 0) {
    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: '0px 0px -48px 0px',
        threshold: 0.08
      }
    );

    revealElements.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* ------------------------------------------------------------------------
     5. Project Category Filter
     ------------------------------------------------------------------------ */
  const filterButtons = Array.from(document.querySelectorAll('.filter-btn[data-filter]'));
  const projectCards = Array.from(document.querySelectorAll('#project-list .project-card'));

  filterButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const category = btn.getAttribute('data-filter');

      filterButtons.forEach(function (b) {
        const isSelected = b === btn;
        b.classList.toggle('is-active', isSelected);
        b.setAttribute('aria-pressed', String(isSelected));
      });

      projectCards.forEach(function (card) {
        const categories = (card.getAttribute('data-category') || '').split(/\s+/);
        const matches = category === 'all' || categories.includes(category);
        card.hidden = !matches;
      });
    });
  });

  /* ------------------------------------------------------------------------
     6. Copy Website Link Button
     ------------------------------------------------------------------------ */
  const copyBtn = document.getElementById('copy-site-url');
  const copyFeedback = document.getElementById('copy-feedback');
  let copyTimer = null;

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      const valueToCopy = copyBtn.getAttribute('data-copy') || window.location.href;
      if (!navigator.clipboard || !navigator.clipboard.writeText) return;

      navigator.clipboard.writeText(valueToCopy).then(function () {
        if (!copyFeedback) return;
        copyFeedback.classList.add('is-visible');
        window.clearTimeout(copyTimer);
        copyTimer = window.setTimeout(function () {
          copyFeedback.classList.remove('is-visible');
        }, 2000);
      }).catch(function () {
        // Silently ignore clipboard denial
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. Automatic Public GitHub Repository Feed (enhances silently when repos exist)
     ------------------------------------------------------------------------ */
  const githubFeed = document.getElementById('github-feed');
  const githubRepoList = document.getElementById('github-repo-list');

  function createRepoCard(repo, index) {
    const article = document.createElement('article');
    article.className = 'project-card';

    const num = document.createElement('span');
    num.className = 'project-num';
    num.textContent = String(index + 1).padStart(2, '0');

    const body = document.createElement('div');
    body.className = 'project-body';

    const title = document.createElement('h3');
    title.className = 'project-title';
    title.textContent = repo.name;

    const desc = document.createElement('p');
    desc.className = 'project-desc';
    desc.textContent = repo.description || 'Public repository on GitHub.';

    const meta = document.createElement('div');
    meta.className = 'project-meta';
    if (repo.language) {
      const langSpan = document.createElement('span');
      langSpan.textContent = repo.language;
      meta.appendChild(langSpan);
    }
    if (repo.stargazers_count > 0) {
      const starSpan = document.createElement('span');
      starSpan.textContent = repo.stargazers_count + (repo.stargazers_count === 1 ? ' star' : ' stars');
      meta.appendChild(starSpan);
    }
    const updatedSpan = document.createElement('span');
    updatedSpan.textContent = 'Updated ' + new Date(repo.updated_at).toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric'
    });
    meta.appendChild(updatedSpan);

    body.appendChild(title);
    body.appendChild(desc);
    body.appendChild(meta);

    const link = document.createElement('a');
    link.className = 'project-link';
    link.href = repo.html_url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.innerHTML =
      '<span>Repository</span>' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M7 17L17 7M9 7h8v8"></path></svg>';

    article.appendChild(num);
    article.appendChild(body);
    article.appendChild(link);
    return article;
  }

  if (githubFeed && githubRepoList && window.fetch) {
    fetch('https://api.github.com/users/' + encodeURIComponent(GITHUB_USERNAME) + '/repos?sort=updated&per_page=6')
      .then(function (response) {
        if (!response.ok) return [];
        return response.json();
      })
      .then(function (repos) {
        if (!Array.isArray(repos)) return;
        const filtered = repos.filter(function (repo) {
          return !repo.fork && repo.name.toLowerCase() !== (GITHUB_USERNAME + '.github.io').toLowerCase();
        }).slice(0, 4);

        if (filtered.length === 0) return;

        filtered.forEach(function (repo, idx) {
          githubRepoList.appendChild(createRepoCard(repo, idx));
        });
        githubFeed.hidden = false;
      })
      .catch(function () {
        // Keep curated showcase cleanly displayed if offline or rate-limited
      });
  }

  /* ------------------------------------------------------------------------
     8. Footer Year
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
