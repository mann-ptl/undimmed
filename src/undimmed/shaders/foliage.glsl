uniform vec3 c1; // wall in sun
uniform vec3 c2; // shade
uniform float density;
uniform float blur;
uniform float breeze;
float wind = breeze * (m * mx * .12 + sin(t * .5 + x) * .06 + sin(t * .83 + y * 2.) * .04);
float cluster = noise(x * 1.7 + 3. + wind, y * 1.7 + 8.) + .55 * smoothstep(-.7, .6, y * 1.1 - x / max(A, 1.));
float clear = 1.;
for (float i = 0.; i < 7.; i++) {
  float s = 2.5 + i * .55;
  float p = (x * .9 + y * (.44 - i * .1)) * s + i * 7.7 + wind * s, q = (y * .9 - x * (.44 - i * .1)) * s + i * 3.3 + wind * 2.;
  float m = floor(p), n = floor(q);
  float b = hash(m + 31., n + i * 11.), here = smoothstep(b * .9, b * .9 + .15, cluster + density - 1.);
  if (here > 0.) {
    float a = hash(m + i * 13., n + 5.);
    float turn = .5 + a * 1.5 + wind * 3. * (b - .2);
    float dx = p - m - .5 - (b - .5) * .12, dy = q - n - .5 - (a - .5) * .12;
    float ca = cos(turn), sa = sin(turn);
    float l = dx * ca + dy * sa, w = dy * ca - dx * sa;
    float e = .012 + px * s * .5 + blur + (6. - i) * .012;
    float leaf = 1. - smoothstep(-e, e, abs(w + l * l * .35) - .15 * (1. - l * l * 6.) * (1. - l * .7));
    clear *= 1. - leaf * .55 * here;
  }
}
tint(c1, .8 + .2 * v);
tint(c2, (1. - clear) * .95);
