export const CARD_VERTEX_SHADER = `
  uniform float uTime;
  uniform float uSpeed;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    float wave = sin(p.x * 2.0 + uTime * 2.2) * 0.5 + cos(p.y * 2.2 + uTime * 2.2) * 0.5;
    p.z += wave * clamp(abs(uSpeed) * 0.08, 0.0, 0.28);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

export const CARD_FRAGMENT_SHADER = `
  precision highp float;
  uniform sampler2D tMap;
  uniform vec2 uPlaneSizes;
  uniform float uBorderRadius;
  uniform float uHover;
  uniform vec3 uAccent;
  varying vec2 vUv;

  float roundedBoxSDF(vec2 p, vec2 b, float r) {
    vec2 d = abs(p) - b + vec2(r);
    return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r;
  }

  void main() {
    vec2 halfSize = uPlaneSizes * 0.5;
    float r = uBorderRadius * min(uPlaneSizes.x, uPlaneSizes.y);
    vec2 p = (vUv - 0.5) * uPlaneSizes;
    float d = roundedBoxSDF(p, halfSize, r);
    float alpha = 1.0 - smoothstep(-0.025, 0.025, d);
    if (alpha <= 0.001) discard;

    vec4 tex = texture2D(tMap, vUv);
    float edge = 1.0 - smoothstep(0.0, 0.06, abs(d));
    vec3 rimColor = mix(uAccent * 0.45, uAccent, uHover);
    vec3 color = mix(tex.rgb, rimColor, edge * (0.35 + 0.65 * uHover));
    gl_FragColor = vec4(color, alpha);
  }
`;

