uniform vec3 c1; // deep water
uniform vec3 c2; // lit water
uniform vec3 c3; // light lines
uniform float scale;
uniform float brightness;
uniform float depth;
float p = x * scale * 5.2 - 20. + m * mx, q = y * scale * 5.2 - 20. + m * my;
float a = p, b = q, sum = 1.;
for (float i = 0.; i < 4.; i++) {
  float s = t * .45 * (1. - 3.5 / (i + 1.));
  float next = p + cos(s - a) + sin(s + b);
  b = q + sin(s - b) + cos(s + next);
  a = next;
  float m = p * .066 / (abs(sin(a + s)) + .02), n = q * .066 / (abs(cos(b + s)) + .02);
  sum += 1. / sqrt(m * m + n * n + .0001);
}
float line = clamp(1.17 - pow(sum / 5., 1.4), -1., 1.);
line = pow(abs(line), 7.) * brightness;
tint(c1, .45 + .55 * v);
tint(c2, clamp(v * v * depth + line * .55, 0., 1.));
glow(c3, line * (.35 + .65 * v));
