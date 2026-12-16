*Trial: a formula above a 3D scene. Click a term in the formula, or move its slider: its part of the scene glows. Press on the scene and drag to turn it.*

## 1 Where a point lands

**In words.** Take how far the point is to the side. Divide by how far away it is. Stretch by the focal length. Then count from the edge of the sensor.

```playground
formula3d pinhole
```

- **Guess first.** Click Z, then push the point away. Which way does the red dot move on the sensor?
- **Guess first.** Click cx and slide it. Does the ray move? Does the number u change?
- **Find out.** Turn the scene until you look along the ray from behind the camera. What do you see?

## 2 Depth from two pictures

**In words.** Focal length times the step between the cameras, divided by how far the point shifted between the two pictures.

```playground
formula3d depth
```

- **Guess first.** Click d and make it smaller. Where does the point go?
- **Guess first.** Click b and make the step bigger, with d unchanged. Is the point nearer or further?
- **Find out.** Look from above (drag down). The two rays and the baseline make a triangle. That is why it is called triangulation.

## 3 The new look, on a flat drawing

**For comparison.** The same formula with the flat drawing from the notes. All 30 formulas in the sets now look like this.

```playground
formula pinhole
```
