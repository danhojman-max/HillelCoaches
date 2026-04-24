const AGE_MIN = 22;
const AGE_MAX = 35;

const GOOGLE_FORMS_CONFIG = {
  // This is already set to the provided Google Form:
  // https://forms.gle/xaZtWFTn8bkcyB4N7
  formResponseUrl:
    "https://docs.google.com/forms/d/e/1FAIpQLSe8xKsrI-ZnEverrNYejD1xbpwSXMBYLMxGcQ8cogIQWM1igg/formResponse",
  // Token extracted from the published form HTML. If the form is edited heavily,
  // this can change and may need updating.
  fbzx: "-8297977380368244181",
  entries: {
    fullName: "entry.952516673",
    birthdate: "entry.1261420061",
    bio: "entry.941015366",
    experience: "entry.1469641475",
    lookingFor: "entry.1153140030",
    lookingFor_sentinel: "entry.1153140030_sentinel",
    industry: "entry.2078004847",
    businessIdea: "entry.695607254",
    extra: "entry.1951556960",
  },
};

function $(id) {
  return document.getElementById(id);
}

function setStatus(el, type, text) {
  el.classList.remove("ok", "err");
  if (type) el.classList.add(type);
  el.textContent = text || "";
}

function setFieldError(fieldEl, errorEl, message) {
  if (!fieldEl || !errorEl) return;
  const wrapper = fieldEl.closest(".field");
  if (!wrapper) return;

  if (message) {
    wrapper.classList.add("invalid");
    fieldEl.setAttribute("aria-invalid", "true");
    errorEl.textContent = message;
  } else {
    wrapper.classList.remove("invalid");
    fieldEl.removeAttribute("aria-invalid");
    errorEl.textContent = "";
  }
}

function parseBirthdate(value) {
  // expects YYYY-MM-DD from <input type="date">
  if (!value) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (!Number.isFinite(y) || !Number.isFinite(mo) || !Number.isFinite(d)) return null;
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (Number.isNaN(dt.getTime())) return null;
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return { y, mo, d, iso: value };
}

function computeAge(birth) {
  const now = new Date();
  const y = now.getFullYear();
  const mo = now.getMonth() + 1;
  const d = now.getDate();
  let age = y - birth.y;
  if (mo < birth.mo || (mo === birth.mo && d < birth.d)) age -= 1;
  return age;
}

function validate(form) {
  const fullName = form.elements.fullName;
  const birthdate = form.elements.birthdate;
  const bio = form.elements.bio;
  const experience = form.elements.experience;
  const lookingFor = form.elements.lookingFor;
  const industry = form.elements.industry;
  const businessIdea = form.elements.businessIdea;

  let ok = true;

  const nameVal = (fullName.value || "").trim();
  if (!nameVal) {
    ok = false;
    setFieldError(fullName, $("error-fullName"), "Contanos tu nombre y apellido.");
  } else {
    setFieldError(fullName, $("error-fullName"), "");
  }

  const birthVal = parseBirthdate(birthdate.value);
  if (birthVal === null) {
    ok = false;
    setFieldError(birthdate, $("error-birthdate"), "Ingresá tu fecha de nacimiento.");
  } else {
    const ageVal = computeAge(birthVal);
    if (ageVal < AGE_MIN || ageVal > AGE_MAX) {
      ok = false;
      setFieldError(
        birthdate,
        $("error-birthdate"),
        `Este programa es para edades ${AGE_MIN}–${AGE_MAX}. Si creés que igualmente aplica, agregalo en “otra información”.`
      );
    } else {
      setFieldError(birthdate, $("error-birthdate"), "");
    }
  }

  const bioVal = (bio.value || "").trim();
  if (!bioVal) {
    ok = false;
    setFieldError(bio, $("error-bio"), "Contanos un poco sobre vos.");
  } else {
    setFieldError(bio, $("error-bio"), "");
  }

  const expVal = (experience.value || "").trim();
  if (!expVal) {
    ok = false;
    setFieldError(experience, $("error-experience"), "Sumá tu experiencia laboral.");
  } else {
    setFieldError(experience, $("error-experience"), "");
  }

  const lookingVal = (lookingFor.value || "").trim();
  if (!lookingVal) {
    ok = false;
    setFieldError(lookingFor, $("error-lookingFor"), "Elegí una opción.");
  } else {
    setFieldError(lookingFor, $("error-lookingFor"), "");
  }

  const industryVal = (industry.value || "").trim();
  if (!industryVal) {
    ok = false;
    setFieldError(industry, $("error-industry"), "Decinos en qué industria estás trabajando.");
  } else {
    setFieldError(industry, $("error-industry"), "");
  }

  // On the current Google Form this field is optional; don't block submission.
  setFieldError(businessIdea, $("error-businessIdea"), "");

  return { ok, birthVal };
}

function isConfigured() {
  if (!GOOGLE_FORMS_CONFIG.formResponseUrl) return false;
  const entries = GOOGLE_FORMS_CONFIG.entries;
  return Object.values(entries).every((v) => typeof v === "string" && v.startsWith("entry."));
}

