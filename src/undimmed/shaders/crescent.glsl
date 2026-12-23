uniform vec3 c1; // shade
uniform vec3 c2; // sunlight
uniform vec3 c3; // fringe
uniform float size;
uniform float cover;
uniform float breeze;
// Every gap in the leaves is a pinhole that projects the same sun, so one moon bites all of them alike.
// Left alone it circles the sun. The pointer takes hold of it, and at the center it leaves only rings.
float ex;
float ey;
hold(cy, cy) {
  float turn = t * .13 + 2.2, away = 1.75 - 1.4 * cover + .16 * sin(t * .21);
  ex = mix(cos(turn) * away, mx * 1.7, m);
  ey = mix(sin(turn) * away, my * 2.6, m);
}
float canopy = noise(x * 1.7 + 7. + t * breeze * .03, y * 2.1 + 3.);
float light = 0., rim = 0., ca = .921, sa = .3894;
float wind = breeze * sin(t * .5 + x * 1.5 + y);
for (float i = 0.; i < 5.; i++) {
  float near = i / 4.;
  float wide = (.17 + .14 * near) * size;
  float sway = wind * (.012 + .02 * near);
  float p = (x * ca - y * sa + sway) / wide + i * 17.3 + 40., q = (x * sa + y * ca + sway * .6) / wide + i * 9.1 + 40.;
  float g = floor(p), n = floor(q);
  float one = hash(g, n + i * 7.), open = smoothstep(.42, .72, canopy * .75 + one * .4);
  if (open > 0.) {
    float two = fract(one * 7.);
    float r = .25 + .05 * two;
    float ox = (p - g - .5 - (one - .5) * .22) / r, oy = (q - n - .5 - (two - .5) * .22) / r;
    float soft = .08 + .2 * near + px * .9 / (wide * r);
    float d = sqrt(ox * ox + oy * oy);
    if (d < 1. + soft) {
      // Back from the turned grid, so that all crescents face the same way.
      float dx = ox * ca + oy * sa - ex, dy = oy * ca - ox * sa - ey;
      float moon = 1. - smoothstep(.9 - soft, .9 + soft, sqrt(dx * dx + dy * dy));
      float lit = (1. - smoothstep(1. - soft, 1. + soft, d)) * (1. - moon) * open * (.9 - .4 * near);
      light += lit;
      rim += lit * (1. - lit);
    }
  }
  // Turns the next grid by 1.9 radians. Calling sin and cos for each layer doubled the time in JS.
  float next = -.3233 * ca - .9463 * sa;
  sa = .9463 * ca - .3233 * sa;
  ca = next;
}
tint(c1, .68 + .32 * canopy);
tint(c3, clamp(rim * 2.2, 0., 1.));
tint(c2, 1. - exp(-light * light * 3.));
