/* ==========================================
   PIEDRA DE AGUA - CORE UTILITIES & ANIMATIONS (2026)
   ========================================== */

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initHeader();
  initCasaAngelinaControls();
  initFooterScheduleTabs();
  initOreluneInteractions();
  initCartBadgeSync();
  initActiveDrawerLink();
  initBackgroundCanvas();
  initMobileMenu();

  // 1. LENIS SMOOTH SCROLL CON INERCIA PESADA (CASANGELINA.COM)
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (typeof Lenis !== 'undefined' && !prefersReducedMotion) {
    const lenis = new Lenis({
      lerp: 0.048,
      duration: 1.6,
      smoothWheel: true,
      wheelMultiplier: 0.85,
      touchMultiplier: 1.5
    });
    window.__caLenis = lenis;

    if (typeof ScrollTrigger !== 'undefined') {
      lenis.on('scroll', ScrollTrigger.update);
    }

    if (typeof gsap !== 'undefined') {
      gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    } else {
      function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }

    // Smooth scroll for in-page anchors (hero cue & floating anchor)
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const targetId = anchor.getAttribute('href');
        if (!targetId || targetId === '#') return;
        const targetEl = document.querySelector(targetId);
        if (!targetEl) return;
        e.preventDefault();
        lenis.scrollTo(targetEl, { duration: 1.4 });
      });
    });
  }

  initScrollAnimations();
});

/* ==========================================
   1. THEME SWITCHER (DARK / LIGHT MODE)
   ========================================== */
function initTheme() {
  const toggleBtn = document.getElementById('theme-toggle');
  if (!toggleBtn) return;

  const currentTheme = localStorage.getItem('theme') || 'light';
  document.documentElement.setAttribute('data-theme', currentTheme);
  updateThemeIcon(toggleBtn, currentTheme);

  toggleBtn.addEventListener('click', (e) => {
    document.body.classList.add('theme-transitioning');

    const clickedOpt = e.target.closest('[data-theme-opt]');
    const current = document.documentElement.getAttribute('data-theme');
    const nextTheme = clickedOpt
      ? clickedOpt.getAttribute('data-theme-opt')
      : (current === 'light' ? 'dark' : 'light');

    if (nextTheme !== current) {
      document.documentElement.setAttribute('data-theme', nextTheme);
      localStorage.setItem('theme', nextTheme);
      updateThemeIcon(toggleBtn, nextTheme);
    }

    setTimeout(() => {
      document.body.classList.remove('theme-transitioning');
    }, 850);
  });
}

function updateThemeIcon(btn, theme) {
  const icon = btn.querySelector('i');
  if (icon) {
    if (theme === 'light') {
      icon.className = 'ph-bold ph-moon';
      btn.setAttribute('aria-label', 'Cambiar a modo oscuro');
    } else {
      icon.className = 'ph-bold ph-sun';
      btn.setAttribute('aria-label', 'Cambiar a modo claro');
    }
  }

  const darkOpt = btn.querySelector('[data-theme-opt="dark"]');
  const lightOpt = btn.querySelector('[data-theme-opt="light"]');
  if (darkOpt && lightOpt) {
    darkOpt.classList.toggle('is-active', theme === 'dark');
    lightOpt.classList.toggle('is-active', theme === 'light');
  }
}

/* ==========================================
   2. FIXED HEADER (SCROLLED STATE - CASA ANGELINA)
   ========================================== */
function initHeader() {
  const caNav = document.querySelector('header.ca-nav');
  if (caNav) {
    function updateCaNavState() {
      caNav.classList.toggle('scrolled', window.scrollY > 60);
    }
    window.addEventListener('scroll', updateCaNavState, { passive: true });
    window.addEventListener('resize', updateCaNavState, { passive: true });
    updateCaNavState();
  }

  const header = document.querySelector('header.header-nav');
  if (!header) return;

  const scrollThreshold = 60;

  function updateHeaderState() {
    if (window.scrollY > scrollThreshold) {
      header.classList.add('scrolled');
      header.classList.add('shrink');
    } else {
      header.classList.remove('scrolled');
      header.classList.remove('shrink');
    }
  }

  window.addEventListener('scroll', updateHeaderState, { passive: true });
  updateHeaderState();
}

/* ==========================================
   2B. CASA ANGELINA DRAWER & AMBIENT HERO CONTROLS
   ========================================== */
function initCasaAngelinaControls() {
  const nav = document.querySelector('header.ca-nav');
  const trigger = document.getElementById('ca-menu-trigger');
  const drawer = document.getElementById('ca-drawer');
  const previewImg = document.getElementById('ca-drawer-preview');

  if (trigger && drawer) {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const setDrawerOpen = (open) => {
      drawer.classList.toggle('is-open', open);
      drawer.setAttribute('aria-hidden', String(!open));
      trigger.classList.toggle('is-open', open);
      trigger.setAttribute('aria-expanded', String(open));
      if (nav) nav.classList.toggle('drawer-open', open);
      document.body.style.overflow = open ? 'hidden' : '';
      if (window.__caLenis) {
        if (open) window.__caLenis.stop();
        else window.__caLenis.start();
      }

      // 6. MENÚ FULL-SCREEN CON REVELADO DE ENLACES ESCALONADO (#ca-drawer)
      if (open && typeof gsap !== 'undefined' && !prefersReducedMotion) {
        const drawerLinks = drawer.querySelectorAll('.ca-drawer-link');
        gsap.fromTo(
          drawerLinks,
          { y: 35, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            stagger: 0.045,
            duration: 0.75,
            delay: 0.18,
            ease: 'power3.out',
            overwrite: 'auto',
            clearProps: 'transform'
          }
        );
      }
    };

    trigger.addEventListener('click', () => {
      setDrawerOpen(!drawer.classList.contains('is-open'));
    });

    const closeBtn = drawer.querySelector('.ca-drawer-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        setDrawerOpen(false);
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        setDrawerOpen(false);
      }
    });

    drawer.querySelectorAll('.ca-drawer-link[data-preview]').forEach((link) => {
      const swapPreview = () => {
        if (!previewImg) return;
        const nextSrc = link.getAttribute('data-preview');
        if (!nextSrc || previewImg.getAttribute('src') === nextSrc) return;
        previewImg.classList.add('is-swapping');
        window.setTimeout(() => {
          previewImg.setAttribute('src', nextSrc);
          previewImg.classList.remove('is-swapping');
        }, 140);
      };
      link.addEventListener('mouseenter', swapPreview);
      link.addEventListener('focus', swapPreview);
    });
  }

  // Hero ambient motion pause / resume control
  const ambientBtn = document.getElementById('ca-ambient-toggle');
  const pureHero = document.getElementById('ca-hero-morph-box') || document.querySelector('.ca-hero-pure');
  if (ambientBtn && pureHero) {
    ambientBtn.addEventListener('click', () => {
      const paused = pureHero.classList.toggle('is-paused');
      ambientBtn.setAttribute('aria-pressed', String(paused));
      const icon = ambientBtn.querySelector('i');
      if (icon) {
        icon.className = paused ? 'ph-bold ph-play' : 'ph-bold ph-pause';
      }
      if (window.__caHeroKenBurns) {
        if (paused) window.__caHeroKenBurns.pause();
        else window.__caHeroKenBurns.resume();
      }
      const heroVideo = pureHero.querySelector('video.ca-hero-media');
      if (heroVideo) {
        if (paused) heroVideo.pause();
        else heroVideo.play().catch(() => {});
      }
    });
  }
}

/* ==========================================
   3. GEOMETRIC CURSOR FOLLOWER & DYNAMIC TEXT
   ========================================== */
function initCursor() {
  return;
}

/* ==========================================
   4. MOBILE NAVIGATION DRAWER
   ========================================== */
function initMobileMenu() {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav-links');
  if (!toggle || !nav) return;

  toggle.addEventListener('click', () => {
    nav.classList.toggle('active');
    toggle.classList.toggle('active');
  });

  // Close when clicking a link
  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      nav.classList.remove('active');
      toggle.classList.remove('active');
    });
  });
}

/* ==========================================
   5. WEBGPU / WEBGL LIQUID GLASS SHADER (DISABLED — ZERO GRADIENTS POLICY)
   ========================================== */
function initBackgroundCanvas() {
  return;
}

/* ==========================================
   5B. INTERACTIVE SCHEDULE TABS (CASANGELINA.COM SPLIT FOOTER)
   ========================================== */
function initFooterScheduleTabs() {
  const tabs = document.querySelectorAll('.ca-schedule-tab');
  const hoursEl = document.getElementById('ca-schedule-hours');
  const noteEl = document.getElementById('ca-schedule-note');
  if (!tabs.length || !hoursEl) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      if (tab.classList.contains('is-active')) return;

      tabs.forEach((t) => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');

      const nextHours = tab.getAttribute('data-hours') || '';
      const nextNote = tab.getAttribute('data-note') || '';

      if (typeof gsap !== 'undefined' && !prefersReducedMotion) {
        const displayEl = hoursEl.parentElement;
        gsap.to(displayEl, {
          opacity: 0,
          y: 8,
          duration: 0.2,
          ease: 'power2.in',
          onComplete: () => {
            hoursEl.textContent = nextHours;
            if (noteEl) noteEl.textContent = nextNote;
            gsap.fromTo(
              displayEl,
              { opacity: 0, y: 10 },
              { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out', clearProps: 'transform' }
            );
          }
        });
      } else {
        hoursEl.textContent = nextHours;
        if (noteEl) noteEl.textContent = nextNote;
      }
    });
  });

  // Abrir/cerrar #ca-footer-drawer al hacer clic en "reservar ↗" desde cualquier parte de index.html
  const reservePill = document.querySelector('header.ca-nav .ca-pill-btn');
  const footerStageEl = document.getElementById('ca-footer-stage');
  const footerDrawer = document.getElementById('ca-footer-drawer');
  const closeFooterDrawerBtn = document.getElementById('ca-footer-drawer-close');

  if (reservePill && footerDrawer && footerStageEl) {
    const setOverlayOpen = (open) => {
      if (open) {
        if (footerDrawer.parentElement !== document.body) {
          document.body.appendChild(footerDrawer);
        }
        requestAnimationFrame(() => {
          footerDrawer.classList.add('is-overlay-open');
        });
      } else {
        footerDrawer.classList.remove('is-overlay-open');
        if (footerDrawer.parentElement !== footerStageEl) {
          footerStageEl.appendChild(footerDrawer);
        }
      }
      document.body.style.overflow = open ? 'hidden' : '';
      if (window.__caLenis) {
        if (open) window.__caLenis.stop();
        else window.__caLenis.start();
      }
    };

    reservePill.addEventListener('click', (e) => {
      e.preventDefault();
      setOverlayOpen(!footerDrawer.classList.contains('is-overlay-open'));
    });

    if (closeFooterDrawerBtn) {
      closeFooterDrawerBtn.addEventListener('click', () => setOverlayOpen(false));
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && footerDrawer.classList.contains('is-overlay-open')) {
        setOverlayOpen(false);
      }
    });
  }
}

