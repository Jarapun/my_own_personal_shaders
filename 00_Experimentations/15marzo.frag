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
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float random(float x) {
  return fract(sin(x * 127.1) * 43758.5453);
}

// ─── PALETTE ─────────────────────────────────────────────────────────────────

vec3 palette(float t) {
  vec3 a = vec3(0.8824, 0.0667, 0.0667);
  vec3 b = vec3(0.7451, 0.4627, 0.5882);
  vec3 c = vec3(0.4196, 0.102,  0.4824);
  vec3 d = vec3(0.5529, 0.7137, 0.1137);
  return a + b * cos(TAU * (c * t + d));
}

// ─── FUNCIONES DEL SHADER ────────────────────────────────────────────────────

vec3 noisePattern(vec2 uv) {

  // Distorsión por coordenadas al cuadrado — modulada por audio
  float freqX = 100.0 + u_audioHigh * 100.0;
  float freqY = 100.0 + u_audioHigh * 100.0;

  vec2 uv2 = vec2(
    fract(sin(uv.x * uv.x)),
    fract(cos(uv.y * uv.y)) * (10.0* 10.0)
  );

  // Blanco y negro — mismo valor en R, G, B
  float bw = (uv2.y - uv2.x) + u_time;
  return vec3(fract(bw));
}

// ─── MAIN ────────────────────────────────────────────────────────────────────
void main() {
  vec2 st  = getUV();
  vec2 uv  = getCenteredUV();
  vec2 pol = getPolarUV();

  vec3 bw    = noisePattern(fract(uv) - 40.0);

  vec3 color = palette(bw.r * uv.y * uv.x - 0.5);
  color     *= bw;

  gl_FragColor = vec4(color, 1.0);
}