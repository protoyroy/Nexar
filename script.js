(() => {
  "use strict";

  const body = document.body;
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  /* Header, navigation, progress and back to top */
  const header = $(".site-header");
  const menuToggle = $(".menu-toggle");
  const progressBar = $("#pageProgress");
  const backToTop = $("#backToTop");

  const closeDropdowns = (except = null) => {
    $$('[data-nav-dropdown]').forEach((item) => {
      if (item === except) return;
      item.classList.remove("is-open");
      $(".nav-dropdown-toggle", item)?.setAttribute("aria-expanded", "false");
    });
  };

  const closeMenu = () => {
    body.classList.remove("menu-open");
    menuToggle?.setAttribute("aria-expanded", "false");
    closeDropdowns();
  };

  menuToggle?.addEventListener("click", () => {
    const open = !body.classList.contains("menu-open");
    body.classList.toggle("menu-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
  });

  $$('[data-nav-dropdown]').forEach((item) => {
    const button = $(".nav-dropdown-toggle", item);
    button?.addEventListener("click", (event) => {
      event.stopPropagation();
      const open = !item.classList.contains("is-open");
      closeDropdowns(item);
      item.classList.toggle("is-open", open);
      button.setAttribute("aria-expanded", String(open));
    });
  });

  $$(".primary-nav a").forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("click", (event) => {
    if (!event.target.closest("[data-nav-dropdown]")) closeDropdowns();
  });

  const updateScrollUI = () => {
    header?.classList.toggle("scrolled", scrollY > 30);
    backToTop?.classList.toggle("is-visible", scrollY > 520);
    const max = document.documentElement.scrollHeight - innerHeight;
    if (progressBar) progressBar.style.width = `${max > 0 ? Math.min(100, (scrollY / max) * 100) : 0}%`;
  };
  addEventListener("scroll", updateScrollUI, { passive: true });
  updateScrollUI();

  const scrollTop = (event) => {
    event?.preventDefault();
    scrollTo({ top: 0, behavior: reducedMotion.matches ? "auto" : "smooth" });
  };
  backToTop?.addEventListener("click", scrollTop);
  $$('[data-back-top]').forEach((item) => item.addEventListener("click", scrollTop));

  const cursorGlow = $(".cursor-glow");
  if (cursorGlow && matchMedia("(pointer: fine)").matches) {
    addEventListener("pointermove", (event) => {
      cursorGlow.style.left = `${event.clientX}px`;
      cursorGlow.style.top = `${event.clientY}px`;
    }, { passive: true });
  }

  /* Reveal and moving statistics */
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in-view");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px" });
    $$(".reveal").forEach((item) => revealObserver.observe(item));

    const animateCounter = (el) => {
      const target = Number(el.dataset.counter || 0);
      const duration = Number(el.dataset.counterDuration || 2200);

      if (el._counterFrame) cancelAnimationFrame(el._counterFrame);
      el.dataset.counterRunning = "true";
      el.textContent = "0";
      el.classList.remove("counter-complete");
      el.classList.add("is-counting");

      const started = performance.now();
      const frame = (now) => {
        const progress = Math.min(1, (now - started) / duration);
        const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
        el.textContent = Math.round(target * eased).toLocaleString("en-AU");

        if (progress < 1) {
          el._counterFrame = requestAnimationFrame(frame);
          return;
        }

        el.textContent = target.toLocaleString("en-AU");
        el.classList.remove("is-counting");
        el.classList.add("counter-complete");
        el.dataset.counterRunning = "false";
        el.dataset.counterPlayed = "true";
      };

      el._counterFrame = requestAnimationFrame(frame);
    };

    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const el = entry.target;

        if (entry.isIntersecting && el.dataset.counterRunning !== "true" && el.dataset.counterPlayed !== "true") {
          animateCounter(el);
        }

        /* Reset only after the card has fully left the screen, so it animates again when revisited. */
        if (!entry.isIntersecting && entry.intersectionRatio === 0 && el.dataset.counterRunning !== "true") {
          el.dataset.counterPlayed = "false";
          el.classList.remove("counter-complete");
          el.textContent = "0";
        }
      });
    }, { threshold: [0, 0.55] });

    $$('[data-counter]').forEach((item) => {
      counterObserver.observe(item);
      const card = item.closest(".stat-card");
      card?.addEventListener("mouseenter", () => animateCounter(item));
      card?.addEventListener("focusin", () => animateCounter(item));
    });
  } else {
    $$(".reveal").forEach((item) => item.classList.add("in-view"));
    $$('[data-counter]').forEach((item) => { item.textContent = Number(item.dataset.counter).toLocaleString("en-AU"); });
  }

  /* Theme */
  const themeToggle = $("#themeToggle");
  const themeText = $(".theme-toggle-text", themeToggle || document);
  const themeMeta = $('meta[name="theme-color"]');
  const setTheme = (theme, save = true) => {
    const value = theme === "dark" ? "dark" : "light";
    body.dataset.theme = value;
    themeToggle?.setAttribute("aria-pressed", String(value === "dark"));
    themeToggle?.setAttribute("aria-label", `Switch to ${value === "dark" ? "light" : "dark"} mode`);
    if (themeText) themeText.textContent = value === "dark" ? "Dark mode" : "Light mode";
    themeMeta?.setAttribute("content", value === "dark" ? "#071422" : "#f7fbff");
    if (save) try { localStorage.setItem("nexar-theme", value); } catch (_) {}
  };
  let initialTheme = "light";
  try { initialTheme = localStorage.getItem("nexar-theme") || "light"; } catch (_) {}
  setTheme(initialTheme, false);
  themeToggle?.addEventListener("click", () => setTheme(body.dataset.theme === "dark" ? "light" : "dark"));

  /* Cinematic video */
  const video = $("#cinematicVideo");
  const videoControl = $("#videoControl");
  const syncVideoControl = () => {
    if (!video || !videoControl) return;
    const paused = video.paused;
    $(".video-control-icon", videoControl).textContent = paused ? "▶" : "Ⅱ";
    $(".video-control-label", videoControl).textContent = paused ? "Play motion" : "Pause motion";
    videoControl.setAttribute("aria-label", paused ? "Play background video" : "Pause background video");
    videoControl.setAttribute("aria-pressed", String(paused));
  };
  if (video) {
    if (reducedMotion.matches) video.pause();
    video.addEventListener("play", syncVideoControl);
    video.addEventListener("pause", syncVideoControl);
    syncVideoControl();
  }
  videoControl?.addEventListener("click", async () => {
    if (!video) return;
    if (video.paused) { try { await video.play(); } catch (_) {} } else video.pause();
    syncVideoControl();
  });

  /* Application form */
  const applicationForm = $("#applicationForm");
  const applicationStatus = $("#formStatus");
  const resume = $("#resume");
  const uploadField = $("#uploadField");
  const uploadTitle = $("#uploadTitle");
  const uploadHint = $("#uploadHint");
  const allowedFiles = ["pdf", "doc", "docx"];
  const maxFileSize = 5 * 1024 * 1024;

  const validField = (field) => {
    const valid = field.checkValidity();
    field.classList.toggle("invalid", !valid);
    return valid;
  };
  const showFile = (file) => {
    if (!file) return;
    const ext = file.name.split(".").pop()?.toLowerCase();
    const valid = allowedFiles.includes(ext) && file.size <= maxFileSize;
    uploadField?.classList.toggle("invalid", !valid);
    if (!valid) {
      if (resume) resume.value = "";
      if (uploadTitle) uploadTitle.textContent = "File not accepted";
      if (uploadHint) uploadHint.textContent = "Use PDF, DOC or DOCX under 5 MB";
      return;
    }
    if (uploadTitle) uploadTitle.textContent = file.name;
    if (uploadHint) uploadHint.textContent = `${(file.size / 1024 / 1024).toFixed(2)} MB · ready`;
  };
  resume?.addEventListener("change", () => showFile(resume.files?.[0]));
  ["dragenter", "dragover"].forEach((name) => uploadField?.addEventListener(name, (event) => {
    event.preventDefault(); uploadField.classList.add("drag-active");
  }));
  ["dragleave", "drop"].forEach((name) => uploadField?.addEventListener(name, (event) => {
    event.preventDefault(); uploadField.classList.remove("drag-active");
  }));
  uploadField?.addEventListener("drop", (event) => {
    const file = event.dataTransfer?.files?.[0];
    if (!file || !resume) return;
    const transfer = new DataTransfer(); transfer.items.add(file); resume.files = transfer.files; showFile(file);
  });
  applicationForm?.querySelectorAll("input, select").forEach((field) => {
    field.addEventListener("blur", () => validField(field));
    field.addEventListener("input", () => field.classList.contains("invalid") && validField(field));
  });
  applicationForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    let valid = true;
    applicationForm.querySelectorAll("input[required], select[required]").forEach((field) => { if (!validField(field)) valid = false; });
    const file = resume?.files?.[0];
    const ext = file?.name.split(".").pop()?.toLowerCase();
    const fileValid = Boolean(file && allowedFiles.includes(ext) && file.size <= maxFileSize);
    uploadField?.classList.toggle("invalid", !fileValid);
    if (!fileValid) valid = false;
    if (!valid) {
      if (applicationStatus) { applicationStatus.className = "form-status error"; applicationStatus.textContent = "Please check the highlighted fields."; }
      applicationForm.querySelector(".invalid")?.focus();
      return;
    }
    if (applicationStatus) { applicationStatus.className = "form-status success"; applicationStatus.textContent = "Thanks. Your application details are complete."; }
  });

  /* Testimonials and testimonial submission */
  const stage = $("[data-testimonial-stage]");
  const dotWrap = $(".testimonial-dots", stage || document);
  let testimonialIndex = 0;
  let testimonialTimer;
  const slides = () => $$('[data-testimonial-slide]');
  const dots = () => $$('[data-testimonial-dot]');
  const showSlide = (index) => {
    const items = slides();
    if (!items.length) return;
    testimonialIndex = (index + items.length) % items.length;
    items.forEach((item, i) => { item.hidden = i !== testimonialIndex; item.classList.toggle("is-active", i === testimonialIndex); });
    dots().forEach((dot, i) => {
      dot.classList.toggle("is-active", i === testimonialIndex);
      dot.setAttribute("aria-selected", String(i === testimonialIndex));
      dot.tabIndex = i === testimonialIndex ? 0 : -1;
    });
  };
  const stopRotation = () => clearInterval(testimonialTimer);
  const startRotation = () => {
    stopRotation();
    if (!reducedMotion.matches && slides().length > 1) testimonialTimer = setInterval(() => showSlide(testimonialIndex + 1), 7000);
  };
  const bindDot = (dot) => dot.addEventListener("click", () => { showSlide(Number(dot.dataset.testimonialDot)); startRotation(); });
  dots().forEach(bindDot);
  $("[data-testimonial-prev]", stage || document)?.addEventListener("click", () => { showSlide(testimonialIndex - 1); startRotation(); });
  $("[data-testimonial-next]", stage || document)?.addEventListener("click", () => { showSlide(testimonialIndex + 1); startRotation(); });
  stage?.addEventListener("mouseenter", stopRotation);
  stage?.addEventListener("mouseleave", startRotation);

  const addTestimonial = (entry, save = false) => {
    if (!stage || !dotWrap) return;
    const controls = $(".testimonial-controls", stage);
    const article = document.createElement("article");
    article.className = "testimonial-card";
    article.dataset.testimonialSlide = "";
    article.hidden = true;

    const top = document.createElement("div"); top.className = "testimonial-topline";
    const stars = document.createElement("div"); stars.className = "testimonial-stars"; stars.textContent = "★".repeat(entry.rating) + "☆".repeat(5 - entry.rating);
    const type = document.createElement("span"); type.className = "testimonial-type"; type.textContent = entry.type;
    top.append(stars, type);
    const quote = document.createElement("blockquote"); quote.textContent = `“${entry.message}”`;
    const footer = document.createElement("footer"); footer.className = "testimonial-author";
    const avatar = document.createElement("span"); avatar.className = "testimonial-avatar testimonial-avatar-blue"; avatar.textContent = entry.name.split(/\s+/).map((v) => v[0]).join("").slice(0, 2).toUpperCase();
    const person = document.createElement("div");
    const name = document.createElement("strong"); name.textContent = entry.name;
    const role = document.createElement("span"); role.textContent = `${entry.type} · submitted for review`;
    person.append(name, role); footer.append(avatar, person); article.append(top, quote, footer);
    stage.insertBefore(article, controls);

    const dot = document.createElement("button");
    dot.type = "button"; dot.dataset.testimonialDot = String(slides().length - 1); dot.setAttribute("aria-label", `Show testimonial ${slides().length}`); dot.setAttribute("aria-selected", "false"); dot.tabIndex = -1;
    dotWrap.append(dot); bindDot(dot);
    if (save) try {
      const saved = JSON.parse(localStorage.getItem("nexar-testimonials") || "[]");
      saved.push(entry); localStorage.setItem("nexar-testimonials", JSON.stringify(saved.slice(-12)));
    } catch (_) {}
    showSlide(slides().length - 1); startRotation();
  };
  try {
    const saved = JSON.parse(localStorage.getItem("nexar-testimonials") || "[]");
    if (Array.isArray(saved)) saved.forEach((entry) => addTestimonial(entry));
  } catch (_) {}
  showSlide(0); startRotation();

  const testimonialModal = $("#testimonialModal");
  const testimonialPanel = $(".testimonial-form-panel", testimonialModal || document);
  const testimonialOpen = $("#openTestimonialForm");
  const testimonialForm = $("#testimonialForm");
  const testimonialStatus = $("#testimonialFormStatus");
  const testimonialText = $('textarea[name="testimonialMessage"]', testimonialForm || document);
  const count = $("#testimonialCount");
  const ratingInput = $('input[name="testimonialRating"]', testimonialForm || document);
  const ratingButtons = $$('[data-rating]', testimonialForm || document);
  const testimonialTypeSelect = $('#careerTestimonialType');
  const testimonialTypeOtherField = $('#careerTestimonialTypeOtherField');
  const syncCareerTestimonialType = () => { const isOther = testimonialTypeSelect?.value === 'Other'; if (testimonialTypeOtherField) testimonialTypeOtherField.hidden = !isOther; };
  const setTestimonialModal = (open) => {
    testimonialModal?.classList.toggle("is-open", open);
    testimonialModal?.setAttribute("aria-hidden", String(!open));
    body.classList.toggle("modal-open", open);
    if (open) setTimeout(() => testimonialPanel?.focus(), 30); else testimonialOpen?.focus();
  };
  testimonialOpen?.addEventListener("click", () => setTestimonialModal(true));
  $$('[data-testimonial-close]', testimonialModal || document).forEach((item) => item.addEventListener("click", () => setTestimonialModal(false)));
  ratingButtons.forEach((button) => button.addEventListener("click", () => {
    const rating = Number(button.dataset.rating);
    if (ratingInput) ratingInput.value = String(rating);
    ratingButtons.forEach((star) => star.classList.toggle("is-selected", Number(star.dataset.rating) <= rating));
  }));
  testimonialTypeSelect?.addEventListener('change', syncCareerTestimonialType);
  syncCareerTestimonialType();
  testimonialText?.addEventListener("input", () => { if (count) count.textContent = testimonialText.value.length; });
  testimonialForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(testimonialForm);
    const selectedType = String(data.get("testimonialType") || "").trim();
    const customType = String(data.get("testimonialTypeOther") || "").trim();
    const entry = {
      name: String(data.get("testimonialName") || "").trim(),
      type: selectedType === 'Other' ? customType : selectedType,
      rating: Number(data.get("testimonialRating") || 0),
      message: String(data.get("testimonialMessage") || "").trim()
    };
    if (!entry.name || !entry.type || entry.rating < 1 || entry.message.length < 20 || !data.get("testimonialConsent")) {
      if (testimonialStatus) { testimonialStatus.className = "form-status error"; testimonialStatus.textContent = "Please complete every field and choose a rating."; }
      return;
    }
    addTestimonial(entry, true);
    if (testimonialStatus) { testimonialStatus.className = "form-status success"; testimonialStatus.textContent = "Thank you. Your testimonial has been submitted for review."; }
    testimonialForm.reset(); ratingButtons.forEach((item) => item.classList.remove("is-selected")); if (count) count.textContent = "0"; syncCareerTestimonialType();
    setTimeout(() => setTestimonialModal(false), 1000);
  });

  /* Leadership profiles */
  const profiles = {
    luke: { name: "Luke Montgomery", role: "Chief Executive Officer", kicker: "Executive leadership", image: "assets/team/luke.jpg", summary: "Luke leads Nexar Group’s national direction across security, risk, cleaning and training services, with a focus on professional standards, client outcomes and sustainable growth.", tags: ["National strategy", "Service excellence", "Industry leadership", "Client partnerships"] },
    dilpal: { name: "Dilpal Singh", role: "Chief Financial Officer", kicker: "Finance and governance", image: "assets/team/dilpal.jpg", summary: "Dilpal supports Nexar Group’s financial planning, commercial governance and long-term business performance as Chief Financial Officer.", tags: ["Financial planning", "Commercial governance", "Business performance", "Executive leadership"] },
    ricky: { name: "Ricky Wibowo", role: "National Manager, Growth & Execution", kicker: "Growth and execution", image: "assets/team/ricky.jpg", summary: "Ricky leads national growth and execution, supporting client development, scalable delivery and the continued expansion of Nexar Group’s services.", tags: ["National growth", "Client development", "Execution", "Operational scaling"] },
    michael: { name: "Michael Iwanczenko", role: "National Manager, Operations & Performance", kicker: "Operations and performance", image: "assets/team/michael.jpg", summary: "Michael leads operations and performance, strengthening service delivery, operational capability and consistent standards across the national business.", tags: ["Operational excellence", "Performance", "Service delivery", "National capability"] }
  };
  const profileModal = $("#profileModal");
  const profilePanel = $(".profile-panel", profileModal || document);
  let returnFocus;
  const setProfile = (open) => {
    profileModal?.classList.toggle("is-open", open);
    profileModal?.setAttribute("aria-hidden", String(!open));
    body.classList.toggle("modal-open", open);
    if (open) setTimeout(() => profilePanel?.focus(), 30); else returnFocus?.focus();
  };
  $$('[data-team-member]').forEach((card) => card.addEventListener("click", () => {
    const profile = profiles[card.dataset.teamMember];
    if (!profile) return;
    returnFocus = card;
    $("#profileName").textContent = profile.name;
    $("#profileRole").textContent = profile.role;
    $("#profileRoleKicker").textContent = profile.kicker;
    $("#profileImage").src = profile.image;
    $("#profileImage").alt = profile.name;
    $("#profileSummary").textContent = profile.summary;
    const tags = $("#profileTags"); tags.replaceChildren(...profile.tags.map((text) => { const tag = document.createElement("span"); tag.textContent = text; return tag; }));
    setProfile(true);
  }));
  $$('[data-profile-close]', profileModal || document).forEach((item) => item.addEventListener("click", () => setProfile(false)));

  /* Careers helper chat */
  const chatLauncher = $("#chatLauncher");
  const chatPanel = $("#chatPanel");
  const chatMessages = $("#chatMessages");
  const chatInput = $("#chatInput");
  const setChat = (open) => {
    chatPanel?.classList.toggle("is-open", open);
    chatPanel?.setAttribute("aria-hidden", String(!open));
    chatLauncher?.setAttribute("aria-expanded", String(open));
    if (open) setTimeout(() => chatInput?.focus(), 100);
  };
  const addMessage = (text, person = "bot") => {
    const node = document.createElement("div"); node.className = `chat-message ${person}`; node.textContent = text;
    chatMessages?.append(node); if (chatMessages) chatMessages.scrollTop = chatMessages.scrollHeight;
  };
  const answer = (question) => {
    const q = question.toLowerCase();
    if (/licen[cs]e/.test(q)) return "Adelaide applicants need a current South Australian security licence, Certificate II in Security Operations and current First Aid certification.";
    if (/shift|hour|availab/.test(q)) return "Roles may include 4–12 hour shifts across five to seven days. Applicants should be available for at least 20 hours per week.";
    if (/apply|application/.test(q)) return "Complete the Adelaide application form and attach a PDF, DOC or DOCX résumé under 5 MB.";
    if (/training|certificate|course/.test(q)) return "Nexar Training Academy offers Security Operations and First Aid training. Use the Training Academy menu for course details.";
    if (/role|job|work/.test(q)) return "Assignments can include retail, corporate, healthcare, mobile patrol and event security.";
    return "I can help with Adelaide roles, licences, shifts, training and the application process.";
  };
  chatLauncher?.addEventListener("click", () => setChat(!chatPanel?.classList.contains("is-open")));
  $("#chatClose")?.addEventListener("click", () => setChat(false));
  $$('[data-chat-question]').forEach((button) => button.addEventListener("click", () => {
    const question = button.dataset.chatQuestion; addMessage(question, "user"); setTimeout(() => addMessage(answer(question)), 250);
  }));
  $("#chatForm")?.addEventListener("submit", (event) => {
    event.preventDefault(); const question = chatInput?.value.trim(); if (!question) return;
    addMessage(question, "user"); chatInput.value = ""; setTimeout(() => addMessage(answer(question)), 300);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (profileModal?.classList.contains("is-open")) setProfile(false);
    if (testimonialModal?.classList.contains("is-open")) setTestimonialModal(false);
    if (chatPanel?.classList.contains("is-open")) setChat(false);
    closeMenu();
  });

  const year = $("#currentYear");
  if (year) year.textContent = String(new Date().getFullYear());
})();
