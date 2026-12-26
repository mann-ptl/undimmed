uniform vec3 c1; // dark
uniform vec3 c2; // near threads
uniform vec3 c3; // far threads
uniform vec3 c4; // light
uniform float threads;
uniform float twist;
uniform float width;
tint(c1, 1.);
float p = x * .95 + y * .31, q = y * .95 - x * .31;
float turn = p * 1.7 * twist + t * .16 + .6 * sin(p * 1.1 - t * .11) + m * mx * .6 + .5;
float mid = .1 * sin(p * 1.5 + t * .09) - .02, w = width * .34, face = cos(turn), deep = sin(turn);
// A band of threads, curled across its width and turning along its length. Where it curls over itself, one
// spot on screen shows two places on the band: the two roots of a quadratic.
float a = .62 * deep, d = (q - mid) / w - a, D = face * face - 4. * a * d;
a += (step(0., a) * 2. - 1.) * .0005;
if (D > 0.) {
  float root = sqrt(D), far = face + (step(0., face) * 2. - 1.) * root;
  float gap = max(root, .02) * w / threads, core = .0008 + px * .75;
  float rim = smoothstep(0., px * 2., w * D / (4. * abs(a)));
  for (float i = 0.; i < 2.; i++) {
    float r = i < .5 ? 2. * d / far : far / (2. * a);
    float edge = px / (w * max(root, .02));
    float inside = (1. - smoothstep(1. - edge, 1. + edge, abs(r))) * rim;
    if (inside > 0.) {
      float away = abs(fract(r * threads + .5) - .5) * gap;
      float line = mix(1. - smoothstep(0., core * 1.7, away), min(core * 1.7 / gap, 1.), smoothstep(.2, .34, px / gap));
      float near = clamp(.5 + .5 * (r * deep - .62 * (1. - r * r) * face), 0., 1.);
      tint(c1, inside * .35 * near);
      float lit = line * inside * (.16 + 1.1 * near * near);
      glow(c3, lit * (1. - near) * 1.6);
      glow(c2, lit * near * 1.1);
      glow(c4, lit * pow(near, 5.));
    }
  }
}
