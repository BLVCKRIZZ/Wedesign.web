(function () {
  "use strict";

  var form = document.getElementById("site-planner");
  var result = document.getElementById("plan-result");
  if (!form || !result) return;

  var packageDetails = {
    Starter: {
      price: 3500,
      href: "pricing.html#starter",
      description: "A focused, mobile-first business website.",
      features: ["Up to 3 pages", "Contact form and WhatsApp link", "Basic Google setup"],
      timeline: "About 1 week after content and feedback are ready",
      deliverables: ["Responsive static page design", "Optimised HTML, CSS and JavaScript", "Contact form", "One included round of changes"]
    },
    Business: {
      price: 7500,
      href: "pricing.html#business",
      description: "More space to explain your services and build trust.",
      features: ["Up to 8 pages", "Custom design with your branding", "Local SEO and a gallery or blog"],
      timeline: "About 2 to 3 weeks after content and feedback are ready",
      deliverables: ["Custom responsive design", "Up to 8 content pages", "Local SEO foundations", "Gallery or blog if agreed", "Two included rounds of changes"]
    },
    "Online Shop": {
      price: 15000,
      href: "pricing.html#online-shop",
      description: "A considered storefront for browsing and buying.",
      features: ["Product categories and store setup", "PayFast or Yoco payment setup", "Order emails and shop handover"],
      timeline: "About 3 to 5 weeks after products and payment details are ready",
      deliverables: ["Responsive static store or hosted checkout", "Product categories and page setup", "Agreed PayFast or Yoco payment setup", "Delivery and order configuration", "Third-party platform handover"]
    },
    Custom: {
      price: null,
      href: "contact.html?plan=Custom",
      description: "A tailored scope for a larger or more specialised website.",
      features: ["A scope based on your goals", "Clear pricing before work begins", "A practical plan for custom features"],
      timeline: "Confirmed after the pages, integrations and content requirements are reviewed",
      deliverables: ["A written project scope", "A tailored page structure", "Agreed custom features", "A confirmed delivery schedule"]
    }
  };

  var typeLabels = {
    business: "Business website",
    shop: "Online shop",
    redesign: "Existing website redesign"
  };

  var pageLabels = {
    small: "Up to 3 pages",
    medium: "About 4 to 8 pages",
    large: "More than 8 pages or a larger content structure"
  };

  var readinessLabels = {
    ready: "Ready to begin",
    preparing: "Preparing content",
    exploring: "Still exploring"
  };

  var mediaLabels = {
    logo: "Logo",
    photos: "Business or service photos",
    products: "Product images"
  };

  var goalLabels = {
    enquiries: "Generate more enquiries",
    showcase: "Showcase work or a portfolio",
    products: "Sell products online",
    bookings: "Explore bookings or custom features"
  };

  var readinessNotes = {
    ready: "Good next step: gather your logo, service details and any photos you want to use.",
    preparing: "Good next step: collect your service descriptions and images. We can help you shape the content.",
    exploring: "Good next step: compare the package and feature list. Your plan can change as your idea gets clearer."
  };

  var selected = function (name) {
    return form.querySelector("input[name='" + name + "']:checked");
  };

  var presetParams = new URLSearchParams(window.location.search);
  var requestedType = presetParams.get("siteType");
  Array.prototype.forEach.call(form.querySelectorAll("input[name='site-type']"), function (input) {
    if (input.value === requestedType) input.checked = true;
  });
  var requestedGoals = presetParams.getAll("goal");
  Array.prototype.forEach.call(form.querySelectorAll("input[name='goal']"), function (input) {
    if (requestedGoals.indexOf(input.value) !== -1) input.checked = true;
  });

  function makeElement(tag, className, text) {
    var element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
  }

  function createPlan() {
    var type = selected("site-type").value;
    var pageCount = selected("page-count").value;
    var readiness = selected("readiness").value;
    var goals = Array.prototype.map.call(form.querySelectorAll("input[name='goal']:checked"), function (input) {
      return input.value;
    });
    var media = Array.prototype.map.call(form.querySelectorAll("input[name='media']:checked"), function (input) {
      return input.value;
    });

    var packageName = type === "shop" || goals.indexOf("products") !== -1 ? "Online Shop" :
      (pageCount === "large" ? "Custom" : (pageCount === "medium" ? "Business" : "Starter"));
    var details = packageDetails[packageName];
    var plan = document.createElement("div");
    plan.className = "generated-plan";

    plan.appendChild(makeElement("p", "eyebrow", "A direction to explore"));
    plan.appendChild(makeElement("h2", "generated-plan-title", packageName === "Custom" ? "A tailored website" : packageName + " website"));
    plan.appendChild(makeElement("p", "generated-plan-description", details.description));

    var price = packageName === "Custom" ? "Let’s scope it together" : "From R" + details.price.toLocaleString("en-ZA");
    var priceBlock = makeElement("p", "generated-plan-price", price);
    if (packageName !== "Custom") {
      priceBlock.appendChild(makeElement("span", "", "once-off package starting price"));
    }
    plan.appendChild(priceBlock);

    var featureList = document.createElement("ul");
    featureList.className = "generated-feature-list";
    details.features.forEach(function (feature) {
      featureList.appendChild(makeElement("li", "", feature));
    });
    plan.appendChild(featureList);

    plan.appendChild(makeElement("h3", "generated-subtitle", "Project scope"));
    var scopeList = document.createElement("ul");
    scopeList.className = "plan-detail-list";
    scopeList.appendChild(makeElement("li", "", "Website type: " + typeLabels[type]));
    scopeList.appendChild(makeElement("li", "", "Expected size: " + pageLabels[pageCount]));
    scopeList.appendChild(makeElement("li", "", "Content readiness: " + readinessLabels[readiness]));
    plan.appendChild(scopeList);

    plan.appendChild(makeElement("h3", "generated-subtitle", "What Wedesign.web would prepare"));
    var deliverableList = document.createElement("ul");
    deliverableList.className = "plan-detail-list";
    details.deliverables.forEach(function (deliverable) {
      deliverableList.appendChild(makeElement("li", "", deliverable));
    });
    plan.appendChild(deliverableList);

    var processSteps = [
      "Confirm the page structure, goals, audience and exact scope.",
      "Prepare the agreed design and build the selected pages.",
      "Review the work, apply the included changes and prepare for launch.",
      "Complete final checks, hand over access and confirm ongoing responsibilities."
    ];
    plan.appendChild(makeElement("h3", "generated-subtitle", "Project process"));
    var processList = document.createElement("ol");
    processList.className = "plan-process-list";
    processSteps.forEach(function (step) {
      processList.appendChild(makeElement("li", "", step));
    });
    plan.appendChild(processList);

    var clientInputs = [
      "Business and service information",
      "Logo, approved colours and preferred reference websites",
      "Photos, project examples or product information",
      "Contact details and any existing domain or hosting information"
    ];
    if (media.indexOf("logo") !== -1) {
      clientInputs.push("Logo source files: SVG is preferred, or transparent high-resolution PNG");
    }
    if (media.indexOf("photos") !== -1) {
      clientInputs.push("Business photos: supply original-resolution JPEG, PNG or WebP files rather than social-media downloads");
    }
    if (media.indexOf("products") !== -1) {
      clientInputs.push("Product photos: use consistent, high-resolution JPEG, PNG or WebP images with clean backgrounds");
    }
    if (goals.indexOf("products") !== -1) {
      clientInputs.push("Product names, prices, variants, stock details and delivery rules");
    }
    if (goals.indexOf("bookings") !== -1) {
      clientInputs.push("Booking types, availability rules and any booking service account");
    }
    plan.appendChild(makeElement("h3", "generated-subtitle", "Information needed from you"));
    var inputList = document.createElement("ul");
    inputList.className = "plan-detail-list";
    clientInputs.forEach(function (input) {
      inputList.appendChild(makeElement("li", "", input));
    });
    plan.appendChild(inputList);

    plan.appendChild(makeElement("h3", "generated-subtitle", "Image quality guidance"));
    var imageGuidance = [
      "Logos: SVG for sharp scaling, or transparent PNG at a minimum of 1400px wide",
      "Photos: original resolution JPEG or WebP, with enough detail for a full-width display",
      "Web delivery: WebP is normally used for performance with JPEG or PNG kept as a fallback",
      "Avoid screenshots, heavy WhatsApp compression and repeated copies of the same small image"
    ];
    var imageList = document.createElement("ul");
    imageList.className = "plan-detail-list";
    imageGuidance.forEach(function (item) {
      imageList.appendChild(makeElement("li", "", item));
    });
    plan.appendChild(imageList);

    plan.appendChild(makeElement("h3", "generated-subtitle", "Indicative timing"));
    plan.appendChild(makeElement("p", "plan-detail-text", details.timeline + ". Timelines begin after the required content, approval and third-party account information are available."));

    if (media.length) {
      plan.appendChild(makeElement("h3", "generated-subtitle", "Visual material available"));
      var mediaList = document.createElement("ul");
      mediaList.className = "priority-tags";
      media.forEach(function (item) {
        mediaList.appendChild(makeElement("li", "", mediaLabels[item]));
      });
      plan.appendChild(mediaList);
    }

    if (goals.length) {
      plan.appendChild(makeElement("h3", "generated-subtitle", "Your priorities"));
      var priorities = document.createElement("ul");
      priorities.className = "priority-tags";
      goals.forEach(function (goal) {
        priorities.appendChild(makeElement("li", "", goalLabels[goal]));
      });
      plan.appendChild(priorities);
    }

    var notes = [];
    if (type === "redesign") notes.push("For a redesign, your existing site and content can help shape the scope.");
    if (goals.indexOf("bookings") !== -1) notes.push("Booking tools may need a custom setup; confirm the options and any third-party costs before launch.");
    if (pageCount === "large") notes.push("The number of pages and any special features will affect the final scope and price.");
    notes.push("Domain registration, hosting, payment-provider fees and ongoing third-party subscriptions are separate unless confirmed in writing.");
    notes.push("Search results cannot be guaranteed. The agreed foundations will help search engines understand and index the site.");
    notes.push(readinessNotes[readiness]);

    var noteList = document.createElement("ul");
    noteList.className = "plan-notes";
    notes.forEach(function (note) {
      noteList.appendChild(makeElement("li", "", note));
    });
    plan.appendChild(noteList);

    result.replaceChildren(plan);
    var packageLink = document.querySelector(".plan-package-link");
    if (packageLink) {
      packageLink.href = details.href;
      packageLink.textContent = packageName === "Custom" ? "Discuss a custom project" : "Compare " + packageName;
    }

    var quoteLink = document.getElementById("quote-plan-link");
    if (quoteLink) {
      var quoteParams = new URLSearchParams();
      quoteParams.set("plan", packageName);
      quoteParams.set("siteType", type);
      quoteParams.set("pages", pageLabels[pageCount]);
      quoteParams.set("readiness", readinessLabels[readiness]);
      quoteParams.set("quote", packageName === "Custom" ? "Custom scope - price confirmed after review" : "From R" + details.price.toLocaleString("en-ZA"));
      if (goals.length) {
        goals.forEach(function (goal) {
          quoteParams.append("goal", goal);
        });
      }
      if (media.length) {
        media.forEach(function (item) {
          quoteParams.append("media", item);
        });
      }
      quoteParams.set("summary",
        "I would like a " + typeLabels[type].toLowerCase() +
        " (" + pageLabels[pageCount].toLowerCase() + "). " +
        (goals.length ? "My priorities are: " + goals.map(function (goal) { return goalLabels[goal].toLowerCase(); }).join(", ") + ". " : "") +
        "Content readiness: " + readinessLabels[readiness].toLowerCase() + "." +
        (media.length ? " I already have " + media.map(function (item) { return mediaLabels[item].toLowerCase(); }).join(", ") + "." : "")
      );

      var fullPlanBrief = [
        "Website plan: " + packageName,
        "Website type: " + typeLabels[type],
        "Expected size: " + pageLabels[pageCount],
        "Content readiness: " + readinessLabels[readiness],
        "Estimated starting price: " + (packageName === "Custom" ? "Custom scope - price confirmed after review" : "From R" + details.price.toLocaleString("en-ZA")),
        "",
        "Project goals:",
        goals.length ? goals.map(function (goal) { return "- " + goalLabels[goal]; }).join("\n") : "- No goals selected",
        "",
        "Visual material already available:",
        media.length ? media.map(function (item) { return "- " + mediaLabels[item]; }).join("\n") : "- No visual material selected",
        "",
        "Package foundation:",
        details.features.map(function (feature) { return "- " + feature; }).join("\n"),
        "",
        "Deliverables:",
        details.deliverables.map(function (deliverable) { return "- " + deliverable; }).join("\n"),
        "",
        "Information needed:",
        clientInputs.map(function (input) { return "- " + input; }).join("\n"),
        "",
        "Indicative timing:",
        details.timeline,
        "",
        "Notes:",
        notes.map(function (note) { return "- " + note; }).join("\n")
      ].join("\n");
      quoteParams.set("planBrief", fullPlanBrief);
      quoteLink.href = "contact.html?" + quoteParams.toString();
      quoteLink.textContent = "Get a quote for " + (packageName === "Custom" ? "a custom project" : packageName);
    }

    return {
      packageName: packageName,
      description: details.description,
      price: price,
      features: details.features,
      type: typeLabels[type],
      pageCount: pageLabels[pageCount],
      readiness: readinessLabels[readiness],
      deliverables: details.deliverables,
      processSteps: processSteps,
      clientInputs: clientInputs,
      timeline: details.timeline,
      media: media.map(function (item) { return mediaLabels[item]; }),
      goals: goals.map(function (goal) { return goalLabels[goal]; }),
      notes: notes
    };
  }

  function downloadPlan() {
    var plan = createPlan();
    var content = [
      "WEBSITE PLAN | Wedesign.web",
      "Prepared for planning purposes",
      new Date().toLocaleDateString("en-ZA"),
      "",
      "PROJECT SUMMARY",
      "Suggested direction: " + plan.packageName,
      plan.description,
      "Starting price: " + plan.price,
      "",
      "PROJECT SCOPE",
      "- Website type: " + plan.type,
      "- Expected size: " + plan.pageCount,
      "- Content readiness: " + plan.readiness,
      "",
      "PACKAGE FOUNDATION",
      plan.features.map(function (feature) { return "- " + feature; }).join("\n"),
      "",
      "WHAT WE WILL PREPARE",
      plan.deliverables.map(function (item) { return "- " + item; }).join("\n"),
      "",
      "YOUR PRIORITIES",
      plan.goals.length ? plan.goals.map(function (goal) { return "- " + goal; }).join("\n") : "- Add your priorities as your plan develops.",
      "",
      "VISUAL MATERIAL AVAILABLE",
      plan.media.length ? plan.media.map(function (item) { return "- " + item; }).join("\n") : "- Not selected yet.",
      "",
      "PROJECT PROCESS",
      plan.processSteps.map(function (step, index) { return (index + 1) + ". " + step; }).join("\n"),
      "",
      "INFORMATION AND ASSETS YOU WILL NEED TO PROVIDE",
      plan.clientInputs.map(function (item) { return "- " + item; }).join("\n"),
      "",
      "IMAGE QUALITY AND FORMAT GUIDE",
      "- Logos: SVG for sharp scaling, or transparent PNG at a minimum of 1400px wide.",
      "- Photos: original-resolution JPEG or WebP with enough detail for full-width use.",
      "- Web delivery: WebP is normally used for performance, with JPEG or PNG fallback when needed.",
      "- Avoid screenshots, heavily compressed WhatsApp downloads and repeatedly resized copies.",
      "",
      "INDICATIVE TIMING",
      plan.timeline + ".",
      "Timing begins after required content, approval and third-party account information are available.",
      "",
      "NEXT STEPS",
      plan.notes.map(function (note) { return "- " + note; }).join("\n"),
      "",
      "COMMERCIAL AND TECHNICAL NOTES",
      "- This is a planning guide, not a binding quote.",
      "- Final scope, inclusions, timeline and pricing are confirmed in writing before work begins.",
      "- Domain registration and renewal, hosting, payment-provider fees and third-party services are separate unless explicitly included.",
      "- A 50% project deposit is due before work starts and the final balance is due before launch.",
      "- Final website ownership is handed over after final payment, subject to third-party account terms.",
      "",
      "Wedesign.web",
      "info.wedesign.web@gmail.com",
      "wedesign.web"
    ].join("\n");
    var file = new Blob([content], { type: "text/plain;charset=utf-8" });
    var fileUrl = URL.createObjectURL(file);
    var download = document.createElement("a");
    download.href = fileUrl;
    download.download = "wedesign-website-plan.txt";
    document.body.appendChild(download);
    download.click();
    download.remove();
    window.setTimeout(function () { URL.revokeObjectURL(fileUrl); }, 1000);
  }

  form.addEventListener("input", createPlan);
  form.addEventListener("change", createPlan);

  var downloadButton = document.getElementById("download-plan");
  if (downloadButton) downloadButton.addEventListener("click", downloadPlan);

  var printButton = document.getElementById("print-plan");
  if (printButton) printButton.addEventListener("click", function () { window.print(); });

  createPlan();
})();
