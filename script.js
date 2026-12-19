// 1. DOM ELEMENTS

const elements = {
  header: document.getElementById("header"),
  menuToggle: document.getElementById("menuToggle"),
  navigation: document.getElementById("nav"),
  backToTop: document.getElementById("backToTop"),
  year: document.getElementById("year"),
  contactForm: document.getElementById("contactForm"),
  formStatus: document.getElementById("formStatus"),
  filterButtons: document.querySelectorAll(".filter-btn"),
  projectCards: document.querySelectorAll(".project-card"),
  navigationLinks: document.querySelectorAll(".nav-link"),
  pageSections: document.querySelectorAll("main section[id]"),
  revealElements: document.querySelectorAll(".reveal"),
  projectDetails: document.querySelectorAll(".project-details"),
}

const WHATSAPP_NUMBER = "923180102385"
const MOBILE_BREAKPOINT = 820

// 2. GENERAL HELPERS

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

function updateCurrentYear() {
  if (!elements.year) return

  elements.year.textContent = new Date().getFullYear()
}

function updateFormStatus(message, state = "normal") {
  if (!elements.formStatus) return

  elements.formStatus.textContent = message
  elements.formStatus.dataset.state = state
}
// 3. MOBILE NAVIGATION

function setMenuState(isOpen) {
  const { navigation, menuToggle } = elements

  if (!navigation || !menuToggle) return

  navigation.classList.toggle("open", isOpen)
  document.body.classList.toggle("menu-open", isOpen)

  menuToggle.setAttribute("aria-expanded", String(isOpen))
  menuToggle.setAttribute(
    "aria-label",
    isOpen ? "Close navigation" : "Open navigation",
  )

  menuToggle.innerHTML = isOpen
    ? '<i class="fa-solid fa-xmark" aria-hidden="true"></i>'
    : '<i class="fa-solid fa-bars" aria-hidden="true"></i>'
}

function toggleMenu() {
  if (!elements.navigation) return

  const isOpen = elements.navigation.classList.contains("open")

  setMenuState(!isOpen)
}

function closeMenuAndRestoreFocus() {
  const wasOpen = elements.navigation?.classList.contains("open")

  setMenuState(false)

  if (wasOpen && elements.menuToggle) {
    elements.menuToggle.focus()
  }
}

function initializeNavigation() {
  const { menuToggle, navigation, navigationLinks } = elements

  if (!menuToggle || !navigation) return

  menuToggle.addEventListener("click", toggleMenu)

  navigationLinks.forEach((link) => {
    link.addEventListener("click", () => {
      setMenuState(false)
    })
  })

  document.addEventListener("click", (event) => {
    const isOpen = navigation.classList.contains("open")

    if (!isOpen) return

    const clickedNavigation = navigation.contains(event.target)
    const clickedToggle = menuToggle.contains(event.target)

    if (!clickedNavigation && !clickedToggle) {
      setMenuState(false)
    }
  })

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return

    if (navigation.classList.contains("open")) {
      closeMenuAndRestoreFocus()
    }
  })

  window.addEventListener("resize", () => {
    if (window.innerWidth > MOBILE_BREAKPOINT) {
      setMenuState(false)
    }
  })
}
//  4. HEADER AND SCROLL CONTROLS

function updateScrollUI() {
  const scrollPosition = window.scrollY

  elements.header?.classList.toggle("scrolled", scrollPosition > 30)

  elements.backToTop?.classList.toggle("visible", scrollPosition > 450)
}

function initializeScrollControls() {
  window.addEventListener("scroll", updateScrollUI, {
    passive: true,
  })

  elements.backToTop?.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    })
  })

  updateScrollUI()
}

// 5. ACTIVE NAVIGATION LINK

function setActiveNavigation(sectionId) {
  elements.navigationLinks.forEach((link) => {
    const isActive = link.getAttribute("href") === `#${sectionId}`

    link.classList.toggle("active", isActive)

    if (isActive) {
      link.setAttribute("aria-current", "location")
    } else {
      link.removeAttribute("aria-current")
    }
  })
}

function initializeActiveNavigation() {
  if (!("IntersectionObserver" in window)) return
  if (!elements.pageSections.length) return

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return

        setActiveNavigation(entry.target.id)
      })
    },
    {
      rootMargin: "-25% 0px -65% 0px",
      threshold: 0,
    },
  )

  elements.pageSections.forEach((section) => {
    sectionObserver.observe(section)
  })
}

//  6. SCROLL REVEAL

