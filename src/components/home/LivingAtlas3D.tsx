import { useEffect, useRef, useState } from 'react';
import { localizedPath, type Locale } from '../../i18n/config';

interface Props {
  locale: Locale;
}

interface AtlasNode {
  id: string;
  code: string;
  label: string;
  labelMy: string;
  role: string;
  roleMy: string;
  detail: string;
  detailMy: string;
  href: string;
  color: string;
  dotClass: string;
  position: [number, number, number];
}

interface StoryChapter {
  id: string;
  index: string;
  tag: string;
  tagMy: string;
  title: string;
  titleMy: string;
  body: string;
  bodyMy: string;
  ctaLabel: string;
  ctaLabelMy: string;
  ctaHref: string;
  focusNode: string;
  camera: [number, number, number];
  accentHex: string;
}

const ATLAS_NODES: AtlasNode[] = [
  {
    id: 'models',
    code: 'N-01',
    label: 'Foundation Models',
    labelMy: 'အခြေခံ AI မော်ဒယ်များ',
    role: 'Reasoning · Multimodal · Code',
    roleMy: 'စဉ်းစားနိုင်စွမ်း · Multimodal · ကုဒ်',
    detail: 'Compare frontier cloud LLMs and reasoning tiers with transparent pricing and verified capabilities.',
    detailMy: 'Cloud AI မော်ဒယ်များ၏ စွမ်းဆောင်ရည်နှင့် ဈေးနှုန်းများကို ပွင့်လင်းမြင်သာစွာ နှိုင်းယှဉ်လေ့လာပါ။',
    href: '/tools/',
    color: '#38BDF8',
    dotClass: 'atlas-dot-models',
    position: [-2.1, 1.15, 0.4],
  },
  {
    id: 'agents',
    code: 'N-02',
    label: 'Autonomous Agents',
    labelMy: 'AI Agents နှင့် Orchestration',
    role: 'Tool Loops · Guardrails · Human Gates',
    roleMy: 'Tool ချိတ်ဆက်မှု · လုံခြုံရေးကန့်သတ်ချက်',
    detail: 'Architect single-agent and multi-agent pipelines with step budgets, verification gates, and zero runaway loops.',
    detailMy: 'လုံခြုံရေးကန့်သတ်ချက်နှင့် လူကိုယ်တိုင်အတည်ပြုအဆင့်များပါ Agent စနစ်များ တည်ဆောက်ပါ။',
    href: '/agents/',
    color: '#E11D48',
    dotClass: 'atlas-dot-agents',
    position: [2.15, 1.0, 0.55],
  },
  {
    id: 'mcp',
    code: 'N-03',
    label: 'MCP & Tool APIs',
    labelMy: 'MCP နှင့် Tool API ချိတ်ဆက်မှု',
    role: 'Standardized Context Connectors',
    roleMy: 'စံနှုန်းတူ Context ချိတ်ဆက်မှုများ',
    detail: 'Connect AI clients to GitHub, local databases, and internal docs using least-privilege MCP servers.',
    detailMy: 'GitHub၊ ဒေတာဘေ့စ်နှင့် စာရွက်စာတမ်းများကို အနည်းဆုံးခွင့်ပြုချက်ပါ MCP Server များဖြင့် ချိတ်ဆက်ပါ။',
    href: '/agents/#github-mcp',
    color: '#F59E0B',
    dotClass: 'atlas-dot-mcp',
    position: [1.9, -1.2, 0.6],
  },
  {
    id: 'github',
    code: 'N-04',
    label: 'GitHub & Dev Workflows',
    labelMy: 'GitHub နှင့် Developer လုပ်ငန်းစဉ်',
    role: 'PR Triage · Playwright CI · Security',
    roleMy: 'PR စစ်ဆေးခြင်း · CI · လုံခြုံရေး',
    detail: 'Implement repository-safe Copilot workflows, automated E2E QA, and protected release pipelines.',
    detailMy: 'Repository လုံခြုံစိတ်ချရသော Copilot လုပ်ငန်းစဉ်နှင့် အလိုအလျောက် QA CI များ တပ်ဆင်ပါ။',
    href: '/agents/#github-guides',
    color: '#34D399',
    dotClass: 'atlas-dot-github',
    position: [-1.85, -1.25, 0.5],
  },
  {
    id: 'local',
    code: 'N-05',
    label: 'Local Open-Weight ($0)',
    labelMy: 'စက်တွင်းသုံး Open-Weight ($0)',
    role: 'Ollama · SQLite RAG · Offline Privacy',
    roleMy: 'Ollama · Local RAG · အော့ဖ်လိုင်းလုံခြုံမှု',
    detail: 'Run quantized models and local RAG pipelines on your own hardware with zero recurring software spend.',
    detailMy: 'လစဉ်ဆော့ဖ်ဝဲကုန်ကျစရိတ် $0 ဖြင့် မိမိကွန်ပျူတာပေါ်တွင် အော့ဖ်လိုင်း AI နှင့် Local RAG လည်ပတ်ပါ။',
    href: '/pricing/',
    color: '#A78BFA',
    dotClass: 'atlas-dot-local',
    position: [0.0, 2.05, -0.5],
  },
  {
    id: 'learn',
    code: 'N-06',
    label: 'Learning Paths & Labs',
    labelMy: 'သင်ကြားရေးလမ်းကြောင်းနှင့် Labs',
    role: '14 Pathways · 9 Hands-On Labs',
    roleMy: 'လမ်းကြောင်း ၁၄ ခု · လက်တွေ့ Lab ၉ ခု',
    detail: 'Progress from AI fundamentals to multi-agent engineering, RAG, and Cloudflare Pages deployment.',
    detailMy: 'အခြေခံမှစ၍ Multi-Agent၊ RAG နှင့် Production Deploy အထိ လက်တွေ့တည်ဆောက်သင်ယူပါ။',
    href: '/learn/',
    color: '#F8FAFC',
    dotClass: 'atlas-dot-learn',
    position: [0.0, -2.0, -0.45],
  },
];

