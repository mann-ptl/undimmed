uniform vec3 c1; // depth
uniform vec3 c2; // petal
uniform vec3 c3; // heart
uniform float spread;
uniform float width;
uniform float turn;
float ox = x - .12 * max(A - 1., 0.) - m * mx * .06, oy = y + .06 - m * my * .06;
tint(c1, .55);
float r = sqrt(ox * ox + oy * oy) + .001;
float firstc;
float firsts;
float breathc;
float breaths;
hold(cy, cy) {
  firstc = cos(t * turn * .05);
  firsts = sin(t * turn * .05);
  breathc = cos(t * .4);
  breaths = sin(t * .4);
}
float ca = firstc, sa = firsts, cb = breathc, sb = breaths;
for (float i = 0.; i < 9.; i++) {
  float grown = (1.15 - i * .085) * spread * (1. + .05 * sb);
  float l = (ox * ca + oy * sa) / grown, w = (oy * ca - ox * sa) / grown;
  float bend = w + .12 * l * l;
  float e = (l - .36) * (l - .36) / .15 + bend * bend / (.034 * width);
  float soft = .03 + px * 9.;
  if (e < 1. + soft) {
    float mask = 1. - smoothstep(1. - soft, 1. + soft, e);
    float fold = clamp(.5 + bend * 3.4 / width, 0., 1.);
    float near = exp(-l * 3.1);
    float lit = near * (.55 + .7 * fold) + .22 * fold * fold * smoothstep(.2, 1., e);
    tint(c1, mask * (.93 - .25 * e * e));
    tint(c2, mask * clamp(lit * 1.5, 0., 1.));
    tint(c3, mask * clamp(near * near * (.4 + fold), 0., 1.));
  }
  // On to the next petal, 2.39996 radians around, and the next breath, 1 radian on. Calling sin
  // and cos for every petal took most of the time in JS.
  float next = -.7373667 * ca - .6754927 * sa;
  sa = .6754927 * ca - .7373667 * sa;
  ca = next;
  next = .5403023 * cb - .841471 * sb;
  sb = .841471 * cb + .5403023 * sb;
  cb = next;
}
glow(c3, exp(-r * 13.) * .55);
