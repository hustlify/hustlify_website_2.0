import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { faqData } from '../pages/Home/sections/faqData';
import { GOOGLE_LISTING } from '../seo/googleListing';
import ContactForm from './ContactForm';
import { ADMISSION, FACTS, NAV, PHONE, PROGRAM, REASONS, SKILLS, SOCIAL, STORY, VIDEOS } from './content';

const external = { target: '_blank', rel: 'noopener noreferrer' };

const Box = ({ label }) => (
  <div className="box">
    <span>{label}</span>
  </div>
);

const Video = ({ title, src }) => (
  <iframe
    className="video"
    src={src}
    title={title}
    allow="autoplay; encrypted-media; picture-in-picture"
    referrerPolicy="strict-origin-when-cross-origin"
    allowFullScreen
  />
);

function Header() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <header className="wf-head paper">
      <div className="wf-in">
        <Link to="/" className="logo">
          <img src="/logo-dark.png" alt="Hustlify Sales School" width="327" height="227" />
        </Link>
        <button type="button" className="btn toggle" aria-expanded={open} aria-controls="wf-nav" onClick={() => setOpen(!open)}>
          {open ? 'Close' : 'Menu'}
        </button>
        <nav id="wf-nav" aria-label="Main" className={open ? 'open' : undefined}>
          {NAV.map(({ label, to }) => (
            <Link key={to} to={to} onClick={close}>{label}</Link>
          ))}
          <a href="#contact" className="btn main" onClick={close}>Contact</a>
        </nav>
      </div>
    </header>
  );
}

function StoryVideo() {
  const dialog = useRef(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (open) dialog.current.showModal();
  }, [open]);

  return (
    <>
      <button type="button" className="btn" onClick={() => setOpen(true)}>Watch our story</button>
      {open && (
        <dialog
          ref={dialog}
          className="wf-dialog paper"
          aria-label={VIDEOS.story.title}
          onClose={() => setOpen(false)}
          onClick={(event) => event.target === dialog.current && dialog.current.close()}
        >
          <div className="row">
            <button type="button" className="btn" onClick={() => dialog.current.close()}>Close</button>
          </div>
          <Video {...VIDEOS.story} />
        </dialog>
      )}
    </>
  );
}

function Program() {
  const [step, setStep] = useState(0);
  const { title, text } = PROGRAM[step];
  return (
    <section id="program">
      <div className="wf-in">
        <h2>The 4-month program</h2>
        <p className="lead">Two months in the classroom, then two months selling for real companies.</p>
        <div className="tabs">
          {PROGRAM.map((item, i) => (
            <button key={item.name} type="button" className="btn" aria-current={i === step ? 'step' : undefined} onClick={() => setStep(i)}>
              {item.name}
            </button>
          ))}
        </div>
        <div className="panel split">
          <div>
            <div className="text" aria-live="polite">
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
            <div className="row">
              <button type="button" className="btn" disabled={step === 0} onClick={() => setStep(step - 1)}>Previous</button>
              <button type="button" className="btn" disabled={step === PROGRAM.length - 1} onClick={() => setStep(step + 1)}>Next</button>
              <Link to="/courses/" className="btn main">Full course details</Link>
            </div>
          </div>
          <Box label={`Image: ${title}`} />
        </div>
      </div>
    </section>
  );
}

function TrainingVideo() {
  const [playing, setPlaying] = useState(false);
  return (
    <section>
      <div className="wf-in split">
        <div>
          <h2>High-ticket closer in 4 months</h2>
          <p className="lead">See what training at Hustlify looks like.</p>
          <a href="#contact" className="btn main">Join Hustlify now</a>
        </div>
        {playing ? (
          <Video {...VIDEOS.training} />
        ) : (
          <button type="button" className="box play" onClick={() => setPlaying(true)}>
            <span>Play video</span>
          </button>
        )}
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="wf-foot">
      <div className="wf-in">
        <div className="cols">
          <div>
            <h3>Hustlify Sales School</h3>
            <p className="muted">Past record is no guarantee of future prospects.</p>
          </div>
          <nav aria-label="Footer">
            <ul>
              {NAV.map(({ label, to }) => (
                <li key={to}><Link to={to}>{label}</Link></li>
              ))}
              <li><Link to="/sales-training-companies-india/">Sales Training Companies in India</Link></li>
            </ul>
          </nav>
          <ul>
            {SOCIAL.map(({ label, href }) => (
              <li key={href}><a href={href} {...external}>{label}</a></li>
            ))}
          </ul>
        </div>
        <p className="muted">© 2026 Hustlify Sales School Pvt Ltd. All rights reserved.</p>
      </div>
    </footer>
  );
}

