#ifndef GOZQUE_GLSL
#define GOZQUE_GLSL

// --- Compatibilidad con GLSLify y TouchDesigner ---

#ifdef GL_GLSLIFY  // Si se usa con glslify (Node.js, JS)
#pragma glslify: import('./shapesLibrary.glsl')
#pragma glslify: import('./colorLibrary.glsl')
#pragma glslify: import('./motionLibrary.glsl')
#pragma glslify: import('./noiseLibrary.glsl')
#pragma glslify: import('./domainLibrary.glsl')
#pragma glslify: import('./utilityLibrary.glsl')
#else               // Si se usa con TouchDesigner (GLSL puro)
#include "shapesLibrary.glsl"
#include "colorLibrary.glsl"
#include "motionLibrary.glsl"
#include "noiseLibrary.glsl"
#include "domainLibrary.glsl"
#include "utilityLibrary.glsl"
#endif

#endif
