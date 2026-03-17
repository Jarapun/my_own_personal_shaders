#ifdef GL_ES
precision mediump float;
#endif

// ─── UNIFORMS ────────────────────────────────────────────────────────────────
uniform vec2      u_resolution;   // tamaño real del framebuffer en píxeles
uniform vec2      u_mouse;        // posición del mouse normalizada [0, 1]
uniform float     u_time;         // tiempo en segundos desde el inicio
uniform float     u_audio;        // promedio del espectro normalizado [0, 1]
uniform float     u_audioBass;    // graves suavizados [0, 1]
uniform float     u_audioHigh;    // agudos suavizados [0, 1]
uniform sampler2D u_spectrum;     // 32 bandas — getSpectrum(0.0~1.0) o getSpectrumBand(0~31)
uniform float     u_opacity;
// ─── CONSTANTES ──────────────────────────────────────────────────────────────
#define PI  3.14159265358979
#define TAU 6.28318530717958

// ─── COORDENADAS ─────────────────────────────────────────────────────────────

// UV sin centrar — origen (0,0) esquina inferior izquierda, (1,1) superior derecha
vec2 getUV() {
  return gl_FragCoord.xy / u_resolution;
}

// UV centrado — origen (0,0) en el centro, corregido por aspect ratio
vec2 getCenteredUV() {
  return (gl_FragCoord.xy * 2.0 - u_resolution) / u_resolution.y;
}

// UV polar — x = ángulo [0, 1], y = distancia desde el centro [0, ~1.2]
vec2 getPolarUV() {
  vec2 centered = (gl_FragCoord.xy * 2.0 - u_resolution) / u_resolution.y;
  float angle   = atan(centered.y, centered.x) / TAU + 0.5;
  float radius  = length(centered);
  return vec2(angle, radius);
}

// ─── ESPECTRO ────────────────────────────────────────────────────────────────

// Lee una banda del espectro — band: [0.0, 1.0]
float getSpectrum(float band) {
  return texture2D(u_spectrum, vec2(band, 0.5)).r;
}

// Lee una banda del espectro — band: [0, 31]
float getSpectrumBand(int band) {
  float t = (float(band) + 0.5) / 32.0;
  return texture2D(u_spectrum, vec2(t, 0.5)).r;
}

// ─── MATEMÁTICAS ─────────────────────────────────────────────────────────────

// Protege división por cero — float
float safeDivide(float a, float b) {
  return a / max(abs(b), 0.0001);
}

// Protege división por cero — vec2
vec2 safeDivide(vec2 a, vec2 b) {
  return a / max(abs(b), vec2(0.0001));
}

// Remapea un valor de un rango a otro
float remap(float value, float inMin, float inMax, float outMin, float outMax) {
  return outMin + (value - inMin) * (outMax - outMin) / (inMax - inMin);
}

// Tangente segura — evita infinitos en ±PI/2
float safeTan(float x) {
  return sin(x) / max(abs(cos(x)), 0.0001);
}

// Pseudoaleatorio 2D — devuelve [0, 1]
float random(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

// Pseudoaleatorio 1D — devuelve [0, 1]
float random(float x) {
  return fract(sin(x * 127.1) * 43758.5453);
}

// ─── NOISE ───────────────────────────────────────────────────────────────────

// Value noise 2D — interpolación suave entre valores aleatorios
float noise(vec2 st) {
  vec2 i = floor(st);
  vec2 f = fract(st);

  float a = random(i);
  float b = random(i + vec2(1.0, 0.0));
  float c = random(i + vec2(0.0, 1.0));
  float d = random(i + vec2(1.0, 1.0));

  vec2 u = f * f * (3.0 - 2.0 * f); // curva de Hermite

  return mix(a, b, u.x) +
         (c - a) * u.y * (1.0 - u.x) +
         (d - b) * u.x * u.y;
}

// Noise 1D — oscilación suave de un valor escalar
float noise1D(float value) {
  return cos(value + cos(value * 0.5) * 100.0) * 0.5 + 0.5;
}

// ─── FORMAS 2D ───────────────────────────────────────────────────────────────

// Relleno de círculo — devuelve 1.0 dentro, 0.0 fuera
float circleFill(vec2 center, vec2 uv, float radius) {
  return 1.0 - step(radius, distance(center, uv));
}

// ─── COLOR ───────────────────────────────────────────────────────────────────

// Paleta coseno — transiciones suaves e infinitas — t: [0, 1]
// Editar a, b, c, d para cambiar el rango de colores
vec3 palette(float t) {
  vec3 a = vec3(0.502, 0.6588, 0.3882);
  vec3 b = vec3(0.9725, 0.7725, 0.7725);
  vec3 c = vec3(0.5255, 0.5255, 0.5255);
  vec3 d = vec3(0.0, 1.0, 0.5);
  return a + b * cos(TAU * (c * t + d));
}

// Gradiente entre dos colores exactos — t: [0, 1]
vec3 gradient2(float t, vec3 colorA, vec3 colorB) {
  return mix(colorA, colorB, clamp(t, 0.0, 1.0));
}

// Paleta estricta — define tus 4 colores exactos
// t: [0, 1] recorre los colores en orden
vec3 colorRamp(float t) {
  vec3 c0 = vec3(0.05, 0.0,  0.2);  // morado oscuro — reemplazar con tu color
  vec3 c1 = vec3(0.8,  0.1,  0.3);  // rojo          — reemplazar con tu color
  vec3 c2 = vec3(1.0,  0.6,  0.0);  // naranja       — reemplazar con tu color
  vec3 c3 = vec3(1.0,  1.0,  0.9);  // blanco cálido — reemplazar con tu color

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
// Tus funciones aquí — deben devolver vec3(bw) en blanco y negro

// ─── MAIN ────────────────────────────────────────────────────────────────────
void main() {
  vec2 st  = getUV();
  vec2 uv  = getCenteredUV();
  vec2 pol = getPolarUV();

  // 1. Generar textura en blanco y negro
  // vec3 bw = tuFuncion(uv);

  // 2. Aplicar color
  // palette:    vec3 color = palette(bw.r + u_time * 0.1);
  // gradient2:  vec3 color = gradient2(bw.r, vec3(0.0, 0.0, 0.5), vec3(1.0, 0.3, 0.0));
  // colorRamp:  vec3 color = colorRamp(bw.r + u_time * 0.1);
  // color      *= bw;

  gl_FragColor = vec4(0.0, 0.0, 0.0, u_opacity);
}