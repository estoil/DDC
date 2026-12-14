"""Render the G1 illustration and project its annotations with the same camera."""
import json
import sys
from pathlib import Path

import bpy
import numpy as np
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

project_root, output, size = sys.argv[sys.argv.index('--') + 1:]
sys.dont_write_bytecode = True
sys.path.insert(0, project_root)

from production.blender.studio import Robot, camera_at, studio, rgb
from production.kinematics import G1Kinematics, transform, axis_rotation, hull


def balance_pose(model):
    # 示意姿态，固定左脚，重新求解支撑腿使质量加权质心落在脚底中心上方。
    joints = dict(model.q0)
    joints.update(
        right_hip_pitch_joint=-1.56, right_hip_roll_joint=-.23,
        right_hip_yaw_joint=-.15, right_knee_joint=1.64,
        right_ankle_pitch_joint=.31, waist_yaw_joint=.08, waist_pitch_joint=.035,
        left_shoulder_roll_joint=1.27, left_shoulder_pitch_joint=.22,
        left_shoulder_yaw_joint=.25, left_elbow_joint=1.09,
        right_shoulder_roll_joint=-1.11, right_shoulder_pitch_joint=-.57,
        right_shoulder_yaw_joint=-.2, right_elbow_joint=1.13,
    )
    root = transform([0., .1, model.base_z-.045], axis_rotation([1,0,0], -.035))
    for _ in range(12):
        model.leg_ik(joints, root, 'left', model.ankles['left'])
        frames = model.forward(joints, root)
        center = model.com(frames)
        foot = model.contact_points(frames, 'left').mean(axis=0)
        error = center[:2] - foot[:2]
        if np.linalg.norm(error) < .0001:
            break
        root[:2, 3] -= error
    assert np.linalg.norm(error) < .0001 and abs(foot[2]) < .0001
    assert all(model.joints[j]['range'][0] <= angle <= model.joints[j]['range'][1] for j, angle in joints.items())

    return frames, center, foot


def project(point):
    """将 Blender 世界坐标转换到网页 SVG 的左上原点坐标系。"""
    u, v, _ = world_to_camera_view(scene, camera, Vector(point))
    return [round(1000 * u, 2), round(1000 * (1 - v), 2)]


size = int(size)
materials = studio('b', 'CYCLES', size, size, 64 if size > 800 else 8)
scene = bpy.context.scene
if not any(device.use for device in bpy.context.preferences.addons['cycles'].preferences.devices):
    scene.cycles.device = 'CPU'
scene.render.film_transparent = True
bpy.data.objects['Cyclorama floor'].hide_render = True
for name, position, tint, power, width in [
    ('Key', (3, 1, 4.6), 'FAFCFF', 430, 3.5),
    ('Fill', (.3, -3, 1.7), 'C1E7FF', 240, 2),
    ('Rim', (-2.3, .5, 2.5), '76EDE7', 410, 2),
]:
    light = bpy.data.objects[name]
    light.location = position
    light.rotation_euler = (Vector((0,0,.65)) - light.location).to_track_quat('-Z','Y').to_euler()
    light.data.color = rgb(tint)
    light.data.energy = power
    light.data.size = width

dark = materials['dark'].node_tree.nodes['Principled BSDF']
dark.inputs['Roughness'].default_value = .23
dark.inputs['Metallic'].default_value = .47
dark.inputs['Base Color'].default_value = (*rgb('303D50'), 1)
model = G1Kinematics()
frames, center, foot = balance_pose(model)
target = foot + [0,0,.62]
camera = camera_at(target + [5, 4.3, 1.43], target, 1.49)
bpy.context.view_layer.update()

# 左脚着地，右脚离地。脚底标记取接触点的均值，不代表压力中心。
assert model.contact_points(frames, 'right')[:, 2].min() > 0
contacts = model.contact_points(frames, 'left')
origin = np.array(project(foot))
axis_x = project(foot + [1, 0, 0]) - origin
axis_y = project(foot + [0, 1, 0]) - origin
projection = {
    'center': project(center),
    'foot': origin.tolist(),
    'sole': [project([x, y, 0]) for x, y in hull(contacts)],
    # SVG matrix(a b c d e f) 依次存放地面两个 1 米长的投影基向量和原点。
    'ground': np.round([*axis_x, *axis_y, *origin], 2).tolist(),
}

output = Path(output).resolve()
if output.suffix != '.json':
    robot = Robot(model, materials)
    robot.set_pose(frames)

    scene.render.filepath = str(output)
    bpy.ops.render.render(write_still=True)

output.with_suffix('.json').write_text(json.dumps(projection) + '\n', encoding='utf-8')
