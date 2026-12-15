import { useRef, useState } from 'react'
import {
  ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, Code2, Download,
  FileText, Mail, MapPin, Menu, Terminal, X,
} from 'lucide-react'
import { contact, dateFix, projects } from './projects'
import Landscape from './Landscape'
import { ProjectList, CaseStudy } from './Work'
import './App.css'

const currentProject = projects.find(p => location.pathname.split('/')[2] === p.slug)
const navigation = ['Experience', 'Projects', 'Approach', 'Skills', 'Contact']

function Header() {
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const close = () => setOpen(false)

  return (
    <header className="header" onKeyDown={event => {
      if (event.key === 'Escape' && open) {
        close()
        toggle.current?.focus()
      }
    }} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) close()
    }}>
      <div className="wrap header-row">
        <a className="brand" href="/" onClick={close}><Terminal size={21} />enmasantos.dev</a>
        <button ref={toggle} className="nav-toggle" aria-controls="navigation"
          aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
        <nav aria-label="Main" id="navigation" className={open ? 'is-open' : ''}>
          {navigation.map(label => <a key={label} href={'/#' + label.toLowerCase()} onClick={close}>{label}</a>)}
        </nav>
        <a className="resume" href={contact.resume} target="_blank" rel="noopener" onClick={close}>
          <FileText size={16} />Résumé<ArrowUpRight size={15} />
        </a>
      </div>
    </header>
  )
}

function SocialLinks() {
  return (
    <div className="social">
      <a href={contact.github}><Code2 size={18} />GitHub<ArrowUpRight /></a>
      <a href={contact.linkedin}><span className="in" aria-hidden="true">in</span>LinkedIn<ArrowUpRight /></a>
    </div>
  )
}

function Introduction() {
  return (
    <section className="hero">
      <Landscape />
      <div className="wrap hero-inner">
        <div className="identity">
          <div className="portrait">
            <img src="/project-media/enmanuel.jpg" width="800" height="800" fetchPriority="high" alt="Enmanuel De Los Santos" />
          </div>
          <div>
            <div className="eyebrow"><i />Software Engineer</div>
            <span className="location"><MapPin size={15} />Rexburg, Idaho</span>
          </div>
        </div>
        <h1>Enmanuel<br />De Los Santos<span>.</span></h1>
        <p>I build full-stack applications and automate work for university teams. At BYU–Idaho, I built tools that help <strong>70+ coaches</strong> support <strong>1,500+ students</strong> and automate setup for about <strong>375 courses</strong> each semester.</p>
        <div className="actions">
          <a className="button primary" href="#projects">View projects <ArrowDown /></a>
          <a className="button" href="/Enmanuel_De_Los_Santos_Resume.pdf" download><Download />Download résumé</a>
        </div>
        <SocialLinks />
      </div>
    </section>
  )
}

const roles = [
  {
    role: 'Development Specialist', dates: 'Jan 2026 – Present',
    work: [
      'Designed and deployed a Canvas dashboard that brings grades, assignment audits and past feedback into one student record. Coaches can see which missing assignments a student can still submit.',
      'Automated course setup and review with Google Apps Script, generating Trello tasks for 25 staff members across roughly 375 courses each semester.',
    ],
  },
  {
    role: 'Information Technology Specialist', dates: 'Sep 2023 – Dec 2025',
    work: [
      'Built a React and C# checkout flow for an internal inventory app and integrated campus sign-in. The API updates stock, balances and purchase records in one transaction.',
      'Set up more than ten 14-week courses per week, finishing 20% above the weekly target. I began maintaining course automation code in this role.',
    ],
  },
]

function Experience() {
  return (
    <section id="experience" className="wrap section split">
      <div>
        <h2>Experience</h2>
        <p className="institution">Brigham Young University–Idaho</p>
        <p className="muted">Rexburg, Idaho</p>
      </div>
      <div className="roles">
        {roles.map(({role, dates, work}, index) => (
          <article key={role}>
            <div className="role-title"><h3>{role}</h3><span>{dates}</span></div>
            {work.map(item => <p key={item}>{item}</p>)}
            {index === 0 && <a className="inline-link" href="/work/coachlens/">Explore the CoachLens case study <ArrowRight /></a>}
          </article>
        ))}
      </div>
    </section>
  )
}

function Approach() {
  return (
    <section className="wrap section split" id="approach">
      <div><h2>Engineering approach</h2></div>
      <div>
        <h3>Which day should a late dinner count toward?</h3>
        <p>At 10 p.m. in Idaho, it’s already tomorrow in UTC. When a food log and a calorie summary use different dates, dinner can disappear from today’s total.</p>
        <p>In VitalityVista, I used the same local calendar date in the food log, the daily API request and the SQL comparison. I also wrote Vitest checks for import validation and camera cleanup during barcode scanning.</p>
        <a className="inline-link" href={dateFix}>Review the date fix on GitHub <ArrowUpRight /></a>
      </div>
    </section>
  )
}

const skills = [
  ['Web & mobile', 'React, Next.js, TypeScript, JavaScript, SwiftUI, Jetpack Compose'],
  ['Backend', 'C#, ASP.NET Core, Node.js, Deno, FastAPI, Google Apps Script'],
  ['Data science', 'Python, SQL, PostgreSQL, DuckDB, scikit-learn, Plotly'],
  ['Testing & delivery', 'Vitest, pytest, XCTest, GitHub Actions, Nginx'],
]

function Skills() {
  return (
    <section id="skills" className="wrap section split">
      <div>
        <h2>Skills & education</h2>
        <p className="institution">B.S. in Software Engineering<br />Minor in Data Science</p>
        <p className="muted">BYU–Idaho · Expected December 2026</p>
      </div>
      <dl>{skills.map(([group, list]) => <div key={group}><dt>{group}</dt><dd>{list}</dd></div>)}</dl>
    </section>
  )
}

function Contact() {
  return (
    <section id="contact">
      <div className="wrap section">
        <div className="eyebrow"><i />Open to full-time roles</div>
        <h2>Get in touch<span>.</span></h2>
        <p>I’m looking for software engineering roles where I can build web applications and work with data.</p>
        <div className="actions">
          <a className="button primary" href={'mailto:' + contact.email}><Mail />{contact.email}</a>
          <a className="button" href={contact.resume}>View résumé <ArrowRight /></a>
          <SocialLinks />
        </div>
      </div>
    </section>
  )
}

export default function App() {
  return (
    <div id="top">
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main">
        {currentProject ? <CaseStudy project={currentProject} /> : (
          <>
            <Introduction />
            <Experience />
            <ProjectList />
            <Approach />
            <Skills />
          </>
        )}
        <Contact />
      </main>
      <footer className="wrap">
        <span>© {new Date().getFullYear()} Enmanuel De Los Santos</span>
        <a href="#top">Back to top <ArrowUp size={15} /></a>
      </footer>
    </div>
  )
}