const CHAPTERS: StoryChapter[] = [
  {
    id: 'discover',
    index: '01',
    tag: 'DISCOVER',
    tagMy: 'စူးစမ်းရှာဖွေပါ',
    title: 'Map the live AI ecosystem with clarity.',
    titleMy: 'AI ဂေဟစနစ်တစ်ခုလုံးကို ရှင်းလင်းစွာ မြင်တွေ့လေ့လာပါ။',
    body: 'Move past hype and scattered link lists. Inspect 30 verified tools across 15 canonical categories with honest strengths, limitations, and primary-source evidence.',
    bodyMy: 'ရှုပ်ထွေးသော ကြော်ငြာများကို ကျော်လွန်ပြီး တရားဝင်အထောက်အထားဖြင့် စိစစ်ထားသော AI ကိရိယာ ၃၀ နှင့် အမျိုးအစား ၁၅ ခုကို စနစ်တကျ လေ့လာပါ။',
    ctaLabel: 'Explore Directory',
    ctaLabelMy: 'AI ကိရိယာများကြည့်ရန်',
    ctaHref: '/tools/',
    focusNode: 'models',
    camera: [0, 0.2, 6.4],
    accentHex: '#38BDF8',
  },
  {
    id: 'connect',
    index: '02',
    tag: 'CONNECT',
    tagMy: 'ချိတ်ဆက်ပါ',
    title: 'Understand how models, agents, and MCP lock together.',
    titleMy: 'မော်ဒယ်၊ Agent နှင့် MCP များ ချိတ်ဆက်အလုပ်လုပ်ပုံကို နားလည်ပါ။',
    body: 'Modern AI value comes from orchestration: structured tool calling, least-privilege MCP servers, and GitHub workflows that respect security boundaries.',
    bodyMy: 'ခေတ်မီ AI စွမ်းအားသည် စနစ်တကျ ချိတ်ဆက်မှုမှ လာပါသည် — Tool Calling၊ အနည်းဆုံးခွင့်ပြုချက်ပါ MCP နှင့် GitHub Workflow များကို လေ့လာပါ။',
    ctaLabel: 'Open Agents & MCP Hub',
    ctaLabelMy: 'Agents & MCP စင်တာသို့',
    ctaHref: '/agents/',
    focusNode: 'agents',
    camera: [2.2, 0.9, 5.4],
    accentHex: '#E11D48',
  },
  {
    id: 'build',
    index: '03',
    tag: 'BUILD',
    tagMy: 'တည်ဆောက်ပါ',
    title: 'Assemble complete stacks — not isolated prompts.',
    titleMy: 'Prompt တစ်ခုချင်းမဟုတ်ဘဲ ပြည့်စုံသော AI Stack များ တည်ဆောက်ပါ။',
    body: 'Use the curated deterministic AI Stack Builder to generate a concrete architecture blueprint with tools, accounts, security guardrails, and step-by-step setup for your exact goal.',
    bodyMy: 'AI Stack Builder ဖြင့် သင့်အခန်းကဏ္ဍနှင့် ရည်မှန်းချက်အလိုက် ကိရိယာ၊ လုံခြုံရေးစည်းမျဉ်းနှင့် အဆင့်ဆင့်တည်ဆောက်ပုံ Blueprint ကို ဖန်တီးပါ။',
    ctaLabel: 'Launch Stack Builder',
    ctaLabelMy: 'Stack Builder ဖွင့်ရန်',
    ctaHref: '/stack-builder/',
    focusNode: 'github',
    camera: [-2.1, -0.7, 5.5],
    accentHex: '#34D399',
  },
  {
    id: 'optimize',
    index: '04',
    tag: 'OPTIMIZE',
    tagMy: 'ကုန်ကျစရိတ်ချွေတာပါ',
    title: 'Compare $0 local, budget API, and pro routes honestly.',
    titleMy: '$0 စက်တွင်းသုံး၊ ချွေတာရေး API နှင့် Pro လမ်းကြောင်းများကို ပွင့်လင်းစွာ နှိုင်းယှဉ်ပါ။',
    body: 'Never confuse consumer subscriptions with API billing. Model your exact monthly tokens, agent runs, and hosting with provider-specific SKU pricing records.',
    bodyMy: 'လစဉ်သုံးအကောင့်နှင့် API ငွေပေးချေမှုကို မရောထွေးစေဘဲ SKU အတိအကျဖြင့် သင့်လစဉ် Token နှင့် Agent ကုန်ကျစရိတ်ကို တွက်ချက်ပါ။',
    ctaLabel: 'Open Budget Calculator',
    ctaLabelMy: 'ကုန်ကျစရိတ်တွက်စက် ဖွင့်ရန်',
    ctaHref: '/pricing/',
    focusNode: 'local',
    camera: [0.3, 1.8, 5.6],
    accentHex: '#F59E0B',
  },
  {
    id: 'master',
    index: '05',
    tag: 'MASTER',
    tagMy: 'ကျွမ်းကျင်အောင်လေ့လာပါ',
    title: 'Follow 14 structured pathways and 9 hands-on labs.',
    titleMy: 'သင်ကြားရေးလမ်းကြောင်း ၁၄ ခုနှင့် လက်တွေ့ Lab ၉ ခုဖြင့် ကျွမ်းကျင်အောင် လေ့ကျင့်ပါ။',
    body: 'Go from AI fundamentals to local RAG, multi-agent pipelines, Playwright QA, and zero-cost Cloudflare Pages deployment in English and Myanmar.',
    bodyMy: 'အခြေခံမှစ၍ Local RAG၊ Multi-Agent နှင့် $0 Cloudflare Pages Deploy အထိ အင်္ဂလိပ်-မြန်မာ နှစ်ဘာသာဖြင့် လက်တွေ့လေ့ကျင့်ပါ။',
    ctaLabel: 'Start Learning Paths',
    ctaLabelMy: 'သင်ကြားရေးလမ်းကြောင်းများ',
    ctaHref: '/learn/',
    focusNode: 'learn',
    camera: [0, -1.2, 6.2],
    accentHex: '#38BDF8',
  },
];

