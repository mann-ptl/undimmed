uniform vec3 c1; // fold shadow
uniform vec3 c2; // cloth
uniform vec3 c3; // sheen
uniform float scale;
uniform float folds;
uniform float sheen;
float p = x * scale * 1.35 + y * .8 + m * mx * .25, q = y * scale * 1.5 - x * .55 + m * my * .25;
for (float i = 0.; i < 3.; i++) {
  p += .58 * sin(q * 1.4 + t * .19 + i * 1.3);
  q += .5 * cos(p * 1.2 - t * .14 + i * 2.1);
}
float ph = p * folds * 1.25 + q * 1.5;
// Two sizes of fold, lit from one side: the slope decides the light, the height decides the shade.
float slope = cos(ph) + .42 * cos(ph * 2.7 + q * 2.4) + .16 * cos(ph * 6.1 - q * 5.);
float height = sin(ph) + .3 * sin(ph * 2.7 + q * 2.4);
float lit = smoothstep(-1.1, 1.35, slope);
tint(c1, .45 + .55 * smoothstep(-1.3, .4, height));
tint(c2, lit * lit * (.55 + .45 * smoothstep(-1.2, .8, height)));
glow(c3, pow(lit, 9.) * sheen * .8);
glow(c2, pow(clamp(-slope * .6, 0., 1.), 5.) * .22);
