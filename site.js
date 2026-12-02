(function () {
  "use strict";

  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  var studioVisual = document.querySelector(".studio-visual");
  if (studioVisual) {
    var studioDemoButtons = document.querySelectorAll(".studio-demo-option");
    var studioDemoKicker = document.getElementById("studio-demo-kicker");
    var studioDemoTitleFirst = document.getElementById("studio-demo-title-first");
    var studioDemoTitleSecond = document.getElementById("studio-demo-title-second");
    var studioDemoDetail = document.getElementById("studio-demo-detail");
    var studioDemoArtLabel = document.getElementById("studio-demo-art-label");
    var studioDemoStatus = document.getElementById("studio-demo-status");
    var heroPlanLink = document.getElementById("hero-plan-link");
    var studioPreviewReady = studioDemoButtons.length && studioDemoKicker && studioDemoTitleFirst &&
      studioDemoTitleSecond && studioDemoDetail && studioDemoArtLabel && studioDemoStatus &&
      heroPlanLink;

    if (!studioPreviewReady) {
      console.error("The interactive homepage preview is missing required elements.");
    } else {
      var studioDemos = {
        showcase: {
          kicker: "Showcase your work",
          titleFirst: "Show your",
          titleSecond: "work clearly.",
          detail: "Present your services",
          artLabel: "Make a lasting impression",
          siteType: "business",
          goal: "showcase",
          announcement: "Previewing a business website to showcase your work.",
          planLabel: "Build a plan to showcase your work"
        },
        shop: {
          kicker: "Sell products online",
          titleFirst: "Sell online",
          titleSecond: "with ease.",
          detail: "Browse and buy online",
          artLabel: "An online shop",
          siteType: "shop",
          goal: "products",
          announcement: "Previewing an online shop to sell products.",
          planLabel: "Build a plan for an online shop"
        },
        enquiries: {
          kicker: "Get more enquiries",
          titleFirst: "Get more",
          titleSecond: "enquiries.",
          detail: "Make it easy to contact you",
          artLabel: "Make contact easy",
          siteType: "business",
          goal: "enquiries",
          announcement: "Previewing a business website focused on customer enquiries.",
          planLabel: "Build a plan to get more enquiries"
        }
      };

      function updateStudioDemo(mode) {
        var demo = studioDemos[mode];
        if (!demo) {
          console.error("Unknown homepage preview goal.", mode);
          return;
        }

        studioVisual.dataset.demo = mode;
        studioDemoKicker.textContent = demo.kicker;
        studioDemoTitleFirst.textContent = demo.titleFirst;
        studioDemoTitleSecond.textContent = demo.titleSecond;
        studioDemoDetail.textContent = demo.detail;
        studioDemoArtLabel.textContent = demo.artLabel;
        studioDemoStatus.textContent = demo.announcement;

        var planHref = "planner.html?siteType=" + encodeURIComponent(demo.siteType) +
          "&goal=" + encodeURIComponent(demo.goal);
        heroPlanLink.href = planHref;
        heroPlanLink.setAttribute("aria-label", demo.planLabel);

        studioDemoButtons.forEach(function (button) {
          button.setAttribute("aria-pressed", String(button.dataset.studioDemo === mode));
        });
      }

      studioDemoButtons.forEach(function (button) {
        button.addEventListener("click", function () {
          updateStudioDemo(button.dataset.studioDemo);
        });
      });
      updateStudioDemo(studioVisual.dataset.demo || "showcase");
    }
  }

  var themeToggle = document.querySelector(".theme-toggle");
  var root = document.documentElement;
  var storedTheme;
  try {
    storedTheme = window.localStorage.getItem("wedesign-theme");
  } catch (error) {
    console.warn("The saved colour theme could not be read.", error);
  }

  function applyTheme(theme, save) {
    root.setAttribute("data-theme", theme);
    if (themeToggle) {
      var isDark = theme === "dark";
      themeToggle.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
      themeToggle.setAttribute("title", isDark ? "Switch to light theme" : "Switch to dark theme");
      themeToggle.querySelector("span").textContent = isDark ? "☼" : "◐";
    }
    if (save) {
      try {
        window.localStorage.setItem("wedesign-theme", theme);
      } catch (error) {
        console.warn("The colour theme could not be saved for your next visit.", error);
      }
    }
  }

  if (themeToggle) {
    var initialTheme = storedTheme === "light" || storedTheme === "dark" ? storedTheme : "light";
    applyTheme(initialTheme, false);
    themeToggle.addEventListener("click", function () {
      applyTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark", true);
    });
  }

  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("primary-navigation");
  if (toggle && nav) {
    document.documentElement.classList.add("js");

    function setMenuOpen(open) {
      nav.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    }

    toggle.addEventListener("click", function () {
      setMenuOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setMenuOpen(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setMenuOpen(false);
        toggle.focus();
      }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 760) setMenuOpen(false);
    });
  }

  var plan = document.getElementById("plan");
  var params = new URLSearchParams(window.location.search);
  if (plan && params.has("plan")) {
    var requestedPlan = params.get("plan");
    if (Array.prototype.some.call(plan.options, function (option) { return option.value === requestedPlan; })) {
      plan.value = requestedPlan;
    }
  }

  document.querySelectorAll("[data-plan]").forEach(function (link) {
    link.addEventListener("click", function () {
      if (plan) plan.value = link.dataset.plan;
    });
  });

  var form = document.getElementById("quote-form");
  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var data = new FormData(form);
      var body = "Name: " + data.get("name") + "\nEmail: " + data.get("email") +
        "\nPackage: " + data.get("plan") + "\n\n" + data.get("msg");
      window.location.href = "mailto:hello@wedesign.web?subject=" +
        encodeURIComponent("Quote request from " + data.get("name")) +
        "&body=" + encodeURIComponent(body);
    });
  }

  var estimatePlan = document.getElementById("estimate-plan");
  var estimatePages = document.getElementById("estimate-pages");
  var estimateTotal = document.getElementById("estimate-total");
  var estimateBreakdown = document.getElementById("estimate-breakdown");
  if (estimatePlan && estimatePages && estimateTotal && estimateBreakdown) {
    function updateEstimate() {
      var selectedOption = estimatePlan.options[estimatePlan.selectedIndex];
      var enteredPages = parseInt(estimatePages.value, 10) || 0;
      var extraPages = Math.max(0, Math.min(20, enteredPages));
      if (enteredPages > 20) estimatePages.value = "20";
      if (enteredPages < 0) estimatePages.value = "0";
      var basePrice = Number(selectedOption.dataset.base);
      var pageRate = Number(selectedOption.dataset.pageRate);
      var total = basePrice + (extraPages * pageRate);
      estimateTotal.textContent = "R" + total.toLocaleString("en-ZA");
      estimateBreakdown.textContent = "R" + basePrice.toLocaleString("en-ZA") + " package" +
        (extraPages ? " + " + extraPages + " extra " + (extraPages === 1 ? "page" : "pages") +
          " (R" + (extraPages * pageRate).toLocaleString("en-ZA") + ")" : " + no extra pages");
    }

    estimatePlan.addEventListener("change", updateEstimate);
    estimatePages.addEventListener("input", updateEstimate);
    updateEstimate();
  }

  var revealSelector = "main > section:not(.page-hero), .trust-strip, .home-story-card, .home-services .item, .home-process .steps li, .services-grid .item, .plan, .faq-list details, .estimate-box, .home-planner, .home-about, .contact-form-card, .contact-aside";
  var revealItems = document.querySelectorAll(revealSelector);
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if ("IntersectionObserver" in window && !reduceMotion) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -28px 0px" });

    revealItems.forEach(function (item) {
      var bounds = item.getBoundingClientRect();
      if (bounds.top > window.innerHeight + 20) {
        item.classList.add("reveal-ready");
        revealObserver.observe(item);
      }
    });

    document.addEventListener("focusin", function (event) {
      var target = event.target.closest(".reveal-ready");
      if (target) {
        target.classList.add("is-visible");
        revealObserver.unobserve(target);
      }
    });
  }
})();
