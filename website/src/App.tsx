import { useCallback, useEffect, useState } from 'react'
import { citation, demos } from './data/project'
import { Header, Hero } from './Hero'
import { ChapterStrip, Film, MediaDialog, YouTubeFilm } from './Film'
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
    <h2>Real-robot deployment</h2>
    <p>We ran the same DDC checkpoint on a Unitree G1 at 50 Hz. We tested each of the 90 held-out motions
      once and scored each trial by visual inspection. The robot achieved <strong>31 clean holds (34.4%)</strong>,
      stayed upright without a clean hold in 46 trials (51.1%) and fell in 13 (14.4%).</p>
    <p>The {demos.length} clips below illustrate both left and right support.</p>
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
    {active && <MediaDialog title={`Clip ${active.id} · ${active.title}`} onClose={() => setSelected(null)}
      tools={<div className="demo-navigation">
        <button className="icon-button" aria-label="Previous clip" onClick={() => changeDemo(-1)}><Icon name="prev" /></button>
        <button className="icon-button" aria-label="Next clip" onClick={() => changeDemo(1)}><Icon name="next" /></button>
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
        On a new single-leg balance benchmark, eight released general policies evaluated zero-shot hold a clean
        stance on none of 90 held-out motions. Even the strongest stay upright only by hopping or re-planting a foot
        to recover from imbalance.</p>
      <p>Preventing imbalance requires the capture point, the center of mass (CoM) extrapolated by its velocity.
        That velocity contains the base linear velocity, which no on-board sensor measures directly, so prior work
        confines the capture point to rewards and privileged critics. A change of frame removes this obstacle.
        Expressing CoM velocity relative to the support foot cancels the base velocity exactly, leaving a capture-point
        state computable from joint encoders and an inertial measurement unit alone.</p>
      <p>We feed this state directly to the deployed actor and pair it with a reward library translated term by term
        from human postural control. Trained with asymmetric FastSAC and no distillation, the resulting policy, DDC,
        holds a clean single-leg stance in simulation on <strong>89 of 90 held-out motions</strong> across nine pose
        classes and runs on a Unitree G1. Across three training seeds, removing the observation alone lowers the mean
        clean-stance rate by <strong>40.7 percentage points</strong> and by <strong>51.2</strong> under deployment noise.</p>
      <p>We release the policy, the data and a method-agnostic MuJoCo benchmark that scores released policies on the
        same held-out motions. Together these make single-leg balance a capability the field can measure and build
        into general policies.</p>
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
  const [playback, setPlayback] = useState<'youtube' | number | null>(null)

  return <div id="top">
    <Header onWatch={() => setPlayback('youtube')} />
    <main>
      <Hero />
      <ChapterStrip onPlay={setPlayback} />
      <Abstract />
      <Method />
      <Benchmark />
      <Demonstrations />
      <BibTeX />
    </main>
    <footer className="wrap">
      <span>DDC</span>
      <a className="link" href="#top">Back to top <Icon name="up" /></a>
    </footer>
    {playback === 'youtube' && <YouTubeFilm onSwitch={() => setPlayback(0)} onClose={() => setPlayback(null)} />}
    {typeof playback === 'number' && <Film frame={playback} onClose={() => setPlayback(null)} />}
  </div>
}
