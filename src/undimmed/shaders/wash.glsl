uniform vec3 c1; // ground
uniform vec3 c2; // first pool
uniform vec3 c3; // second pool
uniform vec3 c4; // light
uniform float softness;
uniform float drift;
float s = t * drift * .22;
float a = x * .95, b = y * 1.1;
a += .42 * sin(b * 2.3 + s * 1.1) + .16 * sin(b * 4.7 - s * 1.7 + a);
b += .34 * sin(a * 2.1 - s * .9 + 1.) + .12 * cos(a * 4.1 + s * 1.3);
float near = (x - mx) * (x - mx) + (y - my) * (y - my);
float f = a * .75 + b * .95 + .12 * sin(s) - m * .3 * exp(-near * 8.);
float g = b * .8 - a * .55 + .1 * cos(s * .8);
float k = .34 * softness;
tint(c1, 1.);
tint(c2, smoothstep(-k * 1.5, k, f));
tint(c3, smoothstep(.2 - k * .5, .3 + k * 1.3, f + g * .35));
tint(c4, (1. - smoothstep(k * .1, k * .8, abs(f - .02 + g * .22))) * smoothstep(-.35, .5, g) * .9);
