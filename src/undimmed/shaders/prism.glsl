uniform vec3 c1; // dark
uniform vec3 c2; // first ray
uniform vec3 c3; // second ray
uniform vec3 c4; // third ray
uniform float split;
uniform float thickness;
uniform float swing;
float w = thickness * .012;
float wave = swing * (.2 + m * my * .3);
float phase = x * 1.7 + t * .24 - m * mx;
float fan = split * (.05 + .2 * (.5 + .5 * sin(x * .9 - t * .15)));
float env = .5 + .5 * cos(x / max(A, 1.) * 3.4);
tint(c1, 1.);
float a = abs(y - wave * sin(phase) + .1 * swing * sin(x * 3.1 - t * .33));
float b = abs(y - wave * sin(phase + fan * 2.) + .1 * swing * sin(x * 3.1 - t * .33 + fan * 3.));
float c = abs(y - wave * sin(phase + fan * 4.) + .1 * swing * sin(x * 3.1 - t * .33 + fan * 6.));
float core = w + px * .5;
glow(c2, max(pow(core / (a + core), 1.3) - .014, 0.) * (.35 + 1.35 * env));
glow(c3, max(pow(core / (b + core), 1.3) - .014, 0.) * (.35 + 1.35 * env));
glow(c4, max(pow(core / (c + core), 1.3) - .014, 0.) * (.35 + 1.35 * env));
