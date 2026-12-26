(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll("[data-year]").forEach((year) => {
    year.textContent = new Date().getFullYear();
  });

  /**
   * Easy selector helper function
   */
  const select = (el, all = false) => {
    el = el.trim();
    if (all) {
      return [...document.querySelectorAll(el)];
    } else {
      return document.querySelector(el);
    }
  };

  /**
   * Easy event listener function
   */
  const on = (type, el, listener, all = false) => {
    let selectEl = select(el, all);
    if (selectEl) {
      if (all) {
        selectEl.forEach((e) => e.addEventListener(type, listener));
      } else {
        selectEl.addEventListener(type, listener);
      }
    }
  };

  /**
   * Easy on scroll event listener
   */
  const onscroll = (el, listener) => {
    el.addEventListener("scroll", listener);
  };

  /**
   * Navbar links active state on scroll
   */
  let navbarlinks = select("#navbar .scrollto", true);
  const navbarlinksActive = () => {
    const atEnd = Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight;
    const position = atEnd ? document.documentElement.scrollHeight - 1 : window.scrollY + 150;
    navbarlinks.forEach((navbarlink) => {
      if (!navbarlink.hash) return;
      let section = select(navbarlink.hash);
      if (!section) return;
      if (
        position >= section.offsetTop &&
        position <= section.offsetTop + section.offsetHeight
      ) {
        navbarlink.classList.add("active");
      } else {
        navbarlink.classList.remove("active");
      }
    });
  };
  window.addEventListener("load", navbarlinksActive);
  onscroll(document, navbarlinksActive);

  /**
   * Scrolls to an element with header offset
   */
  const scrollto = (el) => {
    let elementPos = select(el).offsetTop;
    window.scrollTo({
      top: elementPos,
      behavior: reduceMotion ? "instant" : "smooth",
    });
  };

  /**
   * Back to top button
   */
  let backtotop = select(".back-to-top");
  if (backtotop) {
    const toggleBacktotop = () => {
      if (window.scrollY > 100) {
        backtotop.classList.add("active");
      } else {
        backtotop.classList.remove("active");
      }
    };
    window.addEventListener("load", toggleBacktotop);
    onscroll(document, toggleBacktotop);
  }

  /**
   * Mobile nav toggle
   */
  const toggle = select(".mobile-nav-toggle");
  const header = select("#header");
  const mobile = window.matchMedia("(max-width: 1199px)");
  function setMenu(open) {
    document.body.classList.toggle("mobile-nav-active", open);
    toggle.classList.toggle("bi-list", !open);
    toggle.classList.toggle("bi-x", open);
    toggle.setAttribute("aria-expanded", String(open));
    header.inert = mobile.matches && !open;
  }

  if (toggle) {
    setMenu(false);
    mobile.addEventListener("change", () => setMenu(false));
    toggle.addEventListener("click", () => {
      const open = !document.body.classList.contains("mobile-nav-active");
      setMenu(open);
      if (open) header.querySelector("a").focus();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && document.body.classList.contains("mobile-nav-active")) {
        setMenu(false);
        toggle.focus();
      }
    });
  }

  on("click", ".scrollto", function (event) {
    const destination = document.getElementById(this.hash.slice(1));
    if (!destination) return;
    event.preventDefault();
    if (toggle) setMenu(false);
    if (location.protocol !== "file:") history.replaceState(null, "", this.hash);
    destination.setAttribute("tabindex", "-1");
    destination.focus({ preventScroll: true });
    scrollto(this.hash);
  }, true);

  window.addEventListener("load", () => {
    const target = document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView();
  });

  /**
   * Hero type effect
   */
  const typed = select(".typed");
  if (typed && !reduceMotion) {
    typed.textContent = "";
    let typed_strings = typed.getAttribute("data-typed-items");
    typed_strings = typed_strings.split(",");
    new Typed(".typed", {
      strings: typed_strings,
      loop: true,
      typeSpeed: 100,
      backSpeed: 50,
      backDelay: 2000,
    });
  }

  /**
   * Portfolio isotope and filter
   */
  window.addEventListener("load", () => {
    let portfolioContainer = select(".portfolio-container");
    if (portfolioContainer) {
      let portfolioIsotope = new Isotope(portfolioContainer, {
        itemSelector: ".portfolio-item",
        transitionDuration: reduceMotion ? 0 : "0.35s",
      });

      portfolioIsotope.on("arrangeComplete", () => AOS.refresh());
      const portfolioFilters = select("#portfolio-filters button", true);

      on(
        "click",
        "#portfolio-filters button",
        function (e) {
          e.preventDefault();
          portfolioFilters.forEach(function (el) {
            el.classList.remove("filter-active");
            el.setAttribute("aria-pressed", "false");
          });
          this.classList.add("filter-active");
          this.setAttribute("aria-pressed", "true");

          portfolioIsotope.arrange({
            filter: this.getAttribute("data-filter"),
          });
        },
        true
      );
    }
  });

  /**
   * Initiate portfolio lightbox
   */
  const portfolioLightbox = GLightbox({
    selector: ".portfolio-lightbox",
  });

  /**
   * Portfolio details slider
   */
  new Swiper(".portfolio-details-slider", {
    speed: 400,
    loop: true,
    autoplay: reduceMotion ? false : {
      delay: 5000,
      disableOnInteraction: false,
    },
    pagination: {
      el: ".swiper-pagination",
      type: "bullets",
      clickable: true,
    },
  });

  /**
   * Animation on scroll
   */
  window.addEventListener("load", () => {
    AOS.init({
      disable: reduceMotion,
      duration: 650,
      easing: "ease-in-out",
      once: true,
      mirror: false,
    });
  });
})();
