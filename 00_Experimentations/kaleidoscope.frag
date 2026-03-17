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
#define MAX_STEPS 80
#define MAX_DIST  100.0
#define SURF_DIST 0.001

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

// ─── FORMAS 2D ───────────────────────────────────────────────────────────────

float circleFill(vec2 center, vec2 uv, float radius) {
  return 1.0 - step(radius, distance(center, uv));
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

// ─── PALETTE ─────────────────────────────────────────────────────────────────

vec3 palette(float t) {
  vec3 a = vec3(.9, .0, .7);
  vec3 b = vec3(1.0, 0.0, 0.8667);
  vec3 c = vec3(.25, .5, 1.);
  vec3 d = vec3(0.25, 0.0, 0.95);
  return a + b * cos(TAU * (c * t + d));
}

// ─── SCENE ───────────────────────────────────────────────────────────────────

float map(vec3 p) {
  p.z += u_time * 0.4;
  p.xy = mod(p.xy, abs(sin(u_time * 0.25)) * 2.0) - 0.2;
  p.z  = mod(p.z, 0.5) - 0.5;
  return sdOctahedron(p, 0.15);
}

// ─── NORMALES ────────────────────────────────────────────────────────────────

vec3 calcNormal(vec3 p) {
  vec2 e = vec2(0.001, 0.0);
  return normalize(vec3(
    map(p + e.xyy) - map(p - e.xyy),
    map(p + e.yxy) - map(p - e.yxy),
    map(p + e.yyx) - map(p - e.yyx)
  ));
}

// ─── MAIN ────────────────────────────────────────────────────────────────────
void main() {
  vec2 st  = getUV();
  vec2 uv  = getCenteredUV();
  vec2 pol = getPolarUV();

  vec3 ro  = vec3(0.0, 0.0, -3.0);
  vec3 rd  = normalize(vec3(uv, 1.0));
  vec3 col = vec3(0.0);

  // Mouse — descomentar para activar
  // vec2 m = (u_mouse * 2.0 - 1.0);
  // ro.yz *= rot2D(-m.y);
  // rd.yz *= rot2D(-m.y);
  // ro.xz *= rot2D(-m.x);
  // rd.xz *= rot2D(-m.x);

  float t = 0.0;

  for(int i = 0; i < MAX_STEPS; i++) {
    vec3 p  = ro + rd * t;
    p.y    += sin(t) * 0.35;
    float d = map(p);

    t   += d;
    col  = palette(t * 0.4 + float(i) * 0.05);

    if(d < SURF_DIST || t > MAX_DIST) break;
  }

  gl_FragColor = vec4(col, 1.0);
}