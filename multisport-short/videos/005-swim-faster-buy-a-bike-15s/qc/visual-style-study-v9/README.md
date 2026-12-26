{
  "title": "Multisport painted scenery comparison",
  "preset": "render/painted-style.js, painted-scenery-study-v1",
  "ordering": "Comparison stills place the current render on the left and painted scenery on the right.",
  "views": [
    {
      "shot": "S1",
      "frame": 23
    },
    {
      "shot": "S2",
      "frame": 76
    }
  ],
  "motion": "The two S2 clips use the same shot list, camera path, athlete animation, lighting and framing. The painted version adds venue texture and bump maps, contour shells, and far-town window details.",
  "motionSamples": {
    "file": "motion-samples-S2.png",
    "frames": [
      0,
      32,
      65
    ],
    "ordering": "Each row shows current on the left and painted on the right."
  },
  "defaultBuildCheck": {
    "style": "painted",
    "meshes": 21,
    "preset": "painted-scenery-study-v1"
  },
  "existingMotionChecks": "Video 005 motion-check-v2 remains the source for swim, camera and contact measurements. This style pass changes neither character geometry nor animation.",
  "limitations": [
    "Water and transparent materials are excluded from the painted treatment.",
    "Surface patterns are applied by venue batch category.",
    "Scenery outlines use expanded geometry shells, so the moving clip is needed to judge line stability."
  ],
  "versions": [
    {
      "variant": "current",
      "name": "current",
      "report": {
        "meshes": 0,
        "preset": "current"
      },
      "shot": "S2",
      "startFrame": 46,
      "endFrame": 111,
      "frames": 66,
      "fps": 24,
      "clip": "current-S2-camera-track.mp4"
    },
    {
      "variant": "painted",
      "name": "painted",
      "report": {
        "meshes": 21,
        "preset": "painted-scenery-study-v1"
      },
      "shot": "S2",
      "startFrame": 46,
      "endFrame": 111,
      "frames": 66,
      "fps": 24,
      "clip": "painted-S2-camera-track.mp4"
    }
  ]
}
