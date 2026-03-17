#ifdef GL_ES
precision mediump float;
#endif

// ─── UNIFORMS ────────────────────────────────────────────────────────────────
uniform vec2      u_resolution;
uniform vec2      u_mouse;
uniform float     u_time;
uniform float     u_audio;
uniform float     u_audioBass;
uniform float     u_audioHigh;
uniform sampler2D u_spectrum;

// ─── CONSTANTES ──────────────────────────────────────────────────────────────
#define PI  3.14159265358979
#define TAU 6.28318530717958

// ─── COORDENADAS ─────────────────────────────────────────────────────────────

vec2 getUV() {
  return gl_FragCoord.xy / u_resolution;
}

vec2 getCenteredUV() {
  return (gl_FragCoord.xy * 2.0 - u_resolution) / u_resolution.y;
}

vec2 getPolarUV() {
  vec2 centered = (gl_FragCoord.xy * 2.0 - u_resolution) / u_resolution.y;
  float angle   = atan(centered.y, centered.x) / TAU + 0.5;
  float radius  = length(centered);
  return vec2(angle, radius);
}

// ─── ESPECTRO ────────────────────────────────────────────────────────────────

float getSpectrum(float band) {
  return texture2D(u_spectrum, vec2(band, 0.5)).r;
}

float getSpectrumBand(int band) {
  float t = (float(band) + 0.5) / 32.0;
  return texture2D(u_spectrum, vec2(t, 0.5)).r;
}

// ─── MATEMÁTICAS ─────────────────────────────────────────────────────────────

float safeDivide(float a, float b) {
  return a / max(abs(b), 0.0001);
}

vec2 safeDivide(vec2 a, vec2 b) {
  return a / max(abs(b), vec2(0.0001));
}

float remap(float value, float inMin, float inMax, float outMin, float outMax) {
  return outMin + (value - inMin) * (outMax - outMin) / (inMax - inMin);
}

float safeTan(float x) {
  return sin(x) / max(abs(cos(x)), 0.0001);
}

float random(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

float random(float x) {
  return fract(sin(x * 127.1) * 43758.5453);
}

// ─── NOISE ───────────────────────────────────────────────────────────────────

float noise(vec2 st) {
  vec2 i = floor(st);
  vec2 f = fract(st);

  float a = random(i);
  float b = random(i + vec2(1.0, 0.0));
  float c = random(i + vec2(0.0, 1.0));
  float d = random(i + vec2(1.0, 1.0));

  vec2 u = f * f * (3.0 - 2.0 * f);

  return mix(a, b, u.x) +
         (c - a) * u.y * (1.0 - u.x) +
         (d - b) * u.x * u.y;
}

float noise1D(float value) {
  return cos(value + cos(value * 0.5) * 100.0) * 0.5 + 0.5;
}

// ─── FORMAS 2D ───────────────────────────────────────────────────────────────

float circleFill(vec2 center, vec2 uv, float radius) {
  return 1.0 - step(radius, distance(center, uv));
}

// ─── COLOR ───────────────────────────────────────────────────────────────────

vec3 palette(float t) {
  vec3 a = vec3(0.5,   0.5,   0.5);
  vec3 b = vec3(0.5,   0.5,   0.5);
  vec3 c = vec3(1.0,   1.0,   1.0);
  vec3 d = vec3(0.263, 0.416, 0.557);
  return a + b * cos(TAU * (c * t + d));
}

vec3 gradient2(float t, vec3 colorA, vec3 colorB) {
  return mix(colorA, colorB, clamp(t, 0.0, 1.0));
}

vec3 colorRamp(float t) {
  vec3 c0 = vec3(0.05, 0.0,  0.2);
  vec3 c1 = vec3(0.8,  0.1,  0.3);
  vec3 c2 = vec3(1.0,  0.6,  0.0);
  vec3 c3 = vec3(1.0,  1.0,  0.9);

  float s = clamp(t, 0.0, 1.0) * 3.0;

  vec3 color = mix(c0, c1, clamp(s,        0.0, 1.0));
  color      = mix(color, c2, clamp(s - 1.0, 0.0, 1.0));
  color      = mix(color, c3, clamp(s - 2.0, 0.0, 1.0));

  return color;
}

// ─── SDF 3D ──────────────────────────────────────────────────────────────────

float sdSphere(vec3 p, float s) {
  return length(p) - s;
}

float sdBox(vec3 p, vec3 b) {
  vec3 q = abs(p) - b;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0);
}

float sdOctahedron(vec3 p, float s) {
  p = abs(p);
  return (p.x + p.y + p.z - s) * 0.57735027;
}

float smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * h * k * (1.0 / 6.0);
}

// ─── ROTACIONES ──────────────────────────────────────────────────────────────

mat2 rot2D(float angle) {
  float s = sin(angle);
  float c = cos(angle);
  return mat2(c, -s, s, c);
}

vec3 rot3D(vec3 p, vec3 axis, float angle) {
  return mix(dot(axis, p) * axis, p, cos(angle)) + cross(axis, p) * sin(angle);
}

// ─── FUNCIONES DEL SHADER ────────────────────────────────────────────────────

vec3 tanCircles(vec2 uv) {
  float uv2 = sin(uv.x * 10.0 * uv.y - abs(u_time * 0.5));
  float uv3 = sin(safeDivide(uv.x * 10.0, uv.y) - abs(u_time * 0.05)) - 0.5;

  float R = fract(uv2 * uv3);
  float G = uv3 - uv.x;
  float B = uv.x;
  vec3 figure = vec3(R, G, B);

  float circulo = smoothstep(0.5, distance(vec2(0.0), uv * fract(u_time * 0.5) * 10.0), 0.75) * -1.0;

  for(float i = 0.0; i < 200.0; i += 10.0) {
    circulo = smoothstep(0.0, distance(
      vec2(0.5 * (tan(i * uv.x + u_time * 100.0 * uv.y + u_time * 100.0) * 10.0)),
      uv * fract(u_time * 0.5) * 100.0
    ), 0.75) * -1.0;
    figure += vec3(circulo);
  }

  return figure;
}

// ─── MAIN ────────────────────────────────────────────────────────────────────
void main() {
  vec2 st  = getUV();
  vec2 uv  = getCenteredUV();
  vec2 pol = getPolarUV();

  vec3 color = tanCircles(uv);

  gl_FragColor = vec4(color, 1.0);
}