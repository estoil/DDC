/// <reference types="vite/client" />
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { chapters, youtubeId } from './data/project'
import { Icon } from './Icon'

// 本地构建可选带上母版。静态站点仅在配置托管地址后才显示 4K。
const localFilms = import.meta.glob<string>('./media/*.mp4', { eager: true, query: '?url', import: 'default' })
const masterUrl = import.meta.env.VITE_FILM_4K_URL || localFilms['./media/naomi-4k.mp4']
const webUrl = './media/review/naomi-720p.mp4'
const youtubeUrl = `https://youtu.be/${youtubeId}`

function timecode(frame: number) {
  const seconds = Math.floor(frame / 30)
  return [Math.floor(seconds / 60), seconds % 60].map(value => String(value).padStart(2, '0')).join(':')
}

export function ChapterStrip({ onPlay }: { onPlay: (frame: number) => void }) {
  return <section className="chapters wrap" aria-labelledby="chapters-heading">
    <div className="chapter-heading">
      <h2 id="chapters-heading">Video chapters</h2>
      <div className="film-actions">
        <a href={youtubeUrl} target="_blank" rel="noopener noreferrer" className="youtube-link">
          <Icon name="video" />YouTube<Icon name="arrow" />
        </a>
        <button className="watch" onClick={() => onPlay(0)} aria-haspopup="dialog"><Icon name="play" />Play full video <span>02:52</span></button>
      </div>
    </div>
    <div className="chapter-list">
      {chapters.map(({ title, frame, id }) =>
        <button key={id} onClick={() => onPlay(frame)} aria-haspopup="dialog" aria-label={`Play ${title} at ${timecode(frame)}`}>
          <span className="chapter-thumb">
            <img width="560" height="315" src={`./media/review/${id}.webp`} alt="" />
            <span className="chapter-play"><Icon name="play" /></span>
          </span>
          <span className="chapter-title">{title}</span>
          <span className="chapter-time">{timecode(frame)}</span>
        </button>
      )}
    </div>
  </section>
}

type DialogProps = {
  title: string
  onClose: () => void
  children: ReactNode
  tools?: ReactNode
}

export function MediaDialog({ title, tools, children, onClose }: DialogProps) {
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => element.close()
  }, [])

  return <dialog aria-label={title} ref={dialog} onCancel={onClose}
    onClick={event => { if (event.target === dialog.current) onClose() }}>
    <div className="dialog-content">
      <header>
        <strong>{title}</strong>
        {tools}
        <button className="icon-button" onClick={onClose} aria-label="Close"><Icon name="close" /></button>
      </header>
      {children}
    </div>
  </dialog>
}

export function YouTubeFilm({ onSwitch, onClose }: { onSwitch: () => void; onClose: () => void }) {
  const controls = <>
    <a href={youtubeUrl} target="_blank" rel="noopener noreferrer" className="youtube-link">
      YouTube<Icon name="arrow" />
    </a>
    <button className="site-player" onClick={onSwitch}>Site player</button>
  </>

  return <MediaDialog title="DDC" tools={controls} onClose={onClose}>
    <iframe title="DDC research video on YouTube"
      src={`https://www.youtube.com/embed/${youtubeId}?autoplay=1&playsinline=1`}
      referrerPolicy="strict-origin-when-cross-origin"
      allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
  </MediaDialog>
}

export function Film({ frame, onClose }: { frame: number; onClose: () => void }) {
  const player = useRef<HTMLVideoElement>(null)
  const seekTo = useRef(frame / 30)
  const [currentFrame, setCurrentFrame] = useState(frame)
  const [quality, setQuality] = useState('720p')
  const [failed, setFailed] = useState(false)
  const [captions, setCaptions] = useState(false)
  const activeChapter = chapters.filter(chapter => chapter.frame <= currentFrame).at(-1)

  useEffect(() => {
    // 用户也可以从全屏播放器切换字幕，两处开关始终反映同一条 WebVTT 轨道。
    const tracks = player.current!.textTracks
    const syncCaptions = () => setCaptions(tracks[0]?.mode === 'showing')

    syncCaptions()
    tracks.addEventListener('change', syncCaptions)
    return () => tracks.removeEventListener('change', syncCaptions)
  }, [])

  function selectChapter(start: number) {
    const video = player.current!
    seekTo.current = start / 30
    video.currentTime = seekTo.current
    void video.play().catch(reason => {
      if (reason.name !== 'AbortError' && reason.name !== 'NotAllowedError') setFailed(true)
    })
  }

  function switchQuality(value: string) {
    const video = player.current!
    // 切换清晰度后，新视频会从零开始加载，先记住当前播放位置和暂停状态。
    if (video.readyState >= 1) seekTo.current = video.currentTime
    video.autoplay = !video.paused || failed
    setFailed(false)
    setQuality(value)
  }

  const controls = <>
    <button className="captions" aria-label="English captions" title="English captions" aria-pressed={captions}
      onClick={() => { player.current!.textTracks[0].mode = captions ? 'disabled' : 'showing' }}>CC</button>
    {masterUrl && <select aria-label="Video quality" value={quality}
      onChange={event => switchQuality(event.target.value)}>
      <option>720p</option>
      <option>4K</option>
    </select>}
  </>

  return <MediaDialog title="DDC · Research video" tools={controls} onClose={onClose}>
    <video ref={player} controls playsInline autoPlay src={quality === '4K' ? masterUrl : webUrl}
      onLoadedMetadata={event => { event.currentTarget.currentTime = seekTo.current }}
      onTimeUpdate={event => setCurrentFrame(Math.round(event.currentTarget.currentTime * 30))}
      onError={() => setFailed(true)}>
      <track kind="captions" src="./media/review/en.vtt" srcLang="en" label="English" />
    </video>
    {failed && <p role="alert">Video unavailable. <a href={webUrl} download>Download the 720p video</a></p>}
    <div className="film-index">
      {chapters.map(chapter =>
        <button key={chapter.id} aria-current={chapter === activeChapter ? 'true' : undefined}
          onClick={() => selectChapter(chapter.frame)}>
          <span>{timecode(chapter.frame)}</span>{chapter.title}
        </button>
      )}
    </div>
  </MediaDialog>
}