function initializeScrollReveal() {
  const { revealElements } = elements

  if (!revealElements.length) return

  if (!("IntersectionObserver" in window) || prefersReducedMotion()) {
    revealElements.forEach((element) => {
      element.classList.add("show")
    })

    return
  }

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return

        entry.target.classList.add("show")
        observer.unobserve(entry.target)
      })
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -35px 0px",
    },
  )

  revealElements.forEach((element) => {
    revealObserver.observe(element)
  })
}

// 7. PROJECT FILTERS

function setActiveFilter(activeButton) {
  elements.filterButtons.forEach((button) => {
    const isActive = button === activeButton

    button.classList.toggle("active", isActive)
    button.setAttribute("aria-pressed", String(isActive))
  })
}

function filterProjects(selectedFilter) {
  elements.projectCards.forEach((card) => {
    const categories = (card.dataset.category || "")
      .split(/\s+/)
      .filter(Boolean)

    const shouldShow =
      selectedFilter === "all" || categories.includes(selectedFilter)

    card.classList.toggle("hidden", !shouldShow)
    card.setAttribute("aria-hidden", String(!shouldShow))
  })
}

function initializeProjectFilters() {
  elements.filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const selectedFilter = button.dataset.filter

      if (!selectedFilter) return

      setActiveFilter(button)
      filterProjects(selectedFilter)
    })
  })
}

// 8. PROJECT DETAILS

function synchronizeDetailsState(details) {
  const summary = details.querySelector("summary")

  if (!summary) return

  summary.setAttribute("aria-expanded", String(details.open))
}

function closeOtherProjectDetails(activeDetails) {
  elements.projectDetails.forEach((details) => {
    if (details === activeDetails) return

    details.open = false
    synchronizeDetailsState(details)
  })
}

function initializeProjectDetails() {
  elements.projectDetails.forEach((details) => {
    const summary = details.querySelector("summary")

    if (!summary) return

    synchronizeDetailsState(details)

    details.addEventListener("toggle", () => {
      synchronizeDetailsState(details)

      if (details.open) {
        closeOtherProjectDetails(details)
      }
    })
  })
}

// 9. WHATSAPP CONTACT FORM

function getContactFormData(form) {
  const formData = new FormData(form)

  return {
    name: String(formData.get("name") || "").trim(),
    email: String(formData.get("email") || "").trim(),
    project: String(formData.get("project") || "").trim(),
    message: String(formData.get("message") || "").trim(),
  }
}

function validateContactForm(form) {
  if (!form.checkValidity()) {
    form.reportValidity()

    updateFormStatus("Please complete all required fields correctly.", "error")

    return false
  }

  const { name, email, project, message } = getContactFormData(form)

  if (!name || !email || !project || !message) {
    updateFormStatus("Please complete all fields.", "error")

    return false
  }

  return true
}

function createWhatsAppMessage(formData) {
  return [
    "Hello Abdul Basit!",
    "",
    `Name: ${formData.name}`,
    `Email: ${formData.email}`,
    `Project Type: ${formData.project}`,
    "",
    "Message:",
    formData.message,
  ].join("\n")
}

function openWhatsAppMessage(message) {
  const whatsappURL = new URL(`https://wa.me/${WHATSAPP_NUMBER}`)

  whatsappURL.searchParams.set("text", message)

  const link = document.createElement("a")

  link.href = whatsappURL.toString()
  link.target = "_blank"
  link.rel = "noopener noreferrer"
  link.hidden = true

  document.body.appendChild(link)
  link.click()
  link.remove()
}

function handleContactFormSubmit(event) {
  event.preventDefault()

  const form = event.currentTarget

  if (!validateContactForm(form)) return

  const formData = getContactFormData(form)
  const whatsappMessage = createWhatsAppMessage(formData)

  openWhatsAppMessage(whatsappMessage)

  updateFormStatus(
    "Your WhatsApp tab should open. If it does not, allow pop-ups or contact me directly using the WhatsApp link.",
    "success",
  )
}

function initializeContactForm() {
  if (!elements.contactForm) return

  elements.contactForm.addEventListener("submit", handleContactFormSubmit)
}

//  10. INITIALIZE APPLICATION

function initializePortfolio() {
  updateCurrentYear()

  initializeNavigation()
  initializeScrollControls()
  initializeActiveNavigation()
  initializeScrollReveal()
  initializeProjectFilters()
  initializeProjectDetails()
  initializeContactForm()
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializePortfolio, {
    once: true,
  })
} else {
  initializePortfolio()
}
