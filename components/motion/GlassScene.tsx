"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import {
  createPyramid,
  PYRAMID_HALF_BASE,
  PYRAMID_HEIGHT,
} from "@/components/three/pyramid";
import { setQuality } from "@/components/three/stage";
import { NARROW } from "./media";

gsap.registerPlugin(ScrollTrigger);

const MAX_OPACITY = 0.8;
const FOV = 35;
const CANVAS_VH = 0.9; // square canvas, cheaper to fill than a full-screen one
const OBJECT_VH = 0.55;
const DEG = Math.PI / 180;
// The two words rest this far either side of their shared angle: 12 degrees apart
const WORD_SKEW = 6;

// One resting pose per service, all in degrees. yaw turns the whole stack, tilt leans it
// toward the viewer, roll tips it sideways. nexus and strategy are quarter-turn multiples
// (every side carries the word), so how far each spins differs from step to step. glass is
// measured from yaw and kept well off 90, so the faces never all line up.
const POSES = [
  { yaw: 0, tilt: 11, roll: 0, glass: 36, spin: 0, nexus: 0, strategy: 0, hue: 0.74 },
  { yaw: 26, tilt: 19, roll: -7, glass: -40, spin: 90, nexus: -180, strategy: 180, hue: 0.6 },
  { yaw: -28, tilt: 6, roll: 6, glass: 45, spin: 270, nexus: 90, strategy: -180, hue: 0.84 },
  { yaw: 14, tilt: 24, roll: 9, glass: -28, spin: 180, nexus: -270, strategy: 90, hue: 0.68 },
];

const poseFor = (i: number) => {
  const p = POSES[i % POSES.length];
  const skew = i % 2 ? -WORD_SKEW : WORD_SKEW;
  return {
    nexus: (p.yaw + p.nexus + skew) * DEG,
    strategy: (p.yaw + p.strategy - skew) * DEG,
    glass: (p.yaw + p.glass + p.spin) * DEG,
    tilt: p.tilt * DEG,
    roll: p.roll * DEG,
    hue: p.hue,
  };
};

