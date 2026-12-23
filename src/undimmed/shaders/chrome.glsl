uniform vec3 c1; // shadow
uniform vec3 c2; // steel
uniform vec3 c3; // highlight
uniform vec3 c4; // edge tint
uniform float scale;
uniform float flow;
uniform float bands;
float p = x * scale * 1.15 + .3, q = y * scale * 1.5;
if (m > 0.) {
  float push = m * .5 * exp(-((x - mx) * (x - mx) + (y - my) * (y - my)) * 9.);
  p += push * (x - mx) * 3.;
  q += push * (y - my) * 3.;
}
for (float i = 0.; i < 3.; i++) {
  p += flow * .55 * sin(q * 1.5 + t * .17 + i * 1.9);
  q += flow * .5 * cos(p * 1.3 - t * .13 + i * 1.1);
}
float h = sin(p * 1.3 + q * .6) + .5 * sin(q * 1.9 - p * .5 + 1.);
float r = fract(h * bands * .5 + y * .35);
// A studio reflection: a dark horizon, a hard white softbox, then a long fall-off.
float white = 0., steel = 0., wrap = 0.;
if (r < .42) steel = smoothstep(0., .3, r) * (1. - smoothstep(.34, .42, r));
else white = smoothstep(.42, .46 + px * 2., r) * (1. - smoothstep(.5, .98, r));
tint(c1, 1.);
// r wraps from 1 back to 0 here, so the dark side has to climb to the level the light side starts at.
if (r < .12) wrap = 1. - smoothstep(0., .12, r);
else wrap = smoothstep(.985 - px * 7., 1., r);
tint(c2, clamp(steel * .75 + wrap * .25, 0., 1.));
tint(c3, white);
if (r > .72) glow(c4, .1925 * smoothstep(.72, .9, r) * (1. - smoothstep(.9, 1., r)));
else if (r > .36) glow(c4, .55 * smoothstep(.36, .43, r) * (1. - smoothstep(.43, .48, r)));
