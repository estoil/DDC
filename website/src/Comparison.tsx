import { useEffect, useRef, useState } from 'react'
import { ablations, baselines, repository } from './data/project'
import { Icon } from './Icon'

function ComparisonPlayer({ baseline }: { baseline: typeof baselines[number] }) {
  const ddc = useRef<HTMLVideoElement>(null)
  const other = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [error, setError] = useState(false)
  // 同一个仿真时钟，50 Hz。OmniXtreme 录像较短，比较只播放公共区间。
  const duration = baseline.file === 'OmniXtreme' ? 4.8 : 4.98

  function pause() {
    ddc.current!.pause()
    other.current!.pause()
    setPlaying(false)
  }

  function seek(seconds: number) {
    for (const video of [ddc.current!, other.current!]) {
      // 用户可能先拖动时间轴，此时 preload="none" 还没有请求任何帧。
      if (!video.readyState && video.preload === 'none') {
        video.preload = 'auto'
        video.load()
      }
      video.currentTime = seconds
    }
    setTime(seconds)
  }

  function toggle() {
    if (playing) {
      pause()
      seek(Math.min(ddc.current!.currentTime, other.current!.currentTime))
      return
    }
    if (time >= duration) seek(0)
    setPlaying(true)
    setError(false)
    const pair = [ddc.current!, other.current!]

    Promise.all(pair.map(video => video.play())).catch(reason => {
      if (reason.name === 'AbortError' || !ddc.current) return
      pause()
      setError(true)
    })
  }

  useEffect(() => {
    if (!playing) return
    const reference = ddc.current!
    const comparison = other.current!
    let request: number

    function sync() {
      if (reference.ended || comparison.ended) {
        pause()
        seek(duration)
        return
      }
      // 任一侧缓冲时，让较快一侧等待。只有相差超过两帧才校正。
      const seconds = Math.min(reference.currentTime, comparison.currentTime)
      if (Math.abs(reference.currentTime - comparison.currentTime) > .04) {
        const leading = reference.currentTime > comparison.currentTime ? reference : comparison
        if (!leading.seeking) leading.currentTime = seconds
      }
      setTime(seconds)
      request = requestAnimationFrame(sync)
    }

    request = requestAnimationFrame(sync)
    return () => cancelAnimationFrame(request)
  }, [playing, duration])

  return <div className="comparison">
    <div className="pair">
      {[
        { name: 'DDC', file: 'DDC', player: ddc, perfect: '98.9%' },
        { ...baseline, player: other, perfect: '0.0%' },
      ].map(({ name, file, player, perfect }) =>
        <figure key={file}>
          <figcaption><strong>{name}</strong><span>{perfect} Perfect</span></figcaption>
          <video muted playsInline preload="none" ref={player} aria-label={`${name} · motion 8424`}
            poster={`./media/review/${file}.webp`}
            src={`./media/sim2sim/sim2sim_com_xcom_right_8424_${file}.mp4`} />
        </figure>)}
    </div>
    <div className="transport">
      <button onClick={toggle} aria-label={playing ? 'Pause comparison' : 'Play comparison'}>
        <Icon name={playing ? 'pause' : time >= duration ? 'replay' : 'play'} />
      </button>
      <input type="range" min="0" max={duration} step=".02" value={time} aria-label="Comparison time"
        aria-valuetext={`${time.toFixed(2)} seconds`} onChange={event => seek(Number(event.target.value))} />
      <output>{time.toFixed(2)} / {duration.toFixed(2)} s</output>
    </div>
    {error && <p role="alert">Unable to play this pair. Please retry.</p>}
    <p className="source">MuJoCo · Motion 8424 · 50 FPS. The percentages cover all 90 test motions.
      {' '}{baseline.url
        ? <a href={baseline.url} target="_blank" rel="noreferrer">{baseline.source} ↗</a>
        : baseline.source}
    </p>
  </div>
}

