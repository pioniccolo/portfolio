import { type CSSProperties, type FormEvent, useEffect, useRef, useState } from 'react'
import { certifications, education, experiences, projects, skills, type Project } from './data/portfolio'
import './App.css'

const currentYear = new Date().getFullYear()
const assetUrl = (path: string) => `${import.meta.env.BASE_URL}${path}`
const resumeUrl = assetUrl('files/resume.pdf')
const researchUrl = assetUrl('files/research.pdf')
const contactFormEndpoint = 'https://formspree.io/f/mjyyyljg'
const navigationSections = ['about', 'experience', 'work', 'skills', 'contact'] as const

const navLabels: Record<typeof navigationSections[number], string> = {
  about: 'About',
  experience: 'Experience',
  work: 'Projects',
  skills: 'Skills',
  contact: 'Contact',
}

const roles = [
  'A Backend Developer',
  'A Software Engineer',
  'An Aspiring IT',
  'A Data Analyst',
  'A Problem Solver',
  'A Troubleshooter',
]

const screenshotsByProject: Record<Project['id'], { src: string; alt: string }[]> = {
  schedule: [
    { src: assetUrl('projects/sched1.png'), alt: 'Schedule Table View' },
    { src: assetUrl('projects/sched2.png'), alt: 'Class Schedule Dashboard' },
    { src: assetUrl('projects/sched3.png'), alt: 'Schedule Generation and Results View' },
  ],
  discord: [
    { src: assetUrl('projects/discordbot_logo&banner.png'), alt: "Caoili's Chatbot logo and Discord profile banner" },
    { src: assetUrl('projects/discordbot1.png'), alt: 'Discord chatbot answering a math question and providing Python code' },
    { src: assetUrl('projects/discordbot2.png'), alt: 'Discord chatbot generating a C++ rock-paper-scissors example' },
    { src: assetUrl('projects/discordbot3.png'), alt: 'Discord chatbot responding to a creative writing prompt' },
  ],
  rps: [
    { src: assetUrl('projects/RPS-RPG/RPS1.png'), alt: 'Project: RPS RPG duel interface and Edge buff' },
    { src: assetUrl('projects/RPS-RPG/RPS2.png'), alt: 'Project: RPS RPG clash resolution scene' },
    { src: assetUrl('projects/RPS-RPG/RPS3.png'), alt: 'Project: RPS RPG skill card hand selector' },
    { src: assetUrl('projects/RPS-RPG/RPS4.png'), alt: 'Project: RPS RPG special attack strike animation' },
  ],
}

const projectTitles: Record<Project['id'], string> = {
  schedule: 'Class Scheduling System',
  discord: 'AI Companion Discord Bot',
  rps: 'Project: RPS RPG',
}

function ArrowIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
      <path d="M4.167 10h11.666M10 4.167 15.833 10 10 15.833" />
    </svg>
  )
}

function ExternalArrowIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
      <path d="M6.25 13.75 13.75 6.25M7.5 6.25h6.25v6.25" />
    </svg>
  )
}

