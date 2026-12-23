uniform vec3 c1; // space
uniform vec3 c2; // atmosphere
uniform vec3 c3; // first light
uniform float curve;
uniform float glowing;
uniform float level;
float R = 2.6 / curve;
float hx = x / max(A, 1.) * 1.6, hy = y - level + .5 + R;
float d = sqrt(hx * hx + hy * hy), h = d - R;
float sun = hx - .1 * sin(t * .15) - m * mx * .5;
float near = exp(-sun * sun * 2.6);
float up = max(h, 0.), down = max(-h, 0.);
float ray = .65 + .7 * noise(hx * 5. / (.4 + up * 2.) + t * .06, t * .08 + up * .6);
float edge = smoothstep(-px, px * 1.5, h);
tint(c1, 1.);
glow(c2, edge * exp(-up * 3.2 / glowing) * (.12 + .75 * near) * mix(1., ray, .55));
glow(c2, edge * exp(-up * 14.) * (.25 + .9 * near));
glow(c3, edge * exp(-up * 30.) * near * 1.1);
glow(c3, edge * exp(-(up * up * 9. + sun * sun * 10.)) * .32);
glow(c3, exp(-abs(h) * min(140., .9 / px)) * (.2 + near) * .9);
glow(c2, (1. - edge) * exp(-down * 11.) * (.05 + .5 * near * near) * (.7 + .6 * noise(hx * 9., down * 26.)));
