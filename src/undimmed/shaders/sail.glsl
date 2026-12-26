uniform vec3 c1; // page
uniform vec3 c2; // thin edge
uniform vec3 c3; // middle
uniform vec3 c4; // thick edge
uniform float width;
uniform float folds;
uniform float streaks;
tint(c1, 1.);
float o = x - .45 * max(A - .8, 0.);
float p = o * .55 - y * .835, q = o * .835 + y * .55;
float turn = p * 1.25 * folds + t * .1 + .45 * sin(p * 1.3 + t * .08) + m * my * .5 - .5;
float mid = .09 * sin(p * 1.7 + t * .07) + .1 * p, w = width * (.36 + .06 * sin(p * 1.1 + 1.)), face = cos(turn), deep = sin(turn);
// A sheet curled across its width and turning along its length. Where it folds over itself, one spot on
// screen shows two places on the sheet: the two roots of a quadratic. The far one is painted first.
float a = .75 * deep, d = (q - mid) / w - a, D = face * face - 4. * a * d;
a += (step(0., a) * 2. - 1.) * .0005;
if (D > 0.) {
  float root = sqrt(D), far = face + (step(0., face) * 2. - 1.) * root;
  float r1 = 2. * d / far, r2 = far / (2. * a);
  float z1 = r1 * deep - .75 * (1. - r1 * r1) * face, z2 = r2 * deep - .75 * (1. - r2 * r2) * face;
  float rim = smoothstep(0., px * 2.5, w * D / (4. * abs(a))), edge = px * 1.2 / (w * max(root, .03));
  for (float i = 0.; i < 2.; i++) {
    float r = (i < .5) == (z1 < z2) ? r1 : r2;
    float cover = (1. - smoothstep(1. - edge, 1. + edge, abs(r))) * rim;
    if (cover > 0.) {
      float k = r * .5 + .5;
      float fine = noise(k * 70., p * 1.1 + 4.) * .55 + noise(k * 19., p * .7 + 9.) * .45;
      float light = .5 + .5 * (face - 2. * a * r) / sqrt(1. + 2.25 * r * r);
      cover *= smoothstep(-.02, .5, k);
      tint(c2, cover);
      tint(c3, cover * smoothstep(.22, .62, k + .12 * sin(p * 2.2 + 1.)));
      tint(c4, cover * smoothstep(.5, .92, k + .1 * sin(p * 1.7)));
      tint(c1, cover * streaks * .34 * smoothstep(.42, .85, fine));
      glow(c1, cover * .3 * pow(1. - min(root, 1.), 3.));
      shade(1. - cover * .1 * (1. - light));
    }
  }
}
