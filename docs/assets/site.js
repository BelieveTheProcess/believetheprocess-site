// Believe The Process Ventures: small standalone script (menu, scroll fade-in, lead forms).
// Leads are emailed to the business inbox through FormSubmit. No third-party app is required.
(function () {
  "use strict";

  // Mobile menu
  var toggle = document.querySelector("[data-menu-toggle]");
  var panel = document.querySelector("[data-menu-panel]");
  if (toggle && panel) {
    var iconOpen = toggle.querySelector("[data-icon-open]");
    var iconClose = toggle.querySelector("[data-icon-close]");
    var setMenu = function (open) {
      panel.classList.toggle("hidden", !open);
      iconOpen.classList.toggle("hidden", open);
      iconClose.classList.toggle("hidden", !open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };
    toggle.addEventListener("click", function () {
      setMenu(panel.classList.contains("hidden"));
    });
    panel.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { setMenu(false); });
    });
  }

  // Scroll fade-in
  var fades = document.querySelectorAll("[data-fade]");
  var show = function (el) {
    el.classList.remove("translate-y-5", "opacity-0");
    el.classList.add("translate-y-0", "opacity-100");
  };
  if (!("IntersectionObserver" in window)) {
    fades.forEach(show);
  } else {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            show(entry.target);
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    fades.forEach(function (el) { io.observe(el); });
  }

  // Lead forms
  var ENDPOINT = "https://formsubmit.co/ajax/believetheprocess@btpventuresllc.com";
  document.querySelectorAll("form[data-lead-form]").forEach(function (form) {
    var type = form.getAttribute("data-lead-form");
    var success = form.parentNode.querySelector('[data-lead-success="' + type + '"]');
    var errorEl = form.querySelector("[data-error]");
    var button = form.querySelector('button[type="submit"]');
    var label = button.querySelector("[data-label]");
    var idleText = label.textContent;
    var sending = false;

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (sending) return;
      if (!form.reportValidity()) return;

      var data = {};
      new FormData(form).forEach(function (value, key) {
        var v = String(value).trim();
        if (v) data[key] = v;
      });
      if (data._honey) return; // bot

      var sms = form.querySelector('input[name="Text message consent"]');
      if (sms) {
        data["Text message consent"] = sms.checked
          ? "YES - agreed to receive texts (" + new Date().toISOString() + ")"
          : "No";
      }

      var who = data["Full name"] || "Website visitor";
      data._subject = (type === "offer" ? "Cash offer request – " : "Website message – ") + who;
      data._template = "table";
      data._captcha = "false";

      sending = true;
      button.disabled = true;
      label.textContent = "Sending…";
      errorEl.classList.add("hidden");

      fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data),
      })
        .then(function (res) { return res.json(); })
        .then(function (json) {
          if (json && (json.success === true || json.success === "true")) {
            form.reset();
            form.classList.add("hidden");
            success.classList.remove("hidden");
            success.classList.add("flex");
          } else {
            throw new Error("submit failed");
          }
        })
        .catch(function () {
          errorEl.classList.remove("hidden");
        })
        .then(function () {
          sending = false;
          button.disabled = false;
          label.textContent = idleText;
        });
    });
  });
})();
