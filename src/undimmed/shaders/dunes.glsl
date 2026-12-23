uniform vec3 c1; // sky
uniform vec3 c2; // far ridge
uniform vec3 c3; // near ridge
uniform float height;
uniform float layers;
uniform float mist;
tint(c1, 1.);
tint(c2, .35 * (1. - v));
for (float i = 0.; i < 6.; i++) {
  float near = (i + 1.) / layers, foot = .2 - near * .62;
  // Noise only where this ridge can end: not in the sky above it, nor where the next one hides it.
  if (near < 1.01 && y < foot + height * .92 + px && (near + 1. / layers > 1. || y > foot - .62 / layers - px)) {
    float p = x * (1.9 - near * .8) + i * 5.3 + m * mx * .25 * near + t * .03 * (1. + i);
    float ridge = foot + height * (.7 * noise(p, i * 3.1 + t * .015) + .22 * noise(p * 2.3 + 4., i * 7.));
    float under = ridge - y;
    float mask = smoothstep(-px, px, under) * (1. - smoothstep(1., 1.01, near));
    tint(c2, mask);
    tint(c3, mask * near * (1. - mist * smoothstep(0., .34, under)));
  }
}
