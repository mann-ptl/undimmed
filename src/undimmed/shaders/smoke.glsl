uniform vec3 c1; // paper
uniform vec3 c2; // ink
uniform vec3 c3; // stain
uniform float scale;
uniform float curl;
uniform float amount;
float p = x * scale * 1.5, q = y * scale * 1.5;
float near = m * exp(-((x - mx) * (x - mx) + (y - my) * (y - my)) * 14.);
float a = fbm(p + t * .05, q - t * .07);
float b = fbm(p - t * .04 + 5.2, q + 1.3 + near);
float c = fbm(p + curl * 3.4 * a + t * .03, q + curl * 3.4 * b - t * .05);
float d = fbm(p + curl * 2.6 * c + 8.3, q + curl * 2.6 * a + 2.8 - t * .04);
float f = d + (amount - .5) * .5 - .22 * smoothstep(-.2, .6, y) + near * .12;
float ink = smoothstep(.4, .66, f);
float rim = smoothstep(.33, .47, f) * (1. - smoothstep(.47, .6, f));
tint(c1, .92 + .08 * v);
tint(c3, clamp(rim * smoothstep(.42, .62, c) * 1.3, 0., 1.));
tint(c2, ink * (.55 + .45 * smoothstep(.35, .7, c)));
