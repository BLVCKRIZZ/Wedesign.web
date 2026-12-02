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
      features: ["Up to 3 pages", "Contact form and WhatsApp link", "Basic Google setup"]
    },
    Business: {
      price: 7500,
      href: "pricing.html#business",
      description: "More space to explain your services and build trust.",
      features: ["Up to 8 pages", "Custom design with your branding", "Local SEO and a gallery or blog"]
    },
    "Online Shop": {
      price: 15000,
      href: "pricing.html#online-shop",
      description: "A considered storefront for browsing and buying.",
      features: ["Product categories and store setup", "PayFast or Yoco payment setup", "Order emails and shop handover"]
    },
    Custom: {
      price: null,
      href: "contact.html?plan=Custom",
      description: "A tailored scope for a larger or more specialised website.",
      features: ["A scope based on your goals", "Clear pricing before work begins", "A practical plan for custom features"]
    }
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

    return {
      packageName: packageName,
      description: details.description,
      price: price,
      features: details.features,
      goals: goals.map(function (goal) { return goalLabels[goal]; }),
      notes: notes
    };
  }

  function downloadPlan() {
    var plan = createPlan();
    var content = [
      "WEBSITE PLAN | Wedesign.web",
      "",
      "Suggested direction: " + plan.packageName,
      plan.description,
      "Starting price: " + plan.price,
      "",
      "FOUNDATION",
      plan.features.map(function (feature) { return "- " + feature; }).join("\n"),
      "",
      "YOUR PRIORITIES",
      plan.goals.length ? plan.goals.map(function (goal) { return "- " + goal; }).join("\n") : "- Add your priorities as your plan develops.",
      "",
      "NEXT STEPS",
      plan.notes.map(function (note) { return "- " + note; }).join("\n"),
      "",
      "This is a planning guide, not a quote. Final scope and pricing are confirmed before work begins."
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