function _legacyInitBackgroundCanvasUnused() {
  const container = document.querySelector('.background-canvas-container');
  if (!container) return;

  const canvas = document.createElement('canvas');
  container.appendChild(canvas);

  const scaleFactor = 0.5; // Downscale rendering resolution for performance
  let width = canvas.width = Math.floor(container.clientWidth * scaleFactor);
  let height = canvas.height = Math.floor(container.clientHeight * scaleFactor);

  let mouse = { x: width / 2, y: height / 2, targetX: width / 2, targetY: height / 2 };

  window.addEventListener('mousemove', (e) => {
    mouse.targetX = e.clientX * scaleFactor;
    mouse.targetY = e.clientY * scaleFactor;
  });

  window.addEventListener('resize', () => {
    width = canvas.width = Math.floor(container.clientWidth * scaleFactor);
    height = canvas.height = Math.floor(container.clientHeight * scaleFactor);
    if (gl) gl.viewport(0, 0, width, height);
  });

  // Track scrolling to pause render loop during scroll for solid 60 FPS
  let isScrolling = false;
  let scrollTimeout;
  window.addEventListener('scroll', () => {
    isScrolling = true;
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => {
      isScrolling = false;
    }, 120);
  }, { passive: true });

  // Track visibility using IntersectionObserver to auto-throttle and save CPU/battery
  let isVisible = true;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      isVisible = entry.isIntersecting;
    });
  }, { threshold: 0.1 });
  observer.observe(canvas);

  // Initialize WebGPU if available
  if (navigator.gpu) {
    initWebGPU(canvas);
  } else {
    initWebGLFallback(canvas);
  }

  /* --- WebGPU Renderer --- */
  async function initWebGPU(canvasElement) {
    try {
      const adapter = await navigator.gpu.requestAdapter();
      if (!adapter) {
        throw new Error('No WebGPU adapter found');
      }
      const device = await adapter.requestDevice();

      const context = canvasElement.getContext('webgpu');
      const format = navigator.gpu.getPreferredCanvasFormat();

      context.configure({
        device: device,
        format: format,
        alphaMode: 'opaque'
      });

      // WGSL Shader code for smooth geothermal fluid waving
      const wgslCode = `
        struct Uniforms {
          resolution: vec2<f32>,
          mouse: vec2<f32>,
          time: f32,
          is_light_mode: f32,
        }

        @group(0) @binding(0) var<uniform> uniforms : Uniforms;

        struct VertexOutput {
          @builtin(position) position: vec4<f32>,
          @location(0) uv: vec2<f32>,
        }

        @vertex
        fn vs_main(@builtin(vertex_index) vertexIndex: u32) -> VertexOutput {
          var pos = array<vec2<f32>, 4>(
            vec2<f32>(-1.0, -1.0),
            vec2<f32>(1.0, -1.0),
            vec2<f32>(-1.0, 1.0),
            vec2<f32>(1.0, 1.0)
          );
          
          var uv = array<vec2<f32>, 4>(
            vec2<f32>(0.0, 1.0),
            vec2<f32>(1.0, 1.0),
            vec2<f32>(0.0, 0.0),
            vec2<f32>(1.0, 0.0)
          );
          
          var out: VertexOutput;
          out.position = vec4<f32>(pos[vertexIndex], 0.0, 1.0);
          out.uv = uv[vertexIndex];
          return out;
        }

        @fragment
        fn fs_main(@location(0) uv: vec2<f32>) -> @location(0) vec4<f32> {
          let time = uniforms.time * 0.15;
          let p = (uv * 2.0 - 1.0) * vec2<f32>(uniforms.resolution.x / uniforms.resolution.y, 1.0);
          
          // Geothermal fluid waving
          var coord = p;
          for (var i = 1; i < 5; i = i + 1) {
            let f = f32(i);
            coord.x += 0.3 / f * sin(f * coord.y + time + uniforms.mouse.x * 0.002) + 0.5;
            coord.y += 0.3 / f * cos(f * coord.x + time + uniforms.mouse.y * 0.002) - 0.5;
          }
          
          let pattern = sin(coord.x + coord.y);
          
          // Map to volcanic gold and mineral blues
          var dark_color = mix(
            vec3<f32>(0.039, 0.035, 0.031), // Deep Volcanic Obsidian
            vec3<f32>(0.08, 0.14, 0.18),    // Geothermal Mineral Blue
            clamp(pattern * 0.5 + 0.5, 0.0, 1.0)
          );
          
          // Add a warm gold accent glow matching time and coordinate
          let gold_accent = vec3<f32>(0.83, 0.68, 0.21) * 0.18 * max(0.0, sin(p.x * 1.5 + time) * cos(p.y * 2.0 - time));
          dark_color += gold_accent;
          
          // Light Mode Colors (Soft sand/clay and shallow pool water)
          var light_color = mix(
            vec3<f32>(0.96, 0.95, 0.925),   // Soft Sand
            vec3<f32>(0.85, 0.90, 0.92),    // Shallow Mineral Blue
            clamp(pattern * 0.4 + 0.6, 0.0, 1.0)
          );
          let light_gold_accent = vec3<f32>(0.63, 0.45, 0.17) * 0.06 * max(0.0, sin(p.x * 1.5 - time));
          light_color += light_gold_accent;
          
          var final_color = mix(dark_color, light_color, uniforms.is_light_mode);
          return vec4<f32>(final_color, 1.0);
        }
      `;

      const shaderModule = device.createShaderModule({ code: wgslCode });

      // Uniform buffer setup
      const uniformBufferSize = 6 * 4; // 6 floats
      const uniformBuffer = device.createBuffer({
        size: uniformBufferSize,
        usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
      });

      const bindGroupLayout = device.createBindGroupLayout({
        entries: [{
          binding: 0,
          visibility: GPUShaderStage.FRAGMENT,
          buffer: { type: 'uniform' }
        }]
      });

      const bindGroup = device.createBindGroup({
        layout: bindGroupLayout,
        entries: [{
          binding: 0,
          resource: { buffer: uniformBuffer }
        }]
      });

      const pipelineLayout = device.createPipelineLayout({
        bindGroupLayouts: [bindGroupLayout]
      });

      const pipeline = device.createRenderPipeline({
        layout: pipelineLayout,
        vertex: {
          module: shaderModule,
          entryPoint: 'vs_main'
        },
        fragment: {
          module: shaderModule,
          entryPoint: 'fs_main',
          targets: [{ format: format }]
        },
        primitive: {
          topology: 'triangle-strip',
          stripIndexFormat: undefined
        }
      });

      // Data array representation
      const uniformData = new Float32Array(6);

      function renderFrame(now) {
        if (!isVisible || isScrolling) {
          requestAnimationFrame(renderFrame);
          return;
        }

        // Interpolate mouse
        mouse.x += (mouse.targetX - mouse.x) * 0.05;
        mouse.y += (mouse.targetY - mouse.y) * 0.05;

        // Is light mode check
        const isLightMode = document.documentElement.getAttribute('data-theme') === 'light' ? 1.0 : 0.0;

        uniformData[0] = width;
        uniformData[1] = height;
        uniformData[2] = mouse.x;
        uniformData[3] = mouse.y;
        uniformData[4] = now * 0.001; // seconds
        uniformData[5] = isLightMode;

        device.queue.writeBuffer(uniformBuffer, 0, uniformData.buffer);

        const commandEncoder = device.createCommandEncoder();
        const textureView = context.getCurrentTexture().createView();

        const renderPassDescriptor = {
          colorAttachments: [{
            view: textureView,
            clearValue: { r: 0.0, g: 0.0, b: 0.0, a: 1.0 },
            loadOp: 'clear',
            storeOp: 'store'
          }]
        };

        const passEncoder = commandEncoder.beginRenderPass(renderPassDescriptor);
        passEncoder.setPipeline(pipeline);
        passEncoder.setBindGroup(0, bindGroup);
        passEncoder.draw(4, 1, 0, 0);
        passEncoder.end();

        device.queue.submit([commandEncoder.finish()]);

        requestAnimationFrame(renderFrame);
      }

      requestAnimationFrame(renderFrame);
      console.log('WebGPU Background Shader Initialized');

    } catch (e) {
      console.warn('WebGPU failed, falling back to WebGL:', e);
      initWebGLFallback(canvasElement);
    }
  }

  /* --- WebGL Fallback Renderer --- */
  let gl;
  function initWebGLFallback(canvasElement) {
    gl = canvasElement.getContext('webgl') || canvasElement.getContext('experimental-webgl');
    if (!gl) {
      console.warn('WebGL not supported, using simple CSS fallback');
      canvasElement.style.display = 'none';
      return;
    }

    const vsSource = `
      attribute vec2 position;
      varying vec2 vUv;
      void main() {
        vUv = position * 0.5 + 0.5;
        gl_Position = vec4(position, 0.0, 1.0);
      }
    `;

    const fsSource = `
      precision highp float;
      varying vec2 vUv;
      uniform vec2 uResolution;
      uniform vec2 uMouse;
      uniform float uTime;
      uniform float uIsLightMode;

      void main() {
        float time = uTime * 0.15;
        vec2 p = (vUv * 2.0 - 1.0) * vec2(uResolution.x / uResolution.y, 1.0);
        
        vec2 coord = p;
        for (int i = 1; i < 5; i++) {
          float f = float(i);
          coord.x += 0.3 / f * sin(f * coord.y + time + uMouse.x * 0.002) + 0.5;
          coord.y += 0.3 / f * cos(f * coord.x + time + uMouse.y * 0.002) - 0.5;
        }
        
        float pattern = sin(coord.x + coord.y);
        
        // Dark Mode
        vec3 dark_color = mix(
          vec3(0.039, 0.035, 0.031),
          vec3(0.08, 0.14, 0.18),
          clamp(pattern * 0.5 + 0.5, 0.0, 1.0)
        );
        vec3 gold_accent = vec3(0.83, 0.68, 0.21) * 0.18 * max(0.0, sin(p.x * 1.5 + time) * cos(p.y * 2.0 - time));
        dark_color += gold_accent;
        
        // Light Mode
        vec3 light_color = mix(
          vec3(0.96, 0.95, 0.925),
          vec3(0.85, 0.90, 0.92),
          clamp(pattern * 0.4 + 0.6, 0.0, 1.0)
        );
        vec3 light_gold_accent = vec3(0.63, 0.45, 0.17) * 0.06 * max(0.0, sin(p.x * 1.5 - time));
        light_color += light_gold_accent;
        
        vec3 final_color = mix(dark_color, light_color, uIsLightMode);
        gl_FragColor = vec4(final_color, 1.0);
      }
    `;

    function compileShader(source, type) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error('Shader compilation error:', gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    }

    const vertexShader = compileShader(vsSource, gl.VERTEX_SHADER);
    const fragmentShader = compileShader(fsSource, gl.FRAGMENT_SHADER);
    if (!vertexShader || !fragmentShader) return;

    const program = gl.createProgram();
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('Shader program linking error:', gl.getProgramInfoLog(program));
      return;
    }

    const vertices = new Float32Array([
      -1, -1,
      1, -1,
      -1, 1,
      -1, 1,
      1, -1,
      1, 1
    ]);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

    const positionLocation = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

    const resolutionLocation = gl.getUniformLocation(program, 'uResolution');
    const mouseLocation = gl.getUniformLocation(program, 'uMouse');
    const timeLocation = gl.getUniformLocation(program, 'uTime');
    const isLightModeLocation = gl.getUniformLocation(program, 'uIsLightMode');

    gl.useProgram(program);

    function renderWebGL(now) {
      if (!isVisible || isScrolling) {
        requestAnimationFrame(renderWebGL);
        return;
      }

      mouse.x += (mouse.targetX - mouse.x) * 0.05;
      mouse.y += (mouse.targetY - mouse.y) * 0.05;

      const isLightMode = document.documentElement.getAttribute('data-theme') === 'light' ? 1.0 : 0.0;

      gl.uniform2f(resolutionLocation, width, height);
      gl.uniform2f(mouseLocation, mouse.x, mouse.y);
      gl.uniform1f(timeLocation, now * 0.001);
      gl.uniform1f(isLightModeLocation, isLightMode);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      requestAnimationFrame(renderWebGL);
    }

    gl.viewport(0, 0, width, height);
    requestAnimationFrame(renderWebGL);
    console.log('WebGL Fallback Shader Initialized');
  }
}

/* ==========================================
   6. GSAP PREMIUM SCROLL-TRIGGERED ANIMATIONS (CASANGELINA.COM CHOREOGRAPHY)
   ========================================== */
