uniform vec3 c1; // space
uniform vec3 c2; // corona
uniform vec3 c3; // rim
uniform float radius;
uniform float reach;
uniform float flare;
float R = radius * min(1., A * .95);
float d = sqrt(x * x + y * y) + .0001;
float dx = x / d, dy = y / d;
float h = d - R;
float away = max(h, 0.);
float stream = noise(dx * 2.4 + 5. + t * .05, dy * 2.4 + 5. - away * 1.5 + t * .04) * .65 + noise(dx * 6. + 20. - t * .06, dy * 6. + 20. - away * 2.) * .35;
float lean = .55 + .45 * (dx * .6 + dy * .8);
float edge = smoothstep(-px - .003, px + .003, h);
tint(c1, 1.);
glow(c2, edge * exp(-away * (3.6 + 7. * (1. - stream)) / reach) * (.25 + lean) * 1.1);
glow(c3, edge * exp(-away * min(34., .35 / px)) * (.25 + lean * 1.3));
glow(c3, exp(-abs(h) * min(60., .5 / px)) * lean * .5);
float gx = x - R * .6, gy = y - R * .8;
gx -= m * mx * .3;
gy -= m * my * .3;
glow(c3, flare * max(.012 / (gx * gx * 3. + gy * gy * 3. + .012) - .07, 0.) * (.9 + .1 * sin(t * .8)));
