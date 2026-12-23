uniform vec3 c1; // sky
uniform vec3 c2; // lower edge
uniform vec3 c3; // upper fade
uniform float height;
uniform float rays;
uniform float drift;
tint(c1, 1.1 - v * .75);
for (float i = 0.; i < 3.; i++) {
  float s = t * drift * (.12 + i * .03);
  float bend = noise(x * 1.5 + i * 9.1 + s, s * .7 + i * 4.);
  float lift = m * .16 * exp(-(x - mx) * (x - mx) * 9.);
  float h = y + .3 - i * .14 - (bend - .5) * .6 - .07 * sin(x * 2.3 + i * 2. - s) - lift;
  float fine = noise(x * 34. + bend * 16. + i * 31., s * 4.), broad = noise(x * 9. + bend * 7. + i * 13., s * 2.);
  float ray = mix(1., .15 + 1.5 * broad * (.45 + .75 * fine), rays);
  float body = smoothstep(-.025, .04, h) * ray * (1. - i * .16);
  float up = max(h, 0.);
  glow(c2, body * (exp(-up * 15. / height) * .9 + exp(-up * 5. / height) * .35));
  glow(c3, body * up * 9. * exp(-up * 5.2 / height) * .5);
}
