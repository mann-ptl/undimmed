uniform vec3 c1; // wall
uniform vec3 c2; // first shadow
uniform vec3 c3; // second shadow
uniform vec3 c4; // third shadow
uniform float size;
uniform float width;
uniform float spread;
uniform float softness;
// A hoop hangs before a wall, lit by three lamps. Where it blocks one lamp the other two still shine,
// so each shadow has a color, and where shadows cross the colors mix.
float ca;
float sa;
float ct;
float st;
float lampx;
float lampy;
hold(cy, cy) {
  // It wobbles like a coin about to settle: the way it leans goes round, and it is never edge-on.
  ca = cos(t * .11 + 5.);
  sa = sin(t * .11 + 5.);
  ct = cos(.85 + .2 * sin(t * .17));
  st = sin(.85 + .2 * sin(t * .17));
  // How far a shadow moves for each step away from the wall. The pointer carries all three lamps.
  lampx = .06 * sin(t * .13) - m * mx * .3;
  lampy = .06 * sin(t * .19 + 1.) - m * my * .4;
}
float zoom = size * min(1., .15 + .85 * A), edge = px / zoom;
float ox = (x - .26 * max(A - 1., 0.)) / zoom, oy = (y - .05) / zoom;
float a = 0., b = 0., c = 0.;
for (float i = 0.; i < 3.; i++) {
  float hx = lampx + spread * .25 * (i - 1.), hy = lampy + spread * .2 * (.5 - abs(i - 1.));
  // From the wall back along the light to the flat of the hoop: p along the line it leans on, q across.
  float o1 = hx * ca + hy * sa, k = ct + st * (hy * ca - hx * sa);
  k = max(k, .1);
  float qx = ox - hx * .6, qy = oy - hy * .6;
  float q = (qy * ca - qx * sa) / k, p = qx * ca + qy * sa - q * st * o1;
  float r = sqrt(p * p + q * q) + .0001;
  // Steps on the wall for each step on the hoop, so that edges keep their softness as it turns.
  float gx = p / r, gy = (q - p * st * o1) / (r * k), g = sqrt(gx * gx + gy * gy);
  // Shadows are sharp near the wall and dissolve away from it.
  float far = clamp(.6 + q * st, .1, 1.2), soft = .11 * softness * far * far + edge;
  float d = abs(r - .4) / g, w = .066 * width / g;
  float s = smoothstep(-soft, soft, w - d) + smoothstep(-soft, soft, w + d) - 1.;
  a = b;
  b = c;
  c = s;
}
tint(c1, .94 + .06 * v);
tint(c2, a);
tint(c3, b / (1. + a));
tint(c4, c / (1. + a + b));
shade(1. - .14 * clamp(a + b + c - 1., 0., 2.));
