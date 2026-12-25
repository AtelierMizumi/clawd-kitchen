# Fonts

Each terminal cell shows a 2×2 block of pixels with the quadrant characters
`▘▝▖▗▀▄▌▐▚▞▛▜▙▟█` (U+2596–U+259F and the half blocks), and effects use braille
characters (U+2800–U+28FF). Almost every monospace font has the block
elements. Braille is where fonts differ:

- **Good:** the font draws only the raised dots. Adwaita Mono, DejaVu Sans
  Mono, any Nerd Font (for example AtkynsonMono Nerd Font), Iosevka, JetBrains
  Mono, Cascadia Code.
- **Bad:** the font has no braille, so the terminal borrows it from a fallback
  that draws all eight dot positions, with the unraised ones as rings. Steam
  then looks like a pile of dotted boxes. FreeMono does this, and it is a
  common fallback on Linux when the main font is Noto Sans Mono or Hack.

Check yours:

```bash
printf '⡇ ⠅ ⣿ ⠁\n'
```

You should see a short bar, two dots, a full block of dots and a single dot.
Rings around them mean a fallback font is drawing them.

## Fix it

Either **set your terminal font** to one from the good list (Konsole:
Settings → Edit Current Profile → Appearance → Font), or **keep your font and
fix the fallback** with fontconfig (Linux):

```bash
mkdir -p ~/.config/fontconfig/conf.d
cat > ~/.config/fontconfig/conf.d/60-clawd-braille.conf <<'XML'
<?xml version="1.0"?>
<!DOCTYPE fontconfig SYSTEM "urn:fontconfig:fonts.dtd">
<fontconfig>
  <!-- Your terminal font, then the font to borrow braille from. -->
  <match target="pattern">
    <test name="family" qual="any"><string>Hack</string></test>
    <edit name="family" mode="append" binding="weak"><string>Adwaita Mono</string></edit>
  </match>
</fontconfig>
XML
fc-cache -f
fc-match "Hack:charset=2847"   # should print Adwaita Mono
```

Replace `Hack` with your terminal font (KDE: System Settings → Fonts → Fixed
width) and `Adwaita Mono` with any installed font from the good list (Arch:
`pacman -S adwaita-fonts` or `ttf-dejavu`). Your terminal font itself does not
change; only the missing braille glyphs come from the other font. Restart the
terminal afterwards.
