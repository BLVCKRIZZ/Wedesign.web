(function () {
  "use strict";

  var scrollProgress = document.createElement("div");
  scrollProgress.className = "scroll-progress";
  scrollProgress.setAttribute("aria-hidden", "true");
  document.body.appendChild(scrollProgress);

  var updateScrollProgress = function () {
    var scrollable = document.documentElement.scrollHeight - window.innerHeight;
    var progress = scrollable > 0 ? window.scrollY / scrollable : 0;
    scrollProgress.style.transform = "scaleX(" + Math.max(0, Math.min(1, progress)) + ")";
  };
  window.addEventListener("scroll", updateScrollProgress, { passive: true });
  window.addEventListener("resize", updateScrollProgress);
  updateScrollProgress();

  var footer = document.querySelector("footer");
  if (footer && !footer.querySelector(".footer-contact")) {
    var footerContact = document.createElement("div");
    footerContact.className = "footer-contact";
    footerContact.innerHTML =
      '<a href="tel:+27720675927">+27 72 067 5927</a>' +
      '<span aria-hidden="true">·</span>' +
      '<a href="https://wa.me/27720675927" target="_blank" rel="noopener">WhatsApp</a>' +
      '<span aria-hidden="true">·</span>' +
      '<a href="mailto:info.wedesign.web@gmail.com">info.wedesign.web@gmail.com</a>';
    footer.insertBefore(footerContact, footer.querySelector("nav"));
  }

  var chatWidget = document.createElement("aside");
  chatWidget.className = "chat-widget";
  chatWidget.setAttribute("aria-label", "Wedesign website assistant");
  chatWidget.innerHTML =
    '<button class="chat-launcher" type="button" aria-expanded="false" aria-controls="chat-panel" aria-label="Open website assistant">' +
      '<span class="chat-launcher-icon" aria-hidden="true">' +
        '<picture><source srcset="assets/wedesign-icon-512.webp" type="image/webp"><img src="assets/wedesign-icon-512.webp" alt="" width="512" height="512"></picture>' +
      '</span>' +
      '<span class="chat-launcher-label">Ask us</span>' +
    '</button>' +
    '<section class="chat-panel" id="chat-panel" role="dialog" aria-modal="false" aria-labelledby="chat-title" hidden>' +
      '<header class="chat-header">' +
        '<div><p>Wedesign assistant</p><strong id="chat-title">How can we help?</strong></div>' +
        '<button class="chat-close" type="button" aria-label="Close website assistant">×</button>' +
      '</header>' +
      '<div class="chat-messages" aria-live="polite" aria-relevant="additions">' +
        '<div class="chat-message chat-message-assistant"><p>Hi! I can help you choose a package, understand the process or map out the right website plan. You can also reach us at +27 72 067 5927 or info.wedesign.web@gmail.com.</p></div>' +
      '</div>' +
      '<div class="chat-quick-actions" aria-label="Suggested questions">' +
        '<button type="button" data-chat-prompt="Which package is right for a small business?">Choose a package</button>' +
        '<button type="button" data-chat-prompt="How does the website process work?">How it works</button>' +
        '<button type="button" data-chat-prompt="What are your contact details?">Contact details</button>' +
      '</div>' +
      '<form class="chat-form">' +
        '<label class="sr-only" for="chat-input">Message the Wedesign assistant</label>' +
        '<textarea id="chat-input" rows="1" maxlength="1200" placeholder="Ask a question…" required></textarea>' +
        '<button type="submit" aria-label="Send message"><span aria-hidden="true">↗</span></button>' +
      '</form>' +
    '</section>';
  document.body.appendChild(chatWidget);

  var chatLauncher = chatWidget.querySelector(".chat-launcher");
  var chatPanel = chatWidget.querySelector(".chat-panel");
  var chatClose = chatWidget.querySelector(".chat-close");
  var chatForm = chatWidget.querySelector(".chat-form");
  var chatInput = chatWidget.querySelector("#chat-input");
  var chatMessages = chatWidget.querySelector(".chat-messages");
  var chatHistory = [];
  var chatBusy = false;

  function setChatOpen(open) {
    chatPanel.hidden = !open;
    chatLauncher.setAttribute("aria-expanded", String(open));
    chatLauncher.setAttribute("aria-label", open ? "Close website assistant" : "Open website assistant");
    chatWidget.classList.toggle("is-open", open);
    if (open) window.setTimeout(function () { chatInput.focus(); }, 100);
  }

  function appendChatMessage(role, text) {
    var message = document.createElement("div");
    message.className = "chat-message chat-message-" + role;
    var paragraph = document.createElement("p");
    paragraph.textContent = text;
    message.appendChild(paragraph);
    chatMessages.appendChild(message);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  function sendChatMessage(text) {
    var message = text.trim();
    if (!message || chatBusy) return;
    chatBusy = true;
    appendChatMessage("user", message);
    chatHistory.push({ role: "user", content: message });
    chatInput.value = "";
    chatInput.disabled = true;
    chatInput.style.height = "";

    var typing = document.createElement("div");
    typing.className = "chat-message chat-message-assistant chat-typing";
    typing.setAttribute("aria-label", "Assistant is typing");
    typing.innerHTML = "<span></span><span></span><span></span>";
    chatMessages.appendChild(typing);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    var endpoint = document.querySelector('meta[name="chat-api-url"]');
    var apiUrl = endpoint ? endpoint.content : "https://wedesign-web.onrender.com/api/chat";

    function requestChat(attempt) {
      var controller = typeof AbortController === "function" ? new AbortController() : null;
      var timeout = controller ? window.setTimeout(function () { controller.abort(); }, 30000) : null;

      return fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: message, history: chatHistory.slice(0, -1) }),
        signal: controller ? controller.signal : undefined
      })
        .then(function (response) {
          window.clearTimeout(timeout);
          return response.json().catch(function () {
            throw new Error("The assistant could not respond.");
          }).then(function (payload) {
            if (!response.ok) {
              if (attempt === 1 && (response.status === 502 || response.status === 503 || response.status >= 500)) {
                return null;
              }
              throw new Error(payload.error || "The assistant is temporarily unavailable.");
            }
            return payload;
          });
        })
        .catch(function (error) {
          window.clearTimeout(timeout);
          if (attempt === 1) return null;
          throw error;
        });
    }

    requestChat(1)
      .then(function (payload) {
        if (payload) return payload;
        return new Promise(function (resolve) {
          window.setTimeout(resolve, 1200);
        }).then(function () {
          return requestChat(2);
        });
      })
      .then(function (payload) {
        typing.remove();
        var reply = payload && payload.reply ? payload.reply : "How else can I help?";
        appendChatMessage("assistant", reply);
        chatHistory.push({ role: "assistant", content: reply });
      })
      .catch(function (error) {
        typing.remove();
        appendChatMessage(
          "assistant",
          "I’m having trouble connecting right now. Please try again in a moment or use the contact page."
        );
      })
      .finally(function () {
        chatBusy = false;
        chatInput.disabled = false;
        chatInput.focus();
      });
  }

  chatLauncher.addEventListener("click", function () {
    setChatOpen(chatPanel.hidden);
  });
  chatClose.addEventListener("click", function () { setChatOpen(false); });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !chatPanel.hidden) {
      setChatOpen(false);
      chatLauncher.focus();
    }
  });
  chatForm.addEventListener("submit", function (event) {
    event.preventDefault();
    sendChatMessage(chatInput.value);
  });
  chatInput.addEventListener("input", function () {
    chatInput.style.height = "auto";
    chatInput.style.height = Math.min(chatInput.scrollHeight, 112) + "px";
  });
  chatInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      chatForm.requestSubmit();
    }
  });
  chatWidget.querySelectorAll("[data-chat-prompt]").forEach(function (button) {
    button.addEventListener("click", function () {
      setChatOpen(true);
      sendChatMessage(button.dataset.chatPrompt);
    });
  });

  var cookieKey = "wedesign-cookie-consent";

  function readCookieConsent() {
    try {
      return JSON.parse(window.localStorage.getItem(cookieKey));
    } catch (error) {
      return null;
    }
  }

  function saveCookieConsent(consent) {
    consent.updatedAt = new Date().toISOString();
    consent.version = 1;
    try {
      window.localStorage.setItem(cookieKey, JSON.stringify(consent));
    } catch (error) {
      console.warn("Cookie preferences could not be saved.", error);
    }
  }

  function openCookiePreferences() {
    var dialog = document.getElementById("cookie-preferences");
    if (!dialog) return;
    var consent = readCookieConsent();
    var analytics = document.getElementById("analytics-cookies");
    var marketing = document.getElementById("marketing-cookies");
    if (analytics) analytics.checked = consent ? Boolean(consent.analytics) : false;
    if (marketing) marketing.checked = consent ? Boolean(consent.marketing) : false;
    dialog.hidden = false;
    document.documentElement.classList.add("modal-open");
    document.body.classList.add("modal-open");
    var heading = document.getElementById("cookie-preferences-heading");
    if (heading) heading.focus();
  }

  function closeCookiePreferences() {
    var dialog = document.getElementById("cookie-preferences");
    if (dialog) dialog.hidden = true;
    document.documentElement.classList.remove("modal-open");
    document.body.classList.remove("modal-open");
  }

  var cookieBannerSessionKey = "wedesign-cookie-banner-dismissed";
  var sessionBannerDismissed = false;
  try {
    sessionBannerDismissed = window.sessionStorage.getItem(cookieBannerSessionKey) === "true";
  } catch (error) {
    sessionBannerDismissed = false;
  }
  var cookieConsent = readCookieConsent();

  if (!document.getElementById("cookie-banner")) {
    var banner = document.createElement("aside");
    banner.id = "cookie-banner";
    banner.className = "cookie-banner";
    banner.setAttribute("role", "region");
    banner.setAttribute("aria-label", "Cookie consent");
    banner.hidden = Boolean(cookieConsent) || sessionBannerDismissed;
    banner.innerHTML =
      '<div class="cookie-banner-copy">' +
        '<strong>Cookie choices</strong>' +
        '<p>Essential browser storage remembers theme and consent choices. Optional analytics or marketing cookies are not currently used. By continuing, please review our <a href="privacy.html">Privacy Notice</a>, <a href="cookies.html">Cookie Policy</a> and <a href="terms.html">Website Project Terms</a>.</p>' +
      '</div>' +
      '<div class="cookie-banner-actions">' +
        '<button type="button" class="btn" id="accept-cookies">Accept all</button>' +
        '<button type="button" class="btn alt" id="reject-cookies">Reject optional</button>' +
        '<button type="button" class="text-button" id="customise-cookies">Cookie settings</button>' +
        '<button type="button" class="cookie-banner-close" id="close-cookie-banner" aria-label="Close cookie notice">×</button>' +
      '</div>';
    document.body.appendChild(banner);
  }

  var preferences = document.createElement("section");
  preferences.id = "cookie-preferences";
  preferences.className = "cookie-preferences";
  preferences.hidden = true;
  preferences.setAttribute("role", "dialog");
  preferences.setAttribute("aria-modal", "true");
  preferences.setAttribute("aria-labelledby", "cookie-preferences-heading");
  preferences.innerHTML =
    '<div class="cookie-preferences-card">' +
      '<p class="eyebrow">Privacy controls</p>' +
      '<h2 id="cookie-preferences-heading" tabindex="-1">Cookie settings</h2>' +
      '<div class="cookie-category"><strong>Essential</strong><p>Required to remember privacy choices and your selected theme. Always active.</p><span>Always active</span></div>' +
      '<label class="cookie-category"><span><strong>Analytics</strong><small>Measure anonymous usage so we can improve the website.</small></span><input id="analytics-cookies" type="checkbox"></label>' +
      '<label class="cookie-category"><span><strong>Marketing</strong><small>Personalised advertising or remarketing, when used in future.</small></span><input id="marketing-cookies" type="checkbox"></label>' +
      '<div class="cookie-preferences-actions">' +
        '<button type="button" class="btn" id="save-cookie-preferences">Save choices</button>' +
        '<button type="button" class="text-button" id="close-cookie-preferences">Close</button>' +
      '</div>' +
      '<p class="cookie-preferences-note">Read the <a href="privacy.html">Privacy Notice</a> and <a href="cookies.html">Cookie Policy</a>.</p>' +
    '</div>';
  document.body.appendChild(preferences);

  var acceptCookies = document.getElementById("accept-cookies");
  var rejectCookies = document.getElementById("reject-cookies");
  var customiseCookies = document.getElementById("customise-cookies");
  var savePreferences = document.getElementById("save-cookie-preferences");
  var closePreferences = document.getElementById("close-cookie-preferences");
  var closeBanner = document.getElementById("close-cookie-banner");

  function dismissCookieBanner() {
    var banner = document.getElementById("cookie-banner");
    if (banner) banner.hidden = true;
    try {
      window.sessionStorage.setItem(cookieBannerSessionKey, "true");
    } catch (error) {
      console.warn("The cookie notice could not be remembered for this tab.", error);
    }
  }

  if (acceptCookies) acceptCookies.addEventListener("click", function () {
    saveCookieConsent({ necessary: true, analytics: true, marketing: true });
    dismissCookieBanner();
    closeCookiePreferences();
  });
  if (rejectCookies) rejectCookies.addEventListener("click", function () {
    saveCookieConsent({ necessary: true, analytics: false, marketing: false });
    dismissCookieBanner();
    closeCookiePreferences();
  });
  if (customiseCookies) customiseCookies.addEventListener("click", openCookiePreferences);
  if (savePreferences) savePreferences.addEventListener("click", function () {
    var analytics = document.getElementById("analytics-cookies");
    var marketing = document.getElementById("marketing-cookies");
    saveCookieConsent({
      necessary: true,
      analytics: analytics ? analytics.checked : false,
      marketing: marketing ? marketing.checked : false
    });
    dismissCookieBanner();
    closeCookiePreferences();
  });
  if (closePreferences) closePreferences.addEventListener("click", closeCookiePreferences);
  if (closeBanner) closeBanner.addEventListener("click", dismissCookieBanner);
  document.querySelectorAll("[data-cookie-settings]").forEach(function (button) {
    button.addEventListener("click", openCookiePreferences);
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeCookiePreferences();
      dismissCookieBanner();
    }
  });

  document.querySelectorAll("footer").forEach(function (footer) {
    if (!footer.querySelector("[data-cookie-settings]")) {
      var settings = document.createElement("button");
      settings.type = "button";
      settings.className = "text-button cookie-settings-link";
      settings.setAttribute("data-cookie-settings", "");
      settings.textContent = "Cookie settings";
      settings.addEventListener("click", openCookiePreferences);
      footer.appendChild(settings);
    }
    var nav = footer.querySelector("nav");
    if (nav) {
      [
        ["Privacy", "privacy.html"],
        ["Cookies", "cookies.html"],
        ["Terms", "terms.html"]
      ].forEach(function (item) {
        if (!nav.querySelector('a[href="' + item[1] + '"]')) {
          var link = document.createElement("a");
          link.href = item[1];
          link.textContent = item[0];
          nav.appendChild(link);
        }
      });
    }
  });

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
      document.documentElement.classList.toggle("menu-open", open);
      document.body.classList.toggle("menu-open", open);
    }

    toggle.addEventListener("click", function () {
      setMenuOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setMenuOpen(false);
    });
    document.addEventListener("click", function (event) {
      if (
        toggle.getAttribute("aria-expanded") === "true" &&
        !nav.contains(event.target) &&
        !toggle.contains(event.target)
      ) {
        setMenuOpen(false);
      }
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

    var menuTouchStartX = 0;
    nav.addEventListener("touchstart", function (event) {
      menuTouchStartX = event.changedTouches[0].clientX;
    }, { passive: true });
    nav.addEventListener("touchend", function (event) {
      var menuTouchEndX = event.changedTouches[0].clientX;
      if (menuTouchStartX - menuTouchEndX > 70) setMenuOpen(false);
    }, { passive: true });
  }

  var processSteps = document.querySelectorAll(".home-process .steps li");
  if (processSteps.length) {
    var activateProcessStep = function (step) {
      processSteps.forEach(function (item) {
        item.classList.toggle("is-active", item === step);
      });
    };
    processSteps.forEach(function (step) {
      step.addEventListener("click", function () {
        activateProcessStep(step);
      });
      step.addEventListener("mouseenter", function () {
        if (window.matchMedia("(hover: hover)").matches) activateProcessStep(step);
      });
      step.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          activateProcessStep(step);
        }
      });
    });
  }

  if (!document.querySelector(".mobile-action-bar")) {
    var mobileActions = document.createElement("nav");
    mobileActions.className = "mobile-action-bar";
    mobileActions.setAttribute("aria-label", "Quick actions");
    mobileActions.innerHTML =
      '<a class="btn alt" href="planner.html">Build my plan</a>' +
      '<a class="btn" href="contact.html">Get a quote</a>';
    document.body.appendChild(mobileActions);
  }

  var plan = document.getElementById("plan");
  var params = new URLSearchParams(window.location.search);
  if (plan && params.has("plan")) {
    var requestedPlan = params.get("plan");
    if (Array.prototype.some.call(plan.options, function (option) { return option.value === requestedPlan; })) {
      plan.value = requestedPlan;
    }
  }

  var projectMessage = document.querySelector("#quote-form textarea[name='msg']");
  if (projectMessage && params.has("summary") && !projectMessage.value) {
    projectMessage.value = params.get("summary");
  }

  var plannerAttachment = document.getElementById("planner-attachment");
  if (plannerAttachment && params.has("plan") && params.has("quote")) {
    plannerAttachment.textContent = "Planner details attached: " + params.get("plan") + " — " + params.get("quote");
    plannerAttachment.hidden = false;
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
      var bodyParts = [
        "Name: " + data.get("name"),
        "Email: " + data.get("email"),
        "Package: " + data.get("plan"),
        "Consent to be contacted: Yes"
      ];
      if (params.has("quote")) bodyParts.push("Estimated quote: " + params.get("quote"));
      if (params.has("pages")) bodyParts.push("Expected size: " + params.get("pages"));
      if (params.has("readiness")) bodyParts.push("Content readiness: " + params.get("readiness"));
      if (params.has("summary")) bodyParts.push("Website planner details:\n" + params.get("summary"));
      if (params.has("planBrief")) bodyParts.push("Complete website plan:\n" + params.get("planBrief"));
      bodyParts.push("Project message:\n" + data.get("msg"));
      var body = bodyParts.join("\n");
      var subject = "Quote request from " + data.get("name");
      if (params.has("plan")) subject += " - " + params.get("plan");
      window.location.href = "mailto:info.wedesign.web@gmail.com?subject=" +
        encodeURIComponent(subject) +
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

  var revealSelector = "main > section:not(.page-hero), .trust-strip, .home-goal-row, .home-services .item, .home-process .steps li, .services-grid .item, .plan, .faq-list details, .estimate-box, .home-planner, .home-about, .contact-form-card, .contact-aside";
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
