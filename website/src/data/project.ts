export type Demo = {
  id: number
  title: string
  detail: string
  video: string
  videoHd: string
  poster: string
}

const demoDetails = [
  ['Left support', 'Policy A · checkpoint 214k'],
  ['Right support', 'Policy A · checkpoint 165k'],
  ['Left support', 'Policy A · checkpoint 214k'],
  ['Right support', 'Policy A · checkpoint 170k'],
  ['Left support', 'Policy A · checkpoint 170k'],
  ['Right support', 'Policy A · checkpoint 170k'],
  ['Left support', 'Policy A · checkpoint 170k'],
  ['Right support', 'Policy A · checkpoint 170k'],
  ['Left support', 'Policy A · checkpoint 170k'],
  ['Right support', 'Policy A · checkpoint 271k'],
  ['Left support', 'Policy A · checkpoint 170k'],
  ['Right support', 'Policy A · checkpoint 170k'],
  ['Left support', 'Policy A · noisy observation'],
  ['Right support', 'Policy A · checkpoint 165k'],
  ['Left support', 'Policy A · robustness run'],
  ['Right support', 'Policy A · checkpoint 165k'],
  ['Left support', 'Policy A · robustness run'],
  ['Right support', 'Policy A · checkpoint 165k'],
  ['Left support', 'Policy A · robustness run'],
  ['Right support', 'Policy A · checkpoint 170k'],
  ['Left support', 'Policy A · checkpoint 165k'],
  ['Right support', 'Policy A · checkpoint 170k'],
  ['Left support', 'Policy A · checkpoint 165k'],
  ['Right support', 'Policy A · checkpoint 271k'],
  ['Right support', 'Policy A · checkpoint 208k'],
] as const

export const demos: Demo[] = demoDetails.map(([title, detail], index) => {
  const id = index + 1
  const file = String(id).padStart(2, '0')
  return {
    id,
    title,
    detail,
    video: `./media/demos/demo-${file}.mp4`,
    videoHd: `./media/demos-hd/demo-${file}.mp4`,
    poster: `./media/posters/demo-${file}.webp`,
  }
})

export const youtubeId = 'aBqXz61twVg'

export const chapters = [
  { id: 'balance', title: 'The challenge', frame: 0 },
  { id: 'capture', title: 'Capture point', frame: 675 },
  { id: 'policy', title: 'The DDC policy', frame: 1401 },
  { id: 'rewards', title: 'Balance rewards', frame: 2303 },
  { id: 'benchmark', title: 'Benchmark', frame: 2922 },
  { id: 'hardware', title: 'Unitree G1', frame: 4135 },
] as const

// 论文表 3 的百分比来自全部 90 个测试动作，录像只展示动作 8424。
export const baselines = [
  { name: 'HoloMotion', file: 'HoloMotion', marginal: 75.6, source: 'Chen et al. (2026), HoloMotion-1', url: 'https://arxiv.org/abs/2605.15336' },
  { name: 'SONIC', file: 'SONIC', marginal: 81.1, source: 'Luo et al. (2026), Science Robotics 11, eaed4592' },
  { name: 'Humanoid-GPT', file: 'humanoid_gpt', marginal: 77.8, source: 'Qi et al. (2026), Humanoid Generative Pre-Training for Zero-Shot Motion Tracking, CVPR' },
  { name: 'MOSAIC', file: 'MOSAIC', marginal: 66.7, source: 'Sun et al. (2026), MOSAIC', url: 'https://arxiv.org/abs/2602.08594' },
  { name: 'ProtoMotions', file: 'protomotions', marginal: 51.1, source: 'Tessler et al. (2025), ProtoMotions3', url: 'https://github.com/NVlabs/ProtoMotions' },
  { name: 'TWIST', file: 'TWIST', marginal: 47.8, source: 'Ze et al. (2025), TWIST, CoRL' },
  { name: 'GMT', file: 'GMT', marginal: 18.9, source: 'Chen et al. (2025), GMT', url: 'https://arxiv.org/abs/2506.14770' },
  { name: 'OmniXtreme', file: 'OmniXtreme', marginal: 5.6, source: 'Wang et al. (2026), OmniXtreme, RSS' },
]

// 表 4 的两列 Mean 均跨训练种子 42–44 取均值。视频展示的是种子 42。
export const ablations = [
  { label: 'Full DDC', clean: 96.3, noisy: 61.0 },
  { label: 'No future reference', clean: 91.9, noisy: 55.1 },
  { label: 'No ankle action-rate penalty', clean: 87.0, noisy: 51.1 },
  { label: 'No knee action-rate penalty', clean: 86.3, noisy: 47.1 },
  { label: 'No margin-of-stability penalty', clean: 88.5, noisy: 54.6 },
  { label: 'No action jerk penalty', clean: 88.1, noisy: 50.3 },
  { label: 'No time-to-boundary penalty', clean: 81.5, noisy: 45.7 },
  { label: 'CoM position only', clean: 70.7, noisy: 27.0 },
  { label: 'No CoM observation', clean: 55.6, noisy: 9.9 },
] as const

export const paper = {
  title: 'Proprioceptive Capture Points for Humanoid Single-Leg Balance',
  arxivId: '2608.00500',
  url: 'https://arxiv.org/abs/2608.00500',
  pdfUrl: 'https://arxiv.org/pdf/2608.00500',
}

export const repository = {
  url: 'https://github.com/zhouyikaiii/DDC',
  benchmarkUrl: 'https://github.com/zhouyikaiii/DDC/tree/main/eval',
}

export const authors = [
  'Yikai Zhou',
  'Xingyun Wang',
  'Jieming Cui',
  'Bozhou Chen',
  'Yikai Fan',
  'Yixin Zhu',
  'Wenxin Li',
]

export const citation = `@article{zhou2026ddc,
  title = {${paper.title}},
  author = {${authors.join(' and ')}},
  journal = {arXiv preprint arXiv:${paper.arxivId}},
  year = {2026},
  url = {${paper.url}}
}`
