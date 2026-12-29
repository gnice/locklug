"""Author the flat-bar grip on the licensed SMPL-X cage. Run with Python + NumPy
from the project root. Coordinates in mm, forward / up / toward the thumb.
The runtime only needs the resulting bind pose, not the offline mesh solver.
"""
import base64
from pathlib import Path
import numpy as np

studio = Path('studio')
data = np.frombuffer(base64.b64decode((studio/'cyclist-scan.mjs').read_text().split("'")[1]), '<i2')
n = int(data[0])
vertices = data[1:1+3*n].reshape(-1, 3)*.1
ids = np.flatnonzero(vertices[:, 0] > 620)
other = np.flatnonzero(vertices[:, 0] < -620)
p = vertices[ids]
distance = np.linalg.norm(p[:, None] - vertices[other]*[-1, 1, 1], axis=2)
mirror = other[distance.argmin(1)]
assert len(np.unique(mirror)) == len(ids) and distance.min(1).max() < .11
edges = set()
i = 1+3*n
while i < len(data):
    size = int(data[i])
    f = data[i+1:i+1+size]
    i += size+1
    if min(vertices[f, 0]) > 620:
        # Include the diagonals to resist shear across the quads.
        edges.update((a, b) for a in f for b in f if a != b)
a, b = np.searchsorted(ids, sorted(edges)).T


def smooth(lo, hi, x):
    t = np.clip((x-lo)/(hi-lo), 0, 1)
    return t*t*(3-2*t)


def unit(v):
    return v/np.linalg.norm(v, axis=-1, keepdims=True)


def chain(coords, rest, pose, dorsal):
    """Skin along three articulated phalanges with soft knuckle transitions."""
    rest, pose = np.array(rest), np.array(pose)
    bones = np.diff(pose, axis=0)
    axis = unit(bones)
    normal = unit(np.cross(axis, [0, 0, 1]))
    normal = -normal * dorsal[0] + np.array([0, 0, dorsal[1]])
    normal = unit(normal - axis*np.sum(normal*axis, axis=1, keepdims=True))
    lateral = np.cross(axis, normal)
    out = np.zeros_like(coords)
    for i, bone in enumerate(bones):
        t = (coords[:, 0]-rest[i, 0])/(rest[i+1, 0]-rest[i, 0])
        local = coords-(rest[i]+t[:, None]*(rest[i+1]-rest[i]))
        dst = pose[i]+t[:, None]*bone+local[:, 1:2]*normal[i]+local[:, 2:3]*lateral[i]
        w = 1 if not i else smooth(-9, 9, coords[:, 0]-rest[i, 0])[:, None]
        out += (dst-out)*w
    return out


# MCP, proximal joint, distal joint and pad. The little finger starts
# farther back and the ring and middle fingers close deeper than the index.
fingers = [
    ([(806, 1, -41), (845, -2, -40), (872, -4, -40), (900, -6, -42)],
     [(14, 32, 30), (32, 2, 30), (20, -20, 29), (-3, -25, 28)]),
    ([(807, 2, -67), (850, 1, -74), (880, -2, -78), (910, -2, -80)],
     [(17, 34, 9), (32, -6, 9), (10, -26, 9), (-16, -20, 9)]),
    ([(802, -2, -91), (841, -2, -99), (868, -5, -106), (892, -6, -110)],
     [(12, 32, -12), (31, -4, -10), (13, -25, -10), (-10, -23, -10)]),
    ([(790, -9, -110), (818, -10, -126), (837, -12, -136), (852, -13, -142)],
     [(2, 27, -31), (28, 8, -29), (24, -13, -28), (6, -25, -27)])
]
d, h, z = (p-[0, 1390, 0]).T
heel = smooth(715, 803, d)
target = np.array([d-717-73, 46-.15*(d-717)+.93*(h-7+9*heel),
                   (z+65+10*heel)*(.93-.07*heel)]).T
pin = .12 + 2*smooth(757, 709, d)
ray = np.select([z < -101-.31*(d-800), z < -79-.183*(d-800), z < -54-.058*(d-800)],
                    [3, 2, 1], 0)
