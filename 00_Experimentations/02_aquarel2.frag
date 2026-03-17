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
#define AMOUNT 15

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
  vec3 a = vec3(0.5, 0.5, 0.5);
  vec3 b = vec3(1., 1., 1.);
  vec3 c = vec3(.5, .05, .2);
  vec3 d = vec3(1.0, 1.0, 0.35);
  return a + b * cos(TAU * (c * t + d));
}

// ─── FUNCIONES DEL SHADER ────────────────────────────────────────────────────

vec3 spiralDistort(vec2 uv) {

  float distortX = 1.0 + u_audioBass * 3.0;
  float distortY = 1.0 + u_audioBass * 3.0;

  int iterations = 5 + int(floor(u_audio * 10.0));

  float len;
  vec2 coord = uv;

  for(int i = 0; i < AMOUNT; i++) {
    if(i >= iterations) break;
    len      = length(coord);
    coord.x  = coord.x - cos(coord.y * distortY + sin(len)) + cos(u_time / (9.0  + u_audioHigh * 3.0));
    coord.y  = coord.y + sin(coord.x * distortX + cos(len)) + sin(u_time / (12.0 + u_audioHigh * 3.0));
  }

  float bw = cos(len);
  return vec3(bw);
}

// ─── MAIN ────────────────────────────────────────────────────────────────────
void main() {
  vec2 st  = getUV();
  vec2 uv  = getCenteredUV();
  vec2 pol = getPolarUV();
    float r = random(st);
  vec2 coord = st * 20.0 + 0.5;

  vec3 bw = spiralDistort(coord);

  // Beat trigger — invierte la textura cuando el bass supera umbral
  float beat = step(0.8, u_audioBass);
  bw = mix(bw, 1.0 - bw, beat);

  // Color en el main
  vec3 color = palette(r + u_time * bw.r);
  color     *= bw;

  gl_FragColor = vec4(color, 1.0);
}