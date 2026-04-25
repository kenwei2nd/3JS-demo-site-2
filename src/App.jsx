import { useState, useEffect, useRef } from 'react'
import * as THREE from 'three'
import './App.css'

const SERVICES = [
  { num: '01', title: 'Smile Design', sub: 'Dental Aesthetics', price: 'From £850' },
  { num: '02', title: 'Facial Aesthetics', sub: 'Anti-Ageing', price: 'From £280' },
  { num: '03', title: 'Skin Rejuvenation', sub: 'Advanced Skincare', price: 'From £350' },
  { num: '04', title: 'Teeth Whitening', sub: 'Instant Brightness', price: 'From £395' },
  { num: '05', title: 'Invisalign', sub: 'Clear Orthodontics', price: 'From £2,400' },
  { num: '06', title: 'Bespoke Membership', sub: 'Concierge Care', price: 'From £95/mo' }
]

const STATS = [
  { value: '4,200+', label: 'Patients Treated' },
  { value: '4.9★', label: 'Google Rating' },
  { value: '12', label: 'Years of Excellence' },
  { value: '30+', label: 'Treatments Offered' }
]

const TESTIMONIALS = [
  { quote: "I'd wanted veneers for years but was terrified. Aura made the whole process feel effortless. The result is beyond what I imagined — I genuinely can't stop smiling.", name: "Sophie M.", location: "Kensington", treatment: "Smile Design" },
  { quote: "The anti-wrinkle treatment here is on another level. So natural — my colleagues thought I'd just come back from holiday. I won't go anywhere else.", name: "James R.", location: "Chelsea", treatment: "Facial Aesthetics" },
  { quote: "Three months into Invisalign and I'm already seeing incredible results. The team checks in constantly. Absolute professionals.", name: "Priya K.", location: "Notting Hill", treatment: "Invisalign" }
]

const FAQS = [
  { q: "Are your practitioners medically qualified?", a: "All aesthetic treatments at Aura are carried out by qualified dentists and medical professionals registered with the GDC and CQC. We never use beauticians or non-medical injectors." },
  { q: "How long do results last?", a: "This varies by treatment. Anti-wrinkle injections typically last 3–4 months, dermal fillers 12–18 months, and porcelain veneers 10–15+ years with proper care." },
  { q: "Do you offer payment plans?", a: "Yes — we offer 0% finance options on treatments over £500 through Chrysalis Finance, with plans from 12 to 60 months available." },
  { q: "Is a consultation required before treatment?", a: "Always. Every patient receives a full assessment, digital smile design or facial mapping, and a personalised treatment proposal before any procedure." }
]

function useInView(threshold = 0.15) {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setInView(true) }, { threshold })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [threshold])
  return [ref, inView]
}

