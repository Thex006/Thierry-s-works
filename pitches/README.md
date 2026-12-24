# Pitch demos

Unofficial website concepts by Kitebright Studio, one folder per company. Each is its own static Next.js site and its own Vercel project with Root Directory `pitches/<folder>`.

| Folder | Port | Idea |
|---|---|---|
| `lacy-gallery` | 3011 | Fly through the gallery's real antique frames, then try your own picture in one |
| `blackheath-locksmiths` | 3012 | A working pin tumbler lock, opened up |

Every demo must: say it is unofficial, send `X-Robots-Tag: noindex` (see `vercel.json`), use only facts from public sources, have a 3D/2D switch that drops to 2D on slow devices, and look clearly different from the others.

`lib/mode.tsx`, `components/Pace.tsx` and `components/Motion.tsx` are the shared parts to copy into a new demo. `Pace.tsx` prepares shaders and textures before the first frame, lowers the resolution on slow graphics cards, and asks for 2D last. Aim for 60fps on an Intel UHD 620 laptop.

Run one: `cd pitches/<folder> && npm install && npm run build && npm start`
