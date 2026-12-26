uniform vec3 c1; // paper
uniform vec3 c2; // ink
uniform float lines;
uniform float relief;
uniform float weight;
// Height of a draped sheet, and its slope across and down, which bends the lines and sets how thick they are cut.
float p = x * 1.15 + y * .75, q = y * 1.2 - x * .5;
float k = .798 * cos(q * 1.9 + t * .12), px1 = 1.15 - .5 * k, py1 = .75 + 1.2 * k;
p += .42 * sin(q * 1.9 + t * .12);
k = .612 * cos(p * 1.7 - t * .09 + 1.);
float qx1 = k * px1 - .5, qy1 = k * py1 + 1.2;
q += .36 * sin(p * 1.7 - t * .09 + 1.);
float a = p * 3.3 + q * 1.9 + t * .07, b = p * 4.6 - q * 3.4 + 1., ca = cos(a), cb = .3 * cos(b);
float dent = m * .9 * exp(-((x - mx) * (x - mx) + (y - my) * (y - my)) * 14.);
float h = sin(a) + .3 * sin(b) + dent;
float hx = ca * (3.3 * px1 + 1.9 * qx1) + cb * (4.6 * px1 - 3.4 * qx1) - 28. * (x - mx) * dent;
float hy = ca * (3.3 * py1 + 1.9 * qy1) + cb * (4.6 * py1 - 3.4 * qy1) - 28. * (y - my) * dent;
float bend = .062 * relief, slope = sqrt((1. + hy * bend) * (1. + hy * bend) + hx * hx * bend * bend) * lines;
float lit = clamp(.5 + (hx * .6 + hy * .75) * .15 * relief, 0., 1.);
float w = (.055 + .375 * (1. - lit) * (1. - lit)) * weight, soft = px * slope * .75;
float line = 1. - smoothstep(w - soft, w + soft, abs(fract((y + h * bend) * lines) - .5));
tint(c1, 1.);
// Where lines come closer than pixels, a slow machine would draw moire. Fade to the tone they average to.
tint(c2, mix(line, min(w * 2., 1.), smoothstep(.25, .42, px * slope)));
