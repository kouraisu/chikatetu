import * as THREE from 'three';

export const VHSShader = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    uTime: { value: 0 },
    uNoiseIntensity: { value: 0.078 },
    uGlitchIntensity: { value: 0.0 },
    uChromaticAberration: { value: 0.0018 },
    uScareFlash: { value: 0.0 },
    uRedTint: { value: 0.0 },
    uResolution: { value: new THREE.Vector2(1280, 720) },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uNoiseIntensity;
    uniform float uGlitchIntensity;
    uniform float uChromaticAberration;
    uniform float uScareFlash;
    uniform float uRedTint;
    uniform vec2 uResolution;
    varying vec2 vUv;

    float rand(vec2 co) {
      return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453);
    }

    vec2 barrelDistort(vec2 uv, float k) {
      vec2 centered = uv - 0.5;
      float r2 = dot(centered, centered);
      return 0.5 + centered * (1.0 + k * r2);
    }

    void main() {
      vec2 uv = barrelDistort(vUv, 0.08 + uGlitchIntensity * 0.16);

      // Out of curved CRT border
      if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
        gl_FragColor = vec4(0.015, 0.015, 0.018, 1.0);
        return;
      }

      // VHS horizontal tracking jitter + random tear bands
      float lineNoise = rand(vec2(floor(uv.y * 220.0), floor(uTime * 28.0)));
      float tearBand = step(0.96 - uGlitchIntensity * 0.35, rand(vec2(floor(uv.y * 22.0), floor(uTime * 15.0))));
      float tearShift = (lineNoise - 0.5) * (0.001 + uGlitchIntensity * 0.085) * (0.25 + tearBand * 2.4);

      // Bottom tape head switching noise strip (kept subtle)
      float headSwitch = smoothstep(0.025, 0.0, uv.y);
      tearShift += headSwitch * (rand(vec2(uv.y * 100.0, uTime)) - 0.5) * 0.03;

      vec2 sampleUv = vec2(clamp(uv.x + tearShift, 0.001, 0.999), uv.y);

      // Chromatic aberration
      float ca = uChromaticAberration + uGlitchIntensity * 0.016;
      vec2 dir = sampleUv - 0.5;
      float r = texture2D(tDiffuse, clamp(sampleUv - dir * ca, 0.001, 0.999)).r;
      float g = texture2D(tDiffuse, sampleUv).g;
      float b = texture2D(tDiffuse, clamp(sampleUv + dir * ca, 0.001, 0.999)).b;
      vec3 col = vec3(r, g, b);

      // Balanced camcorder shadow lift (slightly darker mood while keeping corridors readable)
      col = pow(max(col, 0.0), vec3(0.90)) * 1.06;

      // Subtle scanlines
      float scan = sin(uv.y * uResolution.y * 1.15) * 0.018;
      col -= scan;

      // Balanced VHS film grain & tracking snow
      float grain = (rand(uv * uResolution * 0.45 + uTime * 37.0) - 0.5) * (uNoiseIntensity + uGlitchIntensity * 0.34);
      col += grain;

      // White static snow streaks during strong glitches
      float snow = step(0.992 - uGlitchIntensity * 0.14, rand(vec2(floor(uv.x * 140.0), floor(uv.y * 240.0) + uTime * 90.0)));
      col += vec3(snow * (0.25 + uGlitchIntensity * 0.65));

      // Red emergency tint & scare flash
      col = mix(col, col * vec3(1.55, 0.34, 0.3), uRedTint);
      col += vec3(0.9, 0.12, 0.12) * uScareFlash * 0.65;

      // CRT/lens vignette
      float dist = distance(vUv, vec2(0.5));
      float vig = smoothstep(0.42, 0.96, dist);
      col *= (1.0 - vig * 0.34);

      gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }
  `,
};
