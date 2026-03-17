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

// ─── FORMAS 2D ───────────────────────────────────────────────────────────────

float circleFill(vec2 center, vec2 uv, float radius) {
  return 1.0 - step(radius, distance(center, uv));
}

// ─── PALETTE ─────────────────────────────────────────────────────────────────

vec3 palette(float t) {
  vec3 a = vec3(0.502, 0.6588, 0.3882);
  vec3 b = vec3(0.9725, 0.7725, 0.7725);
  vec3 c = vec3(0.5255, 0.5255, 0.5255);
  vec3 d = vec3(0.0, 1.0, 0.5);
  return a + b * cos(TAU * (c * t + d));
}

// ─── FUNCIONES DEL SHADER ────────────────────────────────────────────────────

vec3 orbitGlow(vec2 coord) {
  coord.x += sin(u_time * 0.05) + cos(u_time * 0.2);
  coord.y += cos(u_time * 0.05) + sin(u_time * 0.5);

  float bw = 0.1 * (abs(sin(u_time * 0.05)) + 0.1) / length(coord);
  return vec3(bw);
}

// ─── MAIN ────────────────────────────────────────────────────────────────────
void main() {
  vec2 st  = getUV();
  vec2 uv  = getCenteredUV();
  vec2 pol = getPolarUV();

  // UV original — divide por el lado más corto
  vec2 coord = (gl_FragCoord.xy * 2.0 - u_resolution) / min(u_resolution.x, u_resolution.y);

  vec3 bw    = orbitGlow(coord);
  vec3 color = palette(bw.r + u_time * 0.1);
  color     *= bw;

  gl_FragColor = vec4(color, 1.0);
}