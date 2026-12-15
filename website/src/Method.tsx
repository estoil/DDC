import { useState } from 'react'
import { Icon } from './Icon'

function CapturePoint() {
  const [speed, setSpeed] = useState(0.26)
  // 一维示意，竖直高度固定为 0.8 m，横轴 2000 px/m。这里的 ξ 是捕获点。
  const distance = speed * Math.sqrt(.8 / 9.81)
  const x = 300 + distance * 2000

  return <figure className="capture">
    <figcaption>Capture point <span>h = 0.80 m</span></figcaption>
    <svg viewBox="0 0 600 180" role="img" aria-label={`Capture point offset ${(distance * 100).toFixed(1)} centimeters`}>
      <defs>
        <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" fill="none" stroke="#c7e5ed" strokeOpacity=".13" />
        </pattern>
      </defs>
      <rect width="600" height="180" fill="url(#grid)" />
      <rect x="100" y="30" width="400" height="120" rx="55" stroke="currentColor" fill="currentColor" fillOpacity=".07" />
      <path d="M20 90H580" stroke="#8299a8" strokeDasharray="5 7" />
      <line x1="300" y1="90" x2={x} y2="90" stroke="currentColor" strokeWidth="3" />
      <circle cx="300" cy="90" r="9" fill="#ffbf60" />
      <text x="300" y="66" fill="#ffcb78">CoM</text>
      <path d={`M${x} 78l12 12-12 12-12-12z`} fill="currentColor" fillOpacity=".8" stroke="#bffff2" />
      <text x={x} y="129" fill="currentColor">xCoM</text>
    </svg>
    <label>Horizontal velocity <output>{speed.toFixed(2)} m/s</output>
      <input type="range" min="-.45" max=".45" step=".01" value={speed}
        onChange={event => setSpeed(Number(event.target.value))} />
    </label>
    <p>Move the slider to shift the capture point (diamond) while the CoM stays fixed. The outline shows the support area of a stationary foot.</p>
  </figure>
}

export function Method() {
  return <section className="wrap section two-col" id="method">
    <div>
      <h2>Method</h2>
      <p>When the center of mass (CoM) is above the edge of the foot, direction matters.
        A slow inward sway brings the capture point (xCoM) over the foot. An outward sway takes it beyond the edge.</p>
      <p>DDC estimates the CoM by weighting each link’s origin by its mass. Computing its velocity relative
        to the support foot cancels the unknown base linear velocity. With joint encoders, an IMU and the robot
        model, the actor gets <strong>four values</strong> for relative position and velocity in the horizontal plane.
        At a given height, these determine the estimated capture point while the foot stays still.</p>
      <p>The actor also sees five future frames of the reference motion. During asymmetric FastSAC training,
        only the critic receives privileged inputs, including the capture point computed from the true CoM.
        The trained actor runs unchanged on the robot without distillation.</p>
      <p>Two penalties measure how close the capture point is to the support boundary and how soon it could
        reach it. The other two penalize rapid changes in stance-leg commands, especially at the ankle, and action jerk.</p>
      <a className="link" href="./media/figures/ddc-overview.png" target="_blank" rel="noreferrer">View the training diagram <Icon name="arrow" /></a>
    </div>
    <CapturePoint />
  </section>
}
