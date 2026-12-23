uniform vec3 c1; // off
uniform vec3 c2; // planet
uniform vec3 c3; // tide
uniform float radius;
uniform float tide;
uniform float spin;
float R = radius * min(1., A * 1.1);
float sweep;
hold(cy, cy) {
  sweep = sin(t * spin * .3);
}
float sx = x, sy = y - .04;
float d2 = sx * sx + sy * sy;
float lx = mix(sweep, (mx - sx) * 2.2, m), ly = mix(.45, (my - sy) * 2.2, m);
float ll = 1. / sqrt(lx * lx + ly * ly + .9);
float threshold = bayer(cx, cy);
float lit = 0.;
if (d2 <= R * R) {
  float nz = sqrt(R * R - d2) / R, nx = sx / R, ny = sy / R;
  lit = clamp((nx * lx + ny * ly + nz * .95) * ll, 0., 1.);
  lit = pow(lit, 1.35) * (.95 + .12 * sin(ny * 26. + sin(nx * 4. + t * .3) * 2.)) + .1;
} else {
  float d = sqrt(d2);
  lit = .2 * exp(-(d - R) * 7.) * (.5 + .5 * lx * ll * sx / (d + .01));
}
tint(c1, 1.);
tint(c2, step(threshold, lit));
// The waves never reach higher than this.
if (y < -.065) {
  float line = y + .16 + .06 * sin(x * 3.2 + t * .4) + .035 * sin(x * 7.1 - t * .55);
  float sea = tide * smoothstep(0., .42, -line) * (.62 + .38 * sin(x * 9. + y * 34. + t * .8 + 2. * sin(x * 3. - t * .3)));
  tint(c3, step(threshold, sea));
}
