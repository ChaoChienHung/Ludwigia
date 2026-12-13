// Site root, the one place every runtime/asset path is resolved from. This file always sits at
// <root>/core/site/01-bootstrap.js, so its own URL gives the root on every page, at any depth
// and under any deploy prefix (e.g. GitHub Pages' /Ludwigia/), without listing folder names.
// Falls back to the page's own folder when there is no script URL (e.g. the Node smoke test).
const SITE_ROOT_URL = (() => {
  const src = document.currentScript && document.currentScript.src;
  try {
    if (src && /\/core\/site\/[^/]*$/.test(new URL(src).pathname)) return new URL("../../", src).href;
    return new URL("./", window.location.href).href;
  } catch (e) {
    return "";
  }
})();

// Resolve a root-relative path ("pages/search.html", "assets/x.js?v=1") to an absolute URL.
const resolveProjectPath = (rel) => {
  const cleaned = String(rel || "").replace(/^\/+/, "");
  return SITE_ROOT_URL ? new URL(cleaned, SITE_ROOT_URL).href : cleaned;
};

window.LudwigSite = Object.freeze({ rootUrl: SITE_ROOT_URL, resolve: resolveProjectPath });

if (window.AOS && typeof window.AOS.init === 'function') {
  window.AOS.init({
    duration: 900,
    offset: 80,
  });
}

const navbar = document.querySelector('.custom-nav');

if (navbar) {
  let lastScrollY = window.scrollY;

  window.addEventListener('scroll', () => {
    const current = window.scrollY;

    if (current > lastScrollY && current > 80) {
      navbar.classList.add('show');
    } else if (current < lastScrollY) {
      navbar.classList.remove('show');
    }

    lastScrollY = current;
  });
}

// Dropdown parent link clickable on desktop
document.querySelectorAll('.dropdown-toggle').forEach(function(dropdown) {
  dropdown.addEventListener('click', function() {
    if (window.innerWidth >= 992) {
      const href = String(this.getAttribute('href') || '');
      if (!href || href === '#') return;
      window.location.href = this.href;
    }
  });
});

const themeToggle = document.getElementById("theme-toggle");

window.enhanceProgressiveImage = (img) => {
  if (!img || (img.complete && img.naturalWidth > 0)) return;
  if (img.classList.contains("img-fade-pending") || img.classList.contains("img-fade-ready")) return;
  img.classList.add("img-fade-pending");
  const reveal = () => {
    img.classList.remove("img-fade-pending");
    img.classList.add("img-fade-ready");
  };
  img.addEventListener("load", reveal, { once: true });
  img.addEventListener("error", reveal, { once: true });
};

const initProgressiveImages = () => {
  const imgs = document.querySelectorAll(
    ".note-image img, .section-entry-cover img, .project-carousel-media img, .project-card-media img"
  );
  imgs.forEach((img) => window.enhanceProgressiveImage(img));
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initProgressiveImages, { once: true });
} else {
  initProgressiveImages();
}

