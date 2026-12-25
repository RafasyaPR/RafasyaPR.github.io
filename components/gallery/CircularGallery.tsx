"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { CARD_TEX_W, CARD_TEX_H, TITLE_TEX_W, TITLE_TEX_H, parseFontFromUrl, paintPlaceholderCard, paintImageCard, paintTitleCanvas } from "./cardTextures";
import { CARD_VERTEX_SHADER, CARD_FRAGMENT_SHADER } from "./shaders";

export interface CircularGalleryItem {
  image?: string;
  text: string;
  subtitle?: string;
  /** Small heading on the placeholder card. */
  kicker?: string;
  record?: string;
}

export interface CircularGalleryProps {
  items?: CircularGalleryItem[];
  bend?: number;
  textColor?: string;
  borderRadius?: number;
  font?: string;
  fontUrl?: string;
  scrollSpeed?: number;
  scrollEase?: number;
  autoScroll?: number;
  aspectRatio?: number;
  onItemClick?: (item: CircularGalleryItem, index: number) => void;
  className?: string;
  ariaLabel?: string;
  fitImage?: boolean;
}

export default function CircularGallery({
  items,
  ariaLabel = "Certificate circular gallery",
  bend = 3,
  textColor = "#f97316",
  borderRadius = 0.05,
  font,
  fontUrl,
  scrollSpeed = 2,
  scrollEase = 0.05,
  autoScroll = -1.1,
  aspectRatio = CARD_TEX_W / CARD_TEX_H,
  onItemClick,
  className = "",
  fitImage = false,
}: CircularGalleryProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const onItemClickRef = useRef(onItemClick);
  onItemClickRef.current = onItemClick;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const baseItems = items ?? [];
    if (!baseItems.length) return;
    // Repeat (at least twice, at least 8 slots) so the infinite ring never shows gaps
    const copies = Math.max(2, Math.ceil(8 / baseItems.length));
    const ringItems = Array.from({ length: copies }, () => baseItems).flat();

    const parsedFont = parseFontFromUrl(fontUrl);
    const captionFont =
      font ??
      (parsedFont
        ? `${parsedFont.weight} 44px "${parsedFont.family}", "Rajdhani", sans-serif`
        : `700 44px "Rajdhani", sans-serif`);
    const cardTitleFont = parsedFont
      ? `${parsedFont.weight} 46px "${parsedFont.family}", "Rajdhani", sans-serif`
      : `700 46px "Rajdhani", sans-serif`;

    // Inject Google Font stylesheet if provided
    if (fontUrl && !document.querySelector(`link[href="${fontUrl}"]`)) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = fontUrl;
      document.head.appendChild(link);
    }

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const accentColor = new THREE.Color(textColor);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.cursor = "grab";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.z = 12;

    const cardGeo = new THREE.PlaneGeometry(1, 1, 24, 16);
    const titleGeo = new THREE.PlaneGeometry(1, 1, 1, 1);

    // Cache textures per unique base item so duplicated slots share GPU memory
    const cardAssets = baseItems.map((item, idx) => {
      const cardCanvas = document.createElement("canvas");
      cardCanvas.width = CARD_TEX_W;
      cardCanvas.height = CARD_TEX_H;
      paintPlaceholderCard(cardCanvas, item, idx, textColor, cardTitleFont);

      const cardTex = new THREE.CanvasTexture(cardCanvas);
      cardTex.colorSpace = THREE.SRGBColorSpace;
      cardTex.minFilter = THREE.LinearFilter;
      cardTex.magFilter = THREE.LinearFilter;
      cardTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

      const titleCanvas = document.createElement("canvas");
      titleCanvas.width = TITLE_TEX_W;
      titleCanvas.height = TITLE_TEX_H;
      paintTitleCanvas(titleCanvas, item.text, textColor, captionFont);

      const titleTex = new THREE.CanvasTexture(titleCanvas);
      titleTex.colorSpace = THREE.SRGBColorSpace;
      titleTex.minFilter = THREE.LinearFilter;
      titleTex.magFilter = THREE.LinearFilter;

      let loadedImg: HTMLImageElement | null = null;
      if (item.image) {
        const img = new Image();
        if (/^https?:\/\//.test(item.image) && !item.image.startsWith(window.location.origin)) {
          img.crossOrigin = "anonymous";
        }
        img.onload = () => {
          if (disposed) return;
          loadedImg = img;
          if (fitImage) {
            const r = img.naturalWidth / Math.max(1, img.naturalHeight);
            cardCanvas.width = r >= 1 ? 1024 : Math.round(1024 * r);
            cardCanvas.height = r >= 1 ? Math.round(1024 / r) : 1024;
            cardTex.dispose(); // ukuran canvas berubah, texture harus di-upload ulang
          }
          paintImageCard(cardCanvas, img);
          cardTex.needsUpdate = true;
          resize();
        };
        img.src = item.image;
      }

      return {
        item,
        index: idx,
        cardCanvas,
        cardTex,
        titleCanvas,
        titleTex,
        hasLoadedImage: () => Boolean(loadedImg),
      };
    });

    interface CardEntry {
      group: THREE.Group;
      mesh: THREE.Mesh;
      titleMesh: THREE.Mesh;
      material: THREE.ShaderMaterial;
      baseIndex: number;
      item: CircularGalleryItem;
      extra: number;
      hover: number;
    }

    const entries: CardEntry[] = ringItems.map((item, ringIdx) => {
      const baseIndex = ringIdx % baseItems.length;
      const asset = cardAssets[baseIndex];

      const group = new THREE.Group();
      const material = new THREE.ShaderMaterial({
        vertexShader: CARD_VERTEX_SHADER,
        fragmentShader: CARD_FRAGMENT_SHADER,
        uniforms: {
          tMap: { value: asset.cardTex },
          uTime: { value: 0 },
          uSpeed: { value: 0 },
          uPlaneSizes: { value: new THREE.Vector2(aspectRatio, 1) },
          uBorderRadius: { value: borderRadius },
          uHover: { value: 0 },
          uAccent: { value: accentColor },
        },
        transparent: true,
        depthWrite: true,
      });

      const mesh = new THREE.Mesh(cardGeo, material);
      mesh.userData = { ringIdx };

      const titleMat = new THREE.MeshBasicMaterial({
        map: asset.titleTex,
        transparent: true,
        depthWrite: false,
      });
      const titleMesh = new THREE.Mesh(titleGeo, titleMat);

      group.add(mesh);
      group.add(titleMesh);
      scene.add(group);

      return {
        group,
        mesh,
        titleMesh,
        material,
        baseIndex,
        item,
        extra: 0,
        hover: 0,
      };
    });

    // Re-paint captions & placeholder titles once Google Font finishes loading
    let disposed = false;
    if (parsedFont && "fonts" in document) {
      document.fonts
        .load(`${parsedFont.weight} 44px "${parsedFont.family}"`)
        .then(() => {
          if (disposed) return;
          cardAssets.forEach((asset) => {
            paintTitleCanvas(asset.titleCanvas, asset.item.text, textColor, captionFont);
            asset.titleTex.needsUpdate = true;
            if (!asset.hasLoadedImage()) {
              paintPlaceholderCard(asset.cardCanvas, asset.item, asset.index, textColor, cardTitleFont);
              asset.cardTex.needsUpdate = true;
            }
          });
        })
        .catch(() => {
          // Fallback font is already rendered
        });
    }

    let vpW = 16;
    let vpH = 9;
    let planeW = 5.6;
    let planeH = 4.0;
    let stride = 6.8;
    let totalWidth = stride * ringItems.length;
    let centerLift = 0.7;

    function resize() {
      if (!container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();

      const fovRad = THREE.MathUtils.degToRad(camera.fov);
      vpH = 2 * Math.tan(fovRad / 2) * camera.position.z;
      vpW = vpH * camera.aspect;

      // Landscape card sizing — roomy on desktop, cleanly fitted on mobile
      planeH = Math.min(vpH * 0.44, 4.4);
      planeW = planeH * aspectRatio;
      const maxCardW = vpW * 0.74;
      if (planeW > maxCardW) {
        planeW = maxCardW;
        planeH = planeW / aspectRatio;
      }

      const padding = planeW * 0.2;
      stride = planeW + padding;
      totalWidth = stride * entries.length;
      centerLift = vpH * 0.085;

      const titleH = planeH * 0.2;
      const titleW = titleH * (TITLE_TEX_W / TITLE_TEX_H);

      entries.forEach((entry) => {
        const { cardCanvas } = cardAssets[entry.baseIndex];
        const ratio = cardCanvas.width / cardCanvas.height;
        const cardW = Math.min(planeW, planeH * ratio);
        const cardH = cardW / ratio;

        entry.mesh.scale.set(cardW, cardH, 1);
        entry.material.uniforms.uPlaneSizes.value.set(cardW, cardH);
        entry.titleMesh.scale.set(titleW, titleH, 1);
        entry.titleMesh.position.set(0, -cardH * 0.5 - titleH * 0.58, 0.02);
        entry.extra = 0;
      });
    }

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    // Interaction state
    const scroll = { current: 0, target: 0, last: 0 };
    let isDown = false;
    let isHovering = false;
    let dragStartX = 0;
    let scrollStart = 0;
    let totalDragDist = 0;
    let hoveredRingIdx: number | null = null;

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(-10, -10);
    const meshes = entries.map((e) => e.mesh);

    function updatePointer(clientX: number, clientY: number) {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
    }

    function pickCard(): number | null {
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(meshes, false);
      if (hits.length > 0) {
        const idx = hits[0].object.userData?.ringIdx;
        return typeof idx === "number" ? idx : null;
      }
      return null;
    }

    function onPointerDown(e: PointerEvent) {
      isDown = true;
      dragStartX = e.clientX;
      scrollStart = scroll.target;
      totalDragDist = 0;
      renderer.domElement.style.cursor = "grabbing";
      renderer.domElement.setPointerCapture?.(e.pointerId);
    }

    function onPointerMove(e: PointerEvent) {
      updatePointer(e.clientX, e.clientY);
      if (isDown) {
        const dx = e.clientX - dragStartX;
        totalDragDist = Math.max(totalDragDist, Math.abs(dx));
        const pxToWorld = vpW / Math.max(1, container?.clientWidth || 1);
        scroll.target = scrollStart - dx * pxToWorld * 1.15;
        hoveredRingIdx = null;
      } else {
        hoveredRingIdx = pickCard();
        renderer.domElement.style.cursor = hoveredRingIdx !== null ? "pointer" : "grab";
      }
    }

    function onPointerUp(e: PointerEvent) {
      if (!isDown) return;
      isDown = false;
      renderer.domElement.releasePointerCapture?.(e.pointerId);
      // pointercancel = layar sedang di-scroll, bukan di-tap
      if (e.type !== "pointercancel" && totalDragDist < 8) {
        updatePointer(e.clientX, e.clientY);
        const hitIdx = pickCard();
        if (hitIdx !== null) {
          const entry = entries[hitIdx];
          onItemClickRef.current?.(entry.item, entry.baseIndex);
        }
      }
      hoveredRingIdx = pickCard();
      renderer.domElement.style.cursor = hoveredRingIdx !== null ? "pointer" : "grab";
    }

    function onPointerEnter() {
      isHovering = true;
    }

    function onPointerLeave() {
      isHovering = false;
      isDown = false;
      hoveredRingIdx = null;
      renderer.domElement.style.cursor = "grab";
    }

    function onWheel(e: WheelEvent) {
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      // Only hijack horizontal scroll or Shift+wheel to keep vertical page scrolling smooth
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) {
        e.preventDefault();
        scroll.target += Math.sign(delta) * Math.min(Math.abs(delta), 120) * 0.015 * scrollSpeed;
      }
    }

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        scroll.target += stride;
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        scroll.target -= stride;
      }
    }

    const dom = renderer.domElement;
    dom.addEventListener("pointerdown", onPointerDown);
    dom.addEventListener("pointermove", onPointerMove);
    dom.addEventListener("pointerup", onPointerUp);
    dom.addEventListener("pointercancel", onPointerUp);
    dom.addEventListener("pointerenter", onPointerEnter);
    dom.addEventListener("pointerleave", onPointerLeave);
    dom.addEventListener("wheel", onWheel, { passive: false });
    container.addEventListener("keydown", onKeyDown);

    let rafId = 0;
    let prevTime = performance.now();
    let elapsed = 0;

    function animate(now: number) {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - prevTime) / 1000);
      prevTime = now;
      elapsed += dt;

      if (autoScroll !== 0 && !isDown && !isHovering && !reduceMotion) {
        scroll.target += autoScroll * dt;
      }

      scroll.current += (scroll.target - scroll.current) * scrollEase;
      const speed = (scroll.current - scroll.last) / Math.max(0.001, dt);
      scroll.last = scroll.current;

      const halfTotal = totalWidth * 0.5;
      const H = Math.max(1, vpW * 0.5);
      const bendAbs = Math.abs(bend);
      const R = bendAbs > 0.001 ? (H * H + bendAbs * bendAbs) / (2 * bendAbs) : 1;

      entries.forEach((entry, i) => {
        // Wrap smoothly into [-halfTotal, +halfTotal]
        let x = i * stride - scroll.current;
        x = ((((x + halfTotal) % totalWidth) + totalWidth) % totalWidth) - halfTotal;

        let y = bend > 0 ? centerLift : -centerLift;
        let rotZ = 0;
        if (bendAbs > 0.001) {
          const effectiveX = Math.min(Math.abs(x), H);
          const arc = R - Math.sqrt(Math.max(0, R * R - effectiveX * effectiveX));
          if (bend > 0) {
            y = centerLift - arc;
            rotZ = -Math.sign(x) * Math.asin(Math.min(1, effectiveX / R));
          } else {
            y = -centerLift + arc;
            rotZ = Math.sign(x) * Math.asin(Math.min(1, effectiveX / R));
          }
        }

        // Bring hovered card slightly forward
        const isCardHovered = hoveredRingIdx === i;
        entry.hover += ((isCardHovered ? 1 : 0) - entry.hover) * 0.14;

        entry.group.position.set(x, y, entry.hover * 0.45);
        entry.group.rotation.z = rotZ;

        entry.material.uniforms.uTime.value = elapsed;
        entry.material.uniforms.uSpeed.value = reduceMotion ? 0 : speed * 0.35;
        entry.material.uniforms.uHover.value = entry.hover;
      });

      renderer.render(scene, camera);
    }

    // Render only while the gallery is near the viewport
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(rafId);
      if (!entry.isIntersecting) return;
      prevTime = performance.now();
      rafId = requestAnimationFrame(animate);
    }, { rootMargin: "100px" });
    io.observe(container);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      dom.removeEventListener("pointerdown", onPointerDown);
      dom.removeEventListener("pointermove", onPointerMove);
      dom.removeEventListener("pointerup", onPointerUp);
      dom.removeEventListener("pointercancel", onPointerUp);
      dom.removeEventListener("pointerenter", onPointerEnter);
      dom.removeEventListener("pointerleave", onPointerLeave);
      dom.removeEventListener("wheel", onWheel);
      container.removeEventListener("keydown", onKeyDown);

      entries.forEach((e) => {
        e.material.dispose();
        (e.titleMesh.material as THREE.Material).dispose();
      });
      cardAssets.forEach((a) => {
        a.cardTex.dispose();
        a.titleTex.dispose();
      });
      cardGeo.dispose();
      titleGeo.dispose();
      renderer.dispose();
      renderer.forceContextLoss(); // filtering rebuilds the scene; free the WebGL context
      if (dom.parentNode === container) container.removeChild(dom);
    };
  }, [items, bend, textColor, borderRadius, font, fontUrl, scrollSpeed, scrollEase, autoScroll, aspectRatio]);

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      role="region"
      aria-label={ariaLabel}
      className={`w-full h-full relative overflow-hidden select-none touch-pan-y outline-none focus-visible:ring-1 focus-visible:ring-tva-orange ${className}`}
    />
  );
}