function App() {
  const [roleIndex, setRoleIndex] = useState(0)
  const [activeSection, setActiveSection] = useState<typeof navigationSections[number] | null>(null)
  const [showBackToTop, setShowBackToTop] = useState(false)
  const [isLightMode, setIsLightMode] = useState(false)
  const [contactSubmissionStatus, setContactSubmissionStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle')
  const [phoneCopyStatus, setPhoneCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle')
  const [slideIndices, setSlideIndices] = useState<Record<Project['id'], number>>({
    schedule: 0,
    discord: 0,
    rps: 0,
  })
  const [pausedProject, setPausedProject] = useState<Project['id'] | null>(null)
  const [activePhotoProject, setActivePhotoProject] = useState<Project['id'] | null>(null)
  const [isResearchViewerOpen, setIsResearchViewerOpen] = useState(false)
  const [isResumeViewerOpen, setIsResumeViewerOpen] = useState(false)

  const overlayRef = useRef<HTMLDivElement>(null)
  const lightboxCloseButtonRef = useRef<HTMLButtonElement>(null)
  const researchCloseButtonRef = useRef<HTMLButtonElement>(null)
  const resumeCloseButtonRef = useRef<HTMLButtonElement>(null)

  const isOverlayOpen = activePhotoProject !== null || isResearchViewerOpen || isResumeViewerOpen
  const activeScreenshots = activePhotoProject ? screenshotsByProject[activePhotoProject] : screenshotsByProject.schedule
  const activeScreenshotIndex = activePhotoProject ? slideIndices[activePhotoProject] : 0

  const stepSlide = (projectId: Project['id'], delta: number) => {
    const total = screenshotsByProject[projectId].length
    setSlideIndices((prev) => ({
      ...prev,
      [projectId]: (prev[projectId] + delta + total) % total,
    }))
  }

  const setSlide = (projectId: Project['id'], index: number) => {
    setSlideIndices((prev) => ({
      ...prev,
      [projectId]: index,
    }))
  }

  useEffect(() => {
    const themeColor = isLightMode ? '#f5f6f2' : '#0d0e11'
    document.body.style.backgroundColor = themeColor
    const metaTheme = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    if (metaTheme) metaTheme.content = themeColor
  }, [isLightMode])

  useEffect(() => {
    const updateScrollState = () => {
      const footer = document.querySelector('.site-footer')
      const isFooterVisible = footer ? footer.getBoundingClientRect().top < window.innerHeight - 24 : false
      setShowBackToTop(window.scrollY > 420 && !isFooterVisible)

      const isAtPageBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 48
      if (isAtPageBottom) {
        setActiveSection(navigationSections[navigationSections.length - 1])
        return
      }

      const headerBottom = document.querySelector('.site-header')?.getBoundingClientRect().bottom ?? 0
      const headerActivationPoint = headerBottom + 96
      let nextActiveSection: typeof navigationSections[number] | null = null

      for (const sectionId of navigationSections) {
        const section = document.getElementById(sectionId)
        if (!section) continue

        const scrollMarginTop = Number.parseFloat(window.getComputedStyle(section).scrollMarginTop) || 0
        const activationPoint = Math.max(headerActivationPoint, scrollMarginTop)
        if (section.getBoundingClientRect().top <= activationPoint) {
          nextActiveSection = sectionId
        }
      }

      setActiveSection(nextActiveSection)
    }

    let scrollFrame = 0
    const handleScroll = () => {
      if (scrollFrame) return
      scrollFrame = window.requestAnimationFrame(() => {
        scrollFrame = 0
        updateScrollState()
      })
    }

    updateScrollState()
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', updateScrollState)

    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', updateScrollState)
      if (scrollFrame) window.cancelAnimationFrame(scrollFrame)
    }
  }, [])

  const handlePhoneCopy = async () => {
    try {
      await navigator.clipboard.writeText('09772129931')
      setPhoneCopyStatus('copied')
    } catch {
      setPhoneCopyStatus('error')
    }
  }

  useEffect(() => {
    if (phoneCopyStatus === 'idle') return
    const timeout = window.setTimeout(() => setPhoneCopyStatus('idle'), 2800)
    return () => window.clearTimeout(timeout)
  }, [phoneCopyStatus])

  const handleContactSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    setContactSubmissionStatus('sending')

    try {
      const response = await fetch(contactFormEndpoint, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      })

      if (!response.ok) {
        setContactSubmissionStatus('error')
        return
      }

      form.reset()
      setContactSubmissionStatus('success')
    } catch {
      setContactSubmissionStatus('error')
    }
  }

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const interval = window.setInterval(() => {
      setRoleIndex((index) => (index + 1) % roles.length)
    }, 2800)

    return () => window.clearInterval(interval)
  }, [])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const siteShell = document.querySelector('.site-shell')
    const revealElements = siteShell?.querySelectorAll<HTMLElement>('.scroll-reveal')
    if (!siteShell || !revealElements?.length) return
    if (!('IntersectionObserver' in window)) return

    siteShell.classList.add('scroll-reveal-ready')
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        })
      },
      { threshold: 0.08, rootMargin: '0px 0px -36px 0px' },
    )

    revealElements.forEach((element) => observer.observe(element))

    return () => {
      observer.disconnect()
      siteShell.classList.remove('scroll-reveal-ready')
    }
  }, [])

  useEffect(() => {
    if (isOverlayOpen || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const interval = window.setInterval(() => {
      setSlideIndices((prev) => ({
        schedule: pausedProject === 'schedule' ? prev.schedule : (prev.schedule + 1) % screenshotsByProject.schedule.length,
        discord: pausedProject === 'discord' ? prev.discord : (prev.discord + 1) % screenshotsByProject.discord.length,
        rps: pausedProject === 'rps' ? prev.rps : (prev.rps + 1) % screenshotsByProject.rps.length,
      }))
    }, 9000)

    return () => window.clearInterval(interval)
  }, [isOverlayOpen, pausedProject])

  useEffect(() => {
    if (!isOverlayOpen) return

    const previousOverflow = document.body.style.overflow
    const previousActiveElement = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const overlay = overlayRef.current
    const closeButton = isResearchViewerOpen
      ? researchCloseButtonRef.current
      : isResumeViewerOpen
        ? resumeCloseButtonRef.current
        : lightboxCloseButtonRef.current

    document.body.style.overflow = 'hidden'
    closeButton?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        setActivePhotoProject(null)
        setIsResearchViewerOpen(false)
        setIsResumeViewerOpen(false)
      } else if (activePhotoProject && !isResearchViewerOpen && !isResumeViewerOpen && event.key === 'ArrowLeft') {
        stepSlide(activePhotoProject, -1)
      } else if (activePhotoProject && !isResearchViewerOpen && !isResumeViewerOpen && event.key === 'ArrowRight') {
        stepSlide(activePhotoProject, 1)
      } else if (event.key === 'Tab') {
        const focusableElements = overlay?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), iframe, input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        )
        const firstElement = focusableElements?.[0]
        const lastElement = focusableElements?.[focusableElements.length - 1]

        if (event.shiftKey && document.activeElement === firstElement) {
          event.preventDefault()
          lastElement?.focus()
        } else if (!event.shiftKey && document.activeElement === lastElement) {
          event.preventDefault()
          firstElement?.focus()
        }
      }
    }

    const handleFocusIn = (event: FocusEvent) => {
      if (overlay && event.target instanceof Node && !overlay.contains(event.target)) {
        closeButton?.focus()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    document.addEventListener('focusin', handleFocusIn)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('focusin', handleFocusIn)
      previousActiveElement?.focus()
    }
  }, [activePhotoProject, isOverlayOpen, isResearchViewerOpen, isResumeViewerOpen])

  return (
    <>
      <div
        className="site-shell min-h-screen"
        data-theme={isLightMode ? 'light' : 'dark'}
        style={{
          '--trace-dark': `url("${new URL(assetUrl('traces.svg'), document.baseURI).href}?v=9")`,
          '--trace-light': `url("${new URL(assetUrl('traces2.svg'), document.baseURI).href}?v=3")`,
        } as CSSProperties}
      >
        <header className="site-header">
          <a className="wordmark" href="#home" aria-label="Pio Niccolo J. Caoili, home">
            <span className="wordmark-name">Pio Niccolo J. Caoili</span>
          </a>

          <nav aria-label="Main navigation" className="main-nav">
            {navigationSections.map((sectionId) => (
              <a
                key={sectionId}
                href={`#${sectionId}`}
                aria-current={activeSection === sectionId ? 'location' : undefined}
              >
                {navLabels[sectionId]}
              </a>
            ))}
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="header-resume-btn"
              aria-label="View resume PDF"
              onClick={() => setIsResumeViewerOpen(true)}
            >
              <span className="header-resume-full">Resume</span>
              <span className="header-resume-short" aria-hidden="true">CV</span>
              <ExternalArrowIcon />
            </button>
            <button
              className="theme-toggle"
              type="button"
              aria-label={isLightMode ? 'Switch to dark mode' : 'Switch to light mode'}
              aria-pressed={isLightMode}
              title={isLightMode ? 'Switch to dark mode' : 'Switch to light mode'}
              onClick={() => setIsLightMode((lightMode) => !lightMode)}
            >
              {isLightMode ? (
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
                  <path d="M20.2 15.3A8.3 8.3 0 0 1 8.7 3.8 8.4 8.4 0 1 0 20.2 15.3Z" />
                </svg>
              ) : (
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
                </svg>
              )}
            </button>
          </div>
        </header>

        <main>
          <section className="hero section-wrap" id="home">
            <div className="hero-copy">
              <h1>
                Pio Niccolo J. <span>Caoili</span>
              </h1>
              <p className="eyebrow">
                <span className="status-dot" /> COMPUTER ENGINEERING GRADUATE
              </p>
              <p className="hero-description">
                Turning <strong>tech challenges</strong> into <strong>smart solutions</strong>.
              </p>
              <p className="hero-role" aria-label={`Pio.is("${roles[roleIndex]}");`}>
                <span className="hero-code">Pio.is(&quot;</span>
                <span className="hero-role-value" key={roles[roleIndex]}>
                  {roles[roleIndex]}
                </span>
                <span className="hero-code">&quot;);</span>
              </p>
              <div className="hero-actions">
                <a className="button button-primary" href="#work">
                  Explore my projects <ArrowIcon />
                </a>
                <a className="text-link" href="#contact">
                  Get in touch <span aria-hidden="true">↗</span>
                </a>
              </div>
              <p className="hero-location">
                <span aria-hidden="true">⌖</span> Naga City, Makati, and Cavite · Open to opportunities
              </p>
            </div>

            <div className="hero-art" aria-label="Decorative code editor illustration">
              <div className="orbit orbit-one" />
              <div className="orbit orbit-two" />
              <div className="editor-card">
                <div className="editor-topbar">
                  <div className="window-dots">
                    <i />
                    <i />
                    <i />
                  </div>
                  <span>pio.ts</span>
                  <span className="editor-menu">•••</span>
                </div>
                <div className="editor-body">
                  <div className="code-line">
                    <span className="line-number">01</span>
                    <span>
                      <b>const</b> pio = {'{'}
                    </span>
                  </div>
                  <div className="code-line">
                    <span className="line-number">02</span>
                    <span className="indent">
                      name: <em>&apos;Pio Niccolo J. Caoili&apos;</em>,
                    </span>
                  </div>
                  <div className="code-line">
                    <span className="line-number">03</span>
                    <span className="indent">
                      focus: <em>&apos;building and solving things&apos;</em>,
                    </span>
                  </div>
                  <div className="code-line">
                    <span className="line-number">04</span>
                    <span className="indent">
                      currentlyLearning: <em>&apos;always&apos;</em>,
                    </span>
                  </div>
                  <div className="code-line">
                    <span className="line-number">05</span>
                    <span> {'}'};</span>
                  </div>
                  <div className="code-line code-spacer">
                    <span className="line-number">06</span>
                    <span />
                  </div>
                  <div className="code-line">
                    <span className="line-number">07</span>
                    <span>
                      <b>pio</b>.developSolution();
                      <span className="cursor" />
                    </span>
                  </div>
                </div>
                <div className="editor-footer">
                  <span>
                    <span className="status-dot" /> All systems curious
                  </span>
                  <span>UTF-8&nbsp;&nbsp; TypeScript</span>
                </div>
              </div>
              <div className="profile-badge" aria-label="Profile photo">
                <span className="profile-photo-fallback" aria-hidden="true">PC</span>
                <img
                  className="profile-photo"
                  src={assetUrl('profile.jpg')}
                  alt="Pio Niccolo J. Caoili"
                  onError={(event) => {
                    event.currentTarget.hidden = true
                  }}
                />
                <span className="profile-status" role="img" aria-label="Online" />
              </div>
              <div className="floating-chip chip-bottom">
                <span>⌘</span> Always learning
              </div>
              <div className="hero-glow" />
            </div>
            <a href="#about" className="scroll-cue">
              <span /> SCROLL TO EXPLORE
            </a>
          </section>

          <section className="about-section section-wrap scroll-reveal" id="about">
            <div className="about-heading">
              <h2>
                About <span>me</span>
              </h2>
            </div>
            <div className="about-copy">
              <p>
                Computer Engineering graduate with a strong foundation in software development,
                hardware troubleshooting, database management, and problem-solving.
              </p>
              <p>
                I am seeking an opportunity to apply my technical knowledge and hands-on experience
                in real-world engineering, software development, or IT. I enjoy turning complex
                challenges into practical solutions and I am eager to contribute my technical and
                analytical skills while continuously learning and growing in a collaborative
                environment.
              </p>
            </div>
          </section>

          <section className="experience-section section-wrap scroll-reveal" id="experience">
            <div className="section-heading">
              <div>
                <h2>
                  Experience &amp; <span>Credentials</span>
                </h2>
              </div>
              <p className="section-intro">
                Hands-on work across AI software evaluation, government IT operations, and
                industry certifications.
              </p>
            </div>

            <div className="experience-layout">
              <div className="timeline-column">
                <h3 className="subpanel-title">Work &amp; Education</h3>
                <div className="timeline-list">
                  {experiences.map((item) => (
                    <article className="timeline-item" key={`${item.organization}-${item.period}`}>
                      <span className="timeline-node" aria-hidden="true" />
                      <div className="timeline-header">
                        <div>
                          <h4>{item.role}</h4>
                          <p className="timeline-org">
                            {item.organization} · <span>{item.location}</span>
                          </p>
                        </div>
                        <div className="timeline-meta">
                          <span className="timeline-period">{item.period}</span>
                          <span className="timeline-type">{item.type}</span>
                        </div>
                      </div>
                      <ul className="timeline-bullets">
                        {item.summary.map((point) => (
                          <li key={point}>{point}</li>
                        ))}
                      </ul>
                    </article>
                  ))}

                  <article className="timeline-item timeline-item-education">
                    <span className="timeline-node" aria-hidden="true" />
                    <div className="timeline-header">
                      <div>
                        <h4>{education.degree}</h4>
                        <p className="timeline-org">
                          {education.institution} · <span>{education.location}</span>
                        </p>
                      </div>
                      <div className="timeline-meta">
                        <span className="timeline-period">{education.period}</span>
                        <span className="timeline-type timeline-type-accent">{education.honors}</span>
                      </div>
                    </div>
                  </article>
                </div>
              </div>

              <aside className="certifications-panel" aria-label="Licenses and Certifications">
                <div className="certifications-header">
                  <h3 className="subpanel-title">Licenses &amp; Certifications</h3>
                  <span className="cert-count">{certifications.length} earned</span>
                </div>
                <ul className="cert-list">
                  {certifications.map((cert) => (
                    <li className="cert-item" key={`${cert.title}-${cert.year}`}>
                      <div className="cert-info">
                        <strong>{cert.title}</strong>
                        <span>{cert.issuer}</span>
                      </div>
                      <span className="cert-year">{cert.year}</span>
                    </li>
                  ))}
                </ul>
                <a
                  href="https://ph.linkedin.com/in/pio-niccolo-caoili"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cert-resume-cta"
                >
                  <span>View details on LinkedIn</span>
                  <ExternalArrowIcon />
                </a>
              </aside>
            </div>
          </section>

          <section className="work-section section-wrap scroll-reveal" id="work">
            <div className="section-heading">
              <div>
                <h2>
                  Featured <span>Projects</span>
                </h2>
              </div>
              <p className="section-intro">
                A curated look at systems, AI integrations, and interactive software I’ve designed
                and built.
              </p>
            </div>

            <div className="project-grid">
              {projects.map((project) => {
                const screenshots = screenshotsByProject[project.id]
                const currentIdx = slideIndices[project.id]

                return (
                  <article
                    className={`project-card project-card-${project.id}${project.featured ? ' project-card-featured' : ''} scroll-reveal`}
                    key={project.id}
                    onMouseEnter={() => setPausedProject(project.id)}
                    onMouseLeave={() => setPausedProject((current) => (current === project.id ? null : current))}
                    onFocus={() => setPausedProject(project.id)}
                    onBlur={(event) => {
                      if (!event.currentTarget.contains(event.relatedTarget)) {
                        setPausedProject((current) => (current === project.id ? null : current))
                      }
                    }}
                  >
                    <div className={`project-visual project-visual-${project.id}`}>
                      <div className="gallery-topbar">
                        <span className="gallery-category">
                          <span className="gallery-number">{project.number}</span>
                          {project.category}
                        </span>
                        <span className="gallery-count" aria-live="polite">
                          {currentIdx + 1} / {screenshots.length}
                        </span>
                      </div>

                      <div className="gallery-stage">
                        <button
                          type="button"
                          className="gallery-image-btn"
                          aria-label={`Enlarge image: ${screenshots[currentIdx].alt}`}
                          onClick={() => setActivePhotoProject(project.id)}
                        >
                          <img
                            key={screenshots[currentIdx].src}
                            src={screenshots[currentIdx].src}
                            alt={screenshots[currentIdx].alt}
                          />
                          <span className="gallery-zoom-hint" aria-hidden="true">
                            Click to inspect ↗
                          </span>
                        </button>

                        <button
                          type="button"
                          className="gallery-arrow gallery-arrow-prev"
                          aria-label={`Previous ${project.title} screenshot`}
                          onClick={() => stepSlide(project.id, -1)}
                        >
                          <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
                            <path d="m12.5 4.5-5.5 5.5 5.5 5.5" />
                          </svg>
                        </button>

                        <button
                          type="button"
                          className="gallery-arrow gallery-arrow-next"
                          aria-label={`Next ${project.title} screenshot`}
                          onClick={() => stepSlide(project.id, 1)}
                        >
                          <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
                            <path d="m7.5 4.5 5.5 5.5-5.5 5.5" />
                          </svg>
                        </button>
                      </div>

                      <div className="gallery-dots" role="tablist" aria-label={`${project.title} slides`}>
                        {screenshots.map((shot, idx) => (
                          <button
                            key={shot.src}
                            type="button"
                            role="tab"
                            aria-selected={idx === currentIdx}
                            aria-label={`Show slide ${idx + 1} of ${screenshots.length}`}
                            className={`gallery-dot${idx === currentIdx ? ' is-active' : ''}`}
                            onClick={() => setSlide(project.id, idx)}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="project-details">
                      <div className="project-title-row">
                        <div className="project-heading-copy">
                          <span className="project-role">{project.role}</span>
                          <h3>{project.title}</h3>
                        </div>
                        <span className="project-type">{project.type}</span>
                      </div>

                      <p className="project-description">{project.description}</p>

                      <ul className="project-highlights">
                        {project.highlights.map((highlight) => (
                          <li key={highlight}>{highlight}</li>
                        ))}
                      </ul>

                      <div className="project-footer-row">
                        <div className="tag-list">
                          {project.tags.map((tag) => (
                            <span key={tag}>{tag}</span>
                          ))}
                        </div>

                        {project.hasResearchPaper && (
                          <button
                            type="button"
                            className="project-action-btn"
                            onClick={() => setIsResearchViewerOpen(true)}
                          >
                            <span>View Research Paper</span>
                            <ExternalArrowIcon />
                          </button>
                        )}

                        {project.demoUrl && (
                          <a
                            className="project-action-btn project-action-btn-primary"
                            href={assetUrl(project.demoUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <span>Play live demo</span>
                            <ExternalArrowIcon />
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          </section>

          <section className="skills-section section-wrap scroll-reveal" id="skills">
            <div className="section-heading">
              <div>
                <h2>
                  Technical <span>Skills</span>
                </h2>
              </div>
              <p className="section-intro">
                Languages, frameworks, infrastructure, and engineering practices I work with.
              </p>
            </div>

            <div className="skills-grid">
              {skills.map((group) => (
                <div className="skill-group" key={group.category}>
                  <h3>
                    <span>{group.number}</span>
                    {group.category}
                  </h3>
                  <div className="tag-list">
                    {group.items.map((skill) => (
                      <span key={skill}>{skill}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="contact-section section-wrap scroll-reveal" id="contact">
            <h2>Contact</h2>
            <p className="contact-intro">
              I am open to discussing opportunities, collaborations, and projects where I can
              contribute my skills. Please feel free to contact me.
            </p>

            <div className="contact-panel-wrap">
              <form
                className="contact-form-panel"
                action={contactFormEndpoint}
                method="POST"
                onSubmit={handleContactSubmit}
              >
                <input
                  type="text"
                  name="_gotcha"
                  className="honeypot-field"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                />

                <label className="contact-field">
                  <span className="contact-label">&gt; NAME</span>
                  <input
                    type="text"
                    name="name"
                    autoComplete="name"
                    placeholder="Your name"
                    maxLength={120}
                    required
                  />
                </label>

                <label className="contact-field">
                  <span className="contact-label">&gt; EMAIL</span>
                  <input
                    type="email"
                    name="email"
                    autoComplete="email"
                    placeholder="your@email.com"
                    maxLength={160}
                    required
                  />
                </label>

                <label className="contact-field">
                  <span className="contact-label">&gt; MESSAGE</span>
                  <textarea
                    name="message"
                    placeholder="Your message..."
                    rows={5}
                    maxLength={2500}
                    required
                  />
                </label>

                <button
                  type="submit"
                  className="transmit-button"
                  disabled={contactSubmissionStatus === 'sending'}
                >
                  {contactSubmissionStatus === 'sending' ? 'SENDING...' : 'SEND'}
                </button>
                <p
                  className={`contact-form-feedback${contactSubmissionStatus === 'success' ? ' is-success' : ''}${contactSubmissionStatus === 'error' ? ' is-error' : ''}`}
                  aria-live="polite"
                  role="status"
                >
                  {contactSubmissionStatus === 'success' && 'Message sent successfully. Thank you for reaching out!'}
                  {contactSubmissionStatus === 'error' && 'Your message could not be sent. Please try again in a moment.'}
                </p>
              </form>

              <aside className="contact-channels-panel" aria-label="External channels">
                <h3>EXTERNAL CHANNELS</h3>

                <button
                  type="button"
                  className="channel-button phone-copy-button"
                  aria-label="Copy phone number"
                  title="Copy phone number"
                  onClick={handlePhoneCopy}
                >
                  <span className="channel-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none">
                      <path
                        d="M7 4.5a2 2 0 0 1 2-2h1.4a2 2 0 0 1 1.9 1.5l.7 2.8a2 2 0 0 1-.6 1.9l-1.3 1.2a14.7 14.7 0 0 0 7.1 7.1l1.2-1.3a2 2 0 0 1 1.9-.6l2.8.7a2 2 0 0 1 1.5 1.9V16a2 2 0 0 1-2 2h-1.5C13.3 18 6 10.7 6 5.5V4a2 2 0 0 1 1-1.7Z"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  <span>09772129931</span>
                </button>

                <button
                  type="button"
                  className="channel-button channel-button-action"
                  aria-label="View resume"
                  onClick={() => setIsResumeViewerOpen(true)}
                >
                  <span className="channel-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none">
                      <path
                        d="M7 3.75h7l4 4v12.5H7a2 2 0 0 1-2-2v-12.5a2 2 0 0 1 2-2Z"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M14 3.75v4h4M9 12h6M9 15.5h6"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                  <span>Resume</span>
                  <span className="channel-action-arrow" aria-hidden="true">↗</span>
                </button>

                <a
                  href="https://ph.linkedin.com/in/pio-niccolo-caoili"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="channel-button"
                >
                  <span className="channel-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="currentColor">
                      <path d="M6.94 8.5A1.56 1.56 0 1 1 6.9 5.4a1.56 1.56 0 0 1 .04 3.1ZM5.52 9.86h2.8v8.64h-2.8V9.86Zm4.67 0h2.68v1.18h.04c.37-.7 1.28-1.44 2.63-1.44 2.8 0 3.32 1.84 3.32 4.24v6.66h-2.8v-6.26c0-1.49-.03-3.42-2.08-3.42-2.09 0-2.4 1.63-2.4 3.3v6.38h-2.8V9.86Z" />
                    </svg>
                  </span>
                  <span>LinkedIn</span>
                </a>
              </aside>
            </div>
          </section>
        </main>

        <footer className="site-footer section-wrap">
          <p>© {currentYear} Pio Niccolo J. Caoili. All rights reserved.</p>
          <a className="footer-top-link" href="#home">
            Back to top ↑
          </a>
        </footer>
      </div>

      <a
        className={`back-to-top${showBackToTop ? ' is-visible' : ''}`}
        data-theme={isLightMode ? 'light' : 'dark'}
        href="#home"
        aria-label="Back to top"
        title="Back to top"
        tabIndex={showBackToTop ? 0 : -1}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
          <path d="m6 14 6-6 6 6M12 8v12" />
        </svg>
      </a>

      {phoneCopyStatus !== 'idle' && (
        <div
          className="copy-toast"
          data-theme={isLightMode ? 'light' : 'dark'}
          role="status"
          aria-live="polite"
        >
          {phoneCopyStatus === 'copied'
            ? 'Phone number copied to clipboard.'
            : 'Could not copy the number. Please copy it manually.'}
        </div>
      )}

      {activePhotoProject && (
        <div
          ref={overlayRef}
          className="modal-backdrop"
          data-theme={isLightMode ? 'light' : 'dark'}
          role="dialog"
          aria-modal="true"
          aria-label={`${projectTitles[activePhotoProject]} screenshot`}
          onClick={() => setActivePhotoProject(null)}
        >
          <div className="photo-lightbox-panel" onClick={(event) => event.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">{activeScreenshots[activeScreenshotIndex].alt}</span>
              <div className="modal-actions">
                <span className="photo-lightbox-count" aria-live="polite">
                  {activeScreenshotIndex + 1} / {activeScreenshots.length}
                </span>
                <button
                  ref={lightboxCloseButtonRef}
                  type="button"
                  className="modal-close-btn"
                  aria-label="Close enlarged screenshot"
                  onClick={() => setActivePhotoProject(null)}
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
                    <path d="m6 6 12 12M18 6 6 18" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="lightbox-image-stage">
              <button
                type="button"
                className="photo-lightbox-arrow photo-lightbox-arrow-previous"
                aria-label="Previous screenshot"
                onClick={() => stepSlide(activePhotoProject, -1)}
              >
                <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
                  <path d="m12.5 4.5-5.5 5.5 5.5 5.5" />
                </svg>
              </button>

              <img
                className="schedule-lightbox-image"
                src={activeScreenshots[activeScreenshotIndex].src}
                alt={activeScreenshots[activeScreenshotIndex].alt}
              />

              <button
                type="button"
                className="photo-lightbox-arrow photo-lightbox-arrow-next"
                aria-label="Next screenshot"
                onClick={() => stepSlide(activePhotoProject, 1)}
              >
                <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
                  <path d="m7.5 4.5 5.5 5.5-5.5 5.5" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

      {isResearchViewerOpen && (
        <div
          ref={overlayRef}
          className="modal-backdrop"
          data-theme={isLightMode ? 'light' : 'dark'}
          role="dialog"
          aria-modal="true"
          aria-label="Class Scheduling System research paper"
          onClick={() => setIsResearchViewerOpen(false)}
        >
          <div className="pdf-viewer-panel" onClick={(event) => event.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Class Scheduling System — Research Paper</h2>
              <div className="modal-actions">
                <a
                  href={researchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="modal-external-btn"
                >
                  <span>Open PDF</span>
                  <ExternalArrowIcon />
                </a>
                <button
                  ref={researchCloseButtonRef}
                  type="button"
                  className="modal-close-btn"
                  aria-label="Close research paper"
                  onClick={() => setIsResearchViewerOpen(false)}
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
                    <path d="m6 6 12 12M18 6 6 18" />
                  </svg>
                </button>
              </div>
            </div>
            <iframe
              className="pdf-viewer-frame"
              src={researchUrl}
              title="Class Scheduling System research paper"
            />
          </div>
        </div>
      )}

      {isResumeViewerOpen && (
        <div
          ref={overlayRef}
          className="modal-backdrop"
          data-theme={isLightMode ? 'light' : 'dark'}
          role="dialog"
          aria-modal="true"
          aria-label="Resume"
          onClick={() => setIsResumeViewerOpen(false)}
        >
          <div className="pdf-viewer-panel" onClick={(event) => event.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Pio Niccolo J. Caoili — Resume</h2>
              <div className="modal-actions">
                <a
                  href={resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="modal-external-btn"
                >
                  <span>Open PDF</span>
                  <ExternalArrowIcon />
                </a>
                <button
                  ref={resumeCloseButtonRef}
                  type="button"
                  className="modal-close-btn"
                  aria-label="Close resume"
                  onClick={() => setIsResumeViewerOpen(false)}
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
                    <path d="m6 6 12 12M18 6 6 18" />
                  </svg>
                </button>
              </div>
            </div>
            <iframe
              className="pdf-viewer-frame"
              src={resumeUrl}
              title="Pio Niccolo J. Caoili resume"
            />
          </div>
        </div>
      )}
    </>
  )
}

export default App
