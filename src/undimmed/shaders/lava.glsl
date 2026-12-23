uniform vec3 c1; // dark
uniform vec3 c2; // ember
uniform vec3 c3; // molten
uniform vec3 c4; // white heat
uniform float size;
uniform float heat;
uniform float rise;
float sum = m * .016 / ((x - mx) * (x - mx) + (y - my) * (y - my) + .02);
float wide = max(A, .8);
for (float i = 0.; i < 7.; i++) {
  float a = hash(i, 3.), b = hash(i, 9.);
  float bx = x - (a - .5) * wide * .95 - .07 * sin(t * .3 * (.5 + b) + i * 2.);
  float by = y - .56 * sin(t * rise * (.12 + .1 * b) + i * 1.7);
  float R = size * (.11 + .1 * b);
  sum += R * R / (bx * bx + by * by * (.75 + .3 * a) + .003);
}
sum += .055 / (y + .62) * size;
float f = sum + (noise(x * 3. + t * .1, y * 3. - t * .2) - .5) * .12;
float skin = smoothstep(.92 - px * 3., 1. + px * 3., f);
tint(c1, 1.);
glow(c2, exp(-max(1. - f, 0.) * 5.) * .55 * (1. - skin));
tint(c2, skin);
float hot = clamp((1. - 1. / max(f, 1.)) * heat, 0., 1.);
tint(c3, skin * smoothstep(.02, .62, hot));
tint(c4, skin * smoothstep(.45, 1.05, hot) * .9);
glow(c3, skin * (1. - smoothstep(0., .09, hot)) * .35);
