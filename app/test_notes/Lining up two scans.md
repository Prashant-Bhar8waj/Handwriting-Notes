# Lining up two scans

**Trial note.** This is note 11 of "Point clouds - step by step", with a live drawing inside it. If you see a drawing with a slider and three buttons below, the trial works.

## The problem

**One scan shows only one side.** You scan again from another place. Now you have two clouds, each measured from its own camera. They do not sit on top of each other.

**The task.** Find the slide and the turn that put cloud 2 onto cloud 1. This is called registration.

**Everyday picture.** Two torn halves of a photo. You slide and turn one half until the pictures fit.

## The method - ICP

- **Step 1.** For each dot of cloud 2, find the nearest dot of cloud 1. Call them partners.
- **Step 2.** Find the one slide and turn that brings all partners as close together as possible.
- **Step 3.** Move cloud 2 that way.
- **Step 4.** Now the nearest dots are different, and better. Repeat until nothing changes.

## Try it yourself

**Blue** is scan 1, fixed. **Orange** is scan 2. The grey lines join the partners of this round.

```playground
icp
```

- **First.** Press "One round" a few times. Watch the grey lines get shorter and the gap fall.
- **Then.** Set the starting turn above 100 degrees and press "Play". The scan settles in a wrong position and stays there.
- **Lesson.** ICP polishes a good start. It cannot fix a bad start.

## The same thing as a strip, a video and a moving picture

**Strip.** A still picture. It always works and it prints.

![[c_1401.jpg]]

**Video.** Click to play.

![[c_1403.mp4]]

**Moving picture (GIF).** In Apple Notes this did not move. Does it move here?

![[c_1404.gif]]

## Two more live drawings

**Lens distortion.** Drag k1. Negative is barrel, positive is pincushion.

```playground
distortion
```

**Depth from two photos.** Make the step small and watch the green bar grow.

```playground
triangulation
```

## What people mix up

- **ICP polishes, it does not search.** It makes a good start perfect.
- **The clouds must overlap.** If scan 2 shows nothing that scan 1 shows, there is nothing to match.
- **Flat walls slide.** Two scans of a plain wall fit in many positions. ICP cannot tell which is right.
