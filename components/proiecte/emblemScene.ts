import { createEmblem, type EmblemKind } from "@/components/three/emblems";
import { fitDistance, type Stage, type StageScene } from "@/components/three/stage";

const WORLD = 10; // world units from the top of the screen to the bottom

// Shared between the page (which tweens it) and the scene (which draws it)
export type EmblemView = {
  slots: (HTMLElement | null)[]; // where each emblem sits on the page
  story: HTMLElement | null; // where it sits beside an open story
  storyScroll: number;
  active: number; // whose story is open, or was last
  // mix: 0 on the page, 1 in the story. box: its last place beside a story
  items: { mix: number; show: number; lean: number; box: Box | null }[];
};

export const createEmblemView = (count: number): EmblemView => ({
  slots: Array<HTMLElement | null>(count).fill(null),
  story: null,
  storyScroll: 0,
  active: 0,
  items: Array.from({ length: count }, () => ({ mix: 0, show: 1, lean: 0, box: null })),
});

type Box = { x: number; y: number; width: number; height: number };

// One canvas the size of the screen; each emblem follows its slot in the document
export function emblemScene(
  { T, scene, camera, renderer, envMap }: Stage,
  view: EmblemView,
  kinds: readonly EmblemKind[],
): StageScene {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.transmissionResolutionScale = 0.75;
  camera.position.z = fitDistance(camera, WORLD, 1);

  const emblems = kinds.map((kind) => createEmblem(T, envMap, kind));
  emblems.forEach((emblem) => scene.add(emblem.root));

  const born = kinds.map(() => -1);
  let storyTurn = 0;
  let width = 1;
  let height = 1;

  return {
    resize: (w, h) => {
      width = w;
      height = h;
      view.items.forEach((item) => (item.box = null));
    },
    frame: (time, delta) => {
      const story = view.story?.getBoundingClientRect();
      storyTurn += (view.storyScroll * 0.0006 - storyTurn) * Math.min(1, delta * 6);
      const unit = WORLD / height;

      emblems.forEach((emblem, i) => {
        const item = view.items[i];
        const slot = view.slots[i]?.getBoundingClientRect();
        if (!slot?.width) {
          emblem.root.visible = false;
          return;
        }
        // One that is leaving keeps its place while the next story takes another side
        if (story && view.active === i) item.box = story;
        const to = item.box ?? slot;
        const mix = item.mix;
        const lerp = (a: number, b: number) => a + (b - a) * mix;
        const box = {
          x: lerp(slot.x + slot.width / 2, to.x + to.width / 2),
          y: lerp(slot.y + slot.height / 2, to.y + to.height / 2),
          width: lerp(slot.width, to.width),
          height: lerp(slot.height, to.height),
        };
        const onScreen = box.y + box.height > 0 && box.y - box.height < height && item.show > 0.001;
        emblem.root.visible = onScreen;
        if (!onScreen) return;

        // Each emblem grows in the first time it comes on screen
        if (born[i] < 0) born[i] = time;
        const age = Math.min(1, (time - born[i]) / 1.1);
        const grown = 1 - (1 - age) ** 3;

        const fit = Math.min(box.width / emblem.width, box.height / emblem.height);
        const scale = fit * unit * (0.6 + 0.4 * grown) * item.show;
        emblem.root.scale.setScalar(Math.max(scale, 0.0001));
        emblem.root.position.set((box.x - width / 2) * unit, (height / 2 - box.y) * unit, 0);

        // Scrolling turns it: by where it is on the page, or how far the story has been read
        const turn = ((height / 2 - box.y) / height) * (1 - mix) * 0.7 + storyTurn * mix;
        emblem.update(time, turn, item.lean);
      });
    },
    dispose: () => emblems.forEach((emblem) => emblem.dispose()),
  };
}
