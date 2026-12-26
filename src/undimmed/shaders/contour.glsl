uniform vec3 c1; // low ground
uniform vec3 c2; // high ground
uniform vec3 c3; // lines
uniform vec3 c4; // summit line
uniform float scale;
uniform float lines;
uniform float weight;
// Height at this spot and a small step to either side, which gives the slope, so that every line is equally thick.
float h0 = 0., hx = 0., hy = 0.;
for (float i = 0.; i < 3.; i++) {
  float a = x + .004 * step(.5, i) * step(i, 1.5), b = y + .004 * step(1.5, i);
  float p = a * scale * 1.5 + 20., q = b * scale * 1.5 + 20.;
  p += .3 * sin(q * 2.1 + 1.);
  q += .3 * sin(p * 1.9);
  float h = .74 * noise(p + t * .025, q - t * .015) + .26 * noise(p * 2.1 + q * .9 + 5., q * 2.1 - p * .9 + 60. + t * .03);
  h += m * .22 * exp(-((a - mx) * (a - mx) + (b - my) * (b - my)) * 16.);
  hx = h - h0;
  if (i < .5) h0 = h;
  else if (i < 1.5) hy = hx;
}
float n = 21. * lines, slope = sqrt(hx * hx + hy * hy) / .004 * n + .4;
float level = h0 * n, index = floor(level + .5), away = abs(level - index) / slope;
float fifth = step(abs(fract(index / 5. + .5) - .5), .05);
float w = (.0011 + .0013 * fifth) * weight, soft = px * .75;
float line = (1. - smoothstep(w - soft, w + soft, away)) * clamp(w * 1.7 / soft, .5, 1.);
// Where lines come closer than pixels, a slow machine would draw moire.
line *= 1. - smoothstep(.25, .5, slope * px);
tint(c1, 1.);
tint(c2, smoothstep(.3, .8, h0));
float top = step(.5, fifth) * step(n * .66, index);
tint(c3, line * (.45 + .5 * fifth) * (1. - top));
tint(c4, line * top);
