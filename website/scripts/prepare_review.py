"""Prepare the approved Naomi cut and chapter stills for the DDC website."""
import argparse
import os
import shutil
import subprocess
import tempfile
from pathlib import Path


SITE = Path(__file__).resolve().parents[1]
PROJECT = SITE.parent / 'DDC-Research-Video'
STILLS = {
    'balance': (7.25, None),
    'capture': (42.7, None),
    'policy': (66.7, 'crop=1700:956:1980:248'),
    'rewards': (80.45, None),
    'benchmark': (105, None),
    'hardware': (159.35, 'crop=2880:1620:480:330'),
}


def publish(asset: Path, folder: Path):
    # Windows 上直接移动会保留私有临时目录的权限，先在目标目录中新建文件。
    pending = folder / (asset.name + '.tmp')
    try:
        shutil.copyfile(asset, pending)
        os.replace(pending, folder / asset.name)
    finally:
        pending.unlink(missing_ok=True)


def prepare(project: Path, ffmpeg: str, local_4k: bool):
    """从同一剪辑导出网页视频、字幕与章节封面，完成后再替换站点文件。"""
    master = project / 'outputs/final/DDC_research_review_Naomi_4K.mp4'
    web_cut = master.with_name('DDC_research_review_Naomi_720p.mp4')
    if master.with_suffix('.srt').read_bytes() != web_cut.with_suffix('.srt').read_bytes():
        raise ValueError('The two cuts have different subtitle timelines.')

    public = SITE / 'public/media/review'
    local = SITE / 'src/media'
    public.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=SITE) as folder:
        stage = Path(folder)
        command = [ffmpeg, '-nostdin', '-v', 'error', '-xerror']
        for source, filename in [(web_cut, 'naomi-720p.mp4'), (master, 'naomi-4k.mp4')]:
            if source == master and not local_4k:
                continue
            # H.264、AAC 原样封装。单独的 WebVTT 避免浏览器显示重复字幕轨。
            subprocess.run([*command, '-i', source, '-map', '0:v:0', '-map', '0:a:0',
                            '-c', 'copy', '-movflags', '+faststart', stage / filename], check=True)
        subprocess.run([*command, '-i', master.with_suffix('.srt'), stage / 'en.vtt'], check=True)
        for name, (seconds, crop) in STILLS.items():
            filters = [crop, 'scale=560:315:flags=lanczos']
            subprocess.run([*command, '-ss', str(seconds), '-i', master, '-frames:v', '1',
                            '-vf', ','.join(filter(None, filters)), '-quality', '87',
                            stage / f'{name}.webp'], check=True)

        for clip in (SITE / 'public/media/sim2sim').glob('sim2sim_com_xcom_right_8424_*.mp4'):
            name = clip.stem.removeprefix('sim2sim_com_xcom_right_8424_')
            subprocess.run([*command, '-ss', '1.9', '-i', clip, '-frames:v', '1',
                            '-vf', 'scale=880:660:flags=lanczos', '-quality', '84',
                            stage / f'{name}.webp'], check=True)

        if local_4k:
            local.mkdir(parents=True, exist_ok=True)
            publish(stage / 'naomi-4k.mp4', local)
        for asset in stage.iterdir():
            if asset.name != 'naomi-4k.mp4':
                publish(asset, public)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--project', type=Path, default=PROJECT)
    parser.add_argument('--ffmpeg', default=shutil.which('ffmpeg') or 'ffmpeg')
    parser.add_argument('--local-4k', action='store_true', help='also enable the local 4K player option')
    args = parser.parse_args()
    prepare(args.project, args.ffmpeg, args.local_4k)
