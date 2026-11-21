// Create-tab presets: prompt templates applied around the user's text.
// Shared by the app (labels, demo clips) and `generate` (templates by id), so a
// tampered client can't change a template. `{prompt}` is the user's text.
//
// Video presets are the camera-move library (like Higgsfield's camera controls).
// `demo` / `poster` reuse the Vidu / Kling demo clips that the Home feed already
// shows for the matching templates; moves without one show an icon instead.

export type Preset = {
  id: string;
  kind: 'image' | 'video';
  label: string;
  template: string;
  /** Looping example clip of the move (video presets). */
  demo?: string;
  /** Still for the card while the clip loads. */
  poster?: string;
};

const VIDU = 'https://image01.cf.vidu.studio/vidu-maas/Tempmates_material';
const KLING = 'https://v15-kling.klingai.com/kos/s101/nlav112372/kling-op';

export const PRESET_LIST: Preset[] = [
  // ── Image styles ──
  { id: 'none-image', kind: 'image', label: 'None', template: '{prompt}' },
  {
    id: 'cinematic-still',
    kind: 'image',
    label: 'Cinematic',
    template: '{prompt}, cinematic film still, anamorphic lens, soft volumetric light, 35mm grain',
  },
  {
    id: 'product-shot',
    kind: 'image',
    label: 'Product',
    template: '{prompt}, studio product photography, seamless backdrop, softbox lighting, ultra sharp',
  },

  // ── Camera moves ──
  { id: 'none-video', kind: 'video', label: 'None', template: '{prompt}' },
  {
    id: 'dolly-in',
    kind: 'video',
    label: 'Dolly in',
    template: '{prompt}. Slow, smooth dolly-in camera move toward the subject.',
    poster: `${VIDU}/Ecommerce/0324/jingtoutuijin_cover.png`,
    demo: `${VIDU}/Ecommerce/0324/jingtoutuijin_video.mp4`,
  },
  {
    id: 'dolly-out',
    kind: 'video',
    label: 'Dolly out',
    template: '{prompt}. Slow, smooth dolly-out: the camera pulls back from the subject and reveals the surroundings.',
    poster: 'https://scene.vidu.zone/media-asset/090529-KW4i77RsswWTwaGK.png',
    demo: 'https://scene.vidu.zone/media-asset/083206-X8CVaTJzhKctCFey.mp4',
  },
  {
    id: 'crash-zoom',
    kind: 'video',
    label: 'Crash zoom',
    template: '{prompt}. A fast, dramatic crash zoom straight into a close-up of the subject.',
    poster: 'https://scene.vidu.zone/media-asset/090357-bey3vKujMgq6uXre.png',
    demo: 'https://scene.vidu.zone/media-asset/083207-VNDtr1zM9ni8QuES.mp4',
  },
  {
    id: 'dolly-zoom',
    kind: 'video',
    label: 'Dolly zoom',
    template: '{prompt}. Vertigo dolly zoom: the camera moves back while zooming in, so the subject stays the same size and the background stretches.',
    poster: 'https://scene.cf.vidu.studio/media-asset/060921-uDufb31fbsp876qS.png',
    demo: 'https://scene.cf.vidu.studio/media-asset/060931-q3lMQtKDtA2Mk97w.mp4',
  },
  {
    id: 'orbit',
    kind: 'video',
    label: 'Orbit',
    template: '{prompt}. Camera orbits 180 degrees around the subject, steady and smooth.',
    poster: `${VIDU}/Ecommerce/0324/jingtouhuanrao_cover.png`,
    demo: `${VIDU}/Ecommerce/0324/jingtouhuanrao_video.mp4`,
  },
  {
    id: 'orbit-360',
    kind: 'video',
    label: '360° orbit',
    template: '{prompt}. The camera makes a smooth, full 360-degree orbit around the subject.',
    poster: `${VIDU}/Dynamic/360xuanzhuan_cover.png`,
    demo: `${VIDU}/Dynamic/Dynamic/360xuanzhuan_video.mp4`,
  },
  {
    id: 'arc-180',
    kind: 'video',
    label: 'Half arc',
    template: '{prompt}. The camera sweeps in a fast half circle around the subject, from one side to the other.',
    poster: `${VIDU}/Dynamic/180xuanzhuan_cover.png`,
    demo: `${VIDU}/Dynamic/Dynamic/180xuanzhuan_video.mp4`,
  },
  {
    id: 'orbit-dolly',
    kind: 'video',
    label: 'Orbit dolly',
    template: '{prompt}. The camera circles the subject while slowly pushing in closer.',
    poster: `${VIDU}/Ecommerce/orbitdolly_0425/orbitdolly_cover.png`,
    demo: `${VIDU}/Ecommerce/orbitdolly_0425/orbitdolly_video.mp4`,
  },
  {
    id: 'bullet-time',
    kind: 'video',
    label: 'Bullet time',
    template: '{prompt}. Bullet time: the action freezes and the camera orbits around the subject in mid-motion, cinematic slow motion.',
    poster: `${KLING}/effects_cover/bullet_time_lite.png`,
    demo: `${KLING}/effects_video/bullet_time_lite.mp4`,
  },
  {
    id: 'earth-zoom-out',
    kind: 'video',
    label: 'Earth zoom out',
    template: '{prompt}. The camera zooms out continuously from the subject, rising above the city and the clouds until the whole Earth is visible from space.',
    poster: 'https://scene.cf.vidu.studio/media-asset/100904-kE2UjcnVNg1zAXip.png',
    demo: 'https://scene.cf.vidu.studio/media-asset/021251-GH44SEj4C0rmLXzw.mp4',
  },
  {
    id: 'earth-zoom-in',
    kind: 'video',
    label: 'Earth zoom in',
    template: '{prompt}. Starting from space, the camera dives through the clouds and over the city, zooming in all the way to the subject.',
    poster: 'https://scene.cf.vidu.studio/media-asset/105339-U3LN4fc2Mo3VMfep.png',
    demo: 'https://scene.cf.vidu.studio/media-asset/024053-QGs0CZv9JoG6iPzX.mp4',
  },
  {
    id: 'crane-up',
    kind: 'video',
    label: 'Crane up',
    template: '{prompt}. Crane shot: the camera rises smoothly upward and tilts down to look over the subject and the scene.',
  },
  {
    id: 'fpv-drone',
    kind: 'video',
    label: 'FPV drone',
    template: '{prompt}. Fast FPV drone shot that dives and weaves through the scene around the subject, dynamic and immersive.',
  },
  {
    id: 'whip-pan',
    kind: 'video',
    label: 'Whip pan',
    template: '{prompt}. A fast whip pan with motion blur that lands on the subject.',
  },
  {
    id: 'tracking',
    kind: 'video',
    label: 'Tracking',
    template: '{prompt}. Side tracking shot: the camera moves alongside the subject at the same speed.',
  },
  {
    id: 'handheld',
    kind: 'video',
    label: 'Handheld',
    template: '{prompt}. Handheld documentary camera, subtle natural shake.',
  },
  {
    id: 'slow-motion',
    kind: 'video',
    label: 'Slow motion',
    template: '{prompt}. Dramatic slow motion, high frame rate, every detail of the movement visible.',
  },
  {
    id: 'static',
    kind: 'video',
    label: 'Locked off',
    template: '{prompt}. Static locked-off camera on a tripod, no camera movement, only the subject moves.',
  },
];

/** id → preset, for the server. */
export const PRESETS: Record<string, Preset> = Object.fromEntries(PRESET_LIST.map((p) => [p.id, p]));