function initScrollAnimations() {
  const preloader = document.getElementById('ca-preloader');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Fail-safe: never leave preloader or elements stuck if GSAP is unavailable or reduced-motion is set
  if (typeof gsap === 'undefined' || prefersReducedMotion) {
    if (preloader) {
      preloader.classList.add('is-done');
      preloader.style.display = 'none';
    }
    return;
  }

  // Register ScrollTrigger plugin immediately
  if (typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
  }
  document.documentElement.classList.add('ca-gsap-active');

  /* ------------------------------------------
     2. PRELOADER DE TELÓN VERTICAL + ENTRADA DEL HERO
     ------------------------------------------ */
  const heroMedia = document.querySelector('.ca-hero-media');
  const heroRevealTargets = gsap.utils.toArray('.ca-hero-reveal');
  const pureHero = document.getElementById('ca-hero-morph-box') || document.querySelector('.ca-hero-pure');

  function startAmbientKenBurns() {
    if (!heroMedia) return;
    window.__caHeroKenBurns = gsap.to(heroMedia, {
      scale: 1.08,
      duration: 24,
      ease: 'sine.inOut',
      repeat: -1,
      yoyo: true
    });
    if (pureHero && pureHero.classList.contains('is-paused')) {
      window.__caHeroKenBurns.pause();
    }
  }

  function runHeroEntrance() {
    if (heroMedia) {
      gsap.fromTo(
        heroMedia,
        { scale: 1.12 },
        {
          scale: 1.0,
          duration: 2.4,
          ease: 'power3.out',
          onComplete: startAmbientKenBurns
        }
      );
    }

    if (heroRevealTargets.length > 0) {
      gsap.from(heroRevealTargets, {
        y: 40,
        opacity: 0,
        duration: 1.2,
        stagger: 0.15,
        ease: 'power4.out',
        clearProps: 'transform,opacity'
      });
    }
  }

  const runLogoParticleAssembly = (imgEl, canvasEl, opts = {}) => {
    const {
      canvasScale = 1.8,
      scatterMin = 36,
      scatterMax = 145,
      assembleDuration = 1550,
      fadeOutDuration = 600,
      targetOpacity = 0.94,
      onAssembled = null,
      onFallback = null
    } = opts;

    const launch = () => {
      const rect = imgEl.getBoundingClientRect();
      const logoW = Math.max(180, Math.round(rect.width));
      const logoH = Math.max(80, Math.round(rect.height));
      const canvasW = Math.round(logoW * canvasScale);
      const canvasH = Math.round(logoH * canvasScale);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvasEl.width = canvasW * dpr;
      canvasEl.height = canvasH * dpr;

      const ctx = canvasEl.getContext('2d');
      if (!ctx) {
        if (onFallback) onFallback();
        return;
      }
      ctx.scale(dpr, dpr);

      const off = document.createElement('canvas');
      off.width = logoW;
      off.height = logoH;
      const offCtx = off.getContext('2d');
      offCtx.drawImage(imgEl, 0, 0, logoW, logoH);

      let imgData;
      try {
        imgData = offCtx.getImageData(0, 0, logoW, logoH).data;
      } catch (err) {
        if (onFallback) onFallback();
        return;
      }

      const offsetX = (canvasW - logoW) / 2;
      const offsetY = (canvasH - logoH) / 2;
      const step = logoW > 300 ? 4 : 3;
      const particles = [];
      const palette = [
        'rgba(246, 224, 178,',
        'rgba(235, 224, 208,',
        'rgba(196, 164, 124,',
        'rgba(255, 248, 235,'
      ];

      for (let y = 0; y < logoH; y += step) {
        for (let x = 0; x < logoW; x += step) {
          const idx = (y * logoW + x) * 4;
          if (imgData[idx + 3] > 85) {
            const tx = offsetX + x;
            const ty = offsetY + y;
            const angle = Math.random() * Math.PI * 2;
            const dist = scatterMin + Math.random() * (scatterMax - scatterMin);
            particles.push({
              sx: tx + Math.cos(angle) * dist,
              sy: ty + Math.sin(angle) * dist + (Math.random() - 0.35) * 42,
              tx,
              ty,
              size: 0.9 + Math.random() * 1.45,
              delay: Math.random() * 0.28,
              color: palette[Math.floor(Math.random() * palette.length)],
              twinkle: Math.random() * Math.PI * 2
            });
          }
        }
      }

      if (particles.length === 0) {
        if (onFallback) onFallback();
        return;
      }

      gsap.set(imgEl, { opacity: 0 });
      const startTime = performance.now();
      let logoRevealed = false;
      let assembledNotified = false;
      const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);

      const renderFrame = (now) => {
        const elapsed = now - startTime;
        ctx.clearRect(0, 0, canvasW, canvasH);

        const globalProgress = Math.min(1, elapsed / assembleDuration);
        let particleAlphaScale = 1;

        if (elapsed > assembleDuration * 0.72 && !logoRevealed) {
          logoRevealed = true;
          gsap.to(imgEl, {
            opacity: targetOpacity,
            duration: 0.8,
            ease: 'power2.out'
          });
        }

        if (elapsed >= assembleDuration && !assembledNotified) {
          assembledNotified = true;
          if (onAssembled) onAssembled();
        }

        if (elapsed > assembleDuration) {
          const fadeProgress = Math.min(1, (elapsed - assembleDuration) / fadeOutDuration);
          particleAlphaScale = 1 - fadeProgress;
        }

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          const localT = Math.max(0, Math.min(1, (globalProgress - p.delay) / (1 - p.delay)));
          const eased = easeOutQuart(localT);
          const x = p.sx + (p.tx - p.sx) * eased;
          const y = p.sy + (p.ty - p.sy) * eased;
          const flicker = 0.75 + 0.25 * Math.sin(now * 0.008 + p.twinkle);
          const alpha = Math.min(1, localT * 1.6) * particleAlphaScale * flicker;

          if (alpha > 0.01) {
            ctx.fillStyle = `${p.color} ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(x, y, p.size * (1.25 - 0.3 * eased), 0, Math.PI * 2);
            ctx.fill();
          }
        }

        if (elapsed < assembleDuration + fadeOutDuration) {
          requestAnimationFrame(renderFrame);
        } else {
          ctx.clearRect(0, 0, canvasW, canvasH);
        }
      };

      requestAnimationFrame(renderFrame);
    };

    if (imgEl.complete && imgEl.naturalWidth > 0) {
      launch();
    } else {
      gsap.set(imgEl, { opacity: 0 });
      imgEl.addEventListener('load', launch, { once: true });
    }
  };

  if (preloader) {
    const preloaderInner = preloader.querySelector('.ca-preloader-inner');
    const preloaderCanvas = preloader.querySelector('.ca-preloader-particles');
    const preloaderLogo = preloader.querySelector('.ca-preloader-logo');
    const preloaderKicker = preloader.querySelector('.ca-preloader-kicker');
    const preloaderLine = preloader.querySelector('.ca-preloader-line');

    let preloaderDismissed = false;
    const dismissPreloader = (delayBeforeLift = 0.35) => {
      if (preloaderDismissed) return;
      preloaderDismissed = true;
      const isImmersive = preloader.classList.contains('ca-preloader--immersive');

      const preTl = gsap.timeline({
        onComplete: () => {
          preloader.classList.add('is-done');
          preloader.style.display = 'none';
        }
      });

      if (preloaderInner) {
        preTl.to(preloaderInner, {
          opacity: 0,
          duration: 0.45,
          delay: delayBeforeLift,
          ease: 'power2.inOut'
        });
      }

      if (isImmersive) {
        preTl.to(preloader, {
          opacity: 0,
          backdropFilter: 'blur(0px)',
          duration: 0.85,
          ease: 'power2.inOut'
        }, preloaderInner ? '-=0.2' : 0.15);
      } else {
        preTl.to(preloader, {
          clipPath: 'inset(0 0 100% 0)',
          duration: 1.15,
          ease: 'power4.inOut'
        }, preloaderInner ? '-=0.1' : 0.15);
      }

      preTl.call(runHeroEntrance, null, '-=0.55');
    };

    if (preloaderCanvas && preloaderLogo) {
      if (preloaderKicker) {
        gsap.fromTo(preloaderKicker, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 1.0, delay: 0.35, ease: 'power2.out' });
      }
      if (preloaderLine) {
        gsap.fromTo(preloaderLine, { scaleX: 0 }, { scaleX: 1, duration: 1.35, delay: 0.15, ease: 'power2.inOut' });
      }

      const failSafeTimer = setTimeout(() => dismissPreloader(0.1), 3800);
      runLogoParticleAssembly(preloaderLogo, preloaderCanvas, {
        canvasScale: 2.4,
        scatterMin: 55,
        scatterMax: 220,
        assembleDuration: 1350,
        fadeOutDuration: 550,
        targetOpacity: 0.96,
        onAssembled: () => {
          clearTimeout(failSafeTimer);
          dismissPreloader(0.45);
        },
        onFallback: () => {
          clearTimeout(failSafeTimer);
          gsap.set(preloaderLogo, { opacity: 0.96 });
          dismissPreloader(0.25);
        }
      });
    } else {
      dismissPreloader(0.18);
    }
  } else {
    runHeroEntrance();
  }

  // Legacy hero support for interior pages if present
  const legacyHeroBg = document.querySelector('.hero-bg-image');
  if (legacyHeroBg) {
    gsap.fromTo(legacyHeroBg, { scale: 1.07 }, { scale: 1.0, duration: 2.2, ease: 'power2.out' });
  }

  // Home header: mostrar logo y fondo fijo solo al hacer scroll
  const homeHeader = document.querySelector('.or-header--home');
  if (homeHeader) {
    const updateHomeHeader = () => {
      const threshold = Math.max(140, Math.round(window.innerHeight * 0.24));
      homeHeader.classList.toggle('is-scrolled', window.scrollY > threshold);
    };
    updateHomeHeader();
    window.addEventListener('scroll', updateHomeHeader, { passive: true });
  }

  if (typeof ScrollTrigger === 'undefined') return;

  // Coreografía Awwwards del Hero: entrada con desenfoque líquido, micro-parallax y disolución al scroll
  const heroSigWrap = document.querySelector('.hero-center-signature-wrap');
  const heroBottomEl = document.querySelector('.hero-bottom-editorial');
  if (heroSigWrap) {
    const sigKicker = heroSigWrap.querySelector('.hero-center-kicker');
    const sigTitle = heroSigWrap.querySelector('.hero-center-signature, .hero-center-logo');
    const sigHairline = heroSigWrap.querySelector('.hero-center-hairline');

    const heroIntroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    if (sigKicker) {
      heroIntroTl.from(sigKicker, { opacity: 0, y: 10, duration: 1.1, delay: 0.2 });
    }
    if (sigTitle) {
      const particleCanvas = heroSigWrap.querySelector('.hero-logo-particles');
      const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const runFallbackLogoReveal = () => {
        heroIntroTl.fromTo(
          sigTitle,
          {
            opacity: 0,
            scale: 0.94,
            clipPath: 'inset(0% 50% 0% 50%)',
            filter: 'blur(8px)'
          },
          {
            opacity: 0.94,
            scale: 1,
            clipPath: 'inset(0% 0% 0% 0%)',
            filter: 'blur(0px)',
            duration: 1.55,
            ease: 'power3.inOut',
            clearProps: 'clipPath,filter,transform'
          },
          '-=0.85'
        );
      };

      if (sigTitle.classList.contains('hero-center-logo') && particleCanvas && !prefersReducedMotion) {
        runLogoParticleAssembly(sigTitle, particleCanvas, {
          canvasScale: 1.8,
          scatterMin: 36,
          scatterMax: 145,
          assembleDuration: 1550,
          fadeOutDuration: 600,
          targetOpacity: 0.94,
          onFallback: runFallbackLogoReveal
        });
      } else if (sigTitle.classList.contains('hero-center-logo')) {
        runFallbackLogoReveal();
      } else {
        heroIntroTl.from(
          sigTitle,
          { opacity: 0, y: 14, filter: 'blur(6px)', duration: 1.4, clearProps: 'filter' },
          '-=0.85'
        );
      }
    }
    if (sigHairline) {
      heroIntroTl.from(
        sigHairline,
        { scaleY: 0, transformOrigin: 'top center', duration: 0.9 },
        '-=0.9'
      );
    }
    if (heroBottomEl) {
      heroIntroTl.from(heroBottomEl, { opacity: 0, y: 12, duration: 1 }, '-=0.8');
    }

    // Disolución coreografiada al iniciar el scroll
    const heroFadeTargets = heroBottomEl ? [heroSigWrap, heroBottomEl] : [heroSigWrap];
    gsap.to(heroFadeTargets, {
      opacity: 0,
      y: -24,
      ease: 'none',
      scrollTrigger: {
        trigger: '#ca-hero-morph-stage',
        start: 'top top',
        end: '38% top',
        scrub: true
      }
    });
  }

  const heroScrollHint = document.querySelector('.hero-scroll-hint');
  if (heroScrollHint) {
    heroScrollHint.addEventListener('click', () => {
      const target = document.getElementById('esencia');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }

  // Vista panorámica (.flyward-experience-stage): desintegración en partículas, neblina, parallax y conteo GSAP
  const expStage = document.querySelector('.flyward-experience-stage');
  if (expStage) {

    const stageBg = expStage.querySelector('.flyward-stage-bg');
    if (stageBg) {
      gsap.fromTo(
        stageBg,
        { yPercent: -7, scale: 1.1 },
        {
          yPercent: 7,
          scale: 1.1,
          ease: 'none',
          scrollTrigger: {
            trigger: expStage,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true
          }
        }
      );
    }

    const stageContent = expStage.querySelector('.flyward-stage-content');
    if (stageContent) {
      gsap.fromTo(
        stageContent,
        { filter: 'blur(6px)', y: 28, opacity: 0 },
        {
          filter: 'blur(0px)',
          y: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: expStage,
            start: 'top 80%',
            end: 'top 25%',
            scrub: 0.6
          }
        }
      );
    }

    const statNumbers = expStage.querySelectorAll('.panoramic-stat-num[data-target]');
    const expTl = gsap.timeline({
      scrollTrigger: {
        trigger: expStage,
        start: 'top 72%',
        once: true
      }
    });

    statNumbers.forEach((numEl) => {
      const targetVal = parseInt(numEl.getAttribute('data-target'), 10);
      const suffix = numEl.getAttribute('data-suffix') || '';
      const counter = { val: 0 };
      expTl.to(
        counter,
        {
          val: targetVal,
          duration: 1.6,
          ease: 'power2.out',
          onUpdate: () => {
            numEl.textContent = Math.round(counter.val) + suffix;
          }
        },
        0
      );
    });
  }

  // Sincronización de capítulos de Sabor & Materia por posición en pantalla
  const tasteSection = document.getElementById('gastronomia-boutique');
  if (tasteSection) {
    const mediaGroup0 = tasteSection.querySelector('[data-sabor-group="0"]');
    const mediaGroup1 = tasteSection.querySelector('[data-sabor-group="1"]');
    const chapter0 = tasteSection.querySelector('.editorial-chapter[data-chapter="0"]');
    const chapter1 = tasteSection.querySelector('.editorial-chapter[data-chapter="1"]');
    const btnRestaurante = tasteSection.querySelector('[data-chapter-btn="0"]');
    const btnBoutique = tasteSection.querySelector('[data-chapter-btn="1"]');

    const setActiveSaborChapter = (idx) => {
      if (!chapter0 || !chapter1) return;
      const isCosmetica = idx === 1;
      chapter0.classList.toggle('is-active', !isCosmetica);
      chapter1.classList.toggle('is-active', isCosmetica);
      if (btnRestaurante) btnRestaurante.classList.toggle('is-active', !isCosmetica);
      if (btnBoutique) btnBoutique.classList.toggle('is-active', isCosmetica);
    };

    const updateSaborOnScroll = () => {
      if (!mediaGroup1) return;
      const rect1 = mediaGroup1.getBoundingClientRect();
      const triggerLine = window.innerHeight * 0.55;
      if (rect1.top <= triggerLine) {
        setActiveSaborChapter(1);
      } else {
        setActiveSaborChapter(0);
      }
    };

    setActiveSaborChapter(0);
    window.addEventListener('scroll', updateSaborOnScroll, { passive: true });
    updateSaborOnScroll();

    if (chapter0 && mediaGroup0) {
      chapter0.addEventListener('click', () => {
        mediaGroup0.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    }
    if (chapter1 && mediaGroup1) {
      chapter1.addEventListener('click', () => {
        mediaGroup1.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    }
  }

  /* ------------------------------------------
     7. INDICADOR DE PROGRESO DE LECTURA ULTRAFINO (1px)
     ------------------------------------------ */
  const progressBar = document.getElementById('ca-reading-progress');
  if (progressBar) {
    gsap.to(progressBar, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: document.documentElement,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.3
      }
    });
  }

  /* ------------------------------------------
     3. PASO A — HERO-TO-BROKEN-GRID MORPH CONTINUO (CASANGELINA.COM)
     ------------------------------------------ */
  const morphStage = document.querySelector('.ca-hero-morph-stage');
  if (morphStage) {
    const morphBox = document.getElementById('ca-hero-morph-box');
    const heroFadeEls = morphStage.querySelectorAll('.ca-hero-center, .ca-hero-scroll-base, .or-about-hero-main, .or-about-hero-footer');
    const heroScrim = morphStage.querySelector('.ca-hero-scrim, .or-about-hero-scrim');
    const respiraLockup = morphStage.querySelector('.ca-morph-respira');

    // Morph continuo en Desktop (min-width: 960px)
    const morphMM = gsap.matchMedia();
    morphMM.add('(min-width: 960px)', () => {
      if (!morphBox) return;

      const morphTl = gsap.timeline({
        scrollTrigger: {
          trigger: morphStage,
          start: 'top top',
          end: () => '+=' + Math.round(window.innerHeight * 1.18),
          scrub: 0.9,
          invalidateOnRefresh: true
        }
      });

      // 0% -> 25%: firma central y DESLIZA HACIA ABAJO se desvanecen rápido
      if (heroFadeEls.length > 0) {
        morphTl.to(
          heroFadeEls,
          {
            opacity: 0,
            y: -30,
            duration: 0.25,
            ease: 'power2.out'
          },
          0
        );
      }

      // 0% -> 100%: la fotografía protagonista se encoge y aterriza en el hueco derecho junto a RESPIRA
      morphTl.fromTo(
        morphBox,
        {
          top: '0vh',
          left: '0vw',
          width: '100vw',
          height: '100vh'
        },
        {
          top: '118svh',
          left: '52vw',
          width: '42vw',
          height: '22vw',
          duration: 1,
          ease: 'power2.inOut'
        },
        0
      );

      if (heroScrim) {
        morphTl.to(
          heroScrim,
          {
            opacity: 0.14,
            duration: 1,
            ease: 'none'
          },
          0
        );
      }

      // 50% -> 100%: entrada horizontal de RESPIRA + MÁS ALLÁ DE LA SUPERFICIE. a la izquierda
      if (respiraLockup) {
        morphTl.fromTo(
          respiraLockup,
          { x: -40, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.5,
            ease: 'power3.out'
          },
          0.5
        );
      }
    });

    // Segunda fila: fotografía panorámica ancha (64vw, 21/8) con cortina clip-path horizontal
    const bottomFrame = morphStage.querySelector('.ca-broken-media-bottom');
    if (bottomFrame) {
      gsap.fromTo(
        bottomFrame,
        { clipPath: 'inset(0 100% 0 0)' },
        {
          clipPath: 'inset(0 0% 0 0)',
          duration: 1.45,
          ease: 'power4.out',
          clearProps: 'clipPath',
          scrollTrigger: {
            trigger: bottomFrame,
            start: 'top 85%',
            toggleActions: 'play none none none',
            once: true
          }
        }
      );

      const bottomImg = bottomFrame.querySelector('img');
      if (bottomImg) {
        gsap.fromTo(
          bottomImg,
          { yPercent: 0, scale: 1.04 },
          {
            yPercent: 9,
            scale: 1.04,
            ease: 'none',
            scrollTrigger: {
              trigger: bottomFrame,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true
            }
          }
        );
      }
    }

    // Deriva horizontal sutil en RENUEVA
    const driftLeft = morphStage.querySelectorAll('[data-drift="left"]');
    driftLeft.forEach((word) => {
      gsap.fromTo(
        word,
        { xPercent: 8 },
        {
          xPercent: -8,
          ease: 'none',
          scrollTrigger: {
            trigger: '.ca-morph-row-bottom',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.3
          }
        }
      );
    });
  }

  /* ------------------------------------------
     4. REVELADO FOTOGRÁFICO CON CORTINA CLIP-PATH + ZOOM INVERSO + PARALLAX VERTICAL
     ------------------------------------------ */
  const editorialFrames = gsap.utils.toArray('.img-frame-editorial');
  editorialFrames.forEach((frame) => {
    const img = frame.querySelector('img');

    // Cortina de apertura al entrar en viewport
    gsap.fromTo(
      frame,
      { clipPath: 'inset(14% 0% 14% 0%)' },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: 1.4,
        ease: 'power4.out',
        clearProps: 'clipPath',
        scrollTrigger: {
          trigger: frame,
          start: 'top 85%',
          toggleActions: 'play none none none',
          once: true
        }
      }
    );

    if (img) {
      // Descompresión simultánea de la imagen interna (1.14 -> 1.0)
      gsap.fromTo(
        img,
        { scale: 1.14 },
        {
          scale: 1.0,
          duration: 1.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: frame,
            start: 'top 85%',
            toggleActions: 'play none none none',
            once: true
          }
        }
      );

      // Parallax vertical continuo ligado al scroll (-7% -> +7%)
      gsap.fromTo(
        img,
        { yPercent: -7 },
        {
          yPercent: 7,
          ease: 'none',
          scrollTrigger: {
            trigger: frame,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true
          }
        }
      );
    }
  });

  // Galardones: cortina + zoom inverso + parallax vertical continuo
  const heritageSection = document.querySelector('.heritage-awards-section');
  const heritageBg = document.querySelector('.heritage-bg-img');
  if (heritageSection && heritageBg) {
    gsap.fromTo(
      heritageBg,
      { scale: 1.14 },
      {
        scale: 1.0,
        duration: 1.8,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: heritageSection,
          start: 'top 85%',
          once: true
        }
      }
    );

    gsap.fromTo(
      heritageBg,
      { yPercent: -7 },
      {
        yPercent: 7,
        ease: 'none',
        scrollTrigger: {
          trigger: heritageSection,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true
        }
      }
    );
  }

  /* ------------------------------------------
     5. ACTO 3 — ESCAPARATE DE EXPERIENCIAS 66/34 CON SCROLL PINNING Y CORTINA CLIP-PATH
     ------------------------------------------ */
  const expSection = document.getElementById('experiencias');
  if (expSection && expSection.classList.contains('ca-experiences-pin')) {
    const mediaItems = gsap.utils.toArray('.ca-exp-media', expSection);
    const slideItems = gsap.utils.toArray('.ca-exp-slide', expSection);
    const chapterDots = gsap.utils.toArray('.ca-exp-dot', expSection);
    const watermarkEl = document.getElementById('ca-exp-watermark');
    const counterEl = document.getElementById('ca-exp-counter');
    const prevBtn = document.getElementById('ca-exp-prev');
    const nextBtn = document.getElementById('ca-exp-next');

    const totalExp = mediaItems.length;
    let currentIdx = 0;
    let expPinTrigger = null;
    let isProgrammaticScroll = false;
    let programmaticTimer = null;

    function formatChapter(idx) {
      return String(idx + 1).padStart(2, '0');
    }

    function syncControls(idx) {
      const label = formatChapter(idx);
      if (watermarkEl) watermarkEl.textContent = label;
      if (counterEl) counterEl.textContent = label;

      chapterDots.forEach((dot, i) => {
        const isActive = i === idx;
        dot.classList.toggle('is-active', isActive);
        if (isActive) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });

      if (prevBtn) prevBtn.disabled = idx === 0;
      if (nextBtn) nextBtn.disabled = idx === totalExp - 1;
    }

    function goToExperience(index) {
      const targetIdx = Math.max(0, Math.min(totalExp - 1, index));
      if (targetIdx === currentIdx) return;

      const prevIdx = currentIdx;
      currentIdx = targetIdx;
      syncControls(targetIdx);

      // 1. Determinismo total de z-index: 1 ocultas, 2 saliente, 3 entrante
      const incomingMedia = mediaItems[targetIdx];
      const outgoingMedia = mediaItems[prevIdx];
      if (incomingMedia) {
        gsap.killTweensOf(mediaItems);

        mediaItems.forEach((m, i) => {
          m.classList.toggle('is-active', i === targetIdx);
          if (i !== targetIdx && i !== prevIdx) {
            gsap.set(m, { zIndex: 1, clipPath: 'inset(100% 0% 0% 0%)' });
          }
        });

        if (outgoingMedia && outgoingMedia !== incomingMedia) {
          gsap.set(outgoingMedia, { zIndex: 2, clipPath: 'inset(0% 0% 0% 0%)' });
        }

        gsap.set(incomingMedia, { zIndex: 3 });
        gsap.fromTo(
          incomingMedia,
          { clipPath: 'inset(100% 0% 0% 0%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 0.95,
            ease: 'power4.out',
            overwrite: 'auto',
            onComplete: () => {
              if (currentIdx === targetIdx && outgoingMedia && outgoingMedia !== incomingMedia) {
                gsap.set(outgoingMedia, { clipPath: 'inset(100% 0% 0% 0%)', zIndex: 1 });
                gsap.set(incomingMedia, { zIndex: 2, clipPath: 'inset(0% 0% 0% 0%)' });
              }
            }
          }
        );

        const incomingImg = incomingMedia.querySelector('img');
        if (incomingImg) {
          gsap.fromTo(
            incomingImg,
            { scale: 1.12 },
            {
              scale: 1.0,
              duration: 1.3,
              ease: 'power3.out',
              overwrite: 'auto'
            }
          );
        }
      }

      // 2. Bloque de texto entrante con desplazamiento ascendente fluido
      const incomingSlide = slideItems[targetIdx];
      slideItems.forEach((slide, i) => {
        if (i !== targetIdx) {
          slide.classList.remove('is-active');
          gsap.set(slide, { opacity: 0, visibility: 'hidden', pointerEvents: 'none' });
        }
      });

      if (incomingSlide) {
        incomingSlide.classList.add('is-active');
        gsap.fromTo(
          incomingSlide,
          { y: 26, opacity: 0, visibility: 'visible', pointerEvents: 'auto' },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            ease: 'power3.out',
            overwrite: 'auto',
            clearProps: 'transform'
          }
        );
      }
    }

    function navigateToExperience(targetIdx) {
      const clamped = Math.max(0, Math.min(totalExp - 1, targetIdx));
      if (expPinTrigger && window.matchMedia('(min-width: 960px)').matches) {
        const progressTarget = (clamped + 0.12) / totalExp;
        const targetScrollY = expPinTrigger.start + progressTarget * (expPinTrigger.end - expPinTrigger.start);

        isProgrammaticScroll = true;
        if (programmaticTimer) window.clearTimeout(programmaticTimer);
        programmaticTimer = window.setTimeout(() => {
          isProgrammaticScroll = false;
        }, 1000);

        goToExperience(clamped);

        if (window.__caLenis) {
          window.__caLenis.scrollTo(targetScrollY, {
            duration: 0.85,
            onComplete: () => {
              isProgrammaticScroll = false;
            }
          });
        } else {
          window.scrollTo({ top: targetScrollY, behavior: 'smooth' });
        }
      } else {
        goToExperience(clamped);
      }
    }

    // Estado inicial limpio (capítulo 01)
    syncControls(0);
    mediaItems.forEach((m, i) => {
      gsap.set(m, {
        clipPath: i === 0 ? 'inset(0% 0% 0% 0%)' : 'inset(100% 0% 0% 0%)',
        zIndex: i === 0 ? 2 : 1
      });
    });

    // Pinning exclusivo en Desktop (min-width: 960px)
    const mm = gsap.matchMedia();
    mm.add('(min-width: 960px)', () => {
      expPinTrigger = ScrollTrigger.create({
        trigger: '#experiencias',
        start: 'top top',
        end: '+=260%',
        pin: true,
        pinSpacing: true,
        scrub: 0.6,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          if (isProgrammaticScroll) return;
          const idx = Math.min(totalExp - 1, Math.floor(self.progress * totalExp));
          if (idx !== currentIdx) {
            goToExperience(idx);
          }
        }
      });

      return () => {
        expPinTrigger = null;
      };
    });

    // Controles manuales (01..04, Anterior, Siguiente)
    chapterDots.forEach((dot) => {
      dot.addEventListener('click', () => {
        const idx = parseInt(dot.getAttribute('data-target'), 10);
        if (!Number.isNaN(idx)) navigateToExperience(idx);
      });
    });

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (currentIdx > 0) navigateToExperience(currentIdx - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (currentIdx < totalExp - 1) navigateToExperience(currentIdx + 1);
      });
    }
  }

  /* ------------------------------------------
     5A-ORELUNE. #experiencias — EXPANSIÓN FULL-BLEED + TELÓN ASCENDENTE + HUD
     ------------------------------------------ */
  const oreluneStage = document.getElementById('orelune-pinned-stage');
  if (oreluneStage) {
    const oreluneIntro = document.getElementById('orelune-intro-header');
    const oreluneFrame = document.getElementById('orelune-frame');
    const oreluneBgSlides = gsap.utils.toArray('.orelune-bg-slide', oreluneStage);
    const oreluneDetailLayers = gsap.utils.toArray('.orelune-detail-layer', oreluneStage);
    const oreluneHudNav = oreluneStage.querySelector('.orelune-hud-nav');
    const oreluneTabs = gsap.utils.toArray('.orelune-nav-item', oreluneStage);
    const totalOreluneSteps = oreluneBgSlides.length;

    let activeOreluneStep = 0;
    let oreluneTrigger = null;

    const stepRanges = [
      [0.24, 0.43],
      [0.43, 0.62],
      [0.62, 0.81],
      [0.81, 1]
    ];

    const syncDetailClips = () => {
      oreluneDetailLayers.forEach((layer, i) => {
        const rect = layer.getBoundingClientRect();
        if (!rect.height) return;

        let topClip = 0;
        if (i > 0 && oreluneBgSlides[i]) {
          const yCutIn = oreluneBgSlides[i].getBoundingClientRect().top;
          topClip = Math.max(0, Math.min(100, ((yCutIn - rect.top) / rect.height) * 100));
        }

        let bottomClip = 0;
        if (i < totalOreluneSteps - 1 && oreluneBgSlides[i + 1]) {
          const yCutOut = oreluneBgSlides[i + 1].getBoundingClientRect().top;
          const nextTopClip = Math.max(0, Math.min(100, ((yCutOut - rect.top) / rect.height) * 100));
          bottomClip = 100 - nextTopClip;
        }

        layer.style.clipPath = `inset(${topClip}% 0% ${bottomClip}% 0%)`;
      });
    };

    const updateProgressLines = (globalProgress, activeIdx) => {
      oreluneTabs.forEach((tab, i) => {
        const line = tab.querySelector('.orelune-progress-line');
        if (!line) return;
        if (i < activeIdx) {
          tab.classList.add('is-completed');
          line.style.transform = 'scaleX(1)';
        } else if (i === activeIdx) {
          tab.classList.remove('is-completed');
          const [startP, endP] = stepRanges[i] || [0, 1];
          const localP = Math.max(0, Math.min(1, (globalProgress - startP) / (endP - startP)));
          line.style.transform = `scaleX(${localP})`;
        } else {
          tab.classList.remove('is-completed');
          line.style.transform = 'scaleX(0)';
        }
      });
    };

    const setOreluneHud = (idx) => {
      if (idx === activeOreluneStep) return;
      activeOreluneStep = idx;

      oreluneTabs.forEach((tab, i) => {
        const isActive = i === idx;
        tab.classList.toggle('is-active', isActive);
        tab.setAttribute('aria-current', isActive ? 'true' : 'false');
      });

      oreluneDetailLayers.forEach((layer, i) => {
        layer.classList.toggle('is-active', i === idx);
      });
    };

    const oreluneMM = gsap.matchMedia();
    oreluneMM.add('(min-width: 960px)', () => {
      // Estado inicial (scroll = 0%): carátula visible y nítida, foto oculta/emergiendo detrás
      if (oreluneIntro) {
        gsap.set(oreluneIntro, { y: 0, opacity: 1 });
      }
      if (oreluneFrame) {
        gsap.set(oreluneFrame, { width: '64vw', height: '58vh', y: 36, opacity: 0 });
      }
      if (oreluneHudNav) {
        gsap.set(oreluneHudNav, { opacity: 0, y: 18, pointerEvents: 'none' });
      }
      if (oreluneDetailLayers[0]) {
        gsap.set(oreluneDetailLayers[0], { opacity: 0, y: 18 });
      }

      oreluneBgSlides.forEach((slide, i) => {
        gsap.set(slide, {
          yPercent: i === 0 ? 0 : 100,
          scale: 1,
          zIndex: i + 1
        });
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: oreluneStage,
          start: 'top top',
          end: '+=380%',
          pin: true,
          pinSpacing: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;
            let stepIdx = 0;
            if (p >= 0.81) stepIdx = 3;
            else if (p >= 0.62) stepIdx = 2;
            else if (p >= 0.43) stepIdx = 1;
            else stepIdx = 0;
            setOreluneHud(stepIdx);
            updateProgressLines(p, stepIdx);
            syncDetailClips();
            if (oreluneHudNav) {
              oreluneHudNav.style.pointerEvents = p >= 0.2 ? 'auto' : 'none';
            }
          }
        }
      });

      oreluneTrigger = tl.scrollTrigger;

      // Fase 1 unificada (0% -> 24%): la carátula sube y se desvanece MIENTRAS la foto se expande a 100vw x 100svh
      if (oreluneIntro) {
        tl.to(
          oreluneIntro,
          {
            y: -40,
            opacity: 0,
            ease: 'power1.out',
            duration: 0.85
          },
          0
        );
      }

      tl.to(
        oreluneFrame,
        {
          width: '100vw',
          height: '100svh',
          y: 0,
          opacity: 1,
          ease: 'none',
          duration: 1.25
        },
        0
      );

      // Revela los controles de los 4 recorridos cuando la foto ya está grande
      if (oreluneHudNav) {
        tl.to(
          oreluneHudNav,
          {
            opacity: 1,
            y: 0,
            ease: 'power2.out',
            duration: 0.45
          },
          0.8
        );
      }

      if (oreluneDetailLayers[0]) {
        tl.to(
          oreluneDetailLayers[0],
          {
            opacity: 1,
            y: 0,
            ease: 'power2.out',
            duration: 0.45
          },
          0.8
        );
      }

      // Breve pausa de lectura a pantalla completa (100vw x 100svh) antes de subir Roca Dorada
      tl.to({}, { duration: 0.75 });

      // Fases 2-4 (24% -> 100%): Telón ascendente de fotografías con guillotina clip-path sincronizada
      for (let i = 1; i < totalOreluneSteps; i++) {
        const label = `step-${i}`;
        tl.addLabel(label);
        tl.to(
          oreluneBgSlides[i],
          {
            yPercent: 0,
            ease: 'none',
            duration: 1.3
          },
          label
        );
        tl.to(
          oreluneBgSlides[i - 1],
          {
            scale: 0.96,
            ease: 'none',
            duration: 1.3
          },
          label
        );
      }

      syncDetailClips();

      return () => {
        oreluneTrigger = null;
      };
    });

    const stepScrollAnchors = [0.28, 0.5, 0.72, 0.95];
    oreluneTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const idx = parseInt(tab.getAttribute('data-step'), 10);
        if (Number.isNaN(idx)) return;
        if (oreluneTrigger) {
          const targetY =
            oreluneTrigger.start +
            (oreluneTrigger.end - oreluneTrigger.start) * (stepScrollAnchors[idx] || 0);
          window.scrollTo({ top: targetY, behavior: 'smooth' });
        } else {
          oreluneBgSlides.forEach((slide, i) => {
            gsap.set(slide, { yPercent: i === idx ? 0 : 100, zIndex: i === idx ? 5 : 1 });
          });
          oreluneDetailLayers.forEach((layer, i) => {
            layer.style.clipPath = i === idx ? 'inset(0% 0% 0% 0%)' : 'inset(100% 0% 0% 0%)';
          });
          setOreluneHud(idx);
        }
      });
    });
  }

  /* ------------------------------------------
     5B. PASO B — CARRUSEL EDITORIAL ESTILO IL FALCONIERE (.ca-falcon-carousel)
     Controlado exclusivamente por clic en flechas; cero animaciones de scroll.
     ------------------------------------------ */
  const falconCarousel = document.getElementById('ca-falcon-carousel');
  if (falconCarousel) {
    const falconTrack = document.getElementById('ca-falcon-track');
    const falconSlides = falconTrack ? falconTrack.querySelectorAll('.ca-falcon-slide') : [];
    const falconNextBtn = document.getElementById('ca-falcon-next');
    const falconPrevBtn = document.getElementById('ca-falcon-prev');
    const falconCurrentEl = document.getElementById('ca-falcon-current');
    const falconTotalEl = document.getElementById('ca-falcon-total');
    const falconTitleEl = document.getElementById('ca-falcon-overlay-title');
    const falconDescEl = document.getElementById('ca-falcon-desc');
    const falconLinksEl = document.getElementById('ca-falcon-links');

    const falconExperiences = [
      {
        title: 'Vertiente Termal Volcánica',
        desc: 'Aguas minerales entre 36°C y 41°C que brotan directamente de la falla geotérmica.',
        links: [{ label: 'VER PISCINAS →', href: 'piscina-termal/' }]
      },
      {
        title: 'Lodoterapia Mineral',
        desc: 'Rituales purificantes con lodos volcánicos rojo, azul y cenizo de origen natural.',
        links: [{ label: 'VER CIRCUITO →', href: 'circuito-de-spa/' }]
      },
      {
        title: 'Cuevas Subterráneas',
        desc: 'Cámaras subterráneas talladas en roca viva con vapor y silencio absoluto.',
        links: [{ label: 'VER CUEVAS →', href: 'tour-termal-subterraneo/' }]
      },
      {
        title: 'Terapias de Autor',
        desc: 'Flotación mineral, vinoterapia y ceremonias ancestrales de renovación.',
        links: [{ label: 'VER TERAPIAS →', href: 'terapias-especiales/' }]
      },
      {
        title: 'Masajes & Piscinas 36°C–41°C',
        desc: 'Masajes geotermales con piedras calientes en cuevas naturales y piscinas de aguas termales entre 36°C y 41°C con vapor de eucalipto.',
        links: [
          { label: 'VER MASAJES →', href: 'masajes-de-relajacion/' },
          { label: 'VER PISCINAS →', href: 'piscina-termal/' }
        ]
      }
    ];

    const totalExperiences = falconExperiences.length;
    let activeFalconIndex = 0;

    if (falconTotalEl) {
      falconTotalEl.textContent = String(totalExperiences).padStart(2, '0');
    }

    const updateFalconCarousel = () => {
      if (!falconTrack || falconSlides.length === 0) return;
      const firstSlide = falconSlides[0];
      const trackStyle = window.getComputedStyle(falconTrack);
      const gap = parseFloat(trackStyle.columnGap || trackStyle.gap || '0') || 0;
      const step = firstSlide.getBoundingClientRect().width + gap;
      falconTrack.style.transform = `translate3d(-${activeFalconIndex * step}px, 0, 0)`;

      const exp = falconExperiences[activeFalconIndex];
      if (falconCurrentEl) {
        falconCurrentEl.textContent = String(activeFalconIndex + 1).padStart(2, '0');
      }
      if (falconTitleEl) {
        falconTitleEl.textContent = exp.title;
      }
      if (falconDescEl) {
        falconDescEl.textContent = exp.desc;
      }
      if (falconLinksEl) {
        falconLinksEl.innerHTML = exp.links
          .map((link) => `<a href="${link.href}" class="btn-editorial-link">${link.label}</a>`)
          .join('');
      }
    };

    if (falconNextBtn) {
      falconNextBtn.addEventListener('click', () => {
        activeFalconIndex = (activeFalconIndex + 1) % totalExperiences;
        updateFalconCarousel();
      });
    }

    if (falconPrevBtn) {
      falconPrevBtn.addEventListener('click', () => {
        activeFalconIndex = (activeFalconIndex - 1 + totalExperiences) % totalExperiences;
        updateFalconCarousel();
      });
    }

    window.addEventListener('resize', updateFalconCarousel, { passive: true });
    updateFalconCarousel();
  }

  /* ------------------------------------------
     5B-ABOUT. GALERÍA PANORÁMICA DE /sobre-nosotros/ ("01 / 05 — Siguiente" · solo clic)
     ------------------------------------------ */
  const snGallery = document.getElementById('ca-sn-gallery');
  if (snGallery) {
    const snActiveImg = document.getElementById('ca-sn-gal-active');
    const snPreviewImg = document.getElementById('ca-sn-gal-preview');
    const snCounter = document.getElementById('ca-sn-gal-counter');
    const snPrevBtn = document.getElementById('ca-sn-gal-prev');
    const snNextBtn = document.getElementById('ca-sn-gal-next');

    const snSlides = [
      {
        src: '../Sobre%20Nosotros%20_%20Piedra%20de%20Agua%20Fuente%20Termal%20%26%20Spa/imgi_52_Banner-1-Roca-Dorada-1200x920-1.jpg',
        alt: 'Roca Dorada Hammam'
      },
      {
        src: '../assets/fotos/espacios/piedra-de-agua-experiencias-termales-piscina-principal.webp',
        alt: 'Vertiente Termal Volcánica'
      },
      {
        src: '../assets/fotos/espacios/piedra-de-agua-tour-termal-subterraneo-cueva-escalinata.webp',
        alt: 'Cuevas Subterráneas'
      },
      {
        src: '../assets/fotos/espacios/piedra-de-agua-experiencias-termales-piscina-japonesa-escalinata.webp',
        alt: 'Piscina japonesa termal'
      },
      {
        src: '../Referencias/Piedra%20de%20Agua%20Fuente%20Termal%20%26%20Spa%20_%20Cuenca%20-%20Ecuador/imgi_51_Home-Restaurante.webp',
        alt: 'Libélula Restaurante'
      }
    ];

    const totalSn = snSlides.length;
    let snIdx = 0;

    const renderSnSlide = () => {
      const curr = snSlides[snIdx];
      const next = snSlides[(snIdx + 1) % totalSn];
      if (snActiveImg) {
        snActiveImg.src = curr.src;
        snActiveImg.alt = curr.alt;
      }
      if (snPreviewImg) {
        snPreviewImg.src = next.src;
        snPreviewImg.alt = `Siguiente: ${next.alt}`;
      }
      if (snCounter) {
        snCounter.textContent = `${String(snIdx + 1).padStart(2, '0')} / ${String(totalSn).padStart(2, '0')}`;
      }
    };

    if (snNextBtn) {
      snNextBtn.addEventListener('click', () => {
        snIdx = (snIdx + 1) % totalSn;
        renderSnSlide();
      });
    }

    if (snPrevBtn) {
      snPrevBtn.addEventListener('click', () => {
        snIdx = (snIdx - 1 + totalSn) % totalSn;
        renderSnSlide();
      });
    }

    renderSnSlide();
  }

  window.addEventListener('load', () => {
    ScrollTrigger.refresh();
  });

  /* ------------------------------------------
     5C. ACTO 4 — BANDA PANORÁMICA FULL-BLEED (LEGACY IF PRESENT)
     ------------------------------------------ */
  const panoramicBand = document.querySelector('.ca-panoramic-band');
  const panoramicBandImg = panoramicBand ? panoramicBand.querySelector('img') : null;
  if (panoramicBand && panoramicBandImg) {
    gsap.fromTo(
      panoramicBandImg,
      { yPercent: -10 },
      {
        yPercent: 10,
        ease: 'none',
        scrollTrigger: {
          trigger: panoramicBand,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true
        }
      }
    );
  }

  /* ------------------------------------------
     5C. ACTO 5 — GALERÍA ESCALONADA ASIMÉTRICA (VELOCIDADES DIFERENCIALES + CORTINA)
     ------------------------------------------ */
  const staggerGrid = document.querySelector('.ca-stagger-grid');
  if (staggerGrid) {
    const staggerCols = gsap.utils.toArray('.ca-stagger-col[data-speed]', staggerGrid);

    // Velocidades diferenciales por columna solo en desktop (min-width: 900px)
    const staggerMM = gsap.matchMedia();
    staggerMM.add('(min-width: 900px)', () => {
      staggerCols.forEach((col) => {
        const speed = parseFloat(col.getAttribute('data-speed') || '0');
        if (!speed) return;
        gsap.to(col, {
          yPercent: speed,
          ease: 'none',
          scrollTrigger: {
            trigger: staggerGrid,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true
          }
        });
      });
    });

    // Cortina de revelado clip-path + zoom inverso en cada fotografía de terapias
    const staggerFrames = gsap.utils.toArray('.ca-stagger-media', staggerGrid);
    staggerFrames.forEach((frame) => {
      const img = frame.querySelector('img');

      gsap.fromTo(
        frame,
        { clipPath: 'inset(14% 0% 14% 0%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 1.4,
          ease: 'power4.out',
          clearProps: 'clipPath',
          scrollTrigger: {
            trigger: frame,
            start: 'top 86%',
            toggleActions: 'play none none none',
            once: true
          }
        }
      );

      if (img) {
        gsap.fromTo(
          img,
          { scale: 1.12 },
          {
            scale: 1.0,
            duration: 1.4,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: frame,
              start: 'top 86%',
              toggleActions: 'play none none none',
              once: true
            }
          }
        );
      }
    });
  }

  /* ------------------------------------------
     5D. ACTO 6A — LIBÉLULA RESTAURANTE (CORTINA HORIZONTAL CLIP-PATH)
     ------------------------------------------ */
  const gastroMedia = document.querySelector('.ca-gastronomy-media');
  if (gastroMedia) {
    const gastroImg = gastroMedia.querySelector('img');
    gsap.fromTo(
      gastroMedia,
      { clipPath: 'inset(0 100% 0 0)' },
      {
        clipPath: 'inset(0 0% 0 0)',
        duration: 1.45,
        ease: 'power4.out',
        clearProps: 'clipPath',
        scrollTrigger: {
          trigger: gastroMedia,
          start: 'top 85%',
          toggleActions: 'play none none none',
          once: true
        }
      }
    );

    if (gastroImg) {
      gsap.fromTo(
        gastroImg,
        { scale: 1.1 },
        {
          scale: 1.0,
          duration: 1.6,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: gastroMedia,
            start: 'top 85%',
            toggleActions: 'play none none none',
            once: true
          }
        }
      );
    }
  }

  /* ------------------------------------------
     5E. ACTO 6B — GALARDONES MUSEOGRÁFICOS (PARALLAX VERTICAL -8% -> +8%)
     ------------------------------------------ */
  const awardsShowcase = document.querySelector('.ca-awards-showcase');
  const awardsBg = awardsShowcase ? awardsShowcase.querySelector('.ca-awards-bg') : null;
  if (awardsShowcase && awardsBg) {
    gsap.fromTo(
      awardsBg,
      { yPercent: -8 },
      {
        yPercent: 8,
        ease: 'none',
        scrollTrigger: {
          trigger: awardsShowcase,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true
        }
      }
    );
  }

  /* ------------------------------------------
     5F. PASO C — FOOTER EN DOS ESTADOS: 100% FULL-BLEED -> TELÓN DERECHO DESLIZABLE 2026
     ------------------------------------------ */
  const footerStage = document.querySelector('.ca-footer-stage');
  const footerDrawer = document.getElementById('ca-footer-drawer');
  if (footerStage && footerDrawer) {
    const footerMM = gsap.matchMedia();
    footerMM.add('(min-width: 960px)', () => {
      gsap.fromTo(
        footerDrawer,
        { x: '100%' },
        {
          x: '0%',
          ease: 'none',
          scrollTrigger: {
            trigger: footerStage,
            start: 'top top',
            end: '+=115%',
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true
          }
        }
      );
    });
  }

  /* Aparición tipográfica segura (gsap.from con clearProps para cero elementos invisibles) */
  const editorialTextTargets = [
    'section:not(.ca-hero-morph-stage):not(.ca-hero-pure):not(.ca-extras-pinned):not(.orelune-how-section) h2',
    '.ca-manifesto-copy',
    '.ca-taste-caption',
    '.ca-taste-desc',
    '.ca-taste-actions',
    '.ca-awards-desc',
    '.ca-awards-museum'
  ];

  editorialTextTargets.forEach((selector) => {
    gsap.utils.toArray(selector).forEach((el) => {
      gsap.from(el, {
        y: 26,
        opacity: 0,
        duration: 0.95,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          toggleActions: 'play none none none',
          once: true
        }
      });
    });
  });

  // Recalcular triggers una vez que carguen imágenes y fuentes
  window.addEventListener('load', () => {
    ScrollTrigger.refresh();
  });

  /* ------------------------------------------
     6B. ORELUNE-INSPIRED SCROLL ANIMATIONS (BELOW HERO)
     ------------------------------------------ */
  // 1. Contadores numéricos animados ([data-counter-number])
  document.querySelectorAll('[data-counter-number]').forEach((el) => {
    const rawText = el.textContent.trim();
    const match = rawText.match(/^([^0-9]*)([0-9][0-9,]*\.?[0-9]*)(.*)$/);
    if (!match) return;

    const prefix = match[1];
    const rawNumber = match[2].replace(/,/g, '');
    const targetValue = parseFloat(rawNumber);
    const suffix = match[3];
    const useCommas = match[2].includes(',');
    const decimalPlaces = rawNumber.includes('.') ? rawNumber.split('.')[1].length : 0;

    const formatCounter = (val) => {
      const fixed = parseFloat(val.toFixed(decimalPlaces));
      return useCommas
        ? fixed.toLocaleString('en-US', {
          minimumFractionDigits: decimalPlaces,
          maximumFractionDigits: decimalPlaces
        })
        : fixed.toFixed(decimalPlaces);
    };

    const counter = { value: 0 };
    el.textContent = prefix + formatCounter(0) + suffix;

    gsap.to(counter, {
      value: targetValue,
      duration: 1.8,
      ease: 'power2.out',
      snap: { value: decimalPlaces === 0 ? 1 : 0.1 },
      scrollTrigger: {
        trigger: el,
        start: 'top 86%',
        toggleActions: 'play none none none',
        once: true
      },
      onUpdate() {
        el.textContent = prefix + formatCounter(counter.value) + suffix;
      }
    });
  });

  // 2. Revelado de imágenes estilo Berg&Berg (.or-curtain-frame: cortina + blur-to-sharp + descompresión)
  gsap.utils.toArray('.or-curtain-frame').forEach((frame) => {
    const curtain = frame.querySelector('.or-curtain-bg');
    const img = frame.querySelector('img');

    if (curtain) {
      gsap.fromTo(
        curtain,
        { scaleY: 1 },
        {
          scaleY: 0,
          duration: 1.05,
          ease: 'power3.inOut',
          transformOrigin: '50% 0%',
          scrollTrigger: {
            trigger: frame,
            start: 'top 86%',
            toggleActions: 'play none none none',
            once: true
          }
        }
      );
    }

    if (img) {
      gsap.fromTo(
        img,
        { scale: 1.08, filter: 'blur(10px)', opacity: 0.35 },
        {
          scale: 1,
          filter: 'blur(0px)',
          opacity: 1,
          duration: 1.35,
          ease: 'power3.out',
          clearProps: 'transform,filter,opacity',
          scrollTrigger: {
            trigger: frame,
            start: 'top 86%',
            toggleActions: 'play none none none',
            once: true
          }
        }
      );
    }
  });

  // 2B. Entrada de fondo del Hero editorial (.or-about-hero-bg) estilo Berg&Berg
  const aboutHeroBg = document.getElementById('or-about-hero-bg');
  if (aboutHeroBg) {
    gsap.fromTo(
      aboutHeroBg,
      { scale: 1.09, filter: 'blur(10px)', opacity: 0.65 },
      {
        scale: 1,
        filter: 'blur(0px)',
        opacity: 1,
        duration: 1.45,
        ease: 'power3.out',
        clearProps: 'filter,opacity'
      }
    );
  }

  // 2C. Revelado palabra por palabra con blur(10px) + y(12px) estilo Berg&Berg
  function splitToBergbergWords(el) {
    if (!el || el.dataset.bbSplit === '1') return;
    el.dataset.bbSplit = '1';

    function wrapTextNodes(node) {
      if (node.nodeType === Node.TEXT_NODE) {
        const parts = node.textContent.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            frag.appendChild(document.createTextNode(part));
          } else {
            const span = document.createElement('span');
            span.className = 'bb-word';
            span.textContent = part;
            frag.appendChild(span);
          }
        });
        node.parentNode.replaceChild(frag, node);
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        Array.from(node.childNodes).forEach(wrapTextNodes);
      }
    }

    Array.from(el.childNodes).forEach(wrapTextNodes);
  }

  const bergbergHeadings = gsap.utils.toArray(
    '.or-about-hero-title, .or-services-title, .or-philosophy-title, .or-journey-title, .or-process-title, .or-faq-title, .or-cta-title, .or-contact-title'
  );

  bergbergHeadings.forEach((heading) => {
    splitToBergbergWords(heading);
    const words = heading.querySelectorAll('.bb-word');
    if (!words.length) return;

    const isHeroTitle = heading.classList.contains('or-about-hero-title');
    gsap.fromTo(
      words,
      { opacity: 0, y: 12, filter: 'blur(10px)' },
      {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        duration: 0.85,
        stagger: 0.036,
        ease: 'power3.out',
        clearProps: 'transform,opacity,filter',
        ...(isHeroTitle
          ? { delay: 0.12 }
          : {
              scrollTrigger: {
                trigger: heading,
                start: 'top 88%',
                toggleActions: 'play none none none',
                once: true
              }
            })
      }
    );
  });

  // 3. Recorrido en Zigzag con Trazo Topográfico + Cierre Panorámico de Cifras (Estilo Flyward)
  const flywardCanvas = document.getElementById('flyward-path-canvas');
  const flywardGoldPath = document.getElementById('flyward-gold-path');
  if (flywardCanvas && flywardGoldPath) {
    const pathLen = flywardGoldPath.getTotalLength();
    gsap.set(flywardGoldPath, {
      strokeDasharray: pathLen,
      strokeDashoffset: pathLen
    });

    gsap.to(flywardGoldPath, {
      strokeDashoffset: 0,
      ease: 'none',
      scrollTrigger: {
        trigger: flywardCanvas,
        start: 'top 75%',
        end: 'bottom 35%',
        scrub: 0.6
      }
    });

    const flywardSteps = gsap.utils.toArray('.flyward-step', flywardCanvas);
    flywardSteps.forEach((step) => {
      const fig = step.querySelector('.flyward-step-fig');
      const img = step.querySelector('.flyward-step-fig img');

      if (fig) {
        gsap.fromTo(
          fig,
          { clipPath: 'inset(100% 0% 0% 0%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 1.4,
            ease: 'power4.out',
            scrollTrigger: {
              trigger: step,
              start: 'top 84%',
              once: true
            }
          }
        );
      }

      if (img) {
        gsap.fromTo(
          img,
          { scale: 1.15 },
          {
            scale: 1,
            duration: 1.8,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: step,
              start: 'top 84%',
              once: true
            }
          }
        );
      }
    });

    // Parallax diferencial entre fotos y bloques de texto en desktop
    const flywardParallaxMM = gsap.matchMedia();
    flywardParallaxMM.add('(min-width: 860px)', () => {
      flywardSteps.forEach((step, idx) => {
        const copy = step.querySelector('.flyward-step-copy');
        const isOdd = idx % 2 === 0;
        gsap.fromTo(
          step,
          { yPercent: isOdd ? -4 : 5 },
          {
            yPercent: isOdd ? 4 : -5,
            ease: 'none',
            scrollTrigger: {
              trigger: step,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true
            }
          }
        );
        if (copy) {
          gsap.fromTo(
            copy,
            { yPercent: 8 },
            {
              yPercent: -8,
              ease: 'none',
              scrollTrigger: {
                trigger: step,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true
              }
            }
          );
        }
      });
    });
  }

  // 3B. Fase 2 — Emergencia desde las Rocas + Conteo Progresivo (.flyward-experience-stage)
  const flywardExpStage = document.getElementById('flyward-experience-stage');
  if (flywardExpStage) {
    const statRises = gsap.utils.toArray('.flyward-stat-rise', flywardExpStage);
    const statCounts = gsap.utils.toArray('.flyward-stat-count', flywardExpStage);
    const statStars = gsap.utils.toArray('.flyward-stat-star', flywardExpStage);

    if (statRises.length > 0) {
      gsap.fromTo(
        statRises,
        { yPercent: 105, opacity: 0.25 },
        {
          yPercent: 0,
          opacity: 1,
          ease: 'none',
          stagger: 0.08,
          scrollTrigger: {
            trigger: flywardExpStage,
            start: 'top 80%',
            end: 'center 50%',
            scrub: 0.7
          }
        }
      );
    }

    statCounts.forEach((el) => {
      gsap.from(el, {
        innerText: 0,
        duration: 1.4,
        ease: 'power2.out',
        snap: { innerText: 1 },
        scrollTrigger: {
          trigger: flywardExpStage,
          start: 'top 72%',
          once: true
        }
      });
    });

    if (statStars.length > 0) {
      gsap.fromTo(
        statStars,
        { scale: 0, rotation: -45, opacity: 0 },
        {
          scale: 1,
          rotation: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.1,
          delay: 0.45,
          ease: 'back.out(1.6)',
          scrollTrigger: {
            trigger: flywardExpStage,
            start: 'top 72%',
            once: true
          }
        }
      );
    }
  }

  // 4. Aparición escalonada de preguntas frecuentes (.or-faq-item)
  const faqList = document.querySelector('.or-faq-list');
  if (faqList) {
    const faqItems = gsap.utils.toArray('.or-faq-item', faqList);
    if (faqItems.length > 0) {
      gsap.from(faqItems, {
        y: 22,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: faqList,
          start: 'top 85%',
          toggleActions: 'play none none none',
          once: true
        }
      });
    }
  }

  // 5. Eyebrows y textos introductorios con blur-to-sharp estilo Berg&Berg
  gsap.utils.toArray('.or-eyebrow, .or-process-lead, .or-services-lead, .or-faq-sub, .or-contact-lead, .or-about-hero-desc').forEach((el) => {
    const isHeroEl = Boolean(el.closest('.or-about-hero'));
    gsap.fromTo(
      el,
      { y: 12, opacity: 0, filter: 'blur(8px)' },
      {
        y: 0,
        opacity: 1,
        filter: 'blur(0px)',
        duration: 0.9,
        ease: 'power3.out',
        clearProps: 'transform,opacity,filter',
        ...(isHeroEl
          ? { delay: 0.22 }
          : {
              scrollTrigger: {
                trigger: el,
                start: 'top 89%',
                toggleActions: 'play none none none',
                once: true
              }
            })
      }
    );
  });

  // 6. Tarjetas de premios, Servicios, Tarifas y Contacto
  ['.or-awards-grid .or-award-item', '.or-why-grid .or-why-card', '.or-pricing-shell .or-pricing-card', '.or-contact-cards .or-contact-card'].forEach((sel) => {
    const items = gsap.utils.toArray(sel);
    if (items.length > 0) {
      gsap.from(items, {
        y: 28,
        opacity: 0,
        duration: 0.85,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: items[0].parentElement,
          start: 'top 85%',
          toggleActions: 'play none none none',
          once: true
        }
      });
    }
  });

  // 7. Filas 50/50 de Nuestra Filosofía (.or-philosophy-info)
  gsap.utils.toArray('.or-philosophy-row').forEach((row) => {
    const infoCard = row.querySelector('.or-philosophy-info');
    if (infoCard) {
      gsap.from(infoCard, {
        y: 34,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: row,
          start: 'top 85%',
          toggleActions: 'play none none none',
          once: true
        }
      });
    }
  });
}

/* ==========================================
   ORELUNE INTERACTIVE FAQ ACCORDION
   ========================================== */
function initCartBadgeSync() {
  try {
    const saved = JSON.parse(localStorage.getItem('pda_cart') || '[]');
    if (!Array.isArray(saved)) return;
    const totalCount = saved.reduce((acc, item) => acc + (Number(item.qty) || 0), 0);
    document.querySelectorAll('.cart-badge').forEach((badge) => {
      badge.textContent = String(totalCount);
    });
  } catch (e) {}
}

function initActiveDrawerLink() {
  const links = document.querySelectorAll('#ca-drawer .ca-drawer-link');
  if (!links.length) return;

  const normalizePath = (urlStr) => {
    try {
      const u = new URL(urlStr, window.location.href);
      let p = u.pathname.replace(/\/index\.html$/i, '/');
      if (!p.endsWith('/')) p += '/';
      return p;
    } catch (e) {
      return '';
    }
  };

  const currentPath = normalizePath(window.location.href);
  links.forEach((link) => {
    const targetPath = normalizePath(link.getAttribute('href') || '');
    if (!targetPath || targetPath !== currentPath) return;

    link.classList.add('is-active');
    link.setAttribute('aria-current', 'page');

    if (!link.querySelector('.ca-drawer-current')) {
      const badge = document.createElement('span');
      badge.className = 'ca-drawer-current';
      badge.textContent = 'Actual';
      link.appendChild(badge);
    }

    const preview = link.getAttribute('data-preview');
    const previewImg = document.getElementById('ca-drawer-preview');
    if (preview && previewImg) {
      previewImg.src = preview;
    }
  });
}

function initOreluneInteractions() {
  // Control ambiental en el hero de Sobre Nosotros
  const aboutBg = document.getElementById('or-about-hero-bg');
  const aboutPauseBtn = document.getElementById('or-about-ambient-btn');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (aboutBg && typeof gsap !== 'undefined' && !prefersReducedMotion) {
    const aboutKenBurns = gsap.to(aboutBg, {
      scale: 1.07,
      duration: 22,
      ease: 'sine.inOut',
      repeat: -1,
      yoyo: true
    });

    if (aboutPauseBtn) {
      aboutPauseBtn.addEventListener('click', () => {
        const paused = aboutKenBurns.paused();
        aboutKenBurns.paused(!paused);
        const icon = aboutPauseBtn.querySelector('i');
        if (icon) {
          icon.className = paused ? 'ph-bold ph-pause' : 'ph-bold ph-play';
        }
        aboutPauseBtn.setAttribute(
          'aria-label',
          paused ? 'Pausar movimiento de fondo' : 'Reanudar movimiento de fondo'
        );
      });
    }
  }

  (function initRouteSilkWaterRibbon() {
    const canvas = document.getElementById('route-silk-water-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const routeSection = canvas.parentElement;
    const guideSvg = routeSection.querySelector('svg');
    const guidePath = guideSvg ? (guideSvg.querySelector('#flyward-gold-path') || guideSvg.querySelector('path')) : null;
    if (!guideSvg || !guidePath) return;

    let w = 0;
    let h = 0;
    let spine = [];
    let targetProgress = 0;
    let currentProgress = 0;

    const silkStrands = [
      { color: 'rgba(196, 181, 162, 0.22)', width: 1.4, amp: 22, freq: 0.045, phase: 0.0, speed: 0.9 },
      { color: 'rgba(208, 195, 178, 0.28)', width: 1.2, amp: 18, freq: 0.055, phase: 0.7, speed: 1.1 },
      { color: 'rgba(182, 166, 146, 0.30)', width: 1.6, amp: 14, freq: 0.040, phase: 1.3, speed: 0.8 },
      { color: 'rgba(216, 205, 190, 0.26)', width: 1.1, amp: 26, freq: 0.050, phase: 1.9, speed: 1.2 },
      { color: 'rgba(190, 174, 155, 0.32)', width: 1.5, amp: 11, freq: 0.062, phase: 2.5, speed: 1.0 },
      { color: 'rgba(222, 212, 198, 0.30)', width: 1.0, amp: 20, freq: 0.048, phase: 3.1, speed: 1.3 },
      { color: 'rgba(186, 170, 150, 0.26)', width: 1.3, amp: 16, freq: 0.058, phase: 3.8, speed: 0.85 },
      { color: 'rgba(202, 188, 170, 0.24)', width: 1.2, amp: 24, freq: 0.042, phase: 4.4, speed: 0.95 },
      { color: 'rgba(226, 217, 204, 0.32)', width: 1.0, amp: 19, freq: 0.052, phase: 5.0, speed: 1.15 },
      { color: 'rgba(194, 179, 160, 0.28)', width: 1.3, amp: 13, freq: 0.065, phase: 5.6, speed: 1.05 },
      { color: 'rgba(178, 162, 142, 0.24)', width: 1.1, amp: 28, freq: 0.038, phase: 0.4, speed: 0.75 },
      { color: 'rgba(214, 203, 188, 0.30)', width: 0.9, amp: 15, freq: 0.060, phase: 2.1, speed: 1.25 }
    ];

    function sampleSpine() {
      const rect = routeSection.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const svgRect = guideSvg.getBoundingClientRect();
      const vb = guideSvg.viewBox.baseVal;
      const scaleX = vb && vb.width ? svgRect.width / vb.width : 1;
      const scaleY = vb && vb.height ? svgRect.height / vb.height : 1;
      const offX = svgRect.left - rect.left;
      const offY = svgRect.top - rect.top;

      const totalLen = guidePath.getTotalLength();
      const samples = 240;
      spine = [];

      for (let i = 0; i <= samples; i++) {
        const dist = (i / samples) * totalLen;
        const p0 = guidePath.getPointAtLength(dist);
        const p1 = guidePath.getPointAtLength(Math.min(totalLen, dist + 2));
        const dx = (p1.x - p0.x) * scaleX;
        const dy = (p1.y - p0.y) * scaleY;
        const ang = Math.atan2(dy, dx);
        spine.push({
          x: offX + p0.x * scaleX,
          y: offY + p0.y * scaleY,
          nx: -Math.sin(ang),
          ny: Math.cos(ang),
          t: i / samples
        });
      }

      if (spine.length > 1) {
        const last = spine[spine.length - 1];
        const extraSteps = 35;
        const targetBottomY = h - 18;
        const spanY = Math.max(120, targetBottomY - last.y);
        for (let j = 1; j <= extraSteps; j++) {
          const ratio = j / extraSteps;
          const swayX = Math.sin(ratio * Math.PI) * 28;
          const x = last.x + swayX;
          const y = last.y + ratio * spanY;
          const ang = Math.atan2(spanY / extraSteps, Math.cos(ratio * Math.PI) * 2.5);
          spine.push({
            x,
            y,
            nx: -Math.sin(ang),
            ny: Math.cos(ang),
            t: 1
          });
        }
      }
    }

    sampleSpine();
    window.addEventListener('resize', sampleSpine);
    window.addEventListener('load', sampleSpine);
    setTimeout(sampleSpine, 350);

    function updateFallbackProgress() {
      const rect = routeSection.getBoundingClientRect();
      if (!rect.height) return;
      const p = (window.innerHeight * 0.68 - rect.top) / rect.height;
      targetProgress = Math.max(0, Math.min(1, p));
    }

    window.addEventListener('scroll', updateFallbackProgress, { passive: true });
    updateFallbackProgress();

    if (typeof ScrollTrigger !== 'undefined') {
      ScrollTrigger.create({
        trigger: routeSection,
        start: 'top 65%',
        end: 'bottom 58%',
        scrub: true,
        onUpdate: (self) => {
          targetProgress = self.progress;
        }
      });
    }

    function drawSilkRibbon() {
      ctx.clearRect(0, 0, w, h);
      currentProgress += (targetProgress - currentProgress) * 0.14;
      if (spine.length < 4 || currentProgress <= 0.005) {
        requestAnimationFrame(drawSilkRibbon);
        return;
      }

      const time = performance.now() * 0.0011;
      const maxIdx = Math.max(2, Math.floor(currentProgress * (spine.length - 1)));

      ctx.beginPath();
      for (let i = 0; i <= maxIdx; i++) {
        const pt = spine[i];
        const envelope = Math.sin((i / maxIdx) * Math.PI);
        const spread = (14 + envelope * 18) + Math.sin(i * 0.05 - time) * 8;
        const x = pt.x + pt.nx * spread;
        const y = pt.y + pt.ny * spread;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      for (let i = maxIdx; i >= 0; i--) {
        const pt = spine[i];
        const envelope = Math.sin((i / maxIdx) * Math.PI);
        const spread = -((14 + envelope * 18) + Math.cos(i * 0.045 - time * 0.9) * 8);
        const x = pt.x + pt.nx * spread;
        const y = pt.y + pt.ny * spread;
        ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(204, 190, 172, 0.11)';
      ctx.fill();

      for (let s = 0; s < silkStrands.length; s++) {
        const strand = silkStrands[s];
        ctx.beginPath();
        for (let i = 0; i <= maxIdx; i++) {
          const pt = spine[i];
          const tipFade = Math.min(1, (maxIdx - i) / 14);
          const startFade = Math.min(1, i / 12);
          const envelope = tipFade * startFade;

          const wave1 = Math.sin(i * strand.freq - time * strand.speed + strand.phase) * strand.amp;
          const wave2 = Math.cos(i * (strand.freq * 0.55) + time * 0.6 + strand.phase) * (strand.amp * 0.45);
          const offset = (wave1 + wave2) * envelope;

          const x = pt.x + pt.nx * offset;
          const y = pt.y + pt.ny * offset;

          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = strand.color;
        ctx.lineWidth = strand.width;
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      requestAnimationFrame(drawSilkRibbon);
    }

    drawSilkRibbon();
  })();

  (function initVolcanicRockCut() {
    const photoLayer = document.querySelector('.flyward-experience-stage .experience-photo-layer');
    const stage = document.querySelector('.flyward-experience-stage');
    const edgeCanvas = document.getElementById('volcanic-rock-seam-edge');
    if (!photoLayer || !stage) return;

    const maskCanvas = document.createElement('canvas');
    const mCtx = maskCanvas.getContext('2d');
    const eCtx = edgeCanvas ? edgeCanvas.getContext('2d') : null;

    let w = 0;
    let h = 0;
    const bandHeight = 220;

    function fracturedRockY(x, baseLine) {
      const nx = x * 0.0042;
      const ridge1 = Math.pow(1 - Math.abs(Math.sin(nx * 1.15 + 0.35)), 1.65) * 62;
      const ridge2 = Math.pow(1 - Math.abs(Math.sin(nx * 2.9 + 1.9)), 1.4) * 28;
      const crag = (1 - Math.abs(Math.cos(nx * 7.4 - 0.8))) * 13;
      const chip = (1 - Math.abs(Math.sin(nx * 19.5 + 2.1))) * 5;
      const micro = Math.sin(x * 0.14) * 1.6 + Math.cos(x * 0.31) * 0.9;
      return baseLine - (ridge1 + ridge2 + crag + chip + micro);
    }

    function resizeCanvases() {
      const rect = photoLayer.getBoundingClientRect();
      w = Math.max(320, Math.floor(rect.width));
      h = Math.max(400, Math.floor(rect.height));
      maskCanvas.width = w;
      maskCanvas.height = h;
      if (edgeCanvas) {
        edgeCanvas.width = w;
        edgeCanvas.height = 260;
      }
    }

    function renderRockEdge(progress) {
      mCtx.clearRect(0, 0, w, h);
      mCtx.fillStyle = '#000000';

      const rise = progress * 36;
      const baseLine = bandHeight - 34 - rise;

      mCtx.beginPath();
      mCtx.moveTo(0, h);
      for (let x = 0; x <= w; x += 1) {
        mCtx.lineTo(x, fracturedRockY(x, baseLine));
      }
      mCtx.lineTo(w, h);
      mCtx.closePath();
      mCtx.fill();

      const dataUrl = maskCanvas.toDataURL('image/png');
      photoLayer.style.webkitMaskImage = `url(${dataUrl})`;
      photoLayer.style.maskImage = `url(${dataUrl})`;

      if (eCtx && edgeCanvas) {
        eCtx.clearRect(0, 0, w, edgeCanvas.height);

        eCtx.beginPath();
        for (let x = 0; x <= w; x += 2) {
          const yTop = fracturedRockY(x, baseLine) - 1.5;
          if (x === 0) eCtx.moveTo(x, yTop);
          else eCtx.lineTo(x, yTop);
        }
        for (let x = w; x >= 0; x -= 2) {
          const thickness = 2.5 + Math.abs(Math.sin(x * 0.025)) * 3.5;
          const yBot = fracturedRockY(x, baseLine) + thickness;
          eCtx.lineTo(x, yBot);
        }
        eCtx.closePath();
        eCtx.fillStyle = 'rgba(198, 182, 162, 0.55)';
        eCtx.fill();

        eCtx.beginPath();
        for (let x = 0; x <= w; x += 2) {
          const yLip = fracturedRockY(x, baseLine) + 1.5;
          if (x === 0) eCtx.moveTo(x, yLip);
          else eCtx.lineTo(x, yLip);
        }
        eCtx.strokeStyle = 'rgba(42, 24, 16, 0.42)';
        eCtx.lineWidth = 1.4;
        eCtx.stroke();
      }
    }

    let currentProgress = 0.55;
    resizeCanvases();
    renderRockEdge(currentProgress);

    window.__renderVolcanicRockCut = () => {
      resizeCanvases();
      renderRockEdge(currentProgress);
    };

    window.addEventListener('resize', () => {
      resizeCanvases();
      renderRockEdge(currentProgress);
    });

    if (typeof ScrollTrigger !== 'undefined') {
      ScrollTrigger.create({
        trigger: stage,
        start: 'top 95%',
        end: 'top 15%',
        scrub: true,
        onUpdate: (self) => {
          currentProgress = self.progress;
          renderRockEdge(currentProgress);
        }
      });
    }
  })();



  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    const awardsPanoImg = document.querySelector('.awards-panoramic-frame img');
    if (awardsPanoImg) {
      gsap.fromTo(
        awardsPanoImg,
        { scale: 1.08 },
        {
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '.awards-panoramic-stage',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1
          }
        }
      );
    }
  }

  const faqItems = document.querySelectorAll('.or-faq-item');
  if (!faqItems.length) return;

  faqItems.forEach((item) => {
    const trigger = item.querySelector('.or-faq-trigger');
    if (!trigger) return;

    trigger.addEventListener('click', () => {
      const isOpen = item.classList.contains('is-open');

      faqItems.forEach((other) => {
        other.classList.remove('is-open');
        const otherBtn = other.querySelector('.or-faq-trigger');
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
      });

      if (!isOpen) {
        item.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });
}
