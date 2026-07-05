# Motion Graphics (Remotion)

A minimal Remotion + TypeScript starter for designing animated graphics in
React and exporting them for use in any video editor. The visuals here are
intentionally plain — this is a working scaffold to design your own look on
top of, not a finished style.

## Preview

```bash
npm install
npm run studio
```

This opens the Remotion Studio, a live preview where you can scrub the
timeline and edit each composition's props (via the schema-driven panel) in
real time.

## Project structure

```
src/
  index.ts               entry point, calls registerRoot
  Root.tsx               registers every composition (id, size, fps, schema, defaultProps)
  config.ts              shared canvas settings — width, height, fps
  font.ts                shared Google Font loader
  compositions/
    TitleCard.tsx
    LowerThird.tsx
    KineticText.tsx
    TransparentOverlay.tsx
public/                  static assets: fonts, images, audio — use staticFile('name.ext')
out/                     rendered output lands here (git-ignored except .gitkeep)
```

## Changing the canvas (resolution / fps)

Everything reads from `src/config.ts`:

```ts
export const VIDEO_WIDTH = 1920;
export const VIDEO_HEIGHT = 1080;
export const VIDEO_FPS = 30;
```

Change these three values to switch every composition to 4K, 60fps, a
vertical/square aspect ratio, etc. — nothing else needs to change.

## Adding a new graphic

1. Create `src/compositions/MyGraphic.tsx`. Define a zod schema for its props
   and export the component:

   ```tsx
   import {z} from 'zod';
   import {zColor} from '@remotion/zod-types';

   export const myGraphicSchema = z.object({
     headline: z.string(),
     color: zColor(),
   });

   export const MyGraphic: React.FC<z.infer<typeof myGraphicSchema>> = ({headline, color}) => {
     // useCurrentFrame() + interpolate()/spring() for animation
   };
   ```

2. Register it in `src/Root.tsx`:

   ```tsx
   import {MyGraphic, myGraphicSchema} from './compositions/MyGraphic';

   <Composition
     id="MyGraphic"
     component={MyGraphic}
     durationInFrames={DURATION_IN_FRAMES}
     fps={VIDEO_FPS}
     width={VIDEO_WIDTH}
     height={VIDEO_HEIGHT}
     schema={myGraphicSchema}
     defaultProps={{headline: 'Hello', color: '#ffffff'}}
   />
   ```

The schema drives an editable props panel in Studio, so you can tweak text
and colors live without touching code.

## Starter compositions

- **TitleCard** — centered title + subtitle, fades/scales in and out.
- **LowerThird** — name/role plate that slides in from the left, holds, slides out.
- **KineticText** — words animate in one-by-one, then the whole line fades out.
- **TransparentOverlay** — a badge on a transparent background, meant to be
  composited over other footage in your editor. It renders no opaque
  background, so it keeps its alpha channel when exported with the ProRes
  command below.

All four use `useCurrentFrame`, `interpolate`, `spring`, and `Easing` to give
every animation a full enter **and** exit — nothing pops in or cuts off
mid-motion.

## Rendering

```bash
# Standard MP4 (H.264)
npx remotion render TitleCard out/TitleCard.mp4 --codec=h264 --crf=18

# Transparent video for compositing (alpha channel preserved)
npx remotion render TransparentOverlay out/TransparentOverlay.mov \
  --codec=prores --prores-profile=4444 --pixel-format=yuva444p10le --image-format=png

# PNG sequence
npx remotion render TitleCard out/TitleCard/frame-%04d.png --image-format=png
```

Swap `TitleCard` for any registered composition `id`.

> Note: the transparent-export flag is `--image-format=png` (with a hyphen).

## Tips

- **Title-safe area** — keep text within roughly the center 80% of the
  frame; edges can get cropped depending on where the video ends up.
- **Always animate a full enter and exit** — every starter composition
  ramps in and back out before its last frame, so it never pops or cuts
  mid-animation when placed in a timeline.
- **Trim sound effects** — cut any leading silence from audio files before
  adding them, so the sound lands exactly on the frame you place it at.

## Fonts

`src/font.ts` loads a Google Font (Inter) once via `@remotion/google-fonts`
and exports its `fontFamily` string, used by all four compositions. Swap
`Inter` for any font in the [Remotion font list](https://www.remotion.dev/fonts):

```ts
import {loadFont} from '@remotion/google-fonts/YourFontName';
const {fontFamily} = loadFont('normal', {weights: ['400', '700']});
```

## Sound effects

Add an audio file to `public/`, then play it inside a `<Sequence>` so you
control exactly when it starts:

```tsx
import {Audio, Sequence, staticFile} from 'remotion';

<Sequence from={30}>
  <Audio src={staticFile('pop.mp3')} />
</Sequence>;
```

Trim leading silence from the file itself — starting the `<Sequence>` a few
frames early won't fix a file that already has dead air baked in.
