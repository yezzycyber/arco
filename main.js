(() => {
  const form = document.getElementById("request-form");
  const status = document.getElementById("form-status");
  const submitButton = document.getElementById("submit-button");
  const menuToggle = document.getElementById("menu-toggle");
  const nav = document.getElementById("main-nav");

  const setStatus = (message, type) => {
    if (!status) return;
    status.textContent = message;
    status.className = type ? `form-status ${type}` : "form-status";
  };

  if (menuToggle && nav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Before / After Slider (input + pointer/touch support via range)
  document.querySelectorAll(".ba-slider").forEach((slider) => {
    const range = slider.querySelector(".ba-range");
    if (!range) return;

    const update = () => {
      const raw = Number(range.value);
      const clamped = Number.isFinite(raw) ? Math.min(100, Math.max(0, raw)) : 50;
      slider.style.setProperty("--pos", `${clamped}%`);
    };

    range.addEventListener("input", update);
    range.addEventListener("change", update);
    update();
  });

  if (form) {
    const defaultSubmitHtml = submitButton
      ? submitButton.innerHTML
      : 'Submit Service Request <span>→</span>';

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      setStatus("", "");

      const honeypot = form.querySelector('[name="website"]');
      if (honeypot && honeypot.value.trim() !== "") {
        return;
      }

      if (!form.reportValidity()) {
        setStatus("Please complete the required fields.", "error");
        return;
      }

      const formData = new FormData(form);
      const payload = Object.fromEntries(formData.entries());

      // Delete honeypot before sending JSON
      delete payload.website;

      // The checkbox value is sent explicitly as a boolean.
      const consentInput = form.querySelector('[name="consent"]');
      payload.consent = Boolean(consentInput && consentInput.checked);

      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = "Submitting…";
      }

      try {
        const actionUrl = form.getAttribute("action") || "/api/request";
        const response = await fetch(actionUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });

        const result = await response.json().catch(() => ({}));

        if (!response.ok || result.ok === false) {
          throw new Error(
            result.error || "We could not submit your request. Please try again."
          );
        }

        if (result.emailSent) {
          setStatus(
            "Thank you! Your request was received and the notification email was sent.",
            "success"
          );
        } else {
          setStatus(
            "Thank you! Your request was saved. Email notifications may not be configured yet.",
            "success"
          );
        }

        form.reset();

        // Reset any Before/After sliders to 50% if needed
        document.querySelectorAll(".ba-slider").forEach((slider) => {
          const range = slider.querySelector(".ba-range");
          if (range) {
            range.value = "50";
            slider.style.setProperty("--pos", "50%");
          }
        });
      } catch (error) {
        setStatus(
          error && error.message
            ? error.message
            : "Something went wrong. Please try again.",
          "error"
        );
      } finally {
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.innerHTML = defaultSubmitHtml;
        }
      }
    });
  }

  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