function buildGoogleFormPayload(form, birthVal) {
  const fd = new FormData();
  const e = GOOGLE_FORMS_CONFIG.entries;

  fd.append(e.fullName, (form.elements.fullName.value || "").trim());
  // Google Forms date fields commonly accept split parts.
  if (birthVal?.iso) {
    fd.append(e.birthdate, birthVal.iso);
    fd.append(`${e.birthdate}_year`, String(birthVal.y));
    fd.append(`${e.birthdate}_month`, String(birthVal.mo));
    fd.append(`${e.birthdate}_day`, String(birthVal.d));
  } else {
    fd.append(e.birthdate, "");
  }
  fd.append(e.bio, (form.elements.bio.value || "").trim());
  fd.append(e.experience, (form.elements.experience.value || "").trim());
  fd.append(e.lookingFor, (form.elements.lookingFor.value || "").trim());
  // Some choice questions include a sentinel field in the HTML.
  fd.append(e.lookingFor_sentinel, "");
  fd.append(e.industry, (form.elements.industry.value || "").trim());
  fd.append(e.businessIdea, (form.elements.businessIdea.value || "").trim());
  fd.append(e.extra, (form.elements.extra.value || "").trim());

  // Extra parameters that Google Forms often accepts; harmless if ignored.
  fd.append("fvv", "1");
  fd.append("draftResponse", "[]");
  fd.append("pageHistory", "0");
  fd.append("fbzx", GOOGLE_FORMS_CONFIG.fbzx || "");

  return fd;
}

async function submitToGoogleForms(form, birthVal) {
  // Most reliable approach: classic HTML form POST to a hidden iframe.
  const payload = buildGoogleFormPayload(form, birthVal);

  const iframeId = "hc_gf_target";
  let iframe = document.getElementById(iframeId);
  if (!iframe) {
    iframe = document.createElement("iframe");
    iframe.id = iframeId;
    iframe.name = iframeId;
    iframe.style.position = "absolute";
    iframe.style.left = "-9999px";
    iframe.style.top = "-9999px";
    iframe.style.width = "1px";
    iframe.style.height = "1px";
    iframe.setAttribute("aria-hidden", "true");
    document.body.appendChild(iframe);
  }

  const postForm = document.createElement("form");
  postForm.action = GOOGLE_FORMS_CONFIG.formResponseUrl;
  postForm.method = "POST";
  postForm.target = iframeId;
  postForm.style.position = "absolute";
  postForm.style.left = "-9999px";
  postForm.style.top = "-9999px";

  // Convert FormData -> hidden inputs
  for (const [k, v] of payload.entries()) {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = k;
    input.value = String(v ?? "");
    postForm.appendChild(input);
  }

  document.body.appendChild(postForm);
  postForm.submit();
  postForm.remove();
}

function attachLiveValidation(form) {
  const revalidate = () => validate(form);
  const fields = [
    "fullName",
    "birthdate",
    "bio",
    "experience",
    "lookingFor",
    "industry",
    "businessIdea",
  ];
  fields.forEach((name) => {
    const el = form.elements[name];
    if (!el) return;
    const ev = el.type === "checkbox" || el.tagName === "SELECT" ? "change" : "input";
    el.addEventListener(ev, revalidate);
    el.addEventListener("blur", revalidate);
  });
}

function disableForm(form, disabled) {
  const controls = form.querySelectorAll("input, textarea, select, button");
  controls.forEach((c) => {
    c.disabled = disabled;
  });
}

function init() {
  const form = $("applicationForm");
  const status = $("formStatus");
  const submitBtn = $("submitBtn");

  if (!form || !status || !submitBtn) return;

  attachLiveValidation(form);

  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();

    // Honeypot (anti-spam)
    const honey = form.elements.website;
    if (honey && (honey.value || "").trim()) {
      setStatus(status, "ok", "¡Gracias! Recibimos tu postulación.");
      form.reset();
      return;
    }

    const { ok, birthVal } = validate(form);
    if (!ok) {
      setStatus(status, "err", "Revisá los campos marcados para poder enviar.");
      const firstInvalid = form.querySelector(".field.invalid input, .field.invalid textarea, .field.invalid select");
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    if (!isConfigured()) {
      setStatus(
        status,
        "err",
        "El formulario todavía no está conectado a Google Forms. Configurá `main.js` con `formResponseUrl` y los `entry.*`."
      );
      return;
    }

    try {
      // Soft client-side throttle (basic anti-spam, no backend).
      const now = Date.now();
      const last = Number(localStorage.getItem("hc_last_submit_ts") || "0");
      if (Number.isFinite(last) && now - last < 30_000) {
        setStatus(status, "err", "Por favor esperá unos segundos antes de volver a enviar.");
        return;
      }

      disableForm(form, true);
      setStatus(status, "", "Enviando…");

      await submitToGoogleForms(form, birthVal);

      localStorage.setItem("hc_last_submit_ts", String(Date.now()));
      setStatus(status, "ok", "¡Gracias! Recibimos tu postulación. Te vamos a contactar pronto.");
      form.reset();
    } catch (e) {
      setStatus(
        status,
        "err",
        "No pudimos enviar en este momento. Probá de nuevo en unos minutos."
      );
    } finally {
      disableForm(form, false);
    }
  });
}

document.addEventListener("DOMContentLoaded", init);

