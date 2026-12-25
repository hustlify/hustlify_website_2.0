import { useEffect, useState } from "react";
import {
  CARDS,
  CUT_DURATIONS,
  EXIT_DURATION,
  FINAL_CARD,
  FINAL_HOLD,
  HIGHLIGHT,
} from "./cards";
import { fontFamily } from "./fonts";
import "./fonts.css";
import "./paper.css";
import styles from "./preloader.module.css";

// Phases: waiting, cutting, final, exiting, fading, done.

const COPY_TEXT =
  "Take a deep breath and let the noise of the day fall away. Every brand has a story worth telling and an audience waiting to hear it. We shape strategy, design and campaigns that turn attention into momentum and momentum into growth, one bold idea at a time.";

function wordStyle(word) {
  return {
    fontFamily: fontFamily[word.font],
    fontSize: word.size,
    fontStyle: word.italic ? "italic" : undefined,
    textTransform: word.upper ? "uppercase" : undefined,
    letterSpacing: word.tracking,
    // Resting softness: the focus/whip animations settle at --rest-blur, and
    // the plain filter covers reduced motion, where those animations are off.
    filter: word.blur ? `blur(${word.blur}px)` : undefined,
    ...(word.blur ? { "--rest-blur": `${word.blur}px` } : {}),
  };
}

function W({
  word,
  className,
  giant = false,
}) {
  const classes = [
    styles.word,
    word.smear ? styles.smear : "",
    giant ? styles.giant : "",
    word.red ? styles.red : "",
    className,
  ];
  return (
    <span
      className={classes.join(" ")}
      style={wordStyle(word)}
    >
      {word.text}
    </span>
  );
}

function Composition({ card }) {
  const { center } = card;
  return (
    <div className={`${styles.row} ${card.whip ? styles.whip : ""}`}>
      <div className={styles.left}>
        {card.left && <W word={card.left} className={styles.driftA} />}
      </div>

      <span
        className={`${styles.highlight} ${card.highlight === "red" ? styles.highlightRed : ""}`}
        style={{
          fontFamily: fontFamily[center.font],
          fontStyle: center.italic ? "italic" : undefined,
          textTransform: center.upper ? "uppercase" : undefined,
        }}
      >
        {HIGHLIGHT}
      </span>

      <div className={styles.right}>
        {card.right && <W word={card.right} className={styles.driftB} />}
      </div>

      {card.above && (
        <div className={styles.above}>
          <W word={card.above} className={styles.driftA} />
        </div>
      )}
      {card.below && (
        <div className={styles.below}>
          <W word={card.below} className={styles.driftB} />
        </div>
      )}
      {card.giantTop && (
        <div className={styles.giantTop}>
          <W word={card.giantTop} className={styles.push} giant />
        </div>
      )}
      {card.giantBottom && (
        <div className={styles.giantBottom}>
          <W word={card.giantBottom} className={styles.push} giant />
        </div>
      )}

      {(card.copy === "left" || card.copy === "both") && (
        <p className={`${styles.copy} ${styles.copyLeft} ${styles.driftA}`}>{COPY_TEXT}</p>
      )}
      {(card.copy === "right" || card.copy === "both") && (
        <p className={`${styles.copy} ${styles.copyRight} ${styles.driftB}`}>{COPY_TEXT}</p>
      )}
      {card.copy === "below" && (
        <p className={`${styles.copy} ${styles.copyBelow} ${styles.driftB}`}>{COPY_TEXT}</p>
      )}
    </div>
  );
}

/**
 * Typographic match-cut loading screen. The yellow "Hustlify" stays locked in
 * the centre while the words around it hard-cut through different typefaces,
 * speeding up through focus pulls, whip blurs and red flash frames, then the
 * layout racks into focus and the whole sheet dissolves away.
 * Shown once per full page load; client-side navigation keeps the layout
 * mounted, so it does not replay between pages.
 */
export default function Preloader() {
  const [cut, setCut] = useState(0);
  const [phase, setPhase] = useState("waiting");

  useEffect(() => {
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";

    const timers = [];
    const at = (ms, fn) => timers.push(window.setTimeout(fn, ms));
    const finish = () => {
      root.style.overflow = previousOverflow;
      setPhase("done");
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      at(0, () => setPhase("final"));
      at(900, () => setPhase("fading"));
      at(1300, finish);
    } else {
      at(0, () => setPhase("cutting"));
      let t = 0;
      CUT_DURATIONS.forEach((duration, i) => {
        t += duration;
        if (i < CARDS.length - 1) at(t, () => setCut(i + 1));
      });
      at(t, () => setPhase("final"));
      t += FINAL_HOLD;
      at(t, () => setPhase("exiting"));
      at(t + EXIT_DURATION, finish);
    }

    return () => {
      timers.forEach(clearTimeout);
      root.style.overflow = previousOverflow;
    };
  }, []);

  if (phase === "done") return null;

  const showFinal = phase !== "cutting" && phase !== "waiting";
  const card = showFinal ? FINAL_CARD : CARDS[cut];
  const duration = showFinal ? 1100 : CUT_DURATIONS[cut];

  return (
    <div
      role="status"
      aria-label="Loading Hustlify"
      className={[
        "paper",
        styles.root,
        "preloader-sheet antialiased",
        showFinal ? styles.settle : "",
        card.invert ? styles.inverted : "",
        phase === "exiting" ? styles.exiting : "",
        phase === "fading" ? styles.fading : "",
      ].join(" ")}
      style={{ "--cut": `${duration}ms` }}
      data-nosnippet=""
    >
      {/* key forces a remount per cut, so it is a hard cut and drift restarts. */}
      {/* The built HTML holds only the blank sheet, so search engines and AI
          crawlers never read these words as page content. */}
      {phase !== "waiting" && (
        <div aria-hidden="true" key={showFinal ? "final" : cut}>
          <Composition card={card} />
        </div>
      )}
    </div>
  );
}
