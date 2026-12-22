import gsap from "gsap";
import type * as THREE from "three";
import type { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

import { NARROW } from "@/components/motion/media";

export type Stage = {
  T: typeof THREE;
  RoundedBox: typeof RoundedBoxGeometry;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  envMap: THREE.Texture;
  rim: THREE.DirectionalLight; // tint this to shift the mood
};

export type StageScene = {
  frame?: (time: number, delta: number) => void; // seconds, called before each draw
  resize?: (width: number, height: number) => void;
  dispose?: () => void;
};

type Options = { fov?: number; onUnsupported?: () => void };

// Distance at which an object of this height fills this fraction of the canvas height
export const fitDistance = (camera: THREE.PerspectiveCamera, height: number, fraction: number) =>
  height / fraction / (2 * Math.tan(((camera.fov / 2) * Math.PI) / 180));

// Sets how sharply a scene is drawn. Phones and tablets get a lighter setting.
export function setQuality(renderer: THREE.WebGLRenderer, ratio = 2, refraction = 1) {
  const narrow = matchMedia(NARROW).matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, narrow ? 1.5 : ratio));
  renderer.transmissionResolutionScale = narrow ? 0.5 : refraction;
}

// One glass scene inside `container`: same renderer and lights as the home page, drawn only
// while on screen, fully disposed by the returned function. Nothing loads under reduced
// motion. The canvas is black where empty, so give the container `mix-blend-screen`.
// ScrollTriggers and tweens created synchronously in `setup` are reverted automatically.
export function mountStage(
  container: HTMLElement,
  setup: (stage: Stage) => StageScene,
  { fov = 35, onUnsupported }: Options = {},
) {
  const mm = gsap.matchMedia();

  mm.add("(prefers-reduced-motion: no-preference)", () => {
    let cancelled = false;
    let dispose: (() => void) | null = null;

    (async () => {
      const T = await import("three");
      const { RoomEnvironment } = await import("three/examples/jsm/environments/RoomEnvironment.js");
      const { RoundedBoxGeometry } = await import(
        "three/examples/jsm/geometries/RoundedBoxGeometry.js"
      );
      if (cancelled) return;

      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
      } catch {
        onUnsupported?.();
        return;
      }
      setQuality(renderer);
      renderer.toneMapping = T.ACESFilmicToneMapping;
      renderer.setClearColor(0x000000, 1);
      renderer.domElement.style.cssText = "display:block;width:100%;height:100%";
      container.appendChild(renderer.domElement);

      const scene = new T.Scene();
      const pmrem = new T.PMREMGenerator(renderer);
      const envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      const camera = new T.PerspectiveCamera(fov, 1, 0.1, 100);
      camera.position.z = 8;
      const rim = new T.DirectionalLight(0xa78bfa, 6);
      rim.position.set(-4, 2, -2);
      const key = new T.DirectionalLight(0xffffff, 1.5);
      key.position.set(3, 4, 5);
      scene.add(rim, key);

      let built: StageScene = {};
      const context = gsap.context(() => {
        built = setup({ T, RoundedBox: RoundedBoxGeometry, scene, camera, renderer, envMap, rim });
      });

      const release = () => {
        context.revert();
        built.dispose?.();
        envMap.dispose();
        pmrem.dispose();
        renderer.dispose();
        renderer.forceContextLoss();
        renderer.domElement.remove();
      };
      // Shaders compile off the main thread where the browser can, so the page keeps moving
      await renderer.compileAsync(scene, camera);
      // Released only now: disposing in the middle of a compile would break it
      if (cancelled) return release();

      let size = "";
      let last = gsap.ticker.time;
      const draw = () => {
        const time = gsap.ticker.time;
        built.frame?.(time, Math.min(time - last, 0.1));
        last = time;
        renderer.render(scene, camera);
      };
      const resize = () => {
        const width = container.clientWidth;
        const height = container.clientHeight;
        // Resizing clears the canvas, so only do it when the size really changed
        if (!width || !height || size === `${width}x${height}`) return;
        size = `${width}x${height}`;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        built.resize?.(width, height);
        draw();
      };
      resize();
      const resizer = new ResizeObserver(resize);
      resizer.observe(container);
      const watcher = new IntersectionObserver(([entry]) => {
        gsap.ticker.remove(draw);
        if (entry.isIntersecting) gsap.ticker.add(draw);
      });
      watcher.observe(container);

      dispose = () => {
        watcher.disconnect();
        resizer.disconnect();
        gsap.ticker.remove(draw);
        release();
      };
    })();

    return () => {
      cancelled = true;
      dispose?.();
    };
  });

  return () => mm.revert();
}
