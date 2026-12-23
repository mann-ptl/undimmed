uniform vec3 c1; // ground
uniform vec3 c2; // odd lamps
uniform vec3 c3; // even lamps
uniform float spread;
uniform float sway;
uniform float haze;
tint(c1, .35 + .65 * v);
float smoke = fbm(x * 1.9 - t * .1, y * 2.4 + t * .06);
smoke = mix(1., smoke * smoke * 3.4, haze);
float drop = max(.62 - y, 0.);
float fade = exp(-drop * 1.35) * (smoke + .1) * 1.9;
float pool = exp(-(y + .47) * (y + .47) * 160.);
float odd = 0.;
for (float i = 0.; i < 5.; i++) {
  float side = i - 2.;
  float foot = side * .3 * max(A, 1.);
  float angle = mix(sin(t * .23 + i * 2.1) * sway - side * .16, (mx - foot) * .9, m * .75);
  float width = .012 + drop * spread;
  float off = (x - foot - drop * angle) / width;
  float beam = (exp(-off * off * 2.2) + .22 * exp(-off * off * .6)) * fade;
  // The lens itself, then the pool where the beam lands.
  beam += max(.004 / ((x - foot) * (x - foot) + (y - .54) * (y - .54) + .0035) - .06, 0.);
  beam += pool * exp(-off * off * .9) * .5;
  odd = 1. - odd;
  glow(c2, beam * odd);
  glow(c3, beam * (1. - odd));
}
