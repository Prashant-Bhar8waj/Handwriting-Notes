*The same three drawings as on the web page, running inside this note. Drag a slider and watch what changes.*

*Example camera: 640 x 480 pixels, f = 800, centre (320, 240).*

## 1 Radial distortion bends straight lines

**What you see.** The faint grid is what a perfect pinhole camera would see. The blue grid is what the lens gives. One number, k1, decides how far points slide along the line through the centre.

```playground
distortion
```

- **Try.** Drag k1 to 0. The two grids fall on each other.
- **Then.** Go negative for barrel, positive for pincushion.
- **Notice.** The centre never moves. The corners move most.

## 2 A bigger step gives a surer depth

**What you see.** Two photos, taken a step apart, see the same point. The shift between the two pixels gives the depth. The green bar shows how far the depth moves if the shift is measured one pixel wrong.

```playground
triangulation
```

- **Try.** Shrink the step to 0.05 m. The rays become almost parallel and the green bar grows long.
- **Then.** Push the point away. Twice the depth makes the bar four times as long.
- **Note.** Sideways distances are drawn larger than depths, so the step stays visible.

## 3 Lining up two scans, round by round

**What you see.** Blue is the first scan of a chair, seen from the side. Orange is the second scan, turned and shifted. In each round every orange dot picks its nearest blue dot, then the whole orange scan moves.

```playground
icp
```

- **Try.** Press "One round" a few times, or "Play".
- **Then.** Set the starting turn above 100 degrees and play again. The scan settles in a wrong position and stays there.
- **Lesson.** This method needs a rough line-up first.
