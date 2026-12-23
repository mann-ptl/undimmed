// Small constants on purpose: float32 on the GPU and float64 in JS have to agree.
// Written without fract and mix: browsers stop inlining a loop's calls after so many, and noise
// makes the most of them.
float hash(float x, float y) {
  float a = x * .1031, b = y * .1031;
  a -= floor(a);
  b -= floor(b);
  float d = a * (b + 7.33) + b * (a + 7.33) + a * (a + 7.33);
  a += d;
  a *= a + b + d;
  return a - floor(a);
}
float noise(float x, float y) {
  float i = floor(x), j = floor(y);
  float f = x - i, g = y - j;
  f = f * f * (3. - 2. * f);
  g = g * g * (3. - 2. * g);
  float a = hash(i, j), b = hash(i, j + 1.);
  a += (hash(i + 1., j) - a) * f;
  b += (hash(i + 1., j + 1.) - b) * f;
  return a + (b - a) * g;
}
float fbm(float x, float y) {
  return .57 * noise(x, y) + .29 * noise(x * 1.6 + y * 1.2 + 3.1, y * 1.6 - x * 1.2 + 7.3) + .14 * noise(x * 1.1 + y * 3.8 + 11.7, y * 1.1 - x * 3.8 + 5.9);
}
// Ordered dither threshold for a pixel index, 0 to 1. An 8 x 8 Bayer matrix without the matrix.
float bayer2(float x, float y) {
  return fract(floor(x) * .5 + floor(y) * floor(y) * .75);
}
float bayer(float x, float y) {
  return bayer2(x * .25, y * .25) * .0625 + bayer2(x * .5, y * .5) * .25 + bayer2(x, y) + .0078;
}
