import { useEffect, useRef, useState } from 'react';
import './flight.css';

const HEADER = 69;

// Scroll-driven version of the four program stages. The words are plain
// HTML; the canvas behind them is decoration and loads only when it is near.
export default function ProgramFlight({ title, lead, stages, children }) {
  const root = useRef(null);
  const canvas = useRef(null);
  const [stage, setStage] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const section = root.current;
    const view = canvas.current;
    let flight = null;
    let gone = false;
    let started = false;
    let visible = false;

    const place = () => {
      const box = section.getBoundingClientRect();
      const travel = box.height - view.clientHeight;
      flight?.set(Math.min(1, Math.max(0, (HEADER - box.top) / travel)));
    };
    const measure = () => {
      flight?.size(view.clientWidth, view.clientHeight);
      place();
    };
    const start = async () => {
      started = true;
      // Preparing the artwork is heavy; never let it stutter the preloader.
      while (document.querySelector('.preloader-sheet')) await new Promise((done) => setTimeout(done, 150));
      if (gone) return undefined;
      try {
        const { createFlight } = await import('./scene');
        const made = await createFlight(view, { onStage: (n) => { if (!gone) setStage(n); } });
        if (gone) return made.destroy();
        flight = made;
        if (import.meta.env.DEV) window.flight = made;
        measure();
        flight.play(visible);
        view.classList.add('ready');
      } catch (error) {
        console.error('Program flight could not start', error);
        if (!gone) setFailed(true);
      }
      return undefined;
    };

    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting && !started) start(); }, { rootMargin: '100% 0px' });
    const onScreen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; flight?.play(visible); });
    const resize = new ResizeObserver(measure);
    near.observe(section);
    onScreen.observe(section);
    resize.observe(view);
    window.addEventListener('scroll', place, { passive: true });
    return () => {
      gone = true;
      near.disconnect();
      onScreen.disconnect();
      resize.disconnect();
      window.removeEventListener('scroll', place);
      flight?.destroy();
    };
  }, []);

  // Someone tabbing to the buttons should also see the slip they are on.
  const reveal = () => {
    if (stage === stages.length || !canvas.current.classList.contains('ready')) return;
    window.scrollTo(0, root.current.getBoundingClientRect().bottom + window.scrollY - window.innerHeight);
  };

  return (
    <div ref={root} className={failed ? 'flight still' : 'flight'}>
      <div className="flight-stage">
        <canvas ref={canvas} aria-hidden="true" />
        <div className="wf-in">
          <div className={stage === 0 ? 'slip on' : 'slip'}>
            <h2>{title}</h2>
            <p>{lead}</p>
          </div>
          {stages.map((item, i) => (
            <div key={item.name} className={stage === i + 1 ? 'slip on' : 'slip'}>
              <p className="when">{item.name}</p>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
              {i === stages.length - 1 && <div className="act" onFocus={reveal}>{children}</div>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
