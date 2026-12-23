uniform vec3 c1; // water
uniform vec3 c2; // trough
uniform vec3 c3; // crest
uniform vec3 c4; // hull
uniform float size;
uniform float waves;
uniform float swell;
// Water from high above. Behind a boat only two waves can stand in every spot, one across the course
// and one along it, and they meet on a line 19.47 degrees out. Lord Kelvin worked them out in 1887.
float chop = noise(x * 5. + 20., y * 5. + t * .15 + 20.);
// Open water only ever gets darker. Pale patches there look like dirt.
float slope = swell * .5 * min(noise(x * 2.2 + y * 1.3 + t * .06 + 30., y * 5. - x * 1.6 - t * .12 + 30.) - .5, 0.);
// Wide screens have room to move everything left, the pointer's place included.
float left = .2 * max(A - 1., 0.), ox = x + left, tx = mx + left;
float foam = 0., hull = 0., edge = px / size;
for (float i = 0.; i < 3.; i++) {
  float turn = .5 + i * 2.25, ca = cos(turn), sa = sin(turn);
  float s = ox * ca + y * sa;
  // Evenly spaced, so the water is seldom empty, and a page opens with one boat in the upper left.
  // Each crossing takes another lane.
  float trip = t * .013 + .925 + i / 3., lane = .5 * hash(floor(trip), i) - .25;
  // The course wanders, and bends towards the pointer. The wake stays where the boat has been.
  float from = s - tx * ca - my * sa;
  float course = lane + .03 * sin(s * 2.5 + i * 2.);
  if (m > 0.) course += m * .7 * (my * ca - tx * sa - course) * exp(-from * from * 5.);
  // Narrow screens get a shorter route, or the boats would spend most of it out of sight.
  float done = fract(trip), gone = (done - .5) * min(A + 2.4, 2. * A + .7) + .22 * A;
  // All a boat leaves behind is gone before it starts again.
  float fade = 1. - smoothstep(.75, 1., done);
  float X = (gone - s) / size, Y = abs(y * ca - ox * sa - course) / size;
  float disc = X * X - 8. * Y * Y, reach = .05 * X + .004;
  if (X > 0. && disc > -4. * X * reach) {
    float root = sqrt(max(disc, 0.)), k = (105. - 20. * i) * waves;
    float amp = .5 * fade * exp(-X * 1.6 + min(disc, 0.) / (X * reach)) * (1. - exp(-X * 30.)) / sqrt(root + .1 * X + .004);
    // How far each wave has turned from the course, as a tangent.
    float a = 2. * Y / (X + root), b = (X + root) / (4. * Y + .0001);
    float al = sqrt(1. + a * a), bl = sqrt(1. + b * b), off = .8 * chop;
    slope += amp * .65 * sin(k * al * (X - Y * a) + .785 + off);
    // The second kind gets finer towards the middle, and has to go before it is thinner than a pixel.
    float fine = exp(-b * b * .09) * (1. - smoothstep(1.5, 2.8, k * bl * bl * edge));
    if (fine > 0.) slope += amp * fine * sqrt(bl) * sin(k * bl * (X - Y * b) - .785 + off);
    float wide = .003 + .016 * sqrt(X);
    foam += fade * (1. - smoothstep(0., wide + edge, Y)) * exp(-X * 3.5) * smoothstep(.1, .7, chop + .5 * exp(-X * 8.));
  }
  // A square stern and a pointed bow.
  float l = -X / .042;
  hull += (1. - smoothstep(-.5, .5, (Y - .0052 * (1. - l * l * l)) / edge)) * step(0., l) * step(l, 1.);
}
tint(c1, 1.);
tint(c2, smoothstep(.03, .8, -slope));
tint(c3, smoothstep(.03, .75, slope));
tint(c3, min(foam, 1.));
tint(c4, min(hull, 1.));
