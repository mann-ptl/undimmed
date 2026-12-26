uniform vec3 c1; // shadow
uniform vec3 c2; // body
uniform vec3 c3; // lit edge
uniform float layers;
uniform float swell;
uniform float depth;
float s = t * .1, h = y * .9 - x * .38, e = .012;
// One smooth height, cut into steps. Each step fades from its lit edge down into the shadow of the next.
float f = h + swell * (.16 * sin(x * 2.1 + y * 1.1 + s) + .07 * sin(x * 4.3 - y * 1.7 - s * 1.4));
f += m * .1 * exp(-((x - mx) * (x - mx) + (y - my) * (y - my)) * 9.);
float gx = -.38 + swell * (.336 * cos(x * 2.1 + y * 1.1 + s) + .3 * cos(x * 4.3 - y * 1.7 - s * 1.4));
float gy = .9 + swell * (.176 * cos(x * 2.1 + y * 1.1 + s) - .12 * cos(x * 4.3 - y * 1.7 - s * 1.4));
float n = f * layers + 40., slope = sqrt(gx * gx + gy * gy) * layers, i = floor(n), k = n - i;
float soft = min(px * slope * 1.5, .5), lit = k * (1. - smoothstep(1. - soft, 1., k));
tint(c1, 1.);
tint(c2, pow(lit, 1.1 + depth) * (.72 + .28 * sin(i * 1.3 + x * 1.5 + s * 2.)));
tint(c3, pow(lit, 6. + depth * 5.) * (.55 + .45 * sin(x * 1.9 + i * .8 - s * 2.)));
