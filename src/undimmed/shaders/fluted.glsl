uniform vec3 c1; // behind the glass
uniform vec3 c2; // first glow
uniform vec3 c3; // second glow
uniform vec3 c4; // hot core
uniform float flutes;
uniform float bend;
uniform float relief;
float n = floor(flutes * clamp(A / 1.6, .4, 2.));
float f = fract(u * n) - .5;
float p = x + f * bend * (.5 + f * f * 2.4);
float s = t * .2;
// One slow band of light, seen through every flute at a slightly different angle.
float mid = .26 * sin(p * 1.7 + s) + .13 * sin(p * 3.3 - s * 1.6 + 1.);
float d = y - mix(mid, my, m * exp(-(p - mx) * (p - mx) * 5.) * .8);
float wide = .2 + .1 * sin(p * 2.1 - s * .7);
float g = exp(-d * d / (wide * wide * 1.5));
float up = smoothstep(-.35, .45, d + .2 * sin(p * 2.4 + s));
tint(c1, 1.);
tint(c2, clamp(g * 1.15 * (1. - up * .55), 0., 1.));
tint(c3, clamp(exp(-(d - .2) * (d - .2) / (wide * wide)) * up * 1.2, 0., 1.));
tint(c4, clamp(exp(-d * d / (wide * wide * .16)) * .95, 0., 1.));
shade(1. - relief * (.5 - f) * .75);
glow(c4, relief * .1 * smoothstep(.36, .5, f) * (.3 + g));