function CustomCursor() {
  const cursorRef = useRef(null)
  const ringRef = useRef(null)

  useEffect(() => {
    const cursor = cursorRef.current
    const ring = ringRef.current
    if (!cursor || !ring) return

    let mx = 0, my = 0, rx = 0, ry = 0
    let raf

    const move = (e) => {
      mx = e.clientX; my = e.clientY
      cursor.style.left = mx + 'px'
      cursor.style.top = my + 'px'
    }

    function animRing() {
      rx += (mx - rx) * 0.12
      ry += (my - ry) * 0.12
      ring.style.left = rx + 'px'
      ring.style.top = ry + 'px'
      raf = requestAnimationFrame(animRing)
    }
    animRing()

    const hover = () => { cursor.classList.add('hover'); ring.classList.add('hover') }
    const unhover = () => { cursor.classList.remove('hover'); ring.classList.remove('hover') }

    document.addEventListener('mousemove', move)
    document.querySelectorAll('a, button').forEach(el => {
      el.addEventListener('mouseenter', hover)
      el.addEventListener('mouseleave', unhover)
    })

    return () => {
      document.removeEventListener('mousemove', move)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <>
      <div className="cursor" ref={cursorRef} />
      <div className="cursor-ring" ref={ringRef} />
    </>
  )
}

function HeroThree() {
  const mountRef = useRef(null)
  useEffect(() => {
    const el = mountRef.current
    if (!el) return

    // Scene setup
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(60, el.clientWidth / el.clientHeight, 0.1, 1000)
    camera.position.set(0, 0, 22)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(el.clientWidth, el.clientHeight)
    renderer.setClearColor(0x000000, 0)
    el.appendChild(renderer.domElement)

    // Shared materials
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x1a6b7c, wireframe: true, transparent: true, opacity: 0.18
    })
    const edgeMat = new THREE.LineBasicMaterial({
      color: 0x22899e, transparent: true, opacity: 0.35
    })
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0x22899e, wireframe: true, transparent: true, opacity: 0.06
    })

    // --- Main torus knot (centrepiece) ---
    const torusGeo = new THREE.TorusKnotGeometry(5, 1.2, 180, 20, 3, 5)
    const torusMesh = new THREE.Mesh(torusGeo, wireMat.clone())
    const torusEdges = new THREE.LineSegments(new THREE.EdgesGeometry(torusGeo), edgeMat.clone())
    torusMesh.add(torusEdges)
    torusMesh.position.set(4, 0, -2)
    scene.add(torusMesh)

    // Outer glow shell (larger, very faint)
    const glowGeo = new THREE.TorusKnotGeometry(5.6, 1.5, 80, 12, 3, 5)
    const glowMesh = new THREE.Mesh(glowGeo, glowMat)
    glowMesh.position.copy(torusMesh.position)
    scene.add(glowMesh)

    // --- Secondary torus (offset, counter-rotating) ---
    const torus2Geo = new THREE.TorusGeometry(3.5, 0.04, 8, 80)
    const torus2 = new THREE.LineSegments(
      new THREE.EdgesGeometry(torus2Geo),
      new THREE.LineBasicMaterial({ color: 0x1a6b7c, transparent: true, opacity: 0.22 })
    )
    torus2.position.set(-5, 1.5, -5)
    torus2.rotation.x = Math.PI / 3
    scene.add(torus2)

    // --- Icosahedron accent (top-left) ---
    const icoGeo = new THREE.IcosahedronGeometry(2.2, 1)
    const icoMesh = new THREE.Mesh(icoGeo,
      new THREE.MeshBasicMaterial({ color: 0x22899e, wireframe: true, transparent: true, opacity: 0.14 })
    )
    const icoEdges = new THREE.LineSegments(new THREE.EdgesGeometry(icoGeo),
      new THREE.LineBasicMaterial({ color: 0x22899e, transparent: true, opacity: 0.28 })
    )
    icoMesh.add(icoEdges)
    icoMesh.position.set(-7, 4, -3)
    scene.add(icoMesh)

    // --- Octahedron accent (bottom right) ---
    const octGeo = new THREE.OctahedronGeometry(1.6, 0)
    const octMesh = new THREE.Mesh(octGeo,
      new THREE.MeshBasicMaterial({ color: 0x1a6b7c, wireframe: true, transparent: true, opacity: 0.2 })
    )
    octMesh.position.set(7, -4, -1)
    scene.add(octMesh)

    // --- Floating particle field ---
    const PARTICLE_COUNT = 600
    const positions = new Float32Array(PARTICLE_COUNT * 3)
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      positions[i * 3]     = (Math.random() - 0.5) * 50
      positions[i * 3 + 1] = (Math.random() - 0.5) * 35
      positions[i * 3 + 2] = (Math.random() - 0.5) * 30 - 8
    }
    const partGeo = new THREE.BufferGeometry()
    partGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    const partMat = new THREE.PointsMaterial({
      color: 0x22899e, size: 0.06, transparent: true, opacity: 0.55, sizeAttenuation: true
    })
    scene.add(new THREE.Points(partGeo, partMat))

    // --- Ring orbiter (thin ring around torus knot) ---
    const ringGeo = new THREE.TorusGeometry(7.5, 0.025, 4, 120)
    const ringMesh = new THREE.LineSegments(
      new THREE.EdgesGeometry(ringGeo),
      new THREE.LineBasicMaterial({ color: 0x22899e, transparent: true, opacity: 0.15 })
    )
    ringMesh.position.copy(torusMesh.position)
    ringMesh.rotation.x = Math.PI / 2.5
    scene.add(ringMesh)

    // Mouse parallax
    let mouseX = 0, mouseY = 0
    let targetX = 0, targetY = 0
    const onMouse = (e) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2
      mouseY = -(e.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener('mousemove', onMouse)

    // Resize
    const onResize = () => {
      camera.aspect = el.clientWidth / el.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(el.clientWidth, el.clientHeight)
    }
    window.addEventListener('resize', onResize)

    // Animation loop
    let raf
    const clock = new THREE.Clock()
    function animate() {
      raf = requestAnimationFrame(animate)
      const t = clock.getElapsedTime()

      // Smooth mouse follow
      targetX += (mouseX - targetX) * 0.04
      targetY += (mouseY - targetY) * 0.04

      // Main torus knot — slow rotation + mouse tilt
      torusMesh.rotation.x = t * 0.09 + targetY * 0.3
      torusMesh.rotation.y = t * 0.14 + targetX * 0.3
      glowMesh.rotation.copy(torusMesh.rotation)

      // Secondary torus counter-rotate
      torus2.rotation.z = -t * 0.12
      torus2.rotation.y = t * 0.07

      // Icosahedron slow wobble
      icoMesh.rotation.x = t * 0.08
      icoMesh.rotation.z = t * 0.05 + targetX * 0.2
      icoMesh.position.y = 4 + Math.sin(t * 0.6) * 0.4

      // Octahedron spin
      octMesh.rotation.x = t * 0.15
      octMesh.rotation.y = t * 0.1
      octMesh.position.y = -4 + Math.sin(t * 0.5 + 1) * 0.3

      // Ring orbiter tilt
      ringMesh.rotation.z = t * 0.06

      // Camera subtle drift with mouse
      camera.position.x = targetX * 1.5
      camera.position.y = targetY * 1.0
      camera.lookAt(scene.position)

      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('mousemove', onMouse)
      window.removeEventListener('resize', onResize)
      renderer.dispose()
      if (el.contains(renderer.domElement)) el.removeChild(renderer.domElement)
    }
  }, [])

  return <div ref={mountRef} className="hero-canvas" />
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeT, setActiveT] = useState(0)
  const [openFaq, setOpenFaq] = useState(null)
  const [statsRef, statsIn] = useInView(0.2)

  useEffect(() => {
    const t = setInterval(() => setActiveT(v => (v + 1) % TESTIMONIALS.length), 6000)
    return () => clearInterval(t)
  }, [])

  return (
    <div className="site">
      <CustomCursor />

      {/* NAV */}
      <nav className="nav">
        <a href="#" className="nav__logo">Aura <em>Clinic</em></a>
        <ul className={`nav__links${menuOpen ? ' open' : ''}`}>
          {['Services', 'About', 'Results', 'Contact'].map(l => (
            <li key={l}><a href={`#${l.toLowerCase()}`} onClick={() => setMenuOpen(false)}>{l}</a></li>
          ))}
        </ul>
        <a href="#contact" className="nav__cta">Book Consultation</a>
        <button className={`burger${menuOpen ? ' open' : ''}`} onClick={() => setMenuOpen(v => !v)}>
          <span /><span /><span />
        </button>
      </nav>

      {/* HERO */}
      <section className="hero" id="home">
        <HeroThree />
        <div className="hero__label">London's Premier Aesthetic Clinic — Est. 2012</div>
        <div className="hero__content">
          <span className="hero__eyebrow">London's Premier Aesthetic Clinic</span>
          <h1 className="hero__h1">
            Where beauty<br />
            <em>meets</em> <span className="outline">medicine.</span>
          </h1>
          <div className="hero__bottom">
            <p className="hero__sub">
              Medical-grade aesthetics and smile design for those who demand excellence without compromise.
            </p>
            <div className="hero__cta-row">
              <a href="#contact" className="btn btn--white">Book Consultation</a>
              <a href="#services" className="btn btn--outline">Explore Treatments</a>
            </div>
            <div className="hero__scroll">
              <span>Scroll</span>
              <div className="hero__scroll-line" />
            </div>
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <div className="marquee">
        <div className="marquee__track">
          {[...Array(2)].map((_, ri) =>
            ['Smile Design', 'Facial Aesthetics', 'Invisalign', 'Dermal Fillers', 'Skin Rejuvenation', 'Teeth Whitening', 'Botox', 'Chemical Peels', 'Veneers', 'Lip Enhancement'].map((t, i) => (
              <span key={`${ri}-${i}`} className="marquee__item">{t} <em>◆</em></span>
            ))
          )}
        </div>
      </div>

      {/* STATEMENT */}
      <section className="statement">
        <p className="statement__text">
          <span className="dim">We believe the finest aesthetic outcomes emerge from the</span>{' '}
          intersection of clinical rigour{' '}
          <span className="dim">and</span>{' '}
          <em>artistic sensibility.</em>
        </p>
        <div className="statement__aside">
          <p>Every treatment plan begins with understanding you — your anatomy, your lifestyle, your vision for yourself.</p>
        </div>
      </section>

      {/* SERVICES */}
      <section className="services" id="services">
        <div className="services__header">
          <span className="services__header-label">Our Expertise</span>
          <span className="services__header-num">06 Treatments</span>
        </div>
        {SERVICES.map((s, i) => (
          <div key={i} className="svc-row">
            <span className="svc-row__num">{s.num}</span>
            <span className="svc-row__title">{s.title}</span>
            <span className="svc-row__sub">{s.sub}</span>
            <span className="svc-row__price">{s.price}</span>
          </div>
        ))}
      </section>

      {/* ABOUT */}
      <section className="about" id="about">
        <div className="about__visual">
          <span className="about__visual-num">12</span>
          <div className="about__visual-inner">
            <span className="about__visual-label">Years of Practice</span>
            <p className="about__visual-title">Clinical<br /><em>Excellence</em></p>
          </div>
        </div>
        <div className="about__copy">
          <span className="eyebrow">Our Philosophy</span>
          <h2>Medicine first.<br /><em>Beauty always.</em></h2>
          <p>At Aura Clinic, we believe the finest aesthetic outcomes emerge from the intersection of clinical rigour and artistic sensibility. Every treatment plan begins with understanding you — your anatomy, your lifestyle, your vision.</p>
          <p>Our practitioners hold dual qualifications in dentistry and aesthetics, trained at leading institutions and committed to ongoing education. We use only premium, clinically approved products — never shortcuts, never compromise.</p>
          <div className="creds">
            {[
              ['01', 'GDC & CQC Registered'],
              ['02', 'Platinum Invisalign Provider'],
              ['03', 'Allergan Medical Institute Trained'],
              ['04', '0% Finance Available']
            ].map(([num, label]) => (
              <div key={num} className="cred">
                <span className="cred__num">{num}</span>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="stats" id="results" ref={statsRef}>
        {STATS.map((s, i) => (
          <div key={i} className={`stat${statsIn ? ' visible' : ''}`} style={{ animationDelay: `${i * 0.12}s` }}>
            <span className="stat__val">{s.value}</span>
            <span className="stat__lbl">{s.label}</span>
          </div>
        ))}
      </section>

      {/* TESTIMONIALS */}
      <section className="testimonials">
        <div className="testimonials__header">
          <h2>Real people.<br /><em>Remarkable transformations.</em></h2>
          <span className="t-eyebrow">Patient Stories</span>
        </div>
        <div className="t-carousel">
          {TESTIMONIALS.map((t, i) => (
            <div key={i} className={`t-card${i === activeT ? ' active' : ''}`}>
              <span className="t-card__quote-mark">"</span>
              <p className="t-card__quote">{t.quote}</p>
              <div className="t-card__meta">
                <div className="t-card__line" />
                <div>
                  <p className="t-card__name">{t.name}</p>
                  <p className="t-card__detail">{t.location} · {t.treatment}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="t-controls">
          {TESTIMONIALS.map((_, i) => (
            <button key={i} className={`t-btn${i === activeT ? ' active' : ''}`} onClick={() => setActiveT(i)}>
              {String(i + 1).padStart(2, '0')}
            </button>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="faq" id="contact">
        <div className="faq__inner">
          <div className="faq__left">
            <span className="eyebrow">Common Questions</span>
            <h2>Everything<br />you need<br /><em>to know.</em></h2>
          </div>
          <div className="faq__list">
            {FAQS.map((f, i) => (
              <div key={i} className={`faq-item${openFaq === i ? ' open' : ''}`}>
                <button className="faq-item__q" onClick={() => setOpenFaq(openFaq === i ? null : i)}>
                  <span>{f.q}</span>
                  <span className="faq-item__icon">+</span>
                </button>
                <div className="faq-item__a"><p>{f.a}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-sec">
        <div className="cta-sec__bg" />
        <span className="cta-sec__eyebrow">Begin Your Journey</span>
        <h2 className="cta-sec__h2">
          Your most<br />
          <em>confident</em> <span className="outline">self</span><br />
          starts here.
        </h2>
        <div className="cta-sec__btns">
          <a href="tel:02012345678" className="btn btn--white">Call 020 1234 5678</a>
          <a href="mailto:hello@auraclinic.co.uk" className="btn btn--outline">Email Us →</a>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer__top">
          <div>
            <p className="footer__brand-name">Aura <em>Clinic</em></p>
            <p className="footer__tagline">Where beauty meets medicine. 14 Harley Street, London W1G 9PH</p>
          </div>
          <div className="footer__col">
            <span className="footer__col-h">Treatments</span>
            {['Smile Design', 'Facial Aesthetics', 'Invisalign', 'Skin Rejuvenation'].map(t => <a key={t} href="#">{t}</a>)}
          </div>
          <div className="footer__col">
            <span className="footer__col-h">Clinic</span>
            {['About Us', 'Our Team', 'Patient Results', 'Contact'].map(t => <a key={t} href="#">{t}</a>)}
          </div>
          <div className="footer__col">
            <span className="footer__col-h">Hours</span>
            <p>Mon–Fri: 9am – 7pm</p>
            <p>Saturday: 10am – 5pm</p>
            <p>Sunday: Closed</p>
          </div>
        </div>
        <div className="footer__bottom">
          <p>© 2026 Aura Clinic Ltd · GDC Registered · CQC Regulated</p>
          <p>All rights reserved</p>
        </div>
      </footer>
    </div>
  )
}
