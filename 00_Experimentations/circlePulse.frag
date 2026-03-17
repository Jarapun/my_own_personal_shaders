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

// ─── FORMAS ──────────────────────────────────────────────────────────────────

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

vec3 neonRings(vec2 coord) {
  vec3 color = vec3(0.0);

  color.r += fract(abs(length(coord) - 0.6 * abs(sin(u_time * 0.09))) * coord.x * 100.0 * 3.14);
  color.g += fract(abs(length(coord) - 0.6 * abs(sin(u_time * 0.06))) * coord.y * coord.x * 10.0 * 3.14);
  color.b += fract(abs(length(coord) - 0.6 * abs(sin(u_time * 0.5)))  * 10.0 * 3.14);

  return 0.01 / color;
}

// ─── MAIN ────────────────────────────────────────────────────────────────────
void main() {
  vec2 st  = getUV();
  vec2 uv  = getCenteredUV();
  vec2 pol = getPolarUV();

  vec3 color = neonRings(uv);

  gl_FragColor = vec4(color, 1.0);
}