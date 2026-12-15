# DDC research website

This Vite and React site plays the approved Naomi film, compares eight policies to DDC on motion 8424 and shows 25 Unitree G1 trials. The page uses English throughout. The paper, author list, video markers and reported outcomes live in [project.ts](src/data/project.ts).

## Run locally

With the existing Node environment and dependencies, run these commands in `website/`.

```powershell
npm.cmd run dev
npm.cmd run lint
npm.cmd run build
npm.cmd run preview -- --host 127.0.0.1
```

The repository's [Pages workflow](../.github/workflows/deploy-pages.yml) builds `website/dist` from a clean checkout on changes to `website/` on main. The relative asset paths also support hosting beneath a repository subpath. No media generation is needed on the build server.

## Film delivery

The header Video button loads the YouTube embed on demand. The YouTube link beside the chapters opens the original upload in a new tab. Play full video, the six chapter thumbnails and the Site player button in the dialog use the site's own video with English captions. Update `youtubeId` in [project.ts](src/data/project.ts) when replacing the upload.

The site loads the film only on request. The tracked file `public/media/review/naomi-720p.mp4` and optional, ignored `src/media/naomi-4k.mp4` use the approved cuts in `../DDC-Research-Video/outputs/final/`. Both keep the original H.264 picture and AAC sound. The English WebVTT track contains all 47 cues and starts disabled. The chapter positions use zero-based frame numbers at 30 fps.

The local build includes the 4K selector whenever the ignored MP4 is present. A clean checkout serves 720p. To enable an externally hosted 4K copy, set `VITE_FILM_4K_URL` to a direct video URL in the build environment before building. The hosting service should accept HTTP range requests. The original 4K file is about 304 MB.

To rebuild both versions, the captions and preview images after a change to the approved cut, run the following commands. Omit `--local-4k` to prepare only the tracked media. If timing changes, update the chapter frames in [project.ts](src/data/project.ts) and the still times in [prepare_review.py](scripts/prepare_review.py).

```powershell
$python = 'D:/miniconda/envs/ddc-manim/python.exe'
$ffmpeg = 'D:/miniconda/envs/ddc-manim/Library/bin/ffmpeg.exe'
& $python -B scripts/prepare_review.py --ffmpeg $ffmpeg --local-4k
```

## Research material

The affiliation uses the original white circular emblem from the [Peking University Office of Visual Identity Management](https://vim.pku.edu.cn/xzzq/). The [official emblem archive](https://vim.pku.edu.cn/docs/20240527144201516364.zip) includes this transparent PNG for dark backgrounds.

- The website follows the manuscript *Proprioceptive Capture Points for Humanoid Single-Leg Balance*. The Paper button and arXiv identifier link to the public preprint. The manuscript can differ from the posted version.
- Section 3 and Appendix B distinguish the actor’s four support-relative inputs from the critic’s privileged capture point. Table 3 reports the deployed checkpoint on 90 test motions. Table 4 reports means over training seeds 42–44, while the video illustrates seed 42. Section 5.4 reports 90 visually scored hardware trials separately from the 25 demonstration clips.
- The capture-point slider models one horizontal axis at a constant height of 0.80 m. Its outline is schematic. The home page illustration is a pose made with the G1 MJCF and mass-weighted forward kinematics. It is independent of the measured policy results.
- The simulation clips use the existing 50 fps files in `public/media/sim2sim`. They show one example each. The percentages cover the 90 held-out motions. Source credits follow the paper bibliography. The 25 hardware examples use the existing demo metadata, posters and HD clips.

The [hero](src/Hero.tsx) uses [G1 camera coordinates](src/data/g1.json) in a 1000 × 1000 SVG viewBox. The amber marker shows the mass-weighted whole-body CoM. The mint outline follows the convex hull of the left sole's MJCF contact points. Its leader ends at their mean. This is a geometric marker and does not measure center of pressure. The ground grid uses the same orthographic camera.

To reproduce the illustration after changing the pose or camera, set `$ffmpeg` as above and update both the image and its projection data. Check the leaders and text for clearance in the new pose.

```powershell
$blender = 'C:/Program Files/Blender Foundation/Blender 4.5/blender.exe'
$render = Join-Path $env:TEMP 'ddc-g1-web.png'
& $blender -b --factory-startup -t 6 --python-exit-code 1 --python scripts/render_g1.py -- (Resolve-Path ../DDC-Research-Video) $render 1600
& $ffmpeg -y -i $render -c:v libwebp -quality 93 -compression_level 6 public/media/g1.webp
Copy-Item -LiteralPath ([IO.Path]::ChangeExtension($render, '.json')) -Destination src/data/g1.json
```

To recompute the projection for the unchanged illustration without rendering an image, use `src/data/g1.json` as the Blender output path instead of `$render`.
