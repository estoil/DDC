import { authors, paper, repository } from './data/project'
import projection from './data/g1.json'
import { Icon } from './Icon'

export function Header({ onWatch }: { onWatch: () => void }) {
  return <header className="site-header">
    <div className="wrap header-inner">
      <a href="#top" className="brand">
        <img src="./mark.svg" alt="" width="38" height="38" />
        DDC<span>Deployable Dynamic-CoM</span>
      </a>
      <nav className="resources" aria-label="Research resources">
        <a className="paper" href={paper.pdfUrl} target="_blank" rel="noreferrer"><Icon name="paper" />Paper</a>
        <button onClick={onWatch} aria-haspopup="dialog"><Icon name="video" />Video</button>
        <a href={repository.url} target="_blank" rel="noreferrer">
          <img src="./media/icons/github.svg" width="20" height="20" alt="" />Code
        </a>
        <a href="#bibtex"><Icon name="cite" />BibTeX</a>
      </nav>
    </div>
  </header>
}

// 插图、地面和标注共用 Blender 导出的 1000 × 1000 坐标系，缩放时端点始终跟随机器人。
const [cx, cy] = projection.center
const [fx, fy] = projection.foot

function Ground() {
  // 将米制网格投影到脚下，保留相机视角下的缩短比例。
  return <svg className="ground" viewBox="0 0 1000 1000" aria-hidden="true">
    <defs>
      <pattern id="tile" patternUnits="userSpaceOnUse" width=".15" height=".15">
        <path d="M.15 0H0V.15" stroke="currentColor" strokeWidth=".004" fill="none" />
      </pattern>
      <radialGradient id="falloff">
        <stop stopColor="white" />
        <stop offset="1" stopColor="white" stopOpacity="0" />
      </radialGradient>
      <mask id="floor-fade">
        <circle r="1.05" fill="url(#falloff)" />
      </mask>
      <radialGradient id="foot-glow">
        <stop stopColor="currentColor" stopOpacity=".45" />
        <stop offset="1" stopColor="currentColor" stopOpacity="0" />
      </radialGradient>
    </defs>
    <g transform={`matrix(${projection.ground.join(' ')})`}>
      <circle r="1.05" fill="url(#tile)" opacity=".36" mask="url(#floor-fade)" />
      <circle r=".38" fill="url(#foot-glow)" />
      <g fill="none" stroke="currentColor" strokeWidth=".003">
        <circle r=".18" opacity=".85" />
        <circle r=".32" opacity=".4" strokeDasharray=".01 .014" />
      </g>
    </g>
  </svg>
}

function Robot() {
  return <figure className="robot" role="img" aria-label="Unitree G1 balancing on its left foot. The amber dot marks the whole-body center of mass above the mint outline of the supporting sole.">
    <Ground />
    <img src="./media/g1.webp" alt="" fetchPriority="high" width="1600" height="1600" />
    <svg className="annotations" viewBox="0 0 1000 1000" aria-hidden="true">
      <polygon className="sole" points={projection.sole.join(' ')} />
      <path className="plumb" d={`M${cx} ${cy} V${fy}`} />
      <g className="com-label">
        <path d={`M${cx} ${cy} L395 335 H330`} />
        <circle cx={cx} cy={cy} r="18" />
        <circle cx={cx} cy={cy} r="9" />
        <text x="310" y="335" textAnchor="end">Center of mass</text>
      </g>
      <g className="support-label">
        <path d={`M${fx} ${fy} L605 812 H670`} />
        <circle cx={fx} cy={fy} r="9" />
        <text x="690" y="812">Support foot</text>
      </g>
    </svg>
  </figure>
}

export function Hero() {
  const [title, subtitle] = paper.title.split(': ')
  const emphasis = title.lastIndexOf(' ')

  return <section className="hero" id="publication">
    <div className="wrap hero-inner">
      <div className="hero-copy">
        <p className="metadata">
          <a href={paper.url} target="_blank" rel="noreferrer">arXiv:{paper.arxivId}v3<Icon name="arrow" /></a>
          <time dateTime="2026-10-01">1 October 2026</time>
        </p>
        <h1>
          {title.slice(0, emphasis)} <em>{title.slice(emphasis + 1)}:</em>{' '}
          <span className="subtitle">{subtitle}</span>
        </h1>
        <div className="authors">
          {authors.slice(0, -2).map(name => <span key={name}>{name}</span>)}
          <span className="corresponding-authors">
            {authors.slice(-2).map(name => <span key={name}>{name}<sup>*</sup></span>)}
          </span>
        </div>
        <p className="affiliation"><Icon name="university" />Peking University</p>
        <p className="correspondence">
          <span><sup>*</sup>Corresponding authors</span>
          <a href="mailto:yixin.zhu@pku.edu.cn">yixin.zhu@pku.edu.cn</a>
          <a href="mailto:lwx@pku.edu.cn">lwx@pku.edu.cn</a>
        </p>
      </div>
      <Robot />
    </div>
  </section>
}
