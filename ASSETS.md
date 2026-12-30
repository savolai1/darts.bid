# Asset provenance / Aineistojen alkuperä

This distribution retains the assets from the supplied v0.16.0 snapshot.

- `public/icons/*.png`: existing project icons. Confirm ownership and distribution rights.
- `public/audio/caller-en.mp3` and metadata: the README describes generated,
  original English score announcements. The four input WAVs are not included
  in this snapshot; `scripts/build-caller.py` describes the assembly.
  Verify the generation terms, any required notices and your ability to provide
  necessary source material before redistribution.
- `public/audio/scores-en.mp3` and metadata: generated using FFmpeg's Flite
  SLT voice, as described in `scripts/build-voice.py`. Check the applicable
  voice/model and tool terms and any required notices.
- npm packages: their own licenses are recorded in package-lock.json and package
  metadata; AGPL-3.0-only does not replace third-party license terms.

The supplied snapshot does not establish a complete chain of title for these
assets. Do not treat this file as proof of distribution rights. Resolve any
uncertainty or replace the affected assets before making the repository public.