function Ablations() {
  const [mode, setMode] = useState<'clean' | 'noisy'>('clean')
  const clean = mode === 'clean'

  return <section id="ablations" className="ablation two-col">
    <div>
      <h3>Ablation study</h3>
      <p>We selected each checkpoint on the validation set. The chart averages three training seeds (42–44).
        The video reports results for seed 42.</p>
      <p aria-live="polite">{clean
        ? 'Without added noise, DDC averages 96.3% Perfect holds. Keeping only relative CoM position lowers the rate to 70.7%. Removing both position and velocity lowers it to 55.6%.'
        : 'With simulated sensor noise, DDC averages 61.0% Perfect holds. Keeping only relative CoM position lowers the rate to 27.0%. Removing both position and velocity lowers it to 9.9%.'}</p>
      <p>Both variants keep the capture-point rewards. Of the reward terms, the time-to-boundary penalty
        contributes the most. Removing it costs {clean ? '14.8' : '15.3'} percentage points.</p>
      <div className="options" role="group" aria-label="Ablation condition">
        <button aria-pressed={clean} onClick={() => setMode('clean')}>Clean</button>
        <button aria-pressed={!clean} onClick={() => setMode('noisy')}>Noisy</button>
      </div>
    </div>
    <div className="chart">
      <p className="chart-caption">Mean Perfect hold rate · {clean ? '1 run per motion' : '10 noise seeds per motion'}</p>
      {ablations.map(({ label, ...values }) =>
        <div className="bar" key={label}>
          {label}<span><i style={{ width: values[mode] + '%' }} /></span>
          <strong>{values[mode].toFixed(1)}%</strong>
        </div>)}
    </div>
  </section>
}

export function Benchmark() {
  const [selected, setSelected] = useState(baselines[0])

  return <section id="benchmark" className="band">
    <div className="wrap section">
      <h2>Simulation benchmark</h2>
      <div className="benchmark-intro">
        <p>We trained DDC on 720 motions and tested it on 90 unseen motions in MuJoCo without added noise.
          The deployed checkpoint achieved a Perfect hold on <strong>89 of 90</strong> motions.
          Each of the eight general-purpose motion trackers scored <strong>0 of 90</strong> when evaluated zero-shot.</p>
        <a className="link" href={repository.benchmarkUrl} target="_blank" rel="noreferrer">Benchmark code <Icon name="arrow" /></a>
      </div>
      <div className="policies">
        <label>Compare DDC with
          <select value={selected.file} onChange={event => setSelected(baselines[event.target.selectedIndex])}>
            {baselines.map(({ name, file }) => <option key={file} value={file}>{name}</option>)}
          </select>
        </label>
        <p>{selected.name} · {selected.marginal.toFixed(1)}% Marginal · {(100 - selected.marginal).toFixed(1)}% Failure</p>
      </div>
      <ComparisonPlayer key={selected.file} baseline={selected} />
      <details className="protocol">
        <summary>Evaluation protocol <Icon name="down" /></summary>
        <p>We grouped 900 motions from the AMS dataset into nine classes by squat depth and swing-foot height.
          We balanced the 720 training, 90 validation and 90 test motions across classes and support legs.</p>
        <p>For a <strong>Perfect</strong> hold, the robot must stay upright without hopping throughout the clip.
          During the scored single-support interval, the swing foot must stay off the ground and the mean tracking
          error across 12 keypoints must stay within 0.5 m. A trial is <strong>Marginal</strong> if the robot
          stays upright but misses a hold criterion. A fall counts as a <strong>Failure</strong>.</p>
        <p>We scored all policies on the same motions using the simulator’s true robot state.
          Four baselines ran in their own MuJoCo setups and four used the DDC model of the G1.
          In the noisy tests, we perturbed the observations while keeping the scoring rules fixed.</p>
      </details>
      <Ablations />
    </div>
  </section>
}