for j, (rest, pose) in enumerate(fingers):
    w = (ray == j)*smooth(rest[0][0]-20, rest[0][0]+10, d)
    q = chain(p-[0, 1390, 0], rest, pose, (1, 0))
    # Preserve the four dorsal knuckles.
    x0, y0, z0 = rest[0]
    ridge = np.exp(-((d-x0)/13)**2-((z-z0)/9)**2)*smooth(y0, y0+11, h)
    target[:, 1] += ridge*7
    q[:, 1] += ridge*7
    target += w[:, None]*(q-target)
    pin += 1.6*w

# Oppose the thumb. Its nail rotates inboard as the pad crosses underneath
# the index.
u = .83*(d-767)+.558*(z+4)
v = .83*(z+4)-.558*(d-767)
thumb = chain(np.array([u, h, v]).T,
              [(-34, -13, -1), (1, -13, 0), (32, -18, 1), (61, -18, -1)],
              [(-54, 21, 24), (-37, -7, 31), (-18, -30, 32), (5, -39, 22)],
              (-.53, .85))
weight = smooth(-59+34*heel, -17, z)*smooth(712, 756, d)
target += weight[:, None]*(thumb-target)
pin = pin*(1-weight)+weight*(.4+smooth(-14, 20, u))
pin *= 1-.92*smooth(-42, -22, z)*smooth(-3, -20, z)*smooth(733, 770, d)

# As-rigid-as-possible skinning with positional constraints, alternating
# local rotations and a sparse Jacobi solve. Keep palm volume over the
# cylinder and allow the web to redistribute strain between the digits.
delta = p[a]-p[b]
w = 1/np.maximum(4, np.linalg.norm(delta, axis=1))
w *= 1/w.mean()
total = np.bincount(a, w)[:, None]
weighted = w[:, None]*delta


def gather(x):
    return np.array([np.bincount(a, col) for col in x.T]).T


q = target.copy()
for step in range(64):
    cov = gather(((q[a]-q[b])[:, :, None]*weighted[:, None, :]).reshape(-1, 9)).reshape(-1, 3, 3)
    U, _, V = np.linalg.svd(cov)
    U[:, :, 2] *= np.linalg.det(U@V)[:, None]
    rot = U@V
    constraint = gather(((rot[a]+rot[b])*.5@weighted[:, :, None])[:, :, 0])
    stiff = pin[:, None]*2
    for _ in range(5):
        q = (constraint+gather(w[:, None]*q[b])+target*stiff)/(total+stiff)
        r = np.linalg.norm(q[:, :2], axis=1)
        q[:, :2] *= np.maximum(1, 19.8/r)[:, None]

# Relax the short webs between bones. Pin the digit shafts and fingertips.
web = np.maximum(smooth(715, 742, d)*smooth(780, 750, d)*.25*smooth(-39, -13, z),
                 smooth(786, 800, d)*smooth(840, 821, d)*smooth(-28, -40, z)*smooth(13, -4, h))
for _ in range(9):
    q += .39*web[:, None]*(gather(w[:, None]*q[b])/total-q)
    r = np.linalg.norm(q[:, :2], axis=1)
    q[:, :2] *= np.maximum(1, 19.8/r)[:, None]

# Open the narrow index/middle cleft before subdivision. Preserve the
# distal width of both pads, and compress the heel where it bears weight.
notch = np.exp(-((d-827)/13)**2-((z+56)/9)**2)
q[:, 2] += 2*smooth(-90, -120, z)*smooth(780, 817, d)
q[:, 2] += np.where(ray == 0, 1, -1)*2.9*notch
r = np.linalg.norm(q[:, :2], axis=1)
load = smooth(726, 759, d)*smooth(811, 788, d)*smooth(-5, -18, z)*smooth(14, -12, h)
q[:, :2] *= np.maximum(19.8/r, 1-load*5.5/r)[:, None]

out = np.column_stack((ids, mirror, np.round(q*10))).astype('<i2')
packed = base64.b64encode(out.tobytes()).decode()
(studio/'flat-grip.mjs').write_text("""// SMPL-Body © Max Planck Society e.V., supplied by Meshcapade under CC BY 4.0.
// https://creativecommons.org/licenses/by/4.0/ • Source and attribution in cyclist-scan.mjs.
// Derived hand pose from tools/bake-grip.py. LE int16 pairs of vertex IDs followed by XYZ in 0.1 mm.
export default '"""+packed+"';\n")
