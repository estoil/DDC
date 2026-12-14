import { useCallback, useEffect, useState } from 'react'
import { citation, demos } from './data/project'
import { Header, Hero } from './Hero'
import { ChapterStrip, Film, MediaDialog } from './Film'
import { Method } from './Method'
import { Benchmark } from './Comparison'
import { Icon } from './Icon'

function Demonstrations() {
  const [filter, setFilter] = useState('All')
  const [expanded, setExpanded] = useState(false)
  const [selected, setSelected] = useState<number | null>(null)
  const matches = demos.filter(demo => filter === 'All' || demo.title === filter)
  const active = selected === null ? null : matches[selected]

  const changeDemo = useCallback((step: number) => {
    setSelected(index => index === null ? null : (index + step + matches.length) % matches.length)
  }, [matches.length])

  useEffect(() => {
    if (!active) return
    function navigate(event: KeyboardEvent) {
      if (event.target instanceof HTMLVideoElement) return
      if (event.key === 'ArrowRight') changeDemo(1)
      if (event.key === 'ArrowLeft') changeDemo(-1)
    }

    document.addEventListener('keydown', navigate)
    return () => document.removeEventListener('keydown', navigate)
  }, [active, changeDemo])

  return <section className="wrap section" id="videos">
    <h2>Real-world experiments</h2>
    <p>On the Unitree G1, DDC updates joint targets at 50 Hz. These 25 trials show the robot balancing on either foot.</p>
    <div className="options" role="group" aria-label="Support foot">
      {['All', 'Left support', 'Right support'].map(option =>
        <button key={option} aria-pressed={filter === option} onClick={() => {
          setFilter(option)
          setExpanded(false)
        }}>{option}</button>)}
    </div>
    <div className="demos">
      {matches.slice(0, expanded ? matches.length : 8).map((demo, index) =>
        <button key={demo.id} onClick={() => setSelected(index)}>
          <img src={demo.poster} loading="lazy" alt="" width="960" height="720" />
          <span><Icon name="play" />{String(demo.id).padStart(2, '0')} · {demo.title}</span>
        </button>)}
    </div>
    <button className="button show-more" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
      {expanded ? 'Show fewer' : `Show all ${matches.length} clips`}<Icon name="down" />
    </button>
    {active && <MediaDialog title={`Trial ${active.id} · ${active.title}`} onClose={() => setSelected(null)}
      tools={<div className="demo-navigation">
        <button className="icon-button" aria-label="Previous trial" onClick={() => changeDemo(-1)}><Icon name="prev" /></button>
        <button className="icon-button" aria-label="Next trial" onClick={() => changeDemo(1)}><Icon name="next" /></button>
      </div>}>
      <video key={active.id} src={active.videoHd} poster={active.poster} autoPlay playsInline controls />
    </MediaDialog>}
  </section>
}

function Abstract() {
  return <section id="abstract" className="wrap section abstract">
    <div className="abstract-heading">
      <h2>Abstract</h2>
      <nav aria-label="Jump to research section">
        <a href="#method">Method <Icon name="arrow" /></a>
        <a href="#benchmark">Simulation <Icon name="arrow" /></a>
        <a href="#videos">Hardware <Icon name="arrow" /></a>
      </nav>
    </div>
    <div className="abstract-text">
      <p>Unified humanoid policies track agile whole-body motion, yet few can hold a clean single-leg stance.
        On the single-leg balance benchmark introduced here, eight released state-of-the-art general policies
        hold a clean stance on none of 90 held-out motions. They stay upright only by hopping or re-planting a foot,
        recovering from imbalance rather than preventing it.</p>
      <p>Prevention needs the capture point, the center of mass (CoM) extrapolated by its velocity. That velocity contains the base
        linear velocity, which no on-board sensor measures, so the capture point has been confined to rewards and privileged
        critics and has reached hardware only through teacher–student distillation. A change of frame removes the obstacle.
        Expressed relative to the support foot, the base velocity cancels identically, leaving a capture-point state
        reconstructible from joint encoders and an inertial measurement unit alone.</p>
      <p>We place this support-relative dynamic-CoM observation directly in the deployed actor and pair it with a reward
        library translated term by term from human postural control. Trained with asymmetric FastSAC and no distillation,
        the resulting policy, DDC, holds clean single-leg balance on <strong>89 of 90 held-out motions</strong> across nine pose classes and
        runs directly on a Unitree G1. Removing the observation alone costs 43 points, and 53 under deployment noise.</p>
      <p>We release the policy, the data, and a method-agnostic MuJoCo benchmark for humanoid single-leg balance, which
        scores released policies on the same held-out motions. Together these turn single-leg balance from a per-task
        demonstration into a capability the field can measure and build into general policies.</p>
    </div>
  </section>
}

function BibTeX() {
  const [feedback, setFeedback] = useState('Copy')

  async function copyCitation() {
    try {
      await navigator.clipboard.writeText(citation)
      setFeedback('Copied')
    } catch {
      const range = document.createRange()
      range.selectNodeContents(document.getElementById('citation')!)
      const selection = window.getSelection()
      selection?.removeAllRanges()
      selection?.addRange(range)
      setFeedback('Selected for copying')
    }
    window.setTimeout(() => setFeedback('Copy'), 2400)
  }

  return <section id="bibtex" className="band">
    <div className="wrap section">
      <div className="citation-heading">
        <h2>BibTeX</h2>
        <button className="button" onClick={copyCitation} aria-live="polite">
          <Icon name={feedback === 'Copied' ? 'check' : 'copy'} />{feedback}
        </button>
      </div>
      <pre id="citation">{citation}</pre>
    </div>
  </section>
}

export default function App() {
  const [startFrame, setStartFrame] = useState<number | null>(null)

  return <div id="top">
    <Header onWatch={() => setStartFrame(0)} />
    <main>
      <Hero />
      <ChapterStrip onPlay={setStartFrame} />
      <Abstract />
      <Method />
      <Benchmark />
      <Demonstrations />
      <BibTeX />
    </main>
    <footer className="wrap">
      <span>DDC · Peking University</span>
      <a className="link" href="#top">Back to top <Icon name="up" /></a>
    </footer>
    {startFrame !== null && <Film frame={startFrame} onClose={() => setStartFrame(null)} />}
  </div>
}