export default function HomeWireframe() {
  return (
    <div className="wf paper paper-scene">
      <Header />
      <main>
        <section className="hero">
          <div className="wf-in split">
            <div>
              <h1>Accelerate your career with India’s leading sales training program.</h1>
              <p className="lead">
                Master elite sales and business growth skills in just 4 months with Hustlify’s intensive program.
              </p>
              <div className="row">
                <a href="#contact" className="btn main">Book a free consultation</a>
                <StoryVideo />
              </div>
            </div>
            <Box label="Hero image or 3D emblem" />
          </div>
        </section>

        <section aria-label="Key facts">
          <div className="wf-in">
            <dl className="facts">
              {FACTS.map(({ value, label }) => (
                <div key={label}>
                  <dt>{value}</dt>
                  <dd>{label}</dd>
                </div>
              ))}
            </dl>
            <p className="muted" style={{ marginTop: 16 }}>Past record is no guarantee of future prospects.</p>
          </div>
        </section>

        <Program />

        <section>
          <div className="wf-in">
            <h2>What you’ll master at Hustlify</h2>
            <p className="lead">Six skills you practise until they work on a live call.</p>
            <ul className="plain">
              {SKILLS.map(({ title, text }) => (
                <li key={title}>
                  <h3>{title}</h3>
                  <p className="muted">{text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section>
          <div className="wf-in">
            <h2>Why train with us</h2>
            <p className="lead">
              A sales training program built for those who are tired of watching life from the sidelines.
            </p>
            <div className="grid3">
              {REASONS.map(({ title, text, action }) => (
                <article key={title} className="card">
                  <Box label="Image" />
                  <div className="body">
                    <h3>{title}</h3>
                    <p className="muted">{text}</p>
                    {action.to ? (
                      <Link to={action.to} className="btn">{action.label}</Link>
                    ) : (
                      <a href={action.href} className="btn">{action.label}</a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="admission">
          <div className="wf-in">
            <h2>How admission works</h2>
            <p className="lead">We admit only the students who show they can succeed in sales.</p>
            <ol className="steps">
              {ADMISSION.map(({ title, text }) => (
                <li key={title}>
                  <h3>{title}</h3>
                  <p className="muted">{text}</p>
                </li>
              ))}
            </ol>
            <p className="lead">Past record is no guarantee of future prospects.</p>
            <a href="#contact" className="btn main">Apply for the next batch</a>
          </div>
        </section>

        <TrainingVideo />

        <section>
          <div className="wf-in">
            <h2>What students say</h2>
            <p className="lead">
              Rated {GOOGLE_LISTING.rating} out of 5 from {GOOGLE_LISTING.reviews} Google reviews.
            </p>
            <div className="grid3" style={{ marginBottom: 24 }}>
              {[1, 2, 3].map((n) => (
                <Box key={n} label="Student review and photo" />
              ))}
            </div>
            <a href={GOOGLE_LISTING.url} className="btn" {...external}>Read our Google reviews</a>
          </div>
        </section>

        <section>
          <div className="wf-in">
            <h2>Our story so far</h2>
            <ol className="story">
              {STORY.map(({ title, text }) => (
                <li key={title}>
                  <h3>{title}</h3>
                  <p className="muted">{text}</p>
                </li>
              ))}
            </ol>
            <Link to="/about/" className="btn">Meet the team</Link>
          </div>
        </section>

        <section id="faq">
          <div className="wf-in">
            <h2>Common questions</h2>
            {faqData.map(({ question, answer }) => (
              <details key={question}>
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section id="contact">
          <div className="wf-in split top">
            <div>
              <h2>Get in touch</h2>
              <p>Tell us about yourself and we’ll help you decide if this program fits.</p>
              <dl className="contact">
                <dt>Phone</dt>
                <dd><a href={PHONE.tel}>{PHONE.label}</a></dd>
                <dt>Email</dt>
                <dd><a href="mailto:hustlify.in@gmail.com">hustlify.in@gmail.com</a></dd>
                <dt>Office</dt>
                <dd>
                  Phase 2, 4th Floor, HiLITE Business Park, State Highway 28, Palazhi, Pantheeramkavu, Kozhikode, Kerala 673637
                </dd>
                <dd><a href={GOOGLE_LISTING.url} {...external}>Open in Google Maps</a></dd>
              </dl>
            </div>
            <ContactForm />
          </div>
        </section>
      </main>
      <Footer />
      <a href={PHONE.whatsapp} className="btn chat" {...external}>WhatsApp</a>
    </div>
  );
}