export default function GlassScene() {
  const containerRef = useRef<HTMLDivElement>(null);

  // Layout effect, like HomeScenes: triggers are reverted before React removes nodes
  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const mm = gsap.matchMedia();

    const conditions = { motion: "(prefers-reduced-motion: no-preference)", narrow: NARROW };

    // Rebuilt when either condition changes
    mm.add(conditions, (context) => {
      const { motion, narrow } = context.conditions as Record<keyof typeof conditions, boolean>;
      if (!motion) return;

      let cancelled = false;
      let dispose: (() => void) | null = null;

      (async () => {
        const T = await import("three");
        const { RoomEnvironment } = await import(
          "three/examples/jsm/environments/RoomEnvironment.js"
        );
        const { RoundedBoxGeometry } = await import(
          "three/examples/jsm/geometries/RoundedBoxGeometry.js"
        );
        if (cancelled) return;

        const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
        renderer.toneMapping = T.ACESFilmicToneMapping;
        setQuality(renderer, 1.5, 0.75); // the refraction pass, kept affordable
        renderer.setClearColor(0x000000, 1); // black is invisible under screen blending
        container.appendChild(renderer.domElement);
        renderer.domElement.style.cssText = "display:block;width:100%;height:100%";

        const scene = new T.Scene();
        const pmrem = new T.PMREMGenerator(renderer);
        const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

        const camera = new T.PerspectiveCamera(FOV, 1, 0.1, 50);
        // Canvas is a square of CANVAS_VH, and the pyramid fills OBJECT_VH of the viewport height
        const dist =
          PYRAMID_HEIGHT / (OBJECT_VH / CANVAS_VH) / (2 * Math.tan((FOV / 2) * (Math.PI / 180)));
        camera.position.set(0, 0, dist);

        const rim = new T.DirectionalLight(0xffffff, 6);
        rim.position.set(-4, 2, -2);
        const key = new T.DirectionalLight(0xffffff, 1.5);
        key.position.set(3, 4, 5);
        const pyramid = createPyramid(T, envTexture, RoundedBoxGeometry);
        scene.add(rim, key, pyramid.root, pyramid.backdrop);

        // Animated state, written by the scroll triggers and read by render()
        const fx = {
          fadeIn: 0,
          fadeOut: 1,
          scale: 0.8,
          glass: 0,
          nexus: 0,
          strategy: 0,
          slide: 0,
        };
        const pose = poseFor(0);
        const color = new T.Color();

        // How far the canvas moves so the pyramid clears the service text: left beside it,
        // or on narrow screens up above it
        let slideX = 0;
        let slideY = 0;
        const measure = () => {
          if (narrow) {
            const heading = document.querySelector("#servicii h2")?.parentElement;
            if (!heading) return;
            // Halfway between the stuck title and a little below mid screen. clientHeight
            // holds still while a phone's address bar comes and goes.
            const top = parseFloat(getComputedStyle(heading).top) || 0;
            const center =
              (top + heading.offsetHeight + document.documentElement.clientHeight * 0.55) / 2;
            slideY = center - container.offsetTop;
            return;
          }
          const list = document.querySelector("#servicii ol");
          if (!list) return;
          // The glass can rest turned up to 45 degrees, its widest footprint
          const halfBase =
            (PYRAMID_HALF_BASE / PYRAMID_HEIGHT) * OBJECT_VH * window.innerHeight * Math.SQRT2;
          const center = list.getBoundingClientRect().left - halfBase - 24;
          slideX = Math.min(0, center - window.innerWidth / 2);
        };

        let dirty = true;
        let size = "";
        const resize = () => {
          const w = container.clientWidth;
          const h = container.clientHeight;
          measure();
          // Resizing clears the canvas, so only do it when the size really changed
          if (size === `${w}x${h}`) return;
          size = `${w}x${h}`;
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          dirty = true;
        };
        resize();
        window.addEventListener("resize", resize);

        // Redraw on movement, and at about 30fps otherwise to keep the glass rippling
        let last = "";
        let drawnAt = 0;
        const draw = () => {
          pyramid.root.scale.setScalar(fx.scale);
          pyramid.root.rotation.set(pose.tilt, 0, pose.roll);
          pyramid.glass.rotation.y = fx.glass + pose.glass;
          pyramid.nexus.rotation.y = fx.nexus + pose.nexus;
          pyramid.strategy.rotation.y = fx.strategy + pose.strategy;
          color.setHSL(pose.hue, 0.8, 0.7);
          rim.color.copy(color);
          pyramid.setHue(color, pose.hue);
          drawnAt = gsap.ticker.time;
          pyramid.setTime(drawnAt);
          renderer.render(scene, camera);
        };
        const render = () => {
          // Narrow: fainter while it sits behind the manifest text
          const dim = narrow ? 0.55 + 0.45 * fx.slide : 1;
          const opacity = MAX_OPACITY * dim * fx.fadeIn * fx.fadeOut;
          container.style.opacity = String(opacity);
          container.style.transform = `translate(${slideX * fx.slide}px, ${slideY * fx.slide}px)`;
          if (opacity < 0.005) return;
          const state = [
            fx.scale,
            fx.glass + pose.glass,
            fx.nexus + pose.nexus,
            fx.strategy + pose.strategy,
            pose.tilt,
            pose.roll,
            pose.hue,
          ].join();
          if (!dirty && state === last && gsap.ticker.time - drawnAt < 1 / 31) return;
          dirty = false;
          last = state;
          draw();
        };
        // Compile shaders and upload geometry now, so the first fade-in does not stall.
        // Compiling runs off the main thread where the browser can.
        await renderer.compileAsync(scene, camera);
        const release = () => {
          window.removeEventListener("resize", resize);
          pyramid.dispose();
          envTexture.dispose();
          pmrem.dispose();
          renderer.dispose();
          renderer.forceContextLoss();
          renderer.domElement.remove();
        };
        if (cancelled) return release();
        draw();
        gsap.ticker.add(render);

        // Triggers are created after an await, so a context collects them for revert
        const ctx = gsap.context(() => {});
        ctx.add(() => {
          gsap
            .timeline({
              defaults: { ease: "none" },
              scrollTrigger: {
                trigger: "[data-manifest]",
                // Narrow: ScrollTrigger measures a phone's screen without the address bar,
                // taller than the hero, so "top bottom" would already be under way at the top
                start: narrow ? "top 75%" : "top bottom",
                end: narrow ? "top 35%" : "top 50%",
                scrub: true,
              },
            })
            .to(fx, { fadeIn: 1, scale: 1 }, 0);

          // Calm turns, settled while still centred, before the slide begins. With these
          // ratios the glass is well off the words whenever the two words line up.
          gsap.to(fx, {
            glass: Math.PI * 1.5,
            nexus: -Math.PI / 2,
            strategy: Math.PI / 2,
            ease: "sine.inOut",
            scrollTrigger: {
              trigger: "[data-manifest]",
              start: "top bottom",
              end: "bottom 75%",
              scrub: 0.8,
            },
          });

          gsap.to(fx, {
            slide: 1,
            ease: "power2.inOut",
            scrollTrigger: {
              trigger: "#servicii",
              start: "top 70%",
              end: "top top",
              scrub: 0.8,
            },
          });

          gsap.utils.toArray<HTMLElement>("[data-service]").forEach((service, i) => {
            ScrollTrigger.create({
              trigger: service,
              start: "top center",
              end: "bottom center",
              onToggle: (self) => {
                if (!self.isActive) return;
                // Ease in from rest, but do not stall a step that interrupts a moving one
                const ease = gsap.isTweening(pose) ? "power2.out" : "power2.inOut";
                gsap.to(pose, { ...poseFor(i), duration: 1.4, ease, overwrite: true });
              },
            });
          });

          gsap.to(fx, {
            fadeOut: 0,
            ease: "none",
            scrollTrigger: {
              trigger: "#proiecte",
              start: "top bottom",
              end: "top 70%",
              scrub: true,
            },
          });
        });
        ScrollTrigger.refresh();

        dispose = () => {
          ctx.revert();
          gsap.ticker.remove(render);
          release();
        };
      })();

      return () => {
        cancelled = true;
        dispose?.();
        container.style.opacity = "0";
        container.style.transform = "";
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed top-1/2 left-1/2 -z-10 size-[90vh] -translate-x-1/2 -translate-y-1/2 opacity-0 mix-blend-screen max-lg:top-[50lvh] max-lg:size-[min(50lvh,110vw)]"
    />
  );
}
