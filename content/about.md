# About Undimmed

Undimmed is a free, open-source library of animated hero backgrounds for the web. Its name is its promise: the picture doesn't dim when there is no graphics card behind it.

## Why it exists

Most shader backgrounds assume a GPU. On a virtual machine, a locked-down office laptop or an old phone, they turn into a blank box or bring the page to a crawl. The usual fix is a static gradient, which means some visitors get a different site.

Undimmed takes another route. Each shader is written once, in a small subset of GLSL, and compiled twice. One version runs on the GPU. The other is ordinary JavaScript that does the same math. An automated test draws every shader both ways and compares the pixels. On average they differ by less than one step in 255.

## What it isn't

Undimmed is for backgrounds. It doesn't load 3D models, apply filters to your images or offer a visual editor. If you need a full 3D scene, three.js is a better choice.

## Open source

The code is [on GitHub]({repo}), and new shaders, fixes and bug reports are welcome.

It is released under the MIT license. You can use it in personal and commercial projects, change it, and ship it without asking or paying.
