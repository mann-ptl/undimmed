uniform vec3 c1; // trough
uniform vec3 c2; // surface
uniform vec3 c3; // glint
uniform float rings;
uniform float contrast;
uniform float gap;
float s = t * 1.1;
float ax = x + gap + .06 * sin(t * .13), ay = y + .16;
float bx = mix(x - gap, x - mx, m), by = mix(y - .2 + .06 * cos(t * .17), y - my, m);
float d = sqrt(ax * ax + ay * ay) + .02, e = sqrt(bx * bx + by * by) + .02;
// Slope of the water towards a light at the upper left.
float slope = cos(d * rings - s) * (ay - ax) / d / (1. + d * d * 5.) + cos(e * rings * .8 - s * 1.3) * (by - bx) / e / (1. + e * e * 5.);
slope = slope * contrast + .35 * (noise(x * 3. + t * .1, y * 4. - t * .08) - .5);
tint(c2, .86 + .14 * v);
tint(c1, smoothstep(0., 1.4, -slope));
tint(c3, smoothstep(.25, .95, slope));
glow(c3, pow(clamp(slope * .8, 0., 1.), 8.) * .8);
