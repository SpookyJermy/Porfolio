(function () {
  "use strict";

  const form = document.getElementById("contact-form");
  if (!form) return;

  const submitButton = form.querySelector("[data-submit-button]");
  const statusEl = form.querySelector("[data-form-status]");
  const fields = Array.from(form.querySelectorAll("input:not([type='hidden']):not([type='checkbox']), textarea"));
  const defaultButtonText = submitButton ? submitButton.textContent : "Send message →";
  const supportsUserInvalid = CSS.supports("selector(:user-invalid)");
  const touchedFields = new WeakSet();

  const fieldMessages = {
    name: {
      valueMissing: "Please enter your name.",
      tooShort: "Name must be at least 2 characters."
    },
    email: {
      valueMissing: "Please enter your email address.",
      typeMismatch: "Enter an email address in the format you@example.com."
    },
    message: {
      valueMissing: "Please enter a message.",
      tooShort: "Message must be at least 10 characters."
    }
  };

  function getErrorMessage(field) {
    const messages = fieldMessages[field.name] || {};
    const validity = field.validity;

    if (validity.valueMissing && messages.valueMissing) return messages.valueMissing;
    if (validity.typeMismatch && messages.typeMismatch) return messages.typeMismatch;
    if (validity.tooShort && messages.tooShort) return messages.tooShort;
    return field.validationMessage || "Please check this field.";
  }

  function linkError(field, show) {
    const errorId = field.dataset.error;
    if (!errorId) return;
    const errorEl = document.getElementById(errorId);
    if (!errorEl) return;

    if (show) {
      errorEl.textContent = getErrorMessage(field);
      errorEl.hidden = false;
      field.setAttribute("aria-describedby", errorId);
    } else {
      errorEl.textContent = "";
      errorEl.hidden = true;
      field.removeAttribute("aria-describedby");
    }
  }

  function validateTrimmed(field) {
    field.setCustomValidity("");
    const trimmed = field.value.trim();
    if (field.required && trimmed.length === 0) {
      field.setCustomValidity(fieldMessages[field.name]?.valueMissing || "This field is required.");
    } else if (field.minLength > 0 && trimmed.length > 0 && trimmed.length < field.minLength) {
      field.setCustomValidity(fieldMessages[field.name]?.tooShort || `Must be at least ${field.minLength} characters.`);
    }
  }

  function syncFieldState(field, forceShow) {
    validateTrimmed(field);
    const isValid = field.checkValidity();
    const shouldShowError = !isValid && (forceShow || touchedFields.has(field));

    if (!supportsUserInvalid) {
      field.classList.toggle("user-invalid-fallback", shouldShowError);
    }

    if (shouldShowError) {
      field.setAttribute("aria-invalid", "true");
      linkError(field, true);
    } else {
      field.setAttribute("aria-invalid", "false");
      linkError(field, false);
    }

    return isValid;
  }

  function setStatus(message, type) {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.classList.remove("is-success", "is-error");
    if (type) statusEl.classList.add(type === "success" ? "is-success" : "is-error");
    statusEl.hidden = !message;
  }

  fields.forEach((field) => {
    field.setAttribute("aria-invalid", "false");

    field.addEventListener("blur", () => {
      if (field.value.trim() !== "" || touchedFields.has(field)) {
        touchedFields.add(field);
        syncFieldState(field, true);
      }
    });

    field.addEventListener("input", () => {
      if (touchedFields.has(field) || field.getAttribute("aria-invalid") === "true") {
        syncFieldState(field, true);
      }
    });
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    setStatus("", "");

    let firstInvalid = null;
    fields.forEach((field) => {
      touchedFields.add(field);
      const valid = syncFieldState(field, true);
      if (!valid && !firstInvalid) {
        firstInvalid = field;
      }
    });

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.setAttribute("aria-busy", "true");
      submitButton.textContent = "Sending...";
    }

    try {
      const formData = new FormData(form);
      const payload = Object.fromEntries(formData.entries());
      payload.name = String(payload.name || "").trim();
      payload.email = String(payload.email || "").trim();
      payload.message = String(payload.message || "").trim();
      payload.botcheck = formData.get("botcheck") === "on";

      const response = await fetch(form.action, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setStatus("Thanks! Your message has been sent. I will get back to you soon.", "success");
        form.reset();
        fields.forEach((field) => {
          touchedFields.delete(field);
          field.classList.remove("user-invalid-fallback");
          field.setAttribute("aria-invalid", "false");
          linkError(field, false);
        });
      } else {
        setStatus(
          result.message || "Could not send message right now. Please email fasih2002.05.28@gmail.com directly.",
          "error"
        );
      }
    } catch {
      setStatus(
        "Network error while sending your message. Please try again or email fasih2002.05.28@gmail.com directly.",
        "error"
      );
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.setAttribute("aria-busy", "false");
        submitButton.textContent = defaultButtonText;
      }
    }
  });
})();
