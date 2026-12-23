uniform vec3 c1; // paper
uniform vec3 c2; // dots
uniform vec3 c3; // crest
uniform float rows;
uniform float swell;
uniform float drift;
// Everything but the distance to the dot is read at its center, so dots change size and stay round.
float g = floor(x * rows), n = floor(y * rows);
float size;
hold(g, n) {
  float i = (g + .5) / rows, j = (n + .5) / rows;
  float s = t * drift * .16;
  float warp = noise(i * 1.3 + s * .5, j * 1.7 - s * .4 + 4.);
  float wave = .5 + .5 * sin(i * 3. - j * 5. + warp * 5. - s * 3.);
  wave *= wave * smoothstep(.62, -.5, j + .3 * (warp - .5) - i * .12);
  float near = m * exp(-((i - mx) * (i - mx) + (j - my) * (j - my)) * 22.);
  size = min(.07 + (.4 * wave + .24 * near) * swell, .47);
}
float fx = x * rows - g - .5, fy = y * rows - n - .5;
float d = fx * fx + fy * fy, soft = px * rows * .5;
// Under about four pixels a dot, a slow machine would draw moire. Fade to the tone the dots average to.
float blend = smoothstep(.2, .34, px * rows);
tint(c1, 1.);
if (blend > 0. || d < (size + soft) * (size + soft)) {
  float ink = mix(1. - smoothstep(size - soft, size + soft, sqrt(d)), 3.14 * size * size, blend);
  tint(c2, ink);
  tint(c3, ink * smoothstep(.3, .44, size));
}
