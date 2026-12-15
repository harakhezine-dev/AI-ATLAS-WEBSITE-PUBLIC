import { useEffect, useMemo, useRef, useState } from 'react';
import type { AITool, Category } from '../../lib/types';
import { localizedPath, type Locale } from '../../i18n/config';
import { MY_CATEGORIES } from '../../i18n/content-my';

interface Props {
  tools: AITool[];
  categories: Category[];
  locale: Locale;
}

const PRICE_COLOURS: Record<string, number> = {
  Free: 0x5ccb93,
  'Open Source': 0x5ccb93,
  Freemium: 0xd49b54,
  Paid: 0xff7a4d,
  Enterprise: 0x9c91b4,
};

function getCategoryLabel(category: Category, locale: Locale): string {
  return locale === 'my' && MY_CATEGORIES[category.id]
    ? MY_CATEGORIES[category.id].name
    : category.name;
}

export default function CatalogueAtlas({ tools, categories, locale }: Props) {
  const isMy = locale === 'my';
  const [show3D, setShow3D] = useState(false);
  const [motionPreferenceReduced, setMotionPreferenceReduced] = useState(false);
  const [sceneStatus, setSceneStatus] = useState<'idle' | 'loading' | 'ready' | 'unavailable'>('idle');
  const [selectedSlug, setSelectedSlug] = useState('');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => {
      setMotionPreferenceReduced(preference.matches);
      if (preference.matches) setShow3D(false);
    };
    updatePreference();
    preference.addEventListener('change', updatePreference);
    return () => preference.removeEventListener('change', updatePreference);
  }, []);

  const groups = useMemo(
    () => categories.map((category) => ({
      category,
      tools: tools.filter((tool) => tool.category === category.id),
    })),
    [categories, tools]
  );
  const selectedTool = tools.find((tool) => tool.slug === selectedSlug);

  useEffect(() => {
    if (!show3D || motionPreferenceReduced) return;
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;

    let disposed = false;
    let visible = true;
    let three: typeof import('three') | null = null;
    let renderer: import('three').WebGLRenderer | null = null;
    let scene: import('three').Scene | null = null;
    let camera: import('three').PerspectiveCamera | null = null;
    let contentGroup: import('three').Group | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let intersectionObserver: IntersectionObserver | null = null;
    let animationFrame = 0;
    let lastFrameAt = 0;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const toolMeshes: import('three').Mesh[] = [];
    let drag: { x: number; y: number; moved: boolean } | null = null;

    const render = () => {
      if (!disposed && visible && !document.hidden && renderer && scene && camera) {
        renderer.render(scene, camera);
      }
    };

    const stopAnimation = () => {
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
      lastFrameAt = 0;
    };

    const animate = (time: number) => {
      if (disposed || !visible || document.hidden || prefersReducedMotion.matches) {
        stopAnimation();
        return;
      }
      if (lastFrameAt && contentGroup) {
        const elapsed = Math.min(32, time - lastFrameAt);
        contentGroup.rotation.y += elapsed * 0.000035;
      }
      lastFrameAt = time;
      render();
      animationFrame = window.requestAnimationFrame(animate);
    };

    const startAnimation = () => {
      if (!prefersReducedMotion.matches && !animationFrame && visible && !document.hidden) {
        animationFrame = window.requestAnimationFrame(animate);
      }
    };

    const onMotionPreferenceChange = () => {
      if (prefersReducedMotion.matches) {
        stopAnimation();
        render();
      } else {
        startAnimation();
      }
    };

    const resize = () => {
      if (!renderer || !camera) return;
      const width = Math.max(1, host.clientWidth);
      const height = Math.max(1, host.clientHeight);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      render();
    };

    const selectPoint = (event: PointerEvent) => {
      if (!three || !camera || toolMeshes.length === 0) return;
      const bounds = canvas.getBoundingClientRect();
      const pointer = new three.Vector2(
        ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
        -(((event.clientY - bounds.top) / bounds.height) * 2 - 1)
      );
      const raycaster = new three.Raycaster();
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(toolMeshes, false)[0];
      const slug = hit?.object.userData.toolSlug;
      if (typeof slug === 'string') setSelectedSlug(slug);
    };

    const onPointerDown = (event: PointerEvent) => {
      drag = { x: event.clientX, y: event.clientY, moved: false };
      try { canvas.setPointerCapture(event.pointerId); } catch { /* Pointer capture is optional. */ }
    };
    const onPointerMove = (event: PointerEvent) => {
      if (!drag || !contentGroup) return;
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
      if (drag.moved) {
        contentGroup.rotation.y += dx * 0.006;
        contentGroup.rotation.x = Math.max(-0.55, Math.min(0.55, contentGroup.rotation.x + dy * 0.003));
        render();
      }
      drag.x = event.clientX;
      drag.y = event.clientY;
    };
    const onPointerUp = (event: PointerEvent) => {
      if (drag && !drag.moved) selectPoint(event);
      drag = null;
    };
    const onContextLost = (event: Event) => {
      event.preventDefault();
      setSceneStatus('unavailable');
    };
    const onVisibility = () => {
      if (document.hidden) stopAnimation();
      else startAnimation();
      render();
    };

    const initialise = async () => {
      setSceneStatus('loading');
      try {
        const THREE = await import('three');
        three = THREE;
        if (disposed) return;

        renderer = new THREE.WebGLRenderer({
          canvas,
          antialias: true,
          alpha: true,
          powerPreference: 'low-power',
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        renderer.setClearColor(0x000000, 0);

        scene = new THREE.Scene();
        camera = new THREE.PerspectiveCamera(38, 1, 0.1, 60);
        camera.position.set(8.5, 7.2, 11.5);
        camera.lookAt(0, 0, 0);
        contentGroup = new THREE.Group();
        scene.add(contentGroup);
        scene.add(new THREE.AmbientLight(0xffffff, 1.6));
        const keyLight = new THREE.DirectionalLight(0xffffff, 1.2);
        keyLight.position.set(4, 8, 6);
        scene.add(keyLight);

        const grid = new THREE.GridHelper(18, 18, 0x847b6c, 0x4c4b48);
        grid.material = new THREE.LineBasicMaterial({ color: 0x817969, transparent: true, opacity: 0.24 });
        contentGroup.add(grid);

        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(5.2, 0.012, 4, 120),
          new THREE.MeshBasicMaterial({ color: 0xb5a58c, transparent: true, opacity: 0.42 })
        );
        ring.rotation.x = Math.PI / 2;
        ring.position.y = -0.16;
        contentGroup.add(ring);

        const pointGeometry = new THREE.SphereGeometry(0.105, 14, 10);
        groups.forEach((entry, groupIndex) => {
          const angle = (Math.PI * 2 * groupIndex) / Math.max(groups.length, 1) - Math.PI / 2;
          const radius = 4.25;
          const x = Math.cos(angle) * radius;
          const z = Math.sin(angle) * radius;
          const clusterRadius = 0.26 + Math.sqrt(entry.tools.length) * 0.075;
          const cluster = new THREE.Mesh(
            new THREE.SphereGeometry(clusterRadius, 18, 12),
            new THREE.MeshBasicMaterial({ color: 0x9e907d, wireframe: true, transparent: true, opacity: 0.25 })
          );
          cluster.position.set(x, 0, z);
          contentGroup?.add(cluster);

          entry.tools.forEach((tool, toolIndex) => {
            const offset = (toolIndex - (entry.tools.length - 1) / 2) * 0.3;
            const point = new THREE.Mesh(
              pointGeometry,
              new THREE.MeshStandardMaterial({
                color: PRICE_COLOURS[tool.pricingTier] ?? 0x9a9ea6,
                roughness: 0.55,
                metalness: 0.08,
              })
            );
            point.position.set(x + Math.cos(angle) * offset, 0.12 + toolIndex * 0.12, z + Math.sin(angle) * offset);
            point.userData.toolSlug = tool.slug;
            contentGroup?.add(point);
            toolMeshes.push(point);
          });
        });

        resize();
        canvas.addEventListener('pointerdown', onPointerDown);
        canvas.addEventListener('pointermove', onPointerMove);
        canvas.addEventListener('pointerup', onPointerUp);
        canvas.addEventListener('pointercancel', onPointerUp);
        canvas.addEventListener('webglcontextlost', onContextLost, false);
        document.addEventListener('visibilitychange', onVisibility);
        prefersReducedMotion.addEventListener('change', onMotionPreferenceChange);
        window.addEventListener('resize', resize);
        if (typeof ResizeObserver !== 'undefined') {
          resizeObserver = new ResizeObserver(resize);
          resizeObserver.observe(host);
        }
        if ('IntersectionObserver' in window) {
          intersectionObserver = new IntersectionObserver((entries) => {
            visible = Boolean(entries[0]?.isIntersecting);
            if (visible) startAnimation();
            else stopAnimation();
            render();
          });
          intersectionObserver.observe(host);
        }
        setSceneStatus('ready');
        startAnimation();
        render();
      } catch {
        if (!disposed) setSceneStatus('unavailable');
      }
    };

    void initialise();
    return () => {
      disposed = true;
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      stopAnimation();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
      prefersReducedMotion.removeEventListener('change', onMotionPreferenceChange);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      if (contentGroup) {
        contentGroup.traverse((object) => {
          const mesh = object as import('three').Mesh;
          if (mesh.geometry) mesh.geometry.dispose();
          const material = mesh.material;
          if (Array.isArray(material)) material.forEach((item) => item.dispose());
          else if (material) material.dispose();
        });
      }
      renderer?.dispose();
      renderer?.forceContextLoss();
    };
  }, [show3D, groups, motionPreferenceReduced]);

  return (
    <section className="mt-5" aria-labelledby="catalogue-atlas-heading" data-testid="catalogue-atlas">
      <div className="flex flex-wrap items-center justify-between gap-3 border-y border-[var(--border-subtle)] py-3">
        <div>
          <h3 id="catalogue-atlas-heading" className="font-semibold text-[var(--text-primary)]">
            {isMy ? 'ကိရိယာများကို အမျိုးအစားအလိုက် ကြည့်ရှုရန်' : 'Browse the catalogue by category'}
          </h3>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            {isMy ? 'ကဏ္ဍတစ်ခုချင်းစီတွင် ပါဝင်သည့် ကိရိယာများကို တိုက်ရိုက်ဖွင့်နိုင်သည်။' : 'Each cluster is derived from the tools assigned to that category.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShow3D((current) => !current)}
          aria-expanded={show3D}
          disabled={motionPreferenceReduced}
          className="min-h-11 border border-[var(--accent-primary)] px-4 py-2 text-sm font-semibold text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-contrast)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {motionPreferenceReduced
            ? (isMy ? 'လှုပ်ရှားမှုလျှော့ချထားသဖြင့် 2D မြင်ကွင်းကို အသုံးပြုနေသည်' : '2D view active for reduced motion')
            : show3D
              ? (isMy ? '3D မြင်ကွင်းကို ပိတ်ရန်' : 'Close 3D view')
              : (isMy ? '3D မြင်ကွင်းကို ဖွင့်ရန်' : 'Explore in 3D')}
        </button>
      </div>

      {show3D && (
        <div className="mt-4">
          <div className="atlas-3d-viewport">
            <canvas ref={canvasRef} className="atlas-3d-canvas" aria-hidden="true" />
            {sceneStatus === 'loading' && <p className="absolute left-4 top-4 text-xs text-[var(--text-secondary)]">{isMy ? '3D မြင်ကွင်းကို ဖွင့်နေသည်…' : 'Loading the 3D atlas…'}</p>}
            {sceneStatus === 'unavailable' && <p className="absolute left-4 top-4 right-4 text-xs text-[var(--text-secondary)]">{isMy ? 'ဤစက်တွင် 3D မရနိုင်ပါ။ အောက်ပါကိရိယာစာရင်းကို ဆက်လက်အသုံးပြုနိုင်ပါသည်။' : '3D is unavailable on this device. The catalogue list below remains fully usable.'}</p>}
            {sceneStatus === 'ready' && <p className="absolute left-4 bottom-3 text-xs text-[var(--text-secondary)]">{isMy ? 'မြင်ကွင်းကို ဆွဲလှည့်ပါ။ အမှတ်တစ်ခုကို နှိပ်၍ ကိရိယာရွေးပါ။' : 'Drag to rotate. Select a point to inspect a tool.'}</p>}
          </div>
          {selectedTool && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] py-3" aria-live="polite">
              <div>
                <p className="font-semibold">{selectedTool.name}</p>
                <p className="text-xs text-[var(--text-secondary)]">{selectedTool.developer} · {selectedTool.pricingTier}</p>
              </div>
              <a href={localizedPath('/tools/' + selectedTool.slug + '/', locale)} className="text-sm font-semibold text-[var(--accent-primary)]">
                {isMy ? 'အသေးစိတ်ကြည့်ရန်' : 'View tool details'} →
              </a>
            </div>
          )}
          <div className="mt-3 flex flex-wrap gap-4 text-xs text-[var(--text-secondary)]" aria-label={isMy ? 'ဈေးနှုန်းအမျိုးအစား legend' : 'Pricing model legend'}>
            <span><i className="atlas-legend-dot atlas-legend-open" />{isMy ? 'အခမဲ့ / Open Source' : 'Free / Open Source'}</span>
            <span><i className="atlas-legend-dot atlas-legend-freemium" />Freemium</span>
            <span><i className="atlas-legend-dot atlas-legend-paid" />{isMy ? 'အခပေး' : 'Paid'}</span>
            <span><i className="atlas-legend-dot atlas-legend-enterprise" />Enterprise</span>
          </div>
        </div>
      )}

      <div className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
        {groups.map(({ category, tools: categoryTools }) => (
          <details className="atlas-atlas-cluster" key={category.id}>
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2">
              <span className="font-semibold text-[var(--text-primary)]">{getCategoryLabel(category, locale)}</span>
              <span className="flex items-center gap-2">
                <span className="font-mono text-xs text-[var(--text-secondary)]">{categoryTools.length}</span>
                <span aria-hidden="true" className="text-xs text-[var(--accent-primary)]">+</span>
              </span>
            </summary>
            <ul className="mt-2 space-y-2 border-t border-[var(--border-subtle)] pt-2">
              {categoryTools.map((tool) => (
                <li key={tool.slug} className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1 text-sm">
                  <a href={localizedPath('/tools/' + tool.slug + '/', locale)}>{tool.name}</a>
                  <span className={tool.verificationStatus === 'Verified Official' ? 'atlas-status-verified text-[11px]' : 'atlas-status-pending text-[11px]'}>
                    {tool.verificationStatus === 'Verified Official'
                      ? (isMy ? 'အတည်ပြုပြီး' : 'Verified')
                      : (isMy ? 'စစ်ဆေးရန်ကျန်' : 'Pending')}
                  </span>
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
      <p className="mt-4 text-xs leading-relaxed text-[var(--text-secondary)]">
        {isMy
          ? '3D တွင် အမှတ်အရောင်သည် ဈေးနှုန်းပုံစံကို ကိုယ်စားပြုသည်။ မြေပုံဖွဲ့စည်းပုံသည် အမျိုးအစားအလိုက် ရှာဖွေရန်ဖြစ်ပြီး အရည်အသွေးအဆင့်သတ်မှတ်ချက် မဟုတ်ပါ။'
          : 'Point colour represents pricing model. Cluster placement reflects catalogue categories, not product quality or ranking. The list remains the accessible way to open every tool.'}
      </p>
    </section>
  );
}