type RenderState = 'loading' | 'webgl' | 'fallback-reduced-motion' | 'fallback-no-webgl';

function probeWebGLSupport(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return false;
    // Immediately release the probe context so we never leak a WebGL context slot
    const loseExt = gl.getExtension('WEBGL_lose_context');
    if (loseExt) {
      loseExt.loseContext();
    }
    return true;
  } catch {
    return false;
  }
}

export default function LivingAtlas3D({ locale }: Props) {
  const isMy = locale === 'my';
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const chapterRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [renderState, setRenderState] = useState<RenderState>('loading');
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [selectedNodeId, setSelectedNodeId] = useState<string>('models');

  const activeChapter = CHAPTERS[activeChapterIdx] ?? CHAPTERS[0];
  const selectedNode = ATLAS_NODES.find((n) => n.id === selectedNodeId) ?? ATLAS_NODES[0];

  const targetCameraRef = useRef<[number, number, number]>(CHAPTERS[0].camera);
  const targetAccentRef = useRef<string>(CHAPTERS[0].accentHex);

  useEffect(() => {
    targetCameraRef.current = activeChapter.camera;
    targetAccentRef.current = activeChapter.accentHex;
    setSelectedNodeId(activeChapter.focusNode);
  }, [activeChapter]);

  // Scroll-driven chapter tracking via IntersectionObserver (zero conflict with Lenis)
  useEffect(() => {
    const els = chapterRefs.current.filter((el): el is HTMLDivElement => el !== null);
    if (els.length === 0 || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute('data-chapter-idx'));
            if (!Number.isNaN(idx)) {
              setActiveChapterIdx(idx);
            }
          }
        }
      },
      { rootMargin: '-32% 0px -45% 0px', threshold: 0.1 }
    );

    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Lazy-loaded Three.js WebGL observatory with hardened resource disposal & zero inline styles
  useEffect(() => {
    let cancelled = false;
    let rafId = 0;
    let cleanupFn: (() => void) | null = null;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setRenderState('fallback-reduced-motion');
      return;
    }

    if (!probeWebGLSupport()) {
      setRenderState('fallback-no-webgl');
      return;
    }

    const host = canvasHostRef.current;
    if (!host) return;

    (async () => {
      const disposables: Array<{ dispose(): void }> = [];
      const track = <T extends { dispose(): void }>(resource: T): T => {
        disposables.push(resource);
        return resource;
      };

      try {
        const THREE = await import('three');
        if (cancelled || !canvasHostRef.current) return;

        const width = host.clientWidth || 560;
        const height = host.clientHeight || 420;
        const isCompact = window.innerWidth < 768;

        let renderer: InstanceType<typeof THREE.WebGLRenderer>;
        try {
          renderer = new THREE.WebGLRenderer({
            antialias: !isCompact,
            alpha: true,
            powerPreference: isCompact ? 'low-power' : 'high-performance',
          });
        } catch {
          if (!cancelled) setRenderState('fallback-no-webgl');
          return;
        }

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
        camera.position.set(0, 0.2, 6.4);

        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isCompact ? 1.25 : 1.75));
        renderer.setSize(width, height, false);
        renderer.domElement.setAttribute('aria-hidden', 'true');
        renderer.domElement.className = 'atlas-webgl-canvas';

        host.replaceChildren(renderer.domElement);

        // Studio Lighting
        const ambientLight = new THREE.AmbientLight(0xcbd5e1, 0.75);
        scene.add(ambientLight);

        const keyLight = new THREE.PointLight(0x38bdf8, 18, 25);
        keyLight.position.set(4, 3.5, 5);
        scene.add(keyLight);

        const rimLight = new THREE.PointLight(0xe11d48, 10, 22);
        rimLight.position.set(-4.5, -2.5, 3);
        scene.add(rimLight);

        const atlasGroup = new THREE.Group();
        scene.add(atlasGroup);

        // 1. Crystalline Core
        const outerCoreGeo = track(new THREE.IcosahedronGeometry(1.18, 1));
        const outerCoreMat = track(
          new THREE.MeshBasicMaterial({
            color: 0x38bdf8,
            wireframe: true,
            transparent: true,
            opacity: 0.34,
          })
        );
        const outerCore = new THREE.Mesh(outerCoreGeo, outerCoreMat);
        atlasGroup.add(outerCore);

        const innerCoreGeo = track(new THREE.OctahedronGeometry(0.72, 0));
        const innerCoreMat = track(
          new THREE.MeshStandardMaterial({
            color: 0x0f172a,
            emissive: 0x0284c7,
            emissiveIntensity: 0.55,
            metalness: 0.85,
            roughness: 0.18,
          })
        );
        const innerCore = new THREE.Mesh(innerCoreGeo, innerCoreMat);
        atlasGroup.add(innerCore);

        // 2. Orbital Telemetry Rings
        const ringGeo1 = track(new THREE.TorusGeometry(2.35, 0.012, 12, 96));
        const ringMat1 = track(
          new THREE.MeshBasicMaterial({
            color: 0x64748b,
            transparent: true,
            opacity: 0.35,
          })
        );
        const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
        ring1.rotation.x = Math.PI * 0.42;
        atlasGroup.add(ring1);

        const ringGeo2 = track(new THREE.TorusGeometry(1.85, 0.01, 12, 80));
        const ringMat2 = track(
          new THREE.MeshBasicMaterial({
            color: 0x38bdf8,
            transparent: true,
            opacity: 0.28,
          })
        );
        const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
        ring2.rotation.y = Math.PI * 0.32;
        ring2.rotation.x = -Math.PI * 0.25;
        atlasGroup.add(ring2);

        // 3. Interactive 3D Ecosystem Nodes & Illuminated Connection Arcs (all tracked for disposal)
        const nodeMeshes: Array<{ mesh: InstanceType<typeof THREE.Mesh>; id: string }> = [];
        const nodeGeo = track(new THREE.SphereGeometry(0.16, 20, 20));
        const haloGeo = track(new THREE.RingGeometry(0.22, 0.25, 32));

        for (const node of ATLAS_NODES) {
          const mat = track(
            new THREE.MeshStandardMaterial({
              color: new THREE.Color(node.color),
              emissive: new THREE.Color(node.color),
              emissiveIntensity: 0.65,
              roughness: 0.25,
              metalness: 0.5,
            })
          );
          const mesh = new THREE.Mesh(nodeGeo, mat);
          mesh.position.set(...node.position);
          mesh.userData = { nodeId: node.id };
          atlasGroup.add(mesh);
          nodeMeshes.push({ mesh, id: node.id });

          const haloMat = track(
            new THREE.MeshBasicMaterial({
              color: new THREE.Color(node.color),
              side: THREE.DoubleSide,
              transparent: true,
              opacity: 0.45,
            })
          );
          const halo = new THREE.Mesh(haloGeo, haloMat);
          halo.position.set(...node.position);
          halo.lookAt(0, 0, 5);
          atlasGroup.add(halo);

          const curve = new THREE.QuadraticBezierCurve3(
            new THREE.Vector3(0, 0, 0),
            new THREE.Vector3(node.position[0] * 0.5, node.position[1] * 0.5 + 0.35, node.position[2] + 0.4),
            new THREE.Vector3(...node.position)
          );
          const lineGeo = track(new THREE.BufferGeometry().setFromPoints(curve.getPoints(24)));
          const lineMat = track(
            new THREE.LineBasicMaterial({
              color: new THREE.Color(node.color),
              transparent: true,
              opacity: 0.35,
            })
          );
          atlasGroup.add(new THREE.Line(lineGeo, lineMat));
        }

        // Cross-node constellation edges (all tracked for disposal)
        const edges: [number, number][] = [
          [0, 1],
          [1, 2],
          [2, 3],
          [3, 0],
          [4, 0],
          [5, 3],
        ];
        const sharedArcMat = track(
          new THREE.LineBasicMaterial({
            color: 0x94a3b8,
            transparent: true,
            opacity: 0.2,
          })
        );
        for (const [aIdx, bIdx] of edges) {
          const a = new THREE.Vector3(...ATLAS_NODES[aIdx].position);
          const b = new THREE.Vector3(...ATLAS_NODES[bIdx].position);
          const mid = a.clone().add(b).multiplyScalar(0.5);
          mid.z += 0.45;
          const arc = new THREE.QuadraticBezierCurve3(a, mid, b);
          const arcGeo = track(new THREE.BufferGeometry().setFromPoints(arc.getPoints(20)));
          atlasGroup.add(new THREE.Line(arcGeo, sharedArcMat));
        }

        // 4. Moving Data Particles
        const particleCount = isCompact ? 110 : 240;
        const positions = new Float32Array(particleCount * 3);
        for (let i = 0; i < particleCount; i++) {
          const radius = 1.55 + Math.random() * 1.9;
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
          positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
          positions[i * 3 + 2] = radius * Math.cos(phi);
        }
        const particleGeo = track(new THREE.BufferGeometry());
        particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const particleMat = track(
          new THREE.PointsMaterial({
            color: 0x38bdf8,
            size: isCompact ? 0.032 : 0.026,
            transparent: true,
            opacity: 0.65,
          })
        );
        const particles = new THREE.Points(particleGeo, particleMat);
        atlasGroup.add(particles);

        // Pointer parallax + raycast selection
        let pointerX = 0;
        let pointerY = 0;
        const raycaster = new THREE.Raycaster();
        const pointerNdc = new THREE.Vector2();

        const onPointerMove = (e: PointerEvent) => {
          const rect = renderer.domElement.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) return;
          pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.7;
          pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.5;
        };

        const onClick = (e: MouseEvent) => {
          const rect = renderer.domElement.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) return;
          pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
          raycaster.setFromCamera(pointerNdc, camera);
          const hits = raycaster.intersectObjects(nodeMeshes.map((n) => n.mesh));
          if (hits.length > 0) {
            const hitId = hits[0].object.userData?.nodeId;
            if (typeof hitId === 'string') {
              setSelectedNodeId(hitId);
            }
          }
        };

        const onResize = () => {
          if (!canvasHostRef.current) return;
          const w = canvasHostRef.current.clientWidth || 560;
          const h = canvasHostRef.current.clientHeight || 420;
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h, false);
        };

        renderer.domElement.addEventListener('pointermove', onPointerMove, { passive: true });
        renderer.domElement.addEventListener('click', onClick);
        window.addEventListener('resize', onResize, { passive: true });

        setRenderState('webgl');

        const startTime = performance.now();
        const targetColor = new THREE.Color();

        const animate = () => {
          if (cancelled) return;
          rafId = window.requestAnimationFrame(animate);
          const elapsed = (performance.now() - startTime) / 1000;

          const [tx, ty, tz] = targetCameraRef.current;
          camera.position.x += (tx + pointerX - camera.position.x) * 0.045;
          camera.position.y += (ty - pointerY - camera.position.y) * 0.045;
          camera.position.z += (tz - camera.position.z) * 0.045;
          camera.lookAt(0, 0, 0);

          targetColor.set(targetAccentRef.current);
          keyLight.color.lerp(targetColor, 0.04);
          innerCoreMat.emissive.lerp(targetColor, 0.04);

          outerCore.rotation.y = elapsed * 0.16;
          outerCore.rotation.x = Math.sin(elapsed * 0.25) * 0.22;
          innerCore.rotation.y = -elapsed * 0.28;
          innerCore.rotation.z = elapsed * 0.12;
          ring1.rotation.z = elapsed * 0.09;
          ring2.rotation.z = -elapsed * 0.12;
          particles.rotation.y = elapsed * 0.045;

          renderer.render(scene, camera);
        };

        animate();

        cleanupFn = () => {
          renderer.domElement.removeEventListener('pointermove', onPointerMove);
          renderer.domElement.removeEventListener('click', onClick);
          window.removeEventListener('resize', onResize);
          for (const res of disposables) {
            res.dispose();
          }
          disposables.length = 0;
          scene.clear();
          renderer.dispose();
          if (typeof renderer.forceContextLoss === 'function') {
            renderer.forceContextLoss();
          }
          if (canvasHostRef.current) {
            canvasHostRef.current.replaceChildren();
          }
        };
      } catch {
        for (const res of disposables) {
          res.dispose();
        }
        if (!cancelled) {
          setRenderState('fallback-no-webgl');
        }
      }
    })();

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      if (cleanupFn) cleanupFn();
    };
  }, []);

  return (
    <section
      id="living-atlas"
      data-atlas-3d-state={renderState}
      data-active-chapter={activeChapter.id}
      aria-label={isMy ? 'Living AI Atlas 3D ဂေဟစနစ်မြေပုံ' : 'The Living AI Atlas 3D Observatory'}
      className="relative border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
    >
      <div className="atlas-observatory-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="atlas-studio-vignette pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Monumental Studio Header + 5 Scroll-Driven Chapters */}
          <div className="lg:col-span-5">
            <div className="border-l-2 border-[var(--accent-primary)] pl-4">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--accent-primary)]">
                {isMy ? 'AI ATLAS // 01–05 ဒစ်ဂျစ်တယ်လေ့လာရေးစခန်း' : 'AI ATLAS // DIGITAL OBSERVATORY'}
              </p>
              <h1
                className={`mt-4 font-bold text-[var(--text-primary)] ${
                  isMy ? 'text-3xl sm:text-4xl lg:text-[2.75rem]' : 'text-4xl tracking-tight sm:text-5xl lg:text-6xl'
                }`}
              >
                {isMy
                  ? 'ဉာဏ်ရည်တု (AI) ဂေဟစနစ်ကို စနစ်တကျ နားလည်တည်ဆောက်ပါ။'
                  : 'Explore the Universe of Artificial Intelligence.'}
              </h1>
              <p className="mt-4 text-sm text-[var(--text-secondary)] sm:text-base">
                {isMy
                  ? 'မော်ဒယ်များ၊ AI Agents၊ MCP ချိတ်ဆက်မှု၊ ပွင့်လင်းသော ဈေးနှုန်းတွက်ချက်မှုနှင့် လက်တွေ့သင်ကြားရေးလမ်းကြောင်းများကို တစ်နေရာတည်းတွင် လေ့လာတည်ဆောက်ပါ။'
                  : 'Discover verified AI tools, understand agents and MCP architectures, model real token budgets, and build production workflows — in English and Myanmar.'}
              </p>
            </div>

            {/* Direct Search Entry */}
            <form
              action={localizedPath('/tools/', locale)}
              method="get"
              className="mt-7 flex flex-col gap-2.5 sm:flex-row"
            >
              <label htmlFor="hero-search" className="sr-only">
                {isMy ? 'AI ကိရိယာများ ရှာဖွေရန်' : 'Search AI tools'}
              </label>
              <input
                id="hero-search"
                name="q"
                type="search"
                placeholder={isMy ? 'ChatGPT, Ollama, coding...' : 'Search ChatGPT, Ollama, agents...'}
                className="min-h-11 flex-1 border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]"
              />
              <button
                type="submit"
                className="min-h-11 shrink-0 bg-[var(--accent-primary)] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-950 hover:opacity-90"
              >
                {isMy ? 'ရှာဖွေရန်' : 'Explore'}
              </button>
            </form>

            {/* 5 Scroll-Driven Narrative Chapters */}
            <div className="mt-10 space-y-6">
              {CHAPTERS.map((chapter, idx) => {
                const isActive = idx === activeChapterIdx;
                return (
                  <div
                    key={chapter.id}
                    ref={(el) => {
                      chapterRefs.current[idx] = el;
                    }}
                    data-chapter-idx={idx}
                    className={`border-l-2 py-4 pl-5 transition-colors ${
                      isActive
                        ? 'border-[var(--accent-primary)] bg-[var(--bg-surface)]/80 pr-4'
                        : 'border-[var(--border-subtle)] opacity-85 hover:opacity-100'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveChapterIdx(idx)}
                      className="flex w-full items-center gap-3 text-left"
                      aria-current={isActive ? 'step' : undefined}
                    >
                      <span className="font-mono text-xs font-bold text-[var(--accent-primary)]">
                        {chapter.index}
                      </span>
                      <span className="font-mono text-xs uppercase tracking-widest text-[var(--text-secondary)]">
                        {isMy ? chapter.tagMy : chapter.tag}
                      </span>
                    </button>
                    <h2 className="mt-2 text-lg font-bold text-[var(--text-primary)] sm:text-xl">
                      {isMy ? chapter.titleMy : chapter.title}
                    </h2>
                    <p className="mt-2 text-sm text-[var(--text-secondary)]">
                      {isMy ? chapter.bodyMy : chapter.body}
                    </p>
                    <a
                      href={localizedPath(chapter.ctaHref, locale)}
                      className="mt-3 inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[var(--accent-primary)] hover:underline"
                    >
                      <span>{isMy ? chapter.ctaLabelMy : chapter.ctaLabel}</span>
                      <span aria-hidden="true">→</span>
                    </a>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Sticky Interactive 3D WebGL Observatory Stage */}
          <div className="lg:sticky lg:top-24 lg:col-span-7">
            <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)]/85">
              {/* Top Telemetry Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-4 py-2.5 font-mono text-[11px] text-[var(--text-secondary)]">
                <span>
                  THE LIVING AI ATLAS · {activeChapter.index}/05{' '}
                  {isMy ? activeChapter.tagMy : activeChapter.tag}
                </span>
                <span className="text-[var(--accent-primary)]">
                  {renderState === 'webgl'
                    ? 'WEBGL 3D LIVE'
                    : renderState === 'fallback-reduced-motion'
                      ? 'STATIC OBSERVATORY (REDUCED MOTION)'
                      : renderState === 'fallback-no-webgl'
                        ? 'STATIC OBSERVATORY (SVG FALLBACK)'
                        : 'INITIALIZING 3D'}
                </span>
              </div>

              {/* 3D Canvas Stage + Integrated Right Chapter Stepper Dots */}
              <div className="relative h-[320px] w-full overflow-hidden sm:h-[420px] lg:h-[460px]">
                <div
                  className="relative h-full w-full"
                  role="img"
                  aria-label={
                    isMy
                      ? 'AI မော်ဒယ်များ၊ Agents နှင့် MCP ချိတ်ဆက်မှုများကို ပြသသော 3D မြေပုံ'
                      : 'Interactive 3D observatory mapping AI models, agents, MCP servers, GitHub workflows, local open-weight runtimes, and learning paths'
                  }
                >
                  <div ref={canvasHostRef} className="absolute inset-0 h-full w-full" />
                  {renderState !== 'webgl' && (
                    <svg viewBox="0 0 640 420" className="h-full w-full" aria-hidden="true">
                      <defs>
                        <radialGradient id="obsGlow" cx="50%" cy="50%" r="50%">
                          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.28" />
                          <stop offset="65%" stopColor="#E11D48" stopOpacity="0.08" />
                          <stop offset="100%" stopColor="#05070C" stopOpacity="0" />
                        </radialGradient>
                      </defs>
                      <rect width="640" height="420" fill="url(#obsGlow)" />
                      <circle cx="320" cy="210" r="145" fill="none" stroke="rgba(148,163,184,0.28)" strokeWidth="1" strokeDasharray="4 6" />
                      <circle cx="320" cy="210" r="92" fill="none" stroke="rgba(56,189,248,0.42)" strokeWidth="1.2" />
                      <polygon points="320,138 382,174 382,246 320,282 258,246 258,174" fill="rgba(56,189,248,0.08)" stroke="#38BDF8" strokeWidth="1.4" />
                      <line x1="320" y1="210" x2="170" y2="120" stroke="#38BDF8" strokeOpacity="0.5" />
                      <line x1="320" y1="210" x2="475" y2="125" stroke="#E11D48" strokeOpacity="0.5" />
                      <line x1="320" y1="210" x2="465" y2="295" stroke="#F59E0B" strokeOpacity="0.5" />
                      <line x1="320" y1="210" x2="175" y2="295" stroke="#34D399" strokeOpacity="0.5" />
                      <circle cx="170" cy="120" r="9" fill="#38BDF8" />
                      <circle cx="475" cy="125" r="9" fill="#E11D48" />
                      <circle cx="465" cy="295" r="9" fill="#F59E0B" />
                      <circle cx="175" cy="295" r="9" fill="#34D399" />
                      <circle cx="320" cy="65" r="8" fill="#A78BFA" />
                      <circle cx="320" cy="355" r="8" fill="#F8FAFC" />
                    </svg>
                  )}
                </div>

                {/* Integrated Vertical Step Dots */}
                <div
                  className="absolute right-3 top-1/2 flex -translate-y-1/2 flex-col gap-2.5 border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/80 px-2 py-2.5 backdrop-blur-sm"
                  role="tablist"
                  aria-label={isMy ? 'ဇာတ်လမ်းအခန်း ရွေးချယ်ရန်' : 'Observatory narrative chapters'}
                >
                  {CHAPTERS.map((ch, i) => (
                    <button
                      key={ch.id}
                      type="button"
                      role="tab"
                      aria-selected={i === activeChapterIdx}
                      aria-label={`${ch.index} ${isMy ? ch.tagMy : ch.tag}`}
                      onClick={() => setActiveChapterIdx(i)}
                      className={`h-2.5 w-2.5 rounded-full transition-transform ${
                        i === activeChapterIdx
                          ? 'scale-125 bg-[var(--accent-primary)]'
                          : 'bg-[var(--text-secondary)]/50 hover:bg-[var(--text-primary)]'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Interactive Node Inspector Bar (CSP-Safe CSS Dots + Keyboard Accessible) */}
              <div className="border-t border-[var(--border-subtle)] p-4 sm:p-5">
                <div className="flex flex-wrap gap-1.5" role="group" aria-label={isMy ? 'AI ဂေဟစနစ် Node များ' : 'Ecosystem nodes'}>
                  {ATLAS_NODES.map((node) => {
                    const active = node.id === selectedNode.id;
                    return (
                      <button
                        key={node.id}
                        type="button"
                        onClick={() => setSelectedNodeId(node.id)}
                        aria-pressed={active}
                        className={`min-h-9 border px-2.5 py-1.5 font-mono text-xs transition-colors ${
                          active
                            ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/15 text-[var(--text-primary)]'
                            : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        <span className={`mr-1.5 inline-block h-2 w-2 rounded-full ${node.dotClass}`} aria-hidden="true" />
                        {isMy ? node.labelMy : node.label}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 flex flex-wrap items-start justify-between gap-4 border-t border-[var(--border-subtle)] pt-4">
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-xs text-[var(--accent-primary)]">
                      {selectedNode.code} // {isMy ? selectedNode.roleMy : selectedNode.role}
                    </p>
                    <h3 className="mt-1 text-base font-bold text-[var(--text-primary)]">
                      {isMy ? selectedNode.labelMy : selectedNode.label}
                    </h3>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">
                      {isMy ? selectedNode.detailMy : selectedNode.detail}
                    </p>
                  </div>
                  <a
                    href={localizedPath(selectedNode.href, locale)}
                    className="min-h-10 shrink-0 border border-[var(--accent-primary)] px-4 py-2 font-mono text-xs font-semibold text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-slate-950"
                  >
                    {isMy ? 'ဖွင့်ကြည့်ရန် →' : 'Inspect →'}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
