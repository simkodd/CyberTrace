import { IMAGE_ASPECT } from "../config";
import type { Frame } from "./sequence";
import { FULLSCREEN_VERT, createProgram, fitCanvas, fullscreenQuad } from "./gl";

const FRAG = `
precision highp float;
uniform sampler2D uColor;
uniform sampler2D uDepth;
uniform vec2 uPointer;
uniform vec2 uStrength;
uniform vec2 uCoverScale;
uniform float uDolly;
varying vec2 vUv;
vec2 safe(vec2 p) { return clamp(p, vec2(0.01), vec2(0.99)); }
void main() {
  vec2 uv = (vUv - 0.5) * uCoverScale + 0.5;
  // still mode: near pixels travel faster than far ones (uDolly is 0 for a frame sequence)
  float d0 = texture2D(uDepth, uv).r;
  vec2 c = vec2(0.5, 0.46);
  uv = c + (uv - c) / (1.0 + uDolly * mix(0.2, 1.1, d0));
  vec2 shift = uPointer * uStrength;
  vec2 p = uv;
  for (int i = 0; i < 4; i++) {
    float d = texture2D(uDepth, safe(p)).r;
    p = uv + shift * (d - 0.5) * 2.0;
  }
  p = safe(p);
  float depth = texture2D(uDepth, p).r;
  vec3 col = texture2D(uColor, p).rgb;
  col = mix(col * vec3(0.78, 0.9, 1.0), col, smoothstep(0.05, 0.55, depth));
  float v = 1.0 - smoothstep(0.35, 1.05, length(vUv - 0.5) * 1.35);
  col *= mix(0.72, 1.0, v);
  gl_FragColor = vec4(col, 1.0);
}`;

export type DrawParams = { pointer: [number, number]; strength: [number, number]; dolly: number };

/** Draws one frame (colour + depth) cover-fitted, with relief parallax. */
export class DepthRenderer {
  canvas: HTMLCanvasElement;
  gl: WebGLRenderingContext;
  program: WebGLProgram;
  buffer: WebGLBuffer;
  colorTex: WebGLTexture;
  depthTex: WebGLTexture;
  uniforms: Record<string, WebGLUniformLocation | null>;
  current: Frame | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const gl = canvas.getContext("webgl", { alpha: false, antialias: false, preserveDrawingBuffer: true });
    if (!gl) throw new Error("WebGL is not available");
    this.gl = gl;
    this.program = createProgram(gl, FULLSCREEN_VERT, FRAG);
    gl.useProgram(this.program);
    this.buffer = fullscreenQuad(gl, this.program);
    this.colorTex = this.makeTexture(0);
    this.depthTex = this.makeTexture(1);
    const u = (n: string) => gl.getUniformLocation(this.program, n);
    this.uniforms = {
      uColor: u("uColor"),
      uDepth: u("uDepth"),
      uPointer: u("uPointer"),
      uStrength: u("uStrength"),
      uCoverScale: u("uCoverScale"),
      uDolly: u("uDolly"),
    };
    gl.uniform1i(this.uniforms.uColor, 0);
    gl.uniform1i(this.uniforms.uDepth, 1);
    gl.clearColor(5 / 255, 10 / 255, 24 / 255, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
  }

  makeTexture(unit: number) {
    const gl = this.gl;
    const tex = gl.createTexture()!;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return tex;
  }

  /** Upload a frame's textures (only when it changes). */
  setFrame(frame: Frame) {
    if (frame === this.current) return false;
    const gl = this.gl;
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.colorTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, frame.color);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.depthTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, frame.depth);
    this.current = frame;
    return true;
  }

  /** Returns false when nothing was drawn (no frame yet, or the canvas has no size). */
  draw({ pointer, strength, dolly }: DrawParams) {
    if (!this.current || !fitCanvas(this.canvas)) return false;
    const gl = this.gl;
    const { width, height } = this.canvas;
    gl.viewport(0, 0, width, height);
    const view = width / height;
    const cover: [number, number] = view > IMAGE_ASPECT ? [1, IMAGE_ASPECT / view] : [view / IMAGE_ASPECT, 1];
    gl.uniform2f(this.uniforms.uCoverScale, cover[0], cover[1]);
    gl.uniform2f(this.uniforms.uPointer, pointer[0], pointer[1]);
    gl.uniform2f(this.uniforms.uStrength, strength[0], strength[1]);
    gl.uniform1f(this.uniforms.uDolly, dolly);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    return true;
  }

  dispose() {
    const gl = this.gl;
    gl.deleteTexture(this.colorTex);
    gl.deleteTexture(this.depthTex);
    gl.deleteBuffer(this.buffer);
    gl.deleteProgram(this.program);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    this.current = null;
  }
}
