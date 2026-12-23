uniform vec3 c1; // night
uniform vec3 c2; // warm lights
uniform vec3 c3; // cool lights
uniform float size;
uniform float density;
uniform float drift;
float street = exp(-(y + .12) * (y + .12) * 9.);
tint(c1, .5 + street);
glow(c2, street * street * .05);
for (float i = 0.; i < 5.; i++) {
  float s = (5.6 - i * 1.02) / size, near = i / 4.;
  float p = (x + m * mx * .12 * near) * s + i * 7.3 + t * drift * (.03 + i * .02), q = (y + m * my * .12 * near) * s + i * 3.7 + t * drift * .012 * i;
  float g = floor(p), n = floor(q), e = .015 + near * .05 + px * s;
  float ox = p - g - .5, oy = q - n - .5, most = .35 + e * .4;
  // The corners of a cell are out of reach of its disc.
  if (ox * ox + oy * oy < (most + .2) * (most + .2)) {
    float a = hash(g + i * 17., n + 3.), b = hash(g + 41., n + i * 23.);
    float dx = ox - (a - .5) * .28, dy = oy - (b - .5) * .28;
    float d = sqrt(dx * dx + dy * dy);
    if (d < most) {
      float c = hash(g + 5. + i, n + 67.), R = .2 + .15 * c;
      float disc = (1. - smoothstep(R - e, R + e * .4, d)) * (.45 + .3 * d / R + .5 * smoothstep(R * .82, R, d));
      float where = (n + .5 - i * 3.7) / s;
      disc *= smoothstep(1. - density, 1.2 - density, fract(a * 7. + b * 3.) * (.35 + .65 * exp(-(where + .1) * (where + .1) * 7.)) + .12);
      disc *= (.72 + .28 * sin(t * (.4 + b) + a * 40.)) * (1.05 - near * .75);
      float warm = smoothstep(.35, .5, c);
      glow(c2, disc * warm);
      glow(c3, disc * (1. - warm));
    }
  }
}
