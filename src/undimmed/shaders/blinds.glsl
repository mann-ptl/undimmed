uniform vec3 c1; // unlit wall
uniform vec3 c2; // light
uniform float slats;
uniform float tilt;
uniform float blur;
float sway = m * mx * .1 + sin(t * .35) * .012 + sin(t * .22 + 2.) * .01;
float p = x / max(A, 1.) * 1.5 + y * .28 + sway;
float q = y - x * tilt + sway * .6;
float s = fract(q * slats) - .5;
float soft = blur * (.6 + .8 * u) + px * slats * .5;
float open = .27 + .03 * sin(t * .3);
float light = 1. - smoothstep(open - soft, open + soft, abs(s));
float pane = abs(abs(p + .06) - .33);
light *= 1. - smoothstep(.29 - soft * .12, .29 + soft * .12, pane);
light *= 1. - smoothstep(.44, .47 + soft * .1, abs(q));
light *= .72 + .28 * noise(x * 2. + t * .1, y * 2. - t * .06);
tint(c1, .86 + .14 * v);
tint(c2, light * .92);
glow(c2, .035 * exp(-(p * p + q * q) * 3.));
