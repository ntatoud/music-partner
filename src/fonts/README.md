# Fonts

`atkinson-hyperlegible-next.woff2` is a subset of Atkinson Hyperlegible Next, under the licence in `OFL.txt`. Source: `ofl/atkinsonhyperlegiblenext` in [google/fonts](https://github.com/google/fonts), a file whose SHA-256 starts with `5a455d1cfa09`.

It keeps Latin letters and the weights 400 to 700. Made with fontTools 4.69.1 and brotli 1.2.1:

```sh
fonttools varLib.instancer "AtkinsonHyperlegibleNext[wght].ttf" wght=400:700 -o weights.ttf
fonttools subset weights.ttf --flavor=woff2 --layout-features=kern,tnum,locl \
  --unicodes="U+20-7E,U+A0-FF,U+152-153,U+178,U+2013-2014,U+2018-2019,U+201C-201D,U+2026,U+20AC,U+2212" \
  --output-file=atkinson-hyperlegible-next.woff2
```

The font has no ♯, no ♭ and no narrow non-breaking space (U+202F): the device draws them.
