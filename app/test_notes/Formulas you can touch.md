*Trial: three formulas where every term can be touched. Click a term in the formula, or move its slider. The part of the drawing that this term controls gets thick, and the line under the drawing says what the term means.*

**How to learn with it.** Before you move a slider, say aloud what you think will happen. Then move it. A wrong guess that gets corrected stays in memory much longer.

## 1 Where a point lands in the picture

**In words.** Take how far the point is to the side. Divide by how far away it is. Stretch by the focal length. Then count from the edge of the sensor.

```playground
formula pinhole
```

- **Guess first.** If the point moves twice as far away, where does it land?
- **Guess first.** If fx gets bigger, does the red dot move towards the middle or away from it?
- **Find out.** Which term can push the point out of the picture fastest?
- **Find out.** Which term never changes where the red dot is in the drawing, only its pixel number?

## 2 Depth from two photos

**In words.** Focal length times the step between the photos, divided by how far the point shifted.

```playground
formula depth
```

- **Guess first.** The shift d halves. What happens to the depth Z?
- **Guess first.** You take a bigger step b, and the shift d stays the same. Is the point nearer or further than before?
- **Find out.** Make d small. Why does a tiny change in d now change Z so much?

## 3 Radial distortion

**In words.** Start with the distance from the centre. Multiply by a factor that is 1 in the centre and changes towards the edge.

```playground
formula radial
```

- **Guess first.** Set r to 0.1. How much do k1 and k2 matter there?
- **Find out.** Set r to 0.8. Now move k2. Why does it matter here and not in the centre?
- **Find out.** Look at the three bars on the right. They show what each term adds at this r.

```review
```
