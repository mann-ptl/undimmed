uniform vec3 c1; // land
uniform vec3 c2; // first bed
uniform vec3 c3; // second bed
uniform vec3 c4; // third bed
uniform vec3 c5; // river
uniform float size;
uniform float width;
uniform float bends;
uniform float flow;
// A river from the air. Its heading swings like a sine wave along its length, which is the shape
// Langbein and Leopold found in real meanders in 1966. Only the river moves: every few seconds it
// leaves a bed behind, and that bed stays exactly where the river was.
// Adding up the heading gives Bessel functions: j0 is the way made downstream, j1 the swing to
// each side, and j2 how far a bend doubles back.
float j0;
float j1;
float j2;
hold(cy, cy) {
  float w = 1. + 1.05 * bends, q = w * w;
  j0 = 1. - q / 4. + q * q / 64. - q * q * q / 2304.;
  j1 = w - w * q / 8. + w * q * q / 192. - w * q * q * q / 9216.;
  j2 = q / 4. - q * q / 48. + q * q * q / 1536.;
}
float L = .28 * size * min(1., .3 + .7 * A), edge = px / L;
// It runs down the right of a wide screen and the middle of a narrow one. X is downstream, Y across.
float right = .25 * max(A - 1., 0.);
float X = (y * .97 + (x - right) * .24) / L + 10., Y = ((x - right) * .97 - y * .24) / L;
float hx = X - (my * .97 + (mx - right) * .24) / L - 10., hy = ((mx - right) * .97 - my * .24) / L;
float age = t / 7. + 5., now = floor(age), part = age - now;
// From the river down to the oldest bed, so that nothing is worked out where something above covers it.
// `reach` is as far out as any bend can get.
float open = 1., reach = j1 * 1.24 + .3 + .13 * width + edge + m * 1.1;
for (float i = 5.; i > -.5; i--) {
  if (abs(Y) > reach) break;
  float T = i > 4.5 ? age : now - 4. + i;
  // Every bend grows, shrinks and moves at its own pace.
  float slow = X / j0 * .27;
  float g = 1. + .24 * sin(slow * 1.3 + 1. - T * .41), mid = .3 * sin(slow * .8 + T * .29);
  if (i > 4.5) mid += m * clamp(hy - mid, -1.1, 1.1) * exp(-hx * hx * .6);
  float swing = j1 * g, back = j2 * g, wide = .13 * width, dy = Y - mid;
  // The oldest bed silts up from its banks, until not even its soft edge is left.
  if (i < .5) wide = mix(wide, -.6 * edge, part);
  if (abs(dy) < swing + wide + edge) {
    // At this height each bend passes only twice, on the way out and on the way back. Take the nearer one.
    float c = clamp(-dy / swing, -1., 1.), s = sqrt(1. - c * c), n = abs(c);
    float phase = X / j0 - T * .1 + .55 * sin(slow * 1.7 + T * .37) + .4 * sin(slow * .9 - T * .23);
    float a = sqrt(1. - n) * (1.5708 - n * (.2121 - n * (.0743 - n * .0187)));
    if (c < 0.) a = 3.14159 - a;
    float one = (phase - back * s * c / j0 - a) / 6.28319, two = (phase + back * s * c / j0 + a) / 6.28319;
    float n1 = floor(one + .5), n2 = floor(two + .5), first = step(abs(one - n1), abs(two - n2));
    float turn = 6.28319 * mix(n2, n1, first), p = mix(-a, a, first);
    s *= 2. * first - 1.;
    // Then walk along it to the nearest point.
    float far = 0., side = 0.;
    for (float j = 0.; j < 3.; j++) {
      float dx = j0 * (phase - turn - p) - back * s * c, up = dy + swing * c;
      float vx = j0 + back * (c * c - s * s), vy = swing * s, vv = vx * vx + vy * vy + .001;
      float go = clamp((dx * vx + up * vy) / vv, -.5, .5);
      side = dx * vy - up * vx;
      dx -= go * vx;
      up -= go * vy;
      far = sqrt(dx * dx + up * up);
      p += go;
      // Near enough, or too far off to touch the bank.
      if (abs(go) < .01 || far > wide + .3) break;
      s = sin(p);
      c = cos(p);
    }
    float k = 1. - smoothstep(-.6, .6, (far - wide) / edge), kind = fract((T + .5) / 3.);
    // The newest comes in slowly, or it would show at once through the soft edge of the river.
    if (i > 3.5 && i < 4.5) k *= smoothstep(0., .15, part);
    if (i > 4.5) {
      // The current: glints that taper at both ends, in four lanes.
      float lane = side / wide * 2., row = floor(lane), z = fract((p + turn) * .17 - t * flow * .07 + hash(row + 9., 4.));
      float taper = clamp(1. - abs(z - .5) * 6., 0., 1.), thin = abs(lane - row - .5) * wide * .5 - .015 * taper;
      float glint = smoothstep(0., .25, taper) * (1. - smoothstep(-.9, .9, thin / edge));
      glow(c5, k * (1. - glint));
      glow(c4, k * glint);
    } else if (kind < .33) {
      glow(c2, k * open);
    } else if (kind < .66) {
      glow(c3, k * open);
    } else {
      glow(c4, k * open);
    }
    open *= 1. - k;
    if (open < .002) break;
  }
}
glow(c1, open);
