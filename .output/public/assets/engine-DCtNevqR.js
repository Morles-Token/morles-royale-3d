const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/GLTFLoader-CGr5fUEf.js","assets/three.module-DYxAZ1R6.js","assets/rolldown-runtime-XKyaHtl9.js","assets/SkeletonUtils-CHxfGqZJ.js","assets/RGBELoader-DjnLdRIS.js"])))=>i.map(i=>d[i]);
import{t as e}from"./preload-helper-BLdHbfdN.js";import{A as t,At as n,Ct as r,E as i,Ft as a,G as o,Gt as s,Ht as c,It as l,J as u,Kt as d,Lt as f,M as p,Nt as m,Pt as h,T as g,U as _,Ut as v,V as y,Vt as b,W as x,Xt as S,Yt as C,_n as w,an as T,b as E,dn as D,et as O,f as k,fn as A,ft as j,g as ee,gt as M,h as N,ht as P,in as F,j as te,jt as ne,k as re,kt as ie,m as I,mn as L,mt as R,n as z,p as ae,pn as B,qt as oe,t as se,tt as ce,un as V,vt as le,x as H,xt as U,y as W,z as ue}from"./three.module-DYxAZ1R6.js";import{a as de,c as fe,i as pe,l as me,n as he,o as ge,r as _e,s as ve,t as ye}from"./audio-Fyrx7X6T.js";import{Humanoid as G}from"./humanoid-CugJHAYI.js";import{i as K,n as be,r as q,s as xe}from"./fixtures-JQ13E2cJ.js";var J={name:`CopyShader`,uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`},Y=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error(`THREE.Pass: .render() must be implemented in derived pass.`)}dispose(){}},Se=new ne(-1,1,1,-1,0,1),Ce=new class extends N{constructor(){super(),this.setAttribute(`position`,new ue([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute(`uv`,new ue([0,2,0,0,2,0],2))}},X=class{constructor(e){this._mesh=new P(Ce,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,Se)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}},we=class extends Y{constructor(e,t=`tDiffuse`){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof S?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=V.clone(e.uniforms),this.material=new S({name:e.name===void 0?`unspecified`:e.name,defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new X(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},Te=class extends Y{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let r=e.getContext(),i=e.state;i.buffers.color.setMask(!1),i.buffers.depth.setMask(!1),i.buffers.color.setLocked(!0),i.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),i.buffers.stencil.setTest(!0),i.buffers.stencil.setOp(r.REPLACE,r.REPLACE,r.REPLACE),i.buffers.stencil.setFunc(r.ALWAYS,a,4294967295),i.buffers.stencil.setClear(o),i.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),i.buffers.color.setLocked(!1),i.buffers.depth.setLocked(!1),i.buffers.color.setMask(!0),i.buffers.depth.setMask(!0),i.buffers.stencil.setLocked(!1),i.buffers.stencil.setFunc(r.EQUAL,1,4294967295),i.buffers.stencil.setOp(r.KEEP,r.KEEP,r.KEEP),i.buffers.stencil.setLocked(!0)}},Ee=class extends Y{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}},De=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let n=e.getSize(new B);this._width=n.width,this._height=n.height,t=new w(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:x}),t.texture.name=`EffectComposer.rt1`}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name=`EffectComposer.rt2`,this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new we(J),this.copyPass.material.blending=0,this.timer=new F}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let t=0,r=this.passes.length;t<r;t++){let r=this.passes[t];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(t),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),r.needsSwap){if(n){let t=this.renderer.getContext(),n=this.renderer.state.buffers.stencil;n.setFunc(t.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),n.setFunc(t.EQUAL,1,4294967295)}this.swapBuffers()}Te!==void 0&&(r instanceof Te?n=!0:r instanceof Ee&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new B);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,r=this._height*this._pixelRatio;this.renderTarget1.setSize(n,r),this.renderTarget2.setSize(n,r);for(let e=0;e<this.passes.length;e++)this.passes[e].setSize(n,r)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}},Oe=class extends Y{constructor(e,t,n=null,r=null,i=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=r,this.clearAlpha=i,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new W}render(e,t,n){let r=e.autoClear;e.autoClear=!1;let i,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(i=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==1&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(i),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),e.autoClear=r}},ke={name:`LuminosityHighPassShader`,uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new W(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`},Ae=class e extends Y{constructor(e,t=1,n,r){super(),this.strength=t,this.radius=n,this.threshold=r,this.resolution=e===void 0?new B(256,256):new B(e.x,e.y),this.clearColor=new W(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let i=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);this.renderTargetBright=new w(i,a,{type:x,depthBuffer:!1}),this.renderTargetBright.texture.name=`UnrealBloomPass.bright`,this.renderTargetBright.texture.generateMipmaps=!1;for(let e=0;e<this.nMips;e++){let t=new w(i,a,{type:x,depthBuffer:!1});t.texture.name=`UnrealBloomPass.h`+e,t.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(t);let n=new w(i,a,{type:x,depthBuffer:!1});n.texture.name=`UnrealBloomPass.v`+e,n.texture.generateMipmaps=!1,this.renderTargetsVertical.push(n),i=Math.round(i/2),a=Math.round(a/2)}let o=ke;this.highPassUniforms=V.clone(o.uniforms),this.highPassUniforms.luminosityThreshold.value=r,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new S({uniforms:this.highPassUniforms,vertexShader:o.vertexShader,fragmentShader:o.fragmentShader}),this.separableBlurMaterials=[];let s=[6,10,14,18,22];i=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);for(let e=0;e<this.nMips;e++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(s[e])),this.separableBlurMaterials[e].uniforms.invSize.value=new B(1/i,1/a),i=Math.round(i/2),a=Math.round(a/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;let c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new L(1,1,1),new L(1,1,1),new L(1,1,1),new L(1,1,1),new L(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=V.clone(J.uniforms),this.blendMaterial=new S({uniforms:this.copyUniforms,vertexShader:J.vertexShader,fragmentShader:J.fragmentShader,premultipliedAlpha:!0,blending:2,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new W,this._oldClearAlpha=1,this._basic=new M,this._fsQuad=new X(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let n=Math.round(e/2),r=Math.round(t/2);this.renderTargetBright.setSize(n,r);for(let e=0;e<this.nMips;e++)this.renderTargetsHorizontal[e].setSize(n,r),this.renderTargetsVertical[e].setSize(n,r),this.separableBlurMaterials[e].uniforms.invSize.value=new B(1/n,1/r),n=Math.round(n/2),r=Math.round(r/2)}render(t,n,r,i,a){t.getClearColor(this._oldClearColor),this._oldClearAlpha=t.getClearAlpha();let o=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),a&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=r.texture,t.setRenderTarget(null),t.clear(),this._fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=r.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this._fsQuad.render(t);let s=this.renderTargetBright;for(let n=0;n<this.nMips;n++)this._fsQuad.material=this.separableBlurMaterials[n],this.separableBlurMaterials[n].uniforms.colorTexture.value=s.texture,this.separableBlurMaterials[n].uniforms.direction.value=e.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[n]),t.clear(),this._fsQuad.render(t),this.separableBlurMaterials[n].uniforms.colorTexture.value=this.renderTargetsHorizontal[n].texture,this.separableBlurMaterials[n].uniforms.direction.value=e.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[n]),t.clear(),this._fsQuad.render(t),s=this.renderTargetsVertical[n];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this._fsQuad.render(t),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,a&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(r),this._fsQuad.render(t)),t.setClearColor(this._oldClearColor,this._oldClearAlpha),t.autoClear=o}_getSeparableBlurMaterial(e){let t=[],n=e/3;for(let r=0;r<e;r++)t.push(.39894*Math.exp(-.5*r*r/(n*n))/n);let r=[],i=[];for(let n=1;n<e;n+=2){let a=t[n],o=n+1<e?t[n+1]:0,s=a+o;r.push((n*a+(n+1)*o)/s),i.push(s)}return new S({defines:{KERNEL_PAIRS:r.length},uniforms:{colorTexture:{value:null},invSize:{value:new B(.5,.5)},direction:{value:new B(.5,.5)},centerWeight:{value:t[0]},gaussianOffsets:{value:r},gaussianWeights:{value:i}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float centerWeight;
				uniform float gaussianOffsets[KERNEL_PAIRS];
				uniform float gaussianWeights[KERNEL_PAIRS];

				void main() {

					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * centerWeight;

					for ( int i = 0; i < KERNEL_PAIRS; i ++ ) {

						vec2 uvOffset = direction * invSize * gaussianOffsets[ i ];
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * gaussianWeights[ i ];

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(e){return new S({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}};Ae.BlurDirectionX=new B(1,0),Ae.BlurDirectionY=new B(0,1);var je={name:`GTAOShader`,defines:{PERSPECTIVE_CAMERA:1,SAMPLES:16,NORMAL_VECTOR_TYPE:1,DEPTH_SWIZZLING:`x`,SCREEN_SPACE_RADIUS:0,SCREEN_SPACE_RADIUS_SCALE:100,SCENE_CLIP_BOX:0},uniforms:{tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new B},cameraNear:{value:null},cameraFar:{value:null},cameraProjectionMatrix:{value:new R},cameraProjectionMatrixInverse:{value:new R},cameraWorldMatrix:{value:new R},radius:{value:.25},distanceExponent:{value:1},thickness:{value:1},distanceFallOff:{value:1},scale:{value:1},sceneBoxMin:{value:new L(-1,-1,-1)},sceneBoxMax:{value:new L(1,1,1)}},vertexShader:`

		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		varying vec2 vUv;
		uniform highp sampler2D tNormal;
		uniform highp sampler2D tDepth;
		uniform sampler2D tNoise;
		uniform vec2 resolution;
		uniform float cameraNear;
		uniform float cameraFar;
		uniform mat4 cameraProjectionMatrix;
		uniform mat4 cameraProjectionMatrixInverse;
		uniform mat4 cameraWorldMatrix;
		uniform float radius;
		uniform float distanceExponent;
		uniform float thickness;
		uniform float distanceFallOff;
		uniform float scale;
		#if SCENE_CLIP_BOX == 1
			uniform vec3 sceneBoxMin;
			uniform vec3 sceneBoxMax;
		#endif

		#include <common>
		#include <packing>

		#ifndef FRAGMENT_OUTPUT
		#define FRAGMENT_OUTPUT vec4(vec3(ao), 1.)
		#endif

		vec3 getViewPosition( const in vec2 screenPosition, const in float depth ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				vec4 clipSpacePosition = vec4( vec2( screenPosition ) * 2.0 - 1.0, depth, 1.0 );
			#else
				vec4 clipSpacePosition = vec4( vec3( screenPosition, depth ) * 2.0 - 1.0, 1.0 );
			#endif
			vec4 viewSpacePosition = cameraProjectionMatrixInverse * clipSpacePosition;
			return viewSpacePosition.xyz / viewSpacePosition.w;
		}

		float getDepth(const vec2 uv) {
			return textureLod(tDepth, uv.xy, 0.0).DEPTH_SWIZZLING;
		}

		float fetchDepth(const ivec2 uv) {
			return texelFetch(tDepth, uv.xy, 0).DEPTH_SWIZZLING;
		}

		float getViewZ(const in float depth) {
			#if PERSPECTIVE_CAMERA == 1
				return perspectiveDepthToViewZ(depth, cameraNear, cameraFar);
			#else
				return orthographicDepthToViewZ(depth, cameraNear, cameraFar);
			#endif
		}

		vec3 computeNormalFromDepth(const vec2 uv) {
			vec2 size = vec2(textureSize(tDepth, 0));
			ivec2 p = ivec2(uv * size);
			float c0 = fetchDepth(p);
			float l2 = fetchDepth(p - ivec2(2, 0));
			float l1 = fetchDepth(p - ivec2(1, 0));
			float r1 = fetchDepth(p + ivec2(1, 0));
			float r2 = fetchDepth(p + ivec2(2, 0));
			float b2 = fetchDepth(p - ivec2(0, 2));
			float b1 = fetchDepth(p - ivec2(0, 1));
			float t1 = fetchDepth(p + ivec2(0, 1));
			float t2 = fetchDepth(p + ivec2(0, 2));
			float dl = abs((2.0 * l1 - l2) - c0);
			float dr = abs((2.0 * r1 - r2) - c0);
			float db = abs((2.0 * b1 - b2) - c0);
			float dt = abs((2.0 * t1 - t2) - c0);
			vec3 ce = getViewPosition(uv, c0).xyz;
			vec3 dpdx = (dl < dr) ? ce - getViewPosition((uv - vec2(1.0 / size.x, 0.0)), l1).xyz : -ce + getViewPosition((uv + vec2(1.0 / size.x, 0.0)), r1).xyz;
			vec3 dpdy = (db < dt) ? ce - getViewPosition((uv - vec2(0.0, 1.0 / size.y)), b1).xyz : -ce + getViewPosition((uv + vec2(0.0, 1.0 / size.y)), t1).xyz;
			return normalize(cross(dpdx, dpdy));
		}

		vec3 getViewNormal(const vec2 uv) {
			#if NORMAL_VECTOR_TYPE == 2
				return normalize(textureLod(tNormal, uv, 0.).rgb);
			#elif NORMAL_VECTOR_TYPE == 1
				return unpackRGBToNormal(textureLod(tNormal, uv, 0.).rgb);
			#else
				return computeNormalFromDepth(uv);
			#endif
		}

		vec3 getSceneUvAndDepth(vec3 sampleViewPos) {
			vec4 sampleClipPos = cameraProjectionMatrix * vec4(sampleViewPos, 1.);
			vec2 sampleUv = sampleClipPos.xy / sampleClipPos.w * 0.5 + 0.5;
			float sampleSceneDepth = getDepth(sampleUv);
			return vec3(sampleUv, sampleSceneDepth);
		}

		void main() {
			float depth = getDepth(vUv.xy);

			#ifdef USE_REVERSED_DEPTH_BUFFER
				if (depth <= 0.0) {
					discard;
					return;
				}
			#else
				if (depth >= 1.0) {
					discard;
					return;
				}
			#endif
			
			vec3 viewPos = getViewPosition(vUv, depth);
			vec3 viewNormal = getViewNormal(vUv);

			float radiusToUse = radius;
			float distanceFalloffToUse = thickness;
			#if SCREEN_SPACE_RADIUS == 1
				float radiusScale = getViewPosition(vec2(0.5 + float(SCREEN_SPACE_RADIUS_SCALE) / resolution.x, 0.0), depth).x;
				radiusToUse *= radiusScale;
				distanceFalloffToUse *= radiusScale;
			#endif

			#if SCENE_CLIP_BOX == 1
				vec3 worldPos = (cameraWorldMatrix * vec4(viewPos, 1.0)).xyz;
				float boxDistance = length(max(vec3(0.0), max(sceneBoxMin - worldPos, worldPos - sceneBoxMax)));
				if (boxDistance > radiusToUse) {
					discard;
					return;
				}
			#endif

			vec2 noiseResolution = vec2(textureSize(tNoise, 0));
			vec2 noiseUv = vUv * resolution / noiseResolution;
			vec4 noiseTexel = textureLod(tNoise, noiseUv, 0.0);
			vec3 randomVec = noiseTexel.xyz * 2.0 - 1.0;
			vec3 tangent = normalize(vec3(randomVec.xy, 0.));
			vec3 bitangent = vec3(-tangent.y, tangent.x, 0.);
			mat3 kernelMatrix = mat3(tangent, bitangent, vec3(0., 0., 1.));

			const int DIRECTIONS = SAMPLES < 30 ? 3 : 5;
			const int STEPS = (SAMPLES + DIRECTIONS - 1) / DIRECTIONS;
			float ao = 0.0;
			for (int i = 0; i < DIRECTIONS; ++i) {

				float angle = float(i) / float(DIRECTIONS) * PI;
				vec4 sampleDir = vec4(cos(angle), sin(angle), 0., 0.5 + 0.5 * noiseTexel.w);
				sampleDir.xyz = normalize(kernelMatrix * sampleDir.xyz);

				vec3 viewDir = normalize(-viewPos.xyz);
				vec3 sliceBitangent = normalize(cross(sampleDir.xyz, viewDir));
				vec3 sliceTangent = cross(sliceBitangent, viewDir);
				vec3 normalInSlice = normalize(viewNormal - sliceBitangent * dot(viewNormal, sliceBitangent));

				vec3 tangentToNormalInSlice = cross(normalInSlice, sliceBitangent);
				vec2 cosHorizons = vec2(dot(viewDir, tangentToNormalInSlice), dot(viewDir, -tangentToNormalInSlice));

				for (int j = 0; j < STEPS; ++j) {
					vec3 sampleViewOffset = sampleDir.xyz * radiusToUse * sampleDir.w * pow(float(j + 1) / float(STEPS), distanceExponent);

					vec3 sampleSceneUvDepth = getSceneUvAndDepth(viewPos + sampleViewOffset);
					vec3 sampleSceneViewPos = getViewPosition(sampleSceneUvDepth.xy, sampleSceneUvDepth.z);
					vec3 viewDelta = sampleSceneViewPos - viewPos;
					if (abs(viewDelta.z) < thickness) {
						float sampleCosHorizon = dot(viewDir, normalize(viewDelta));
						cosHorizons.x += max(0., (sampleCosHorizon - cosHorizons.x) * mix(1., 2. / float(j + 2), distanceFallOff));
					}

					sampleSceneUvDepth = getSceneUvAndDepth(viewPos - sampleViewOffset);
					sampleSceneViewPos = getViewPosition(sampleSceneUvDepth.xy, sampleSceneUvDepth.z);
					viewDelta = sampleSceneViewPos - viewPos;
					if (abs(viewDelta.z) < thickness) {
						float sampleCosHorizon = dot(viewDir, normalize(viewDelta));
						cosHorizons.y += max(0., (sampleCosHorizon - cosHorizons.y) * mix(1., 2. / float(j + 2), distanceFallOff));
					}
				}

				vec2 sinHorizons = sqrt(1. - cosHorizons * cosHorizons);
				float nx = dot(normalInSlice, sliceTangent);
				float ny = dot(normalInSlice, viewDir);
				float nxb = 1. / 2. * (acos(cosHorizons.y) - acos(cosHorizons.x) + sinHorizons.x * cosHorizons.x - sinHorizons.y * cosHorizons.y);
				float nyb = 1. / 2. * (2. - cosHorizons.x * cosHorizons.x - cosHorizons.y * cosHorizons.y);
				float occlusion = nx * nxb + ny * nyb;
				ao += occlusion;
			}

			ao = clamp(ao / float(DIRECTIONS), 0., 1.);
		#if SCENE_CLIP_BOX == 1
			ao = mix(ao, 1., smoothstep(0., radiusToUse, boxDistance));
		#endif
			ao = pow(ao, scale);

			gl_FragColor = FRAGMENT_OUTPUT;
		}`},Me={name:`GTAODepthShader`,defines:{PERSPECTIVE_CAMERA:1},uniforms:{tDepth:{value:null},cameraNear:{value:null},cameraFar:{value:null}},vertexShader:`
		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		uniform sampler2D tDepth;
		uniform float cameraNear;
		uniform float cameraFar;
		varying vec2 vUv;

		#include <packing>

		float getLinearDepth( const in vec2 screenPosition ) {
			#if PERSPECTIVE_CAMERA == 1
				float fragCoordZ = texture2D( tDepth, screenPosition ).x;
				float viewZ = perspectiveDepthToViewZ( fragCoordZ, cameraNear, cameraFar );
				return viewZToOrthographicDepth( viewZ, cameraNear, cameraFar );
			#else
				return texture2D( tDepth, screenPosition ).x;
			#endif
		}

		void main() {
			float depth = getLinearDepth( vUv );
			gl_FragColor = vec4( vec3( 1.0 - depth ), 1.0 );

		}`},Ne={name:`GTAOBlendShader`,uniforms:{tDiffuse:{value:null},intensity:{value:1}},vertexShader:`
		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		uniform float intensity;
		uniform sampler2D tDiffuse;
		varying vec2 vUv;

		void main() {
			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = vec4(mix(vec3(1.), texel.rgb, intensity), texel.a);
		}`};function Pe(e=5){let t=Math.floor(e)%2==0?Math.floor(e)+1:Math.floor(e),n=Fe(t),r=n.length,a=new Uint8Array(r*4);for(let e=0;e<r;++e){let t=n[e],i=2*Math.PI*t/r,o=new L(Math.cos(i),Math.sin(i),0).normalize();a[e*4]=(o.x*.5+.5)*255,a[e*4+1]=(o.y*.5+.5)*255,a[e*4+2]=127,a[e*4+3]=255}let o=new i(a,t,t);return o.wrapS=s,o.wrapT=s,o.needsUpdate=!0,o}function Fe(e){let t=Math.floor(e)%2==0?Math.floor(e)+1:Math.floor(e),n=t*t,r=Array(n).fill(0),i=Math.floor(t/2),a=t-1;for(let e=1;e<=n;)i===-1&&a===t?(a=t-2,i=0):(a===t&&(a=0),i<0&&(i=t-1)),r[i*t+a]===0?(r[i*t+a]=e++,a++,i--):(a-=2,i++);return r}var Ie={name:`PoissonDenoiseShader`,defines:{SAMPLES:16,SAMPLE_VECTORS:Le(16,2,1),NORMAL_VECTOR_TYPE:1,DEPTH_VALUE_SOURCE:0},uniforms:{tDiffuse:{value:null},tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new B},cameraProjectionMatrixInverse:{value:new R},lumaPhi:{value:5},depthPhi:{value:5},normalPhi:{value:5},radius:{value:4},index:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`

		varying vec2 vUv;

		uniform sampler2D tDiffuse;
		uniform sampler2D tNormal;
		uniform sampler2D tDepth;
		uniform sampler2D tNoise;
		uniform vec2 resolution;
		uniform mat4 cameraProjectionMatrixInverse;
		uniform float lumaPhi;
		uniform float depthPhi;
		uniform float normalPhi;
		uniform float radius;
		uniform int index;

		#include <common>
		#include <packing>

		#ifndef SAMPLE_LUMINANCE
		#define SAMPLE_LUMINANCE dot(vec3(0.2125, 0.7154, 0.0721), a)
		#endif

		#ifndef FRAGMENT_OUTPUT
		#define FRAGMENT_OUTPUT vec4(denoised, 1.)
		#endif

		float getLuminance(const in vec3 a) {
			return SAMPLE_LUMINANCE;
		}

		const vec3 poissonDisk[SAMPLES] = SAMPLE_VECTORS;

		vec3 getViewPosition( const in vec2 screenPosition, const in float depth ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				vec4 clipSpacePosition = vec4( vec2( screenPosition ) * 2.0 - 1.0, depth, 1.0 );
			#else
				vec4 clipSpacePosition = vec4( vec3( screenPosition, depth ) * 2.0 - 1.0, 1.0 );
			#endif
			vec4 viewSpacePosition = cameraProjectionMatrixInverse * clipSpacePosition;
			return viewSpacePosition.xyz / viewSpacePosition.w;
		}

		float getDepth(const vec2 uv) {
		#if DEPTH_VALUE_SOURCE == 1
			return textureLod(tDepth, uv.xy, 0.0).a;
		#else
			return textureLod(tDepth, uv.xy, 0.0).r;
		#endif
		}

		float fetchDepth(const ivec2 uv) {
			#if DEPTH_VALUE_SOURCE == 1
				return texelFetch(tDepth, uv.xy, 0).a;
			#else
				return texelFetch(tDepth, uv.xy, 0).r;
			#endif
		}

		vec3 computeNormalFromDepth(const vec2 uv) {
			vec2 size = vec2(textureSize(tDepth, 0));
			ivec2 p = ivec2(uv * size);
			float c0 = fetchDepth(p);
			float l2 = fetchDepth(p - ivec2(2, 0));
			float l1 = fetchDepth(p - ivec2(1, 0));
			float r1 = fetchDepth(p + ivec2(1, 0));
			float r2 = fetchDepth(p + ivec2(2, 0));
			float b2 = fetchDepth(p - ivec2(0, 2));
			float b1 = fetchDepth(p - ivec2(0, 1));
			float t1 = fetchDepth(p + ivec2(0, 1));
			float t2 = fetchDepth(p + ivec2(0, 2));
			float dl = abs((2.0 * l1 - l2) - c0);
			float dr = abs((2.0 * r1 - r2) - c0);
			float db = abs((2.0 * b1 - b2) - c0);
			float dt = abs((2.0 * t1 - t2) - c0);
			vec3 ce = getViewPosition(uv, c0).xyz;
			vec3 dpdx = (dl < dr) ?  ce - getViewPosition((uv - vec2(1.0 / size.x, 0.0)), l1).xyz
									: -ce + getViewPosition((uv + vec2(1.0 / size.x, 0.0)), r1).xyz;
			vec3 dpdy = (db < dt) ?  ce - getViewPosition((uv - vec2(0.0, 1.0 / size.y)), b1).xyz
									: -ce + getViewPosition((uv + vec2(0.0, 1.0 / size.y)), t1).xyz;
			return normalize(cross(dpdx, dpdy));
		}

		vec3 getViewNormal(const vec2 uv) {
		#if NORMAL_VECTOR_TYPE == 2
			return normalize(textureLod(tNormal, uv, 0.).rgb);
		#elif NORMAL_VECTOR_TYPE == 1
			return unpackRGBToNormal(textureLod(tNormal, uv, 0.).rgb);
		#else
			return computeNormalFromDepth(uv);
		#endif
		}

		void denoiseSample(in vec3 center, in vec3 viewNormal, in vec3 viewPos, in vec2 sampleUv, inout vec3 denoised, inout float totalWeight) {
			vec4 sampleTexel = textureLod(tDiffuse, sampleUv, 0.0);
			float sampleDepth = getDepth(sampleUv);
			vec3 sampleNormal = getViewNormal(sampleUv);
			vec3 neighborColor = sampleTexel.rgb;
			vec3 viewPosSample = getViewPosition(sampleUv, sampleDepth);

			float normalDiff = dot(viewNormal, sampleNormal);
			float normalSimilarity = pow(max(normalDiff, 0.), normalPhi);
			float lumaDiff = abs(getLuminance(neighborColor) - getLuminance(center));
			float lumaSimilarity = max(1.0 - lumaDiff / lumaPhi, 0.0);
			float depthDiff = abs(dot(viewPos - viewPosSample, viewNormal));
			float depthSimilarity = max(1. - depthDiff / depthPhi, 0.);
			float w = lumaSimilarity * depthSimilarity * normalSimilarity;

			denoised += w * neighborColor;
			totalWeight += w;
		}

		void main() {
			float depth = getDepth(vUv.xy);
			vec3 viewNormal = getViewNormal(vUv);
			if (depth == 1. || dot(viewNormal, viewNormal) == 0.) {
				discard;
				return;
			}
			vec4 texel = textureLod(tDiffuse, vUv, 0.0);
			vec3 center = texel.rgb;
			vec3 viewPos = getViewPosition(vUv, depth);

			vec2 noiseResolution = vec2(textureSize(tNoise, 0));
			vec2 noiseUv = vUv * resolution / noiseResolution;
			vec4 noiseTexel = textureLod(tNoise, noiseUv, 0.0);
      		vec2 noiseVec = vec2(sin(noiseTexel[index % 4] * 2. * PI), cos(noiseTexel[index % 4] * 2. * PI));
    		mat2 rotationMatrix = mat2(noiseVec.x, -noiseVec.y, noiseVec.x, noiseVec.y);

			float totalWeight = 1.0;
			vec3 denoised = texel.rgb;
			for (int i = 0; i < SAMPLES; i++) {
				vec3 sampleDir = poissonDisk[i];
				vec2 offset = rotationMatrix * (sampleDir.xy * (1. + sampleDir.z * (radius - 1.)) / resolution);
				vec2 sampleUv = vUv + offset;
				denoiseSample(center, viewNormal, viewPos, sampleUv, denoised, totalWeight);
			}

			if (totalWeight > 0.) {
				denoised /= totalWeight;
			}
			gl_FragColor = FRAGMENT_OUTPUT;
		}`};function Le(e,t,n){let r=Re(e,t,n),i=`vec3[SAMPLES](`;for(let t=0;t<e;t++){let n=r[t];i+=`vec3(${n.x}, ${n.y}, ${n.z})${t<e-1?`,`:`)`}`}return i}function Re(e,t,n){let r=[];for(let i=0;i<e;i++){let a=2*Math.PI*t*i/e,o=(i/(e-1))**n;r.push(new L(Math.cos(a),Math.sin(a),o))}return r}var ze=class{constructor(e=Math){this.grad3=[[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]],this.grad4=[[0,1,1,1],[0,1,1,-1],[0,1,-1,1],[0,1,-1,-1],[0,-1,1,1],[0,-1,1,-1],[0,-1,-1,1],[0,-1,-1,-1],[1,0,1,1],[1,0,1,-1],[1,0,-1,1],[1,0,-1,-1],[-1,0,1,1],[-1,0,1,-1],[-1,0,-1,1],[-1,0,-1,-1],[1,1,0,1],[1,1,0,-1],[1,-1,0,1],[1,-1,0,-1],[-1,1,0,1],[-1,1,0,-1],[-1,-1,0,1],[-1,-1,0,-1],[1,1,1,0],[1,1,-1,0],[1,-1,1,0],[1,-1,-1,0],[-1,1,1,0],[-1,1,-1,0],[-1,-1,1,0],[-1,-1,-1,0]],this.p=[];for(let t=0;t<256;t++)this.p[t]=Math.floor(e.random()*256);this.perm=[];for(let e=0;e<512;e++)this.perm[e]=this.p[e&255];this.simplex=[[0,1,2,3],[0,1,3,2],[0,0,0,0],[0,2,3,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,3,0],[0,2,1,3],[0,0,0,0],[0,3,1,2],[0,3,2,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,3,2,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,0,3],[0,0,0,0],[1,3,0,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,3,0,1],[2,3,1,0],[1,0,2,3],[1,0,3,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,3,1],[0,0,0,0],[2,1,3,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,1,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,0,1,2],[3,0,2,1],[0,0,0,0],[3,1,2,0],[2,1,0,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,1,0,2],[0,0,0,0],[3,2,0,1],[3,2,1,0]]}noise(e,t){let n,r,i,a=.5*(Math.sqrt(3)-1),o=(e+t)*a,s=Math.floor(e+o),c=Math.floor(t+o),l=(3-Math.sqrt(3))/6,u=(s+c)*l,d=s-u,f=c-u,p=e-d,m=t-f,h,g;p>m?(h=1,g=0):(h=0,g=1);let _=p-h+l,v=m-g+l,y=p-1+2*l,b=m-1+2*l,x=s&255,S=c&255,C=this.perm[x+this.perm[S]]%12,w=this.perm[x+h+this.perm[S+g]]%12,T=this.perm[x+1+this.perm[S+1]]%12,E=.5-p*p-m*m;E<0?n=0:(E*=E,n=E*E*this._dot(this.grad3[C],p,m));let D=.5-_*_-v*v;D<0?r=0:(D*=D,r=D*D*this._dot(this.grad3[w],_,v));let O=.5-y*y-b*b;return O<0?i=0:(O*=O,i=O*O*this._dot(this.grad3[T],y,b)),70*(n+r+i)}noise3d(e,t,n){let r,i,a,o,s=(e+t+n)*(1/3),c=Math.floor(e+s),l=Math.floor(t+s),u=Math.floor(n+s),d=1/6,f=(c+l+u)*d,p=c-f,m=l-f,h=u-f,g=e-p,_=t-m,v=n-h,y,b,x,S,C,w;g>=_?_>=v?(y=1,b=0,x=0,S=1,C=1,w=0):g>=v?(y=1,b=0,x=0,S=1,C=0,w=1):(y=0,b=0,x=1,S=1,C=0,w=1):_<v?(y=0,b=0,x=1,S=0,C=1,w=1):g<v?(y=0,b=1,x=0,S=0,C=1,w=1):(y=0,b=1,x=0,S=1,C=1,w=0);let T=g-y+d,E=_-b+d,D=v-x+d,O=g-S+2*d,k=_-C+2*d,A=v-w+2*d,j=g-1+3*d,ee=_-1+3*d,M=v-1+3*d,N=c&255,P=l&255,F=u&255,te=this.perm[N+this.perm[P+this.perm[F]]]%12,ne=this.perm[N+y+this.perm[P+b+this.perm[F+x]]]%12,re=this.perm[N+S+this.perm[P+C+this.perm[F+w]]]%12,ie=this.perm[N+1+this.perm[P+1+this.perm[F+1]]]%12,I=.6-g*g-_*_-v*v;I<0?r=0:(I*=I,r=I*I*this._dot3(this.grad3[te],g,_,v));let L=.6-T*T-E*E-D*D;L<0?i=0:(L*=L,i=L*L*this._dot3(this.grad3[ne],T,E,D));let R=.6-O*O-k*k-A*A;R<0?a=0:(R*=R,a=R*R*this._dot3(this.grad3[re],O,k,A));let z=.6-j*j-ee*ee-M*M;return z<0?o=0:(z*=z,o=z*z*this._dot3(this.grad3[ie],j,ee,M)),32*(r+i+a+o)}noise4d(e,t,n,r){let i=this.grad4,a=this.simplex,o=this.perm,s=(Math.sqrt(5)-1)/4,c=(5-Math.sqrt(5))/20,l,u,d,f,p,m=(e+t+n+r)*s,h=Math.floor(e+m),g=Math.floor(t+m),_=Math.floor(n+m),v=Math.floor(r+m),y=(h+g+_+v)*c,b=h-y,x=g-y,S=_-y,C=v-y,w=e-b,T=t-x,E=n-S,D=r-C,O=w>T?32:0,k=w>E?16:0,A=T>E?8:0,j=w>D?4:0,ee=T>D?2:0,M=+(E>D),N=O+k+A+j+ee+M,P=+(a[N][0]>=3),F=+(a[N][1]>=3),te=+(a[N][2]>=3),ne=+(a[N][3]>=3),re=+(a[N][0]>=2),ie=+(a[N][1]>=2),I=+(a[N][2]>=2),L=+(a[N][3]>=2),R=+(a[N][0]>=1),z=+(a[N][1]>=1),ae=+(a[N][2]>=1),B=+(a[N][3]>=1),oe=w-P+c,se=T-F+c,ce=E-te+c,V=D-ne+c,le=w-re+2*c,H=T-ie+2*c,U=E-I+2*c,W=D-L+2*c,ue=w-R+3*c,de=T-z+3*c,fe=E-ae+3*c,pe=D-B+3*c,me=w-1+4*c,he=T-1+4*c,ge=E-1+4*c,_e=D-1+4*c,ve=h&255,ye=g&255,G=_&255,K=v&255,be=o[ve+o[ye+o[G+o[K]]]]%32,q=o[ve+P+o[ye+F+o[G+te+o[K+ne]]]]%32,xe=o[ve+re+o[ye+ie+o[G+I+o[K+L]]]]%32,J=o[ve+R+o[ye+z+o[G+ae+o[K+B]]]]%32,Y=o[ve+1+o[ye+1+o[G+1+o[K+1]]]]%32,Se=.6-w*w-T*T-E*E-D*D;Se<0?l=0:(Se*=Se,l=Se*Se*this._dot4(i[be],w,T,E,D));let Ce=.6-oe*oe-se*se-ce*ce-V*V;Ce<0?u=0:(Ce*=Ce,u=Ce*Ce*this._dot4(i[q],oe,se,ce,V));let X=.6-le*le-H*H-U*U-W*W;X<0?d=0:(X*=X,d=X*X*this._dot4(i[xe],le,H,U,W));let we=.6-ue*ue-de*de-fe*fe-pe*pe;we<0?f=0:(we*=we,f=we*we*this._dot4(i[J],ue,de,fe,pe));let Te=.6-me*me-he*he-ge*ge-_e*_e;return Te<0?p=0:(Te*=Te,p=Te*Te*this._dot4(i[Y],me,he,ge,_e)),27*(l+u+d+f+p)}_dot(e,t,n){return e[0]*t+e[1]*n}_dot3(e,t,n,r){return e[0]*t+e[1]*n+e[2]*r}_dot4(e,t,n,r,i){return e[0]*t+e[1]*n+e[2]*r+e[3]*i}},Be=class e extends Y{constructor(e,t,n=512,r=512,i,a,o){super(),this.width=n,this.height=r,this.clear=!0,this.camera=t,this.scene=e,this.output=0,this._renderGBuffer=!0,this._visibilityCache=[],this.blendIntensity=1,this.pdRings=2,this.pdRadiusExponent=2,this.pdSamples=16,this.gtaoNoiseTexture=Pe(),this.pdNoiseTexture=this._generateNoise(),this.gtaoRenderTarget=new w(this.width,this.height,{type:x,depthBuffer:!1}),this.pdRenderTarget=this.gtaoRenderTarget.clone(),this.gtaoMaterial=new S({defines:Object.assign({},je.defines),uniforms:V.clone(je.uniforms),vertexShader:je.vertexShader,fragmentShader:je.fragmentShader,blending:0,depthTest:!1,depthWrite:!1}),this.gtaoMaterial.defines.PERSPECTIVE_CAMERA=+!!this.camera.isPerspectiveCamera,this.gtaoMaterial.uniforms.tNoise.value=this.gtaoNoiseTexture,this.gtaoMaterial.uniforms.resolution.value.set(this.width,this.height),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.normalMaterial=new le,this.normalMaterial.blending=0,this.pdMaterial=new S({defines:Object.assign({},Ie.defines),uniforms:V.clone(Ie.uniforms),vertexShader:Ie.vertexShader,fragmentShader:Ie.fragmentShader,depthTest:!1,depthWrite:!1}),this.pdMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.pdMaterial.uniforms.tNoise.value=this.pdNoiseTexture,this.pdMaterial.uniforms.resolution.value.set(this.width,this.height),this.pdMaterial.uniforms.lumaPhi.value=10,this.pdMaterial.uniforms.depthPhi.value=2,this.pdMaterial.uniforms.normalPhi.value=3,this.pdMaterial.uniforms.radius.value=8,this.depthRenderMaterial=new S({defines:Object.assign({},Me.defines),uniforms:V.clone(Me.uniforms),vertexShader:Me.vertexShader,fragmentShader:Me.fragmentShader,blending:0}),this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this.copyMaterial=new S({uniforms:V.clone(J.uniforms),vertexShader:J.vertexShader,fragmentShader:J.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blendSrc:208,blendDst:200,blendEquation:100,blendSrcAlpha:206,blendDstAlpha:200,blendEquationAlpha:100}),this.blendMaterial=new S({uniforms:V.clone(Ne.uniforms),vertexShader:Ne.vertexShader,fragmentShader:Ne.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blending:5,blendSrc:208,blendDst:200,blendEquation:100,blendSrcAlpha:206,blendDstAlpha:200,blendEquationAlpha:100}),this._fsQuad=new X(null),this._originalClearColor=new W,this.setGBuffer(i?i.depthTexture:void 0,i?i.normalTexture:void 0),a!==void 0&&this.updateGtaoMaterial(a),o!==void 0&&this.updatePdMaterial(o)}setSize(e,t){this.width=e,this.height=t,this.gtaoRenderTarget.setSize(e,t),this.normalRenderTarget.setSize(e,t),this.pdRenderTarget.setSize(e,t),this.gtaoMaterial.uniforms.resolution.value.set(e,t),this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.pdMaterial.uniforms.resolution.value.set(e,t),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse)}dispose(){this.gtaoNoiseTexture.dispose(),this.pdNoiseTexture.dispose(),this.normalRenderTarget.dispose(),this.gtaoRenderTarget.dispose(),this.pdRenderTarget.dispose(),this.normalMaterial.dispose(),this.pdMaterial.dispose(),this.copyMaterial.dispose(),this.depthRenderMaterial.dispose(),this._fsQuad.dispose()}get gtaoMap(){return this.pdRenderTarget.texture}setGBuffer(e,n){e===void 0?(this.depthTexture=new t,this.depthTexture.format=re,this.depthTexture.type=A,this.normalRenderTarget=new w(this.width,this.height,{minFilter:r,magFilter:r,type:x,depthTexture:this.depthTexture}),this.normalTexture=this.normalRenderTarget.texture,this._renderGBuffer=!0):(this.depthTexture=e,this.normalTexture=n,this._renderGBuffer=!1);let i=+!!this.normalTexture,a=this.depthTexture===this.normalTexture?`w`:`x`;this.gtaoMaterial.defines.NORMAL_VECTOR_TYPE=i,this.gtaoMaterial.defines.DEPTH_SWIZZLING=a,this.gtaoMaterial.uniforms.tNormal.value=this.normalTexture,this.gtaoMaterial.uniforms.tDepth.value=this.depthTexture,this.pdMaterial.defines.NORMAL_VECTOR_TYPE=i,this.pdMaterial.defines.DEPTH_SWIZZLING=a,this.pdMaterial.uniforms.tNormal.value=this.normalTexture,this.pdMaterial.uniforms.tDepth.value=this.depthTexture,this.depthRenderMaterial.uniforms.tDepth.value=this.normalRenderTarget.depthTexture}setSceneClipBox(e){e?(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX!==1,this.gtaoMaterial.defines.SCENE_CLIP_BOX=1,this.gtaoMaterial.uniforms.sceneBoxMin.value.copy(e.min),this.gtaoMaterial.uniforms.sceneBoxMax.value.copy(e.max)):(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX===0,this.gtaoMaterial.defines.SCENE_CLIP_BOX=0)}updateGtaoMaterial(e){e.radius!==void 0&&(this.gtaoMaterial.uniforms.radius.value=e.radius),e.distanceExponent!==void 0&&(this.gtaoMaterial.uniforms.distanceExponent.value=e.distanceExponent),e.thickness!==void 0&&(this.gtaoMaterial.uniforms.thickness.value=e.thickness),e.distanceFallOff!==void 0&&(this.gtaoMaterial.uniforms.distanceFallOff.value=e.distanceFallOff,this.gtaoMaterial.needsUpdate=!0),e.scale!==void 0&&(this.gtaoMaterial.uniforms.scale.value=e.scale),e.samples!==void 0&&e.samples!==this.gtaoMaterial.defines.SAMPLES&&(this.gtaoMaterial.defines.SAMPLES=e.samples,this.gtaoMaterial.needsUpdate=!0),e.screenSpaceRadius!==void 0&&+!!e.screenSpaceRadius!==this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS&&(this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS=+!!e.screenSpaceRadius,this.gtaoMaterial.needsUpdate=!0)}updatePdMaterial(e){let t=!1;e.lumaPhi!==void 0&&(this.pdMaterial.uniforms.lumaPhi.value=e.lumaPhi),e.depthPhi!==void 0&&(this.pdMaterial.uniforms.depthPhi.value=e.depthPhi),e.normalPhi!==void 0&&(this.pdMaterial.uniforms.normalPhi.value=e.normalPhi),e.radius!==void 0&&e.radius!==this.radius&&(this.pdMaterial.uniforms.radius.value=e.radius),e.radiusExponent!==void 0&&e.radiusExponent!==this.pdRadiusExponent&&(this.pdRadiusExponent=e.radiusExponent,t=!0),e.rings!==void 0&&e.rings!==this.pdRings&&(this.pdRings=e.rings,t=!0),e.samples!==void 0&&e.samples!==this.pdSamples&&(this.pdSamples=e.samples,t=!0),t&&(this.pdMaterial.defines.SAMPLES=this.pdSamples,this.pdMaterial.defines.SAMPLE_VECTORS=Le(this.pdSamples,this.pdRings,this.pdRadiusExponent),this.pdMaterial.needsUpdate=!0)}render(t,n,r){switch(this._renderGBuffer&&(this._overrideVisibility(),this._renderOverride(t,this.normalMaterial,this.normalRenderTarget,7829503,1),this._restoreVisibility()),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.gtaoMaterial.uniforms.cameraWorldMatrix.value.copy(this.camera.matrixWorld),this._renderPass(t,this.gtaoMaterial,this.gtaoRenderTarget,16777215,1),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this._renderPass(t,this.pdMaterial,this.pdRenderTarget,16777215,1),this.output){case e.OUTPUT.Off:break;case e.OUTPUT.Diffuse:this.copyMaterial.uniforms.tDiffuse.value=r.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.AO:this.copyMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Denoise:this.copyMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Depth:this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this._renderPass(t,this.depthRenderMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Normal:this.copyMaterial.uniforms.tDiffuse.value=this.normalRenderTarget.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Default:this.copyMaterial.uniforms.tDiffuse.value=r.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n),this.blendMaterial.uniforms.intensity.value=this.blendIntensity,this.blendMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this._renderPass(t,this.blendMaterial,this.renderToScreen?null:n);break;default:console.warn(`THREE.GTAOPass: Unknown output type.`)}}_renderPass(e,t,n,r,i){e.getClearColor(this._originalClearColor);let a=e.getClearAlpha(),o=e.autoClear;e.setRenderTarget(n),e.autoClear=!1,r!=null&&(e.setClearColor(r),e.setClearAlpha(i||0),e.clear()),this._fsQuad.material=t,this._fsQuad.render(e),e.autoClear=o,e.setClearColor(this._originalClearColor),e.setClearAlpha(a)}_renderOverride(e,t,n,r,i){e.getClearColor(this._originalClearColor);let a=e.getClearAlpha(),o=e.autoClear;e.setRenderTarget(n),e.autoClear=!1,r=t.clearColor||r,i=t.clearAlpha||i,r!=null&&(e.setClearColor(r),e.setClearAlpha(i||0),e.clear()),this.scene.overrideMaterial=t,e.render(this.scene,this.camera),this.scene.overrideMaterial=null,e.autoClear=o,e.setClearColor(this._originalClearColor),e.setClearAlpha(a)}_overrideVisibility(){let e=this.scene,t=this._visibilityCache;e.traverse(function(e){(e.isPoints||e.isLine||e.isLine2)&&e.visible&&(e.visible=!1,t.push(e))})}_restoreVisibility(){let e=this._visibilityCache;for(let t=0;t<e.length;t++)e[t].visible=!0;e.length=0}_generateNoise(e=64){let t=new ze,n=e*e*4,r=new Uint8Array(n);for(let n=0;n<e;n++)for(let i=0;i<e;i++){let a=n,o=i;r[(n*e+i)*4]=(t.noise(a,o)*.5+.5)*255,r[(n*e+i)*4+1]=(t.noise(a+e,o)*.5+.5)*255,r[(n*e+i)*4+2]=(t.noise(a,o+e)*.5+.5)*255,r[(n*e+i)*4+3]=(t.noise(a+e,o+e)*.5+.5)*255}let a=new i(r,e,e,b,D);return a.wrapS=s,a.wrapT=s,a.needsUpdate=!0,a}};Be.OUTPUT={Off:-1,Default:0,Diffuse:1,Depth:2,Normal:3,AO:4,Denoise:5};var Ve={name:`OutputShader`,uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`},He=class extends Y{constructor(){super(),this.isOutputPass=!0,this.uniforms=V.clone(Ve.uniforms),this.material=new c({name:Ve.name,uniforms:this.uniforms,vertexShader:Ve.vertexShader,fragmentShader:Ve.fragmentShader}),this._fsQuad=new X(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},E.getTransfer(this._outputColorSpace)===`srgb`&&(this.material.defines.SRGB_TRANSFER=``),this._toneMapping===1?this.material.defines.LINEAR_TONE_MAPPING=``:this._toneMapping===2?this.material.defines.REINHARD_TONE_MAPPING=``:this._toneMapping===3?this.material.defines.CINEON_TONE_MAPPING=``:this._toneMapping===4?this.material.defines.ACES_FILMIC_TONE_MAPPING=``:this._toneMapping===6?this.material.defines.AGX_TONE_MAPPING=``:this._toneMapping===7?this.material.defines.NEUTRAL_TONE_MAPPING=``:this._toneMapping===5&&(this.material.defines.CUSTOM_TONE_MAPPING=``),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},Ue={},We=new Map;async function Ge(t){let n=We.get(t);return n||(n=e(async()=>{let{GLTFLoader:e}=await import(`./GLTFLoader-CGr5fUEf.js`);return{GLTFLoader:e}},__vite__mapDeps([0,1,2,3])).then(({GLTFLoader:e})=>new e().loadAsync(t)),We.set(t,n)),n}async function Ke(e,t,n=[]){try{let r=await Ge(t),i=new k().setFromObject(e).getSize(new L),a=r.scene.clone(!0),o=new k().setFromObject(a),s=o.getSize(new L),c=Math.min(i.x/s.x,i.y/s.y,i.z/s.z);a.scale.setScalar(c),a.position.y=-o.min.y*c,a.traverse(e=>{e instanceof P&&(e.castShadow=e.receiveShadow=!0)});for(let t of[...e.children])n.includes(t)||e.remove(t);e.add(a)}catch(e){console.warn(`No se pudo cargar el modelo ${t}`,e)}}var qe=e=>()=>{e|=0,e=e+1831565813|0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296},Je=e=>`#`+e.toString(16).padStart(6,`0`);function Ye(e,t,n){let r=document.createElement(`canvas`);return r.width=r.height=e,t(r.getContext(`2d`,{willReadFrequently:!0}),e,qe(n)),r}function Xe(e,t){let n=new ee(e);return n.wrapS=n.wrapT=s,n.anisotropy=4,t&&(n.colorSpace=oe),n}function Ze(e,t){let n=e.width,r=e.getContext(`2d`).getImageData(0,0,n,n).data,i=document.createElement(`canvas`);i.width=i.height=n;let a=i.getContext(`2d`),o=a.createImageData(n,n),s=(e,t)=>r[((t+n)%n*n+(e+n)%n)*4]/255;for(let e=0;e<n;e++)for(let r=0;r<n;r++){let i=(s(r+1,e)-s(r-1,e))*t,a=(s(r,e+1)-s(r,e-1))*t,c=Math.hypot(i,a,1),l=(e*n+r)*4;o.data[l]=-i/c*127+128,o.data[l+1]=a/c*127+128,o.data[l+2]=1/c*127+128,o.data[l+3]=255}return a.putImageData(o,0,0),i}function Qe(e,t,n,r,i,a,o){let s={map:Xe(Ye(e,n,t),!0),normalMap:Xe(Ze(Ye(e,r,t),a),!1),roughnessMap:Xe(Ye(e,i,t),!1)};return Object.values(s).forEach(e=>e.repeat.set(o,o)),s}var Z=(e,t,n)=>{e.fillStyle=n,e.fillRect(0,0,t,t)};function $e(e,t,n,r,i,a,o){for(let s=0;s<r;s++){let r=n()*t,s=n()*t,c=a+n()*(o-a),l=e.createRadialGradient(r,s,0,r,s,c);l.addColorStop(0,i),l.addColorStop(1,`rgba(0,0,0,0)`),e.fillStyle=l,e.fillRect(r-c,s-c,c*2,c*2)}}function Q(e,t,n,r,i,a=1,o=3){for(let s=0;s<r;s++){e.fillStyle=i[s%i.length];let r=a+n()*(o-a);e.fillRect(n()*t,n()*t,r,r)}}function et(e,t,n,r,i,a=1){e.strokeStyle=i,e.lineWidth=a;for(let i=0;i<r;i++){let r=n()*t,i=n()*t;e.beginPath(),e.moveTo(r,i);for(let a=0;a<6;a++)r+=(n()-.5)*t*.12,i+=(n()-.3)*t*.1,e.lineTo(r,i);e.stroke()}}function tt(e,t,n,r,i){e.strokeStyle=i,e.lineWidth=1;for(let i=0;i<r;i++){let r=n()*t,i=n()*t,a=n()*Math.PI,o=4+n()*t*.15;e.beginPath(),e.moveTo(r,i),e.lineTo(r+Math.cos(a)*o,i+Math.sin(a)*o),e.stroke()}}var nt={tropical:[`#3e9142`,`#5cbf60`,`#2f7a33`,`#7ccf5a`],snow:[`#dbe6f3`,`#ffffff`,`#c7d6e8`,`#e8f0fa`],desert:[`#d6a764`,`#edc78e`,`#c99555`,`#f2d3a0`]};function rt(e,t){let n=e===`urban`;return Qe(256,e.length*99,(r,i,a)=>{if(Z(r,i,Je(t)),n)Q(r,i,a,900,[`#5a616d`,`#6f7783`,`#4a505b`],1,2),r.strokeStyle=`rgba(240,244,250,0.9)`,r.lineWidth=3,r.setLineDash([16,12]),r.beginPath(),r.moveTo(i/2,0),r.lineTo(i/2,i),r.moveTo(0,i/2),r.lineTo(i,i/2),r.stroke(),r.setLineDash([]),r.fillStyle=`#8b95a8`,r.fillRect(0,0,i,18),r.fillRect(0,0,18,i);else if(Q(r,i,a,2200,nt[e],2,5),e===`desert`){r.strokeStyle=`rgba(255,215,150,0.35)`;for(let e=0;e<i;e+=22){r.beginPath();for(let t=0;t<=i;t+=8)r.lineTo(t,e+Math.sin(t/20)*5);r.stroke()}}},(t,r,i)=>{if(Z(t,r,`#808080`),n)Q(t,r,i,1600,[`#6a6a6a`,`#9a9a9a`],1,2),t.fillStyle=`#b0b0b0`,t.fillRect(0,0,r,18),t.fillRect(0,0,18,r);else{if(e===`desert`)for(let e=0;e<r;e++){let n=128+Math.sin((e+Math.sin(e/9)*4)/3.5)*50;t.fillStyle=`rgb(${n},${n},${n})`,t.fillRect(0,e,r,1)}$e(t,r,i,40,e===`snow`?`rgba(255,255,255,0.35)`:`rgba(40,40,40,0.4)`,4,16),Q(t,r,i,1400,[`#5a5a5a`,`#a8a8a8`],1,3)}},(t,n,r)=>{let i={tropical:230,snow:150,desert:245,urban:215}[e];Z(t,n,`rgb(${i},${i},${i})`),e===`snow`&&$e(t,n,r,12,`rgba(40,40,40,0.5)`,10,34),Q(t,n,r,600,[`#c8c8c8`,`#ffffff`],1,3)},n?3:2.2,n?10:18)}function it(e,t,n,r){let i=e=>{for(let t=0;t<2;t++)for(let n=0;n<2;n++)e(16+t*64,22+n*56,t,n)},a=Qe(128,r,(r,a)=>{Z(r,a,Je(e)),i((e,i,a,o)=>{r.fillStyle=n&&(a+o)%2==0?`#ffe08a`:t,r.fillRect(e,i,34,30),r.strokeStyle=`rgba(255,255,255,0.7)`,r.lineWidth=3,r.strokeRect(e,i,34,30)})},(e,t)=>{Z(e,t,`#808080`),i((t,n)=>{e.fillStyle=`#d8d8d8`,e.fillRect(t-3,n-3,40,36),e.fillStyle=`#303030`,e.fillRect(t,n,34,30)})},(e,t)=>{Z(e,t,`#e8e8e8`),i((t,n)=>{e.fillStyle=`#202020`,e.fillRect(t,n,34,30)})},2,1);return n&&(a.emissiveMap=Xe(Ye(128,(e,t)=>{Z(e,t,`#000`),i((t,n,r,i)=>{e.fillStyle=(r+i)%2==0?`#ffd27a`:`#22d3ee`,e.fillRect(t,n,34,30)})},r),!0)),a}function at(e,t=7){return Qe(128,t,(t,n,r)=>{Z(t,n,Je(e)),Q(t,n,r,300,[`rgba(255,255,255,0.12)`,`rgba(0,0,0,0.06)`],1,3),tt(t,n,r,16,`rgba(240,240,240,0.25)`)},(e,t,n)=>{Z(e,t,`#808080`),tt(e,t,n,16,`#606060`)},(e,t)=>Z(e,t,`#808080`),3,1)}function ot(e,t){return Qe(128,e,(t,n,r)=>{Z(t,n,Je(e));for(let e=0;e<n;e+=16)t.fillStyle=`rgba(0,0,0,${.05+r()*.15})`,t.fillRect(e,0,16,n),t.fillStyle=`rgba(30,15,5,0.6)`,t.fillRect(e,0,1,n);t.strokeStyle=`rgba(40,20,5,0.25)`;for(let e=0;e<40;e++){let e=r()*n;t.beginPath(),t.moveTo(e,0),t.bezierCurveTo(e+3,n*.3,e-3,n*.6,e+1,n),t.stroke()}},(e,t,n)=>{Z(e,t,`#909090`),e.fillStyle=`#303030`;for(let n=0;n<t;n+=16)e.fillRect(n,0,2,t);Q(e,t,n,400,[`#808080`,`#a0a0a0`],1,2)},(e,t)=>Z(e,t,`#e8e8e8`),3,t)}function st(e){return Qe(128,e,(t,n,r)=>{Z(t,n,Je(e)),Q(t,n,r,700,[`rgba(255,255,255,0.18)`,`rgba(0,0,0,0.08)`],1,4)},(e,t,n)=>{Z(e,t,`#808080`),$e(e,t,n,50,`rgba(255,255,255,0.3)`,4,18),$e(e,t,n,30,`rgba(0,0,0,0.3)`,4,14),et(e,t,n,4,`#303030`,2)},(e,t,n)=>{Z(e,t,`#e6e6e6`),Q(e,t,n,300,[`#c0c0c0`],1,3)},3,1)}function ct(e){return Qe(64,e,(t,n,r)=>{Z(t,n,Je(e)),Q(t,n,r,700,[`rgba(0,0,0,0.18)`,`rgba(255,255,255,0.1)`],1,4)},(e,t,n)=>{Z(e,t,`#808080`);for(let r=0;r<t;r+=6)e.fillStyle=n()>.5?`#6a6a6a`:`#9a9a9a`,e.fillRect(r,0,3,t)},(e,t)=>Z(e,t,`#d8d8d8`),2,1)}function lt(e,t,n){let r={};for(let[i,a]of Object.entries(e)){if(!a)continue;let e=a.clone();e.repeat.set(t,n),r[i]=e}return r}function $(e,t={}){return new U({...e,roughness:1,...t})}var ut=22,dt=9,ft={x:0,z:-10,clear:25},pt=.07,mt=55,ht=class{renderer;composer;bloom;scene=new C;camera=new m(70,1,.1,2e3);timer=new F;sun;hemi;raf=0;container;opts;disposed=!1;mobile;input={moveX:0,moveY:0,run:!1,fire:!1,aim:!1,jump:!1,interact:!1,interactHeld:!1,crouch:!1,heal:!1,weapon1:!1,weapon2:!1,lookDX:0,lookDY:0};player;pos=new L(ft.x,0,ft.z);vy=0;grounded=!0;yaw=0;pitch=.18;hp=100;weapons=[xe[0],null];ammoBySlot=[xe[0].mag,0];activeWeapon=0;reloadT=0;fireCd=0;kills=0;medkits=0;healT=0;vehicle=null;camKick=0;over=null;character;crouching=!1;rescueTimer=0;buildings=[];debris=[];vehicles=[];bots=[];pickups=[];medkitPickups=[];batches=new Map;tracers=[];sparks=[];flash;snow;biome=q[0];hudTimer=0;lightTimer=0;raycaster=new v;solidTargets=[];matCache=new Map;stepTimer=0;ambienceTimer=0;wood=ot(9132587,1);wallMaps=new Map;unitBox=new ae(1,1,1);unitRock=new p(1);cones=[new H(2,2,7),new H(1.5,2,7),new H(1,2,7)];bridges=[];hostage=null;hills=[];groundMeshes=[];birds=[];get weapon(){return this.weapons[this.activeWeapon]}set weapon(e){this.weapons[this.activeWeapon]=e}get ammo(){return this.ammoBySlot[this.activeWeapon]}set ammo(e){this.ammoBySlot[this.activeWeapon]=e}constructor(e,t){if(this.container=e,this.opts=t,this.mobile=matchMedia(`(pointer: coarse)`).matches,this.renderer=new z({antialias:!this.mobile,powerPreference:`high-performance`}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio,this.mobile?1.25:1.75)),this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=1,this.renderer.outputColorSpace=oe,this.renderer.toneMapping=4,this.renderer.toneMappingExposure=.8,e.appendChild(this.renderer.domElement),this.renderer.domElement.style.touchAction=`none`,this.composer=new De(this.renderer),this.composer.addPass(new Oe(this.scene,this.camera)),!this.mobile){let t=new Be(this.scene,this.camera,e.clientWidth,e.clientHeight);t.updateGtaoMaterial({radius:.6,distanceExponent:1,thickness:1,scale:1}),t.blendIntensity=.55,this.composer.addPass(t)}this.bloom=new Ae(new B(256,256),.5,.45,.92),this.composer.addPass(this.bloom),this.composer.addPass(new He),this.scene.background=new W(q[0].sky),this.scene.fog=new y(q[0].fog,180,1e3),this.hemi=new o(16777215,10469258,1.2),this.scene.add(this.hemi),this.sun=new te(16777215,2.6),this.sun.castShadow=!0;let r=this.mobile?1024:2048;this.sun.shadow.mapSize.set(r,r);let i=this.sun.shadow.camera;i.left=i.bottom=-45,i.right=i.top=45,i.far=200,this.sun.shadow.bias=-5e-4,this.scene.add(this.sun,this.sun.target),this.loadEnvironment(),this.character=be.find(e=>e.id===t.characterId)??be[0];let a=t.cosmetics?.shirt?{...this.character,shirt:t.cosmetics.shirt}:this.character,s=be.findIndex(e=>e.id===this.character.id);this.player=new G(a,t.cosmetics?.gun??xe[0].color,s>=0?s%4:3),this.player.setGunProfile(this.weapon.id),this.scene.add(this.player.root);let c=new M({color:new W(16765562).multiplyScalar(4),transparent:!0,blending:2,depthWrite:!1});this.flash=new P(new n(.18),c),this.flash.visible=!1,this.scene.add(this.flash);let u=new N,d=new Float32Array(4500);for(let e=0;e<d.length;e++)d[e]=(Math.random()-.5)*60;u.setAttribute(`position`,new I(d,3)),this.snow=new l(u,new f({color:16777215,size:.15,transparent:!0,opacity:.9})),this.snow.visible=!1,this.scene.add(this.snow),this.buildWorld(),this.flushInstances(),this.addBirds(),this.resize(),window.addEventListener(`resize`,this.resize),this.loop()}mat(e){let t=this.matCache.get(e);return t||(t=new U({color:e,roughness:.85,metalness:0}),this.matCache.set(e,t)),t}boxMesh(e,t,n,r){let i=new P(this.unitBox,r);return i.scale.set(e,t,n),i.castShadow=!0,i.receiveShadow=!0,i}islandAt(e,t){return q.find(n=>Math.hypot(e-n.center[0],t-n.center[1])<n.radius)??null}onLand(e,t){if(this.islandAt(e,t))return!0;let n=new B(e,t);return this.bridges.some(({a:e,b:t})=>{let r=t.clone().sub(e),i=j.clamp(n.clone().sub(e).dot(r)/r.lengthSq(),0,1);return e.clone().addScaledVector(r,i).distanceTo(n)<dt/2})}collides(e,t,n,r=0){for(let i of this.buildings)if(i.alive){for(let a of i.colliders)if(!(r>a.height)&&e+n>a.minX&&e-n<a.maxX&&t+n>a.minZ&&t-n<a.maxZ)return!0}return!1}switchWeapon(e){e<0||e>1||!this.weapons[e]||e===this.activeWeapon||(this.activeWeapon=e,this.reloadT=0,this.player.setGunProfile(this.weapon.id),this.opts.cosmetics?.gun||this.player.setGunColor(this.weapon.color))}playSound(e,t){switch(e){case`shot`:fe(t??this.weapon.id);break;case`reload`:ve();break;case`step`:me();break;case`hit`:de();break;case`pickup`:ge();break;case`ambience`:ye()}}freeSpot(e,t,n,r=0,i=!1){for(let a=0;a<80;a++){let a=t()*Math.PI*2,o=r+Math.sqrt(t())*(e.radius-n-r),s=e.center[0]+Math.cos(a)*o,c=e.center[1]+Math.sin(a)*o;if(!this.collides(s,c,n)&&!this.insideBuilding(s,c,0)&&!(i&&Math.hypot(s-ft.x,c-ft.z)<ft.clear)&&!(this.groundHeight(s,c)>1.2))return[s,c]}return null}groundHeight(e,t){let n=0;for(let r of this.hills){let i=Math.hypot(e-r.x,t-r.z);if(i>=r.r)continue;let a=1-i/r.r;n+=r.h*a*a*(3-2*a)}return n}insideBuilding(e,t,n=0){for(let r of this.buildings)if(r.alive&&e>r.group.position.x-r.w/2-n&&e<r.group.position.x+r.w/2+n&&t>r.group.position.z-r.d/2-n&&t<r.group.position.z+r.d/2+n)return!0;return!1}instanceProp(e){e.updateMatrixWorld(!0),e.traverse(e=>{if(!(e instanceof P))return;let t=`${e.geometry.uuid}:${e.material.uuid}`,n=this.batches.get(t);n||this.batches.set(t,n={geo:e.geometry,mat:e.material,matrices:[]}),n.matrices.push(e.matrixWorld.clone())})}flushInstances(){for(let e of this.batches.values()){let t=new u(e.geo,e.mat,e.matrices.length);e.matrices.forEach((e,n)=>t.setMatrixAt(n,e)),t.castShadow=!0,t.receiveShadow=!0,t.computeBoundingSphere(),this.scene.add(t),this.solidTargets.push(t)}this.batches.clear()}buildWorld(){let e=new P(new h(3600,3600),new U({color:3127520,roughness:.2,metalness:.05,transparent:!0,opacity:.9}));e.rotation.x=-Math.PI/2,e.position.y=-.6,e.receiveShadow=!0,e.name=`water`,this.scene.add(e);let t=q[0];for(let e of q){let n=new P(new g(e.radius,e.radius+6,2,72),$(rt(e.id,e.ground)));n.position.set(e.center[0],-1,e.center[1]),n.receiveShadow=!0,n.userData.island=e,this.groundMeshes.push(n),this.scene.add(n);let r=new P(new T(e.radius+1.5,1.6,6,72),this.mat(e.id===`snow`?15398143:e.id===`urban`?8226712:16245680));r.receiveShadow=!0,r.rotation.x=Math.PI/2,r.position.set(e.center[0],-.5,e.center[1]),this.scene.add(r),e!==t&&this.addBridge(t,e)}let n=qe(1337);for(let e of q)this.populateIsland(e,n);this.placeHostage(n),this.deformGrounds()}addBridge(e,t){let n=new B(...e.center),r=new B(...t.center),i=r.clone().sub(n).normalize(),a=n.clone().addScaledVector(i,e.radius-4),o=r.clone().addScaledVector(i,-(t.radius-4));this.bridges.push({a,b:o});let s=a.distanceTo(o),c=a.clone().add(o).multiplyScalar(.5),l=this.boxMesh(dt,.4,s,$(lt(this.wood,1,s/8)));l.position.set(c.x,-.15,c.y),l.rotation.y=Math.atan2(i.x,i.y),this.scene.add(l);for(let e=-1;e<=1;e+=2){let t=this.boxMesh(.3,.8,s,this.mat(6044186));t.position.set(c.x+i.y*e*(dt/2),.4,c.y-i.x*e*(dt/2)),t.rotation.y=l.rotation.y,this.scene.add(t)}}populateIsland(e,t){let n={tropical:{walls:[16048577,14262374,10738121],roof:10239278,count:14,floors:[1,2]},snow:{walls:[9132587,7160866,10506797],roof:16317180,count:14,floors:[1,2]},desert:{walls:[13804652,12750422,15254671],roof:11565635,count:15,floors:[1,2]},urban:{walls:[8141549,959977,15485081,3359061],roof:2042167,count:22,floors:[3,7]}}[e.id],r=e===q[0],i=(n,r,i,a=!1)=>{let o=this.freeSpot(e,t,n,r,a);o&&i(o[0],o[1])};for(let a=0;a<n.count;a++){let o=e.id===`urban`,s=12+t()*8,c=12+t()*8,l=n.floors[0]+Math.floor(t()*(n.floors[1]-n.floors[0]+1));i(Math.max(s,c)/2+3,r?14:6,(e,t)=>this.addBuilding(e,t,s,c,l,n.walls[a%n.walls.length],n.roof,o),!0)}this.addHills(e,t);let a=this.propMaterials(),o=e.id===`urban`?16:34;for(let n=0;n<o;n++){let r=this.freeSpot(e,t,1.5,4);if(!r)continue;let i=new _,o=(e,t)=>{let n=new P(e,t);return i.add(n),n};if(e.id===`tropical`){let e=o(this.unitBox,a.palmTrunk);e.scale.set(.4,5,.4),e.position.y=2.5,e.rotation.z=.12;for(let e=0;e<5;e++){let t=o(this.unitBox,a.palmLeaf);t.scale.set(3,.12,.8),t.position.set(.3,5,0),t.rotation.set(0,e/5*Math.PI*2,-.35),t.translateX(1.3)}}else if(e.id===`snow`){let e=o(this.unitBox,a.pineTrunk);e.scale.set(.4,1.2,.4),e.position.y=.6,this.cones.forEach((e,t)=>o(e,t===2?a.snowCap:a.pine).position.y=1.8+t*1.2)}else if(e.id===`desert`){if(t()<.6){let e=o(this.unitBox,a.cactus);e.scale.set(.6,3,.6),e.position.y=1.5;let t=o(this.unitBox,a.cactus);t.scale.set(.4,1.2,.4),t.position.set(.6,2,0);let n=o(this.unitBox,a.cactus);n.scale.set(.4,1,.4),n.position.set(-.6,1.6,0)}else{let e=o(this.unitRock,a.rock);e.scale.setScalar(1+t()*1.2),e.position.y=.5}}else{let e=o(this.unitBox,a.pole);e.scale.set(.2,5,.2),e.position.y=2.5;let t=o(this.unitBox,n%2?a.neonPink:a.neonCyan);t.scale.set(.8,.25,.4),t.position.set(.3,5,0)}i.position.set(r[0],0,r[1]),i.rotation.y=t()*Math.PI*2,this.instanceProp(i)}for(let n=0;n<8;n++){let n=this.freeSpot(e,t,1.5,4);if(!n)continue;let r=new _,i=new P(this.unitRock,e.id===`snow`?a.snowRock:a.rock);i.scale.set(.5+t()*.8,.4+t()*.5,.5+t()*.8),i.position.y=.2,r.add(i),r.position.set(n[0],0,n[1]),r.rotation.y=t()*Math.PI*2,this.instanceProp(r)}for(let e=0;e<2;e++)i(3.5,8,(e,n)=>this.addVehicle(e,n,t()*Math.PI*2));for(let e=0;e<6;e++)i(1.2,3,(e,n)=>this.addPickup(e,n,xe[1+Math.floor(t()*(xe.length-1))]));for(let e=0;e<4;e++)i(1.2,3,(e,t)=>this.addMedkit(e,t));let s=r?10:8,c=be.filter(e=>e.id!==this.character.id);for(let n=0;n<s;n++)i(1,r?30:5,(r,i)=>this.addBot(r,i,e,c[n%c.length],xe[Math.floor(t()*3)]))}addHills(e,t){let n=e.id===`urban`?2:3;for(let r=0;r<n;r++){let n=12+t()*14,r=3+t()*4,i=this.freeSpot(e,t,n+3,e===q[0]?30:12,e===q[0]);i&&this.hills.push({x:i[0],z:i[1],r:n,h:r})}}deformGrounds(){for(let e of this.groundMeshes){let t=e.userData.island,n=e.geometry,r=n.attributes.position,i=t.center[0],a=t.center[1];for(let e=0;e<r.count;e++){if(r.getY(e)<.5)continue;let t=i+r.getX(e),n=a+r.getZ(e);r.setY(e,1+this.groundHeight(t,n))}r.needsUpdate=!0,n.computeVertexNormals()}}async loadEnvironment(){try{let{RGBELoader:t}=await e(async()=>{let{RGBELoader:e}=await import(`./RGBELoader-DjnLdRIS.js`);return{RGBELoader:e}},__vite__mapDeps([4,1,2])),n=await new t().loadAsync(`/textures/golden_gate_hills_2k.hdr`);if(this.disposed)return;n.mapping=303;let r=new se(this.renderer),i=r.fromEquirectangular(n).texture;r.dispose(),n.dispose(),this.scene.background=i,this.scene.backgroundIntensity=.7}catch(e){console.warn(`HDRI no disponible; se mantiene el cielo por bioma.`,e)}}addBirds(){let e=new M({color:3093824});for(let t=0;t<7;t++){let t=new _,n=n=>{let r=new P(this.unitBox,e);return r.scale.set(1.6,.06,.5),r.position.x=n*.9,t.add(r),r},r=n(-1),i=n(1);t.position.set((Math.random()-.5)*300,34+Math.random()*20,(Math.random()-.5)*300),this.scene.add(t),this.birds.push({group:t,wingL:r,wingR:i,radius:30+Math.random()*60,angle:Math.random()*Math.PI*2,speed:.05+Math.random()*.1,height:34+Math.random()*20})}}propMats=null;propMaterials(){return this.propMats??=gt(this.mat(2238513))}addBuilding(e,t,n,r,i,o,s,c){let l=i*3,u=new _;u.position.set(e,0,t);let d=`${o}:${c}`,f=this.wallMaps.get(d);f||this.wallMaps.set(d,f=it(o,c?`#1e293b`:`#5b8db8`,c,o));let p=$(lt(f,Math.max(1,Math.round(n/3)),i),f.emissiveMap?{emissive:16777215,emissiveIntensity:1.6}:{}),m=[],g=[],v=(n,r,i,a,o,s,c=!0)=>{if(a<=0||o<=0||s<=0)return;let l=this.boxMesh(a,o,s,p);l.position.set(n,r,i),u.add(l),m.push(l),c&&g.push({minX:e+n-a/2,maxX:e+n+a/2,minZ:t+i-s/2,maxZ:t+i+s/2,height:r+o/2})},y=.35,b=2.2,x=r/2-y/2;v(-(n+2)/4,l/2,x,(n-2)/2,l,y),v((n+2)/4,l/2,x,(n-2)/2,l,y),v(0,(l+b)/2,x,2,l-b,y,!1);let S=this.boxMesh(1.9,b*.94,.1,this.mat(7031339)),C=new _;C.position.set(-.95,0,x-y/2-.05),S.position.set(1.9/2,b*.94/2,0),C.add(S),u.add(C);let w={minX:e-1,maxX:e+1,minZ:t+x-.42,maxZ:t+x-.05,height:b*.94};g.push(w);let T={hinge:C,panel:S,collider:w,hp:50,open:!1,swing:0},E=new a(16769976,30,30,2);E.position.set(0,Math.min(l-.6,3),0),u.add(E);let D=Math.min(1.6,n*.28),O=.9,k=2.1,A=-r/2+y/2;v(-(n+D)/4,l/2,A,(n-D)/2,l,y),v((n+D)/4,l/2,A,(n-D)/2,l,y),v(0,O/2,A,D,O,y),v(0,(k+l)/2,A,D,l-k,y,!1);for(let e of[-1,1]){let t=e*(n/2-y/2);v(t,l/2,-(r+D)/4,y,l,(r-D)/2),v(t,l/2,(r+D)/4,y,l,(r-D)/2),v(t,O/2,0,y,O,D),v(t,(k+l)/2,0,y,l-k,D,!1)}let j=1.8;v(-(n+j)/4,l/2,0,(n-j)/2,l,y),v((n+j)/4,l/2,0,(n-j)/2,l,y),v(0,(l+b)/2,0,j,l-b,y,!1);let ee=c?this.boxMesh(n+.4,.4,r+.4,this.mat(s)):this.boxMesh(n+.8,.6,r+.8,this.mat(s));if(ee.position.y=l+.2,u.add(ee),!c){let e=new P(new H(Math.max(n,r)*.72,2.2,4),this.mat(s));e.rotation.y=Math.PI/4,e.position.y=l+1.5,e.castShadow=!0,u.add(e)}let M=new P(new h(n-.8,r-.8),this.mat(7035723));M.rotation.x=-Math.PI/2,M.position.y=.02,M.userData.building=void 0,u.add(M),this.scene.add(u);let N=c?200+i*60:160,F={group:u,hp:N,maxHp:N,color:o,wallMat:p,alive:!0,w:n,d:r,h:l,meshes:u.children.filter(e=>e instanceof P),colliders:g,doors:[T],light:E};S.userData.building=F,S.userData.door=T,F.meshes.push(S),F.meshes.forEach(e=>{e.userData.building=F,this.solidTargets.push(e)}),this.buildings.push(F)}vehicleMat=null;addVehicle(e,t,n){let r=new _,i=this.vehicleMat??=$(at(this.opts.cosmetics?.vehicle??5070122),{metalness:.35}),a=this.mat(2303790),o=new U({color:12576511,transparent:!0,opacity:.45,roughness:.05}),s=(e,t,n,i,a=0,o=0,s=0)=>{let c=this.boxMesh(e,t,n,i);return c.position.set(a,o,s),r.add(c),c};s(1.9,.5,3.8,i,0,.78),s(1.8,.28,1.15,i,0,1.05,1.25),s(1.95,.16,.18,a,0,.6,1.98),s(1.95,.16,.18,a,0,.6,-1.98),s(1.75,.1,1.25,i,0,2.28,-.1);for(let e of[-1,1])s(.07,.72,1.15,i,e*.94,1.34,-.1),s(.05,.07,.2,a,e*.98,1.28,-.42),s(.12,.12,.2,a,e*.98,1.5,.5),s(.52,.1,.56,a,e*.42,.95,-.4),s(.52,.55,.1,a,e*.42,1.3,-.68);s(1.8,.7,.09,i,0,1.34,-.72),s(.09,.34,.09,i,-.86,1.34,.62),s(.09,.34,.09,i,.86,1.34,.62),s(1.62,.12,.26,a,0,1.16,.55);let c=s(1.6,.52,.05,o,0,1.72,.66);c.rotation.x=-.12;let l=new P(new T(.16,.035,6,12),a);l.position.set(-.42,1.38,.36),l.rotation.x=.2,r.add(l),s(.06,.06,.34,a,-.42,1.2,.44);for(let e of[-1,1]){let t=new P(this.unitBox,new M({color:new W(16773808).multiplyScalar(3)}));t.scale.set(.24,.14,.05),t.position.set(e*.6,1.02,1.96),r.add(t)}let u=[],d=new g(.42,.42,.3,16);for(let[e,t]of[[-.88,1.22],[.88,1.22],[-.88,-1.22],[.88,-1.22]]){let n=new _,i=new P(d,this.mat(1381653));i.rotation.z=Math.PI/2,i.castShadow=!0,n.add(i),n.position.set(e,.42,t),r.add(n),u.push(n)}let f=new ie;f.position.set(-.42,.35,-.35),r.add(f),r.position.set(e,0,t),r.rotation.y=n,this.scene.add(r),r.traverse(e=>{e instanceof P&&this.solidTargets.push(e)}),this.vehicles.push({group:r,wheels:u,heading:n,speed:0,seat:f}),Ue.jeep&&Ke(r,Ue.jeep,[f])}addMedkit(e,t){let n=new _,r=this.boxMesh(.7,.45,.5,this.mat(15857145)),i=new M({color:new W(16722474).multiplyScalar(2.5)}),a=new P(this.unitBox,i);a.scale.set(.36,.1,.02),a.position.z=.26;let o=a.clone();o.scale.set(.1,.36,.02);let s=this.boxMesh(.3,.08,.08,this.mat(3359061));s.position.y=.27;let c=new _;c.add(r,a,o,s);let l=new P(new d(.7,.9,24),new M({color:4906624,transparent:!0,opacity:.8,side:2}));l.rotation.x=-Math.PI/2,l.position.y=-.85,n.add(c,l),n.position.set(e,.9,t),this.scene.add(n),this.medkitPickups.push({group:n,taken:!1})}addPickup(e,t,n){let r=new _,i=this.mat(n.color),a=n.id===`sniper`?1.4:n.id===`smg`?.7:1,o=this.boxMesh(.14,.2,a,i),s=this.boxMesh(.1,.3,.14,i);s.position.set(0,-.2,-a*.2);let c=new P(new d(.7,.9,24),new M({color:n.id===`sniper`?16761095:6220500,transparent:!0,opacity:.8,side:2}));c.rotation.x=-Math.PI/2,c.position.y=-.85;let l=new _;l.add(o,s),r.add(l,c),r.position.set(e,.9,t),this.scene.add(r),this.pickups.push({group:r,weapon:n,taken:!1})}addBot(e,t,n,r,i){let a=new G(r,i.color,this.bots.length%4);a.root.position.set(e,this.groundHeight(e,t),t);let o=new P(new ae(.9,1.9,.7),new M({visible:!1}));o.position.y=.95,a.root.add(o),this.scene.add(a.root);let s={h:a,hitbox:o,hp:100,island:n,target:new L(e,0,t),cooldown:1+Math.random()*2,alive:!0,deadTime:0,weapon:i,name:r.name};o.userData.bot=s,this.bots.push(s)}placeHostage(e){let t=[q[1],q[3]],n=t[Math.floor(e()*t.length)],r=this.buildings.filter(e=>e.alive&&this.islandAt(e.group.position.x,e.group.position.z)===n),i=new G(be[0],3355443,void 0,!1);i.sit();let a;if(r.length){let t=r[Math.floor(e()*r.length)];a=new L(t.group.position.x+t.w*.22,0,t.group.position.z+t.d*.22)}else{let t=this.freeSpot(n,e,1.5,12,!1);a=t?new L(t[0],0,t[1]):new L(n.center[0],0,n.center[1])}i.root.position.copy(a),i.root.rotation.y=Math.random()*Math.PI*2,this.scene.add(i.root);let o=new P(new d(.9,1.3,32),new M({color:4906624,transparent:!0,opacity:.85,side:2}));o.rotation.x=-Math.PI/2,o.position.set(a.x,.05,a.z),this.scene.add(o),this.hostage={h:i,pos:a,island:n,rescued:!1}}resize=()=>{let e=this.container.clientWidth,t=this.container.clientHeight;this.renderer.setSize(e,t),this.composer.setPixelRatio(this.renderer.getPixelRatio()),this.composer.setSize(e,t),this.bloom.resolution.set(e/2,t/2),this.camera.aspect=e/t,this.camera.updateProjectionMatrix()};loop=()=>{if(this.disposed)return;this.raf=requestAnimationFrame(this.loop),this.timer.update();let e=Math.min(.05,this.timer.getDelta());this.update(e),this.composer.render(e)};update(e){let t=this.input;t.weapon1&&this.switchWeapon(0),t.weapon2&&this.switchWeapon(1),t.weapon1=t.weapon2=!1,t.crouch&&(t.crouch=!1,this.crouching=!this.crouching,this.player.crouching=this.crouching),this.ambienceTimer<=0&&(this.playSound(`ambience`),this.ambienceTimer=4),this.ambienceTimer-=e;let n=t.aim?.55:1;if(this.yaw-=t.lookDX*.0042*n,this.pitch=j.clamp(this.pitch+t.lookDY*.0032*n,-.6,.85),t.lookDX=t.lookDY=0,this.over)this.player.update(e,0);else{if(this.updateAimAssist(e),!this.vehicle){let e=this.nearestClosedDoor(1.4);e&&this.openDoor(e.b,e.d)}if(t.interact){t.interact=!1;let e=this.nearestClosedDoor(3.2);e?this.openDoor(e.b,e.d):this.toggleVehicle()}this.vehicle?this.updateVehicle(e):this.updatePlayer(e),this.updateShooting(e),this.updateHealing(e),this.updateRescue(e)}this.updateBots(e),this.hostage&&!this.hostage.rescued&&this.hostage.h.update(e,0),this.updateEffects(e),this.updateDoors(e),this.lightTimer-=e,this.lightTimer<=0&&(this.lightTimer=.25,this.updateInteriorLights()),this.updateBiome(e),this.updateCamera(e),this.hudTimer-=e,this.hudTimer<=0&&(this.hudTimer=.1,this.emitHud())}updatePlayer(e){let t=this.input,n=new L(Math.sin(this.yaw),0,Math.cos(this.yaw)),r=new L(-Math.cos(this.yaw),0,Math.sin(this.yaw)),i=n.multiplyScalar(t.moveY).add(r.multiplyScalar(t.moveX)),a=Math.min(1,i.length()),o=t.run&&!t.aim&&a>.3,s=(o?8.5:t.aim?3:5)*this.character.speed*a*(this.healT>0?.5:1)*(this.crouching?.5:1);if(a>.05){i.normalize();let t=this.pos.x+i.x*s*e,n=this.pos.z+i.z*s*e;this.onLand(t,this.pos.z)&&!this.collides(t,this.pos.z,.35,this.pos.y)&&(this.pos.x=t),this.onLand(this.pos.x,n)&&!this.collides(this.pos.x,n,.35,this.pos.y)&&(this.pos.z=n)}t.jump&&this.grounded&&(this.vy=8,this.grounded=!1),t.jump=!1;let c=this.groundHeight(this.pos.x,this.pos.z);this.grounded?this.pos.y=c:(this.vy-=ut*e,this.pos.y+=this.vy*e,this.pos.y<=c&&(this.pos.y=c,this.vy=0,this.grounded=!0));let l=this.player.root.rotation.y;t.aim||t.fire?l=this.yaw:a>.05&&(l=Math.atan2(i.x,i.z)),this.player.root.rotation.y=_t(this.player.root.rotation.y,l,Math.min(1,e*14)),this.player.root.position.copy(this.pos),this.player.aiming=t.aim||t.fire,this.player.state=a>.05?o?`run`:`walk`:`idle`,this.player.update(e,a),a>.05?(this.stepTimer-=e,this.stepTimer<=0&&(this.playSound(`step`),this.stepTimer=o?.34:.52)):this.stepTimer=0;for(let e of this.pickups)if(!e.taken&&e.group.position.distanceTo(new L(this.pos.x,.9,this.pos.z))<1.6){e.taken=!0,this.scene.remove(e.group);let t=this.weapons.findIndex(e=>e===null),n=t>=0?t:this.activeWeapon;this.weapons[n]=e.weapon,this.ammoBySlot[n]=e.weapon.mag,this.activeWeapon=n,this.reloadT=0,this.player.setGunProfile(e.weapon.id),this.opts.cosmetics?.gun||this.player.setGunColor(e.weapon.color),this.playSound(`pickup`),this.opts.onEvent?.({type:`pickup`,text:`Recogiste ${e.weapon.name} (espacio ${n+1})`})}for(let e of this.medkitPickups)e.taken||this.medkits>=K.max||e.group.position.distanceTo(new L(this.pos.x,.9,this.pos.z))<1.6&&(e.taken=!0,this.scene.remove(e.group),this.medkits++,this.playSound(`pickup`),this.opts.onEvent?.({type:`pickup`,text:`Botiquín recogido (${this.medkits}/${K.max})`}))}updateHealing(e){let t=this.input;t.heal&&(t.heal=!1,this.healT>0?this.healT=0:this.medkits>0&&this.hp<100?this.healT=this.healDuration():this.medkits===0?this.opts.onEvent?.({type:`heal`,text:`No tienes botiquines`}):this.opts.onEvent?.({type:`heal`,text:`Ya tienes la vida al máximo`})),!(this.healT<=0)&&(t.fire&&!this.vehicle?this.healT=0:(this.healT-=e,this.healT<=0&&(this.healT=0,this.medkits--,this.hp=Math.min(100,this.hp+K.heal),this.opts.onEvent?.({type:`heal`,text:`+${K.heal} de vida`}))))}healDuration(){return K.useTime}updateRescue(e){let t=this.hostage;if(!t||t.rescued)return;let n=!this.vehicle&&Math.hypot(t.pos.x-this.pos.x,t.pos.z-this.pos.z)<2.6;n&&this.input.interactHeld?(this.rescueTimer+=e,this.rescueTimer>=3&&(this.rescueTimer=3,t.rescued=!0,this.over=`win`,this.opts.onEvent?.({type:`rescue`,text:`Misión cumplida: rehén extraído`}))):this.rescueTimer=n?Math.max(0,this.rescueTimer-e*2):0}nearestClosedDoor(e){let t=null,n=e;for(let e of this.buildings)if(e.alive)for(let r of e.doors){if(r.open)continue;let i=Math.hypot(e.group.position.x+r.hinge.position.x-this.pos.x,e.group.position.z+r.hinge.position.z-this.pos.z);i<n&&(n=i,t={b:e,d:r})}return t}openDoor(e,t){t.open||(t.open=!0,t.collider.height=-1,e.colliders=e.colliders.filter(e=>e!==t.collider))}updateDoors(e){for(let t of this.buildings)for(let n of t.doors)!n.open||n.swing>=1||(n.swing=Math.min(1,n.swing+e*3.5),n.hinge.rotation.y=n.swing*1.9)}updateInteriorLights(){for(let e of this.buildings){if(!e.alive){e.light.visible=!1;continue}let t=e.group.position.x-this.pos.x,n=e.group.position.z-this.pos.z;e.light.visible=t*t+n*n<1600}}aimAssistTarget(e=pt){let t=this.camera.position,n=this.camera.getWorldDirection(new L),r=null,i=e;for(let e of this.bots){if(!e.alive)continue;let a=e.h.root.position.clone();a.y+=1.15;let o=a.sub(t),s=o.length();if(s>mt)continue;o.normalize();let c=Math.acos(j.clamp(n.dot(o),-1,1));c>i||(this.raycaster.set(t,o),this.raycaster.far=s-.4,!this.raycaster.intersectObjects(this.solidTargets,!1)[0]&&(i=c,r=e))}return r}updateAimAssist(e){if(this.vehicle||!this.input.aim)return;let t=this.aimAssistTarget();if(!t)return;let n=this.camera.position,r=t.h.root.position.clone().add(new L(0,1.15,0)).sub(n).normalize(),i=Math.atan2(r.x,r.z),a=j.clamp(-Math.asin(r.y),-.6,.85),o=Math.min(1,e*9)*.55;this.yaw=_t(this.yaw,i,o),this.pitch+=(a-this.pitch)*o}nearestVehicle(){let e=null,t=4;for(let n of this.vehicles){let r=n.group.position.distanceTo(new L(this.pos.x,0,this.pos.z));r<t&&(t=r,e=n)}return e}toggleVehicle(){if(this.vehicle){let e=this.vehicle,t=new L(-Math.cos(e.heading),0,Math.sin(e.heading)).multiplyScalar(-2.4),n=e.group.position.clone().add(t);(!this.onLand(n.x,n.z)||this.collides(n.x,n.z,.4))&&n.copy(e.group.position).add(t.negate()),e.seat.remove(this.player.root),this.scene.add(this.player.root),this.player.root.rotation.set(0,e.heading,0),this.pos.set(n.x,0,n.z),this.player.root.position.copy(this.pos),this.player.state=`idle`,e.speed=0,_e(),this.vehicle=null;return}let e=this.nearestVehicle();e&&(this.vehicle=e,this.scene.remove(this.player.root),e.seat.add(this.player.root),this.player.root.position.set(0,0,0),this.player.root.rotation.set(0,0,0),this.player.state=`drive`,this.yaw=e.heading,he())}updateVehicle(e){let t=this.vehicle,n=this.input,r=n.moveY,i=n.run?26:18;t.speed+=r*(r*t.speed<0?30:12)*e,t.speed-=t.speed*.9*e,t.speed=j.clamp(t.speed,-8,i);let a=-n.moveX;t.heading+=a*1.8*e*Math.sign(t.speed)*Math.min(1,Math.abs(t.speed)/4);let o=new L(Math.sin(t.heading),0,Math.cos(t.heading)),s=t.group.position.clone().addScaledVector(o,t.speed*e),c=t.group.position.clone().addScaledVector(o,Math.sign(t.speed)*2.2+t.speed*e);if(!this.onLand(c.x,c.z)||this.collides(c.x,c.z,1.1)?(Math.abs(t.speed)>10&&this.opts.onEvent?.({type:`damage`,text:`¡Choque!`}),t.speed*=-.25):(s.y=this.groundHeight(s.x,s.z),t.group.position.copy(s)),t.group.rotation.y=t.heading,t.wheels.forEach((n,r)=>{n.children[0].rotation.x+=t.speed*e*2,r<2&&(n.rotation.y=a*.45)}),this.pos.set(t.group.position.x,this.groundHeight(t.group.position.x,t.group.position.z),t.group.position.z),this.player.update(e,0),pe(Math.abs(t.speed)/26),Math.abs(t.speed)>7)for(let e of this.bots)e.alive&&e.h.root.position.distanceTo(t.group.position)<2.4&&this.damageBot(e,100,t.group.position)}updateShooting(e){if(this.fireCd-=e,this.reloadT>0){this.reloadT-=e,this.reloadT<=0&&(this.ammo=this.weapon.mag,this.playSound(`reload`));return}if(!this.input.fire||this.fireCd>0||this.vehicle)return;if(this.ammo<=0){this.reloadT=1.6,this.playSound(`reload`);return}this.fireCd=1/this.weapon.fireRate,this.ammo--,this.ammo===0&&(this.reloadT=1.6,this.playSound(`reload`)),this.player.recoil(this.weapon.recoil),this.playSound(`shot`,this.weapon.id),this.camKick+=this.weapon.recoil*.025,this.pitch=Math.max(-.6,this.pitch-this.weapon.recoil*.012);let t=this.player.muzzle.getWorldPosition(new L);this.flash.position.copy(t),this.flash.visible=!0,this.flash.userData.t=.05;let n=this.weapon.id===`shotgun`?6:1,r=this.camera.getWorldDirection(new L),i=t.clone(),a=this.weapon.spread*(this.input.aim?.4:1)*(this.player.state===`run`?2:1),o=[...this.solidTargets];this.bots.forEach(e=>e.alive&&o.push(e.hitbox));let s=this.aimAssistTarget();for(let e=0;e<n;e++){let e=s?s.h.root.position.clone().add(new L(0,1.15,0)).sub(i).normalize():r.clone().add(new L((Math.random()-.5)*a,(Math.random()-.5)*a,(Math.random()-.5)*a)).normalize();this.raycaster.set(i,e),this.raycaster.far=this.weapon.range;let n=this.raycaster.intersectObjects(o,!1)[0],c=n?n.point:i.clone().addScaledVector(e,this.weapon.range);if(this.addTracer(t,c,16769126),!n)continue;this.playSound(`hit`);let l=n.object.userData.bot,u=n.object.userData.door,d=n.object.userData.building;if(l){let e=n.point.y-l.h.root.position.y>1.5;this.damageBot(l,this.weapon.damage*(e?1.8:1),this.pos),this.spawnSparks(n.point,16724016,6),this.opts.onEvent?.({type:`hit`,text:e?`headshot`:void 0})}else u&&d?(this.spawnSparks(n.point,9132587,5),u.hp-=this.weapon.damage,u.hp<=0&&this.openDoor(d,u)):d&&(this.spawnSparks(n.point,13421772,4),this.damageBuilding(d,this.weapon.damage))}}damageBot(e,t,n){if(!e.alive)return;e.hp-=t;let r=e.h.root.worldToLocal(n.clone());e.h.hit(r.x>0),e.cooldown=Math.max(e.cooldown,.35),e.hp<=0&&(e.alive=!1,e.h.die(),Math.random()<.5&&this.addMedkit(e.h.root.position.x+.8,e.h.root.position.z),this.kills++,this.opts.onEvent?.({type:`kill`,text:`Eliminaste a ${e.name}`}))}damageBuilding(e,t){e.hp-=t;let n=Math.max(0,e.hp/e.maxHp);if(e.wallMat.color.setScalar(.45+n*.55),e.hp>0)return;e.alive=!1,this.scene.remove(e.group),this.solidTargets=this.solidTargets.filter(t=>!e.meshes.includes(t));let r=this.boxMesh(e.w*.9,.6,e.d*.9,this.propMaterials().rock);r.position.set(e.group.position.x,.3,e.group.position.z),this.scene.add(r);let i=Math.min(22,8+Math.round(e.h)),a=this.mat(e.color);for(let t=0;t<i;t++){let t=.6+Math.random()*1.4,n=this.boxMesh(t,t,t,a);n.position.set(e.group.position.x+(Math.random()-.5)*e.w,Math.random()*e.h,e.group.position.z+(Math.random()-.5)*e.d),this.scene.add(n),this.debris.push({mesh:n,vel:new L((Math.random()-.5)*12,4+Math.random()*8,(Math.random()-.5)*12),spin:new L(Math.random()*6,Math.random()*6,Math.random()*6),life:5+Math.random()*2})}this.spawnSparks(new L(e.group.position.x,2,e.group.position.z),10265519,20),this.opts.onEvent?.({type:`destroy`,text:`Edificio destruido`})}updateBots(e){let t=this.vehicle?this.vehicle.group.position:this.pos;for(let n of this.bots){let r=n.h.root;if(!n.alive){n.deadTime+=e,n.h.update(e,0),n.deadTime>8&&r.parent&&this.scene.remove(r);continue}let i=t.clone().sub(r.position);i.y=0;let a=i.length(),o=!this.over&&a<38,s=new L,c=!1;if(o)s=a>17?i.clone().normalize():a<10?i.clone().normalize().negate():new L(-i.z,0,i.x).normalize().multiplyScalar(Math.sin(performance.now()/900+r.id)>0?1:-1),c=a>24,r.rotation.y=_t(r.rotation.y,Math.atan2(i.x,i.z),Math.min(1,e*8)),n.h.aiming=!0,n.cooldown-=e,n.cooldown<=0&&(n.cooldown=1/n.weapon.fireRate+.6+Math.random()*1.2,this.botShoot(n,t,a));else{n.h.aiming=!1;let t=n.target.clone().sub(r.position);if(t.y=0,t.length()<1.5){let e=this.hostage;if(e&&!e.rescued&&n.island===e.island&&Math.random()<.6){let t=Math.random()*Math.PI*2,r=6+Math.random()*26;n.target.set(e.pos.x+Math.cos(t)*r,0,e.pos.z+Math.sin(t)*r)}else{let e=Math.random()*Math.PI*2,t=Math.random()*n.island.radius*.8;n.target.set(n.island.center[0]+Math.cos(e)*t,0,n.island.center[1]+Math.sin(e)*t)}}else s=t.normalize(),r.rotation.y=_t(r.rotation.y,Math.atan2(s.x,s.z),Math.min(1,e*5))}let l=(c?6.5:3.2)*s.length();if(l>0){let t=r.position.x+s.x*l*e,i=r.position.z+s.z*l*e;this.islandAt(t,i)===n.island&&!this.collides(t,i,.4)?r.position.set(t,this.groundHeight(t,i),i):n.target.copy(r.position)}n.h.state=l>0?c?`run`:`walk`:`idle`,n.h.update(e,+(l>0))}}botShoot(e,t,n){e.h.recoil(e.weapon.recoil);let r=e.h.muzzle.getWorldPosition(new L),i=j.clamp(.55-n/70,.08,.5)*(this.vehicle?.6:1)*(this.crouching?.35:1),a=Math.random()<i,o=t.clone().add(new L(0,this.crouching?1.45:1.2,0));a||o.add(new L((Math.random()-.5)*4,(Math.random()-.2)*2,(Math.random()-.5)*4));let s=o.clone().sub(r).normalize(),c=r.distanceTo(o);this.raycaster.set(r,s),this.raycaster.far=c;let l=this.raycaster.intersectObjects(this.solidTargets,!1)[0];if(l&&l.distance<c-.8&&(o.copy(l.point),a=!1,this.playSound(`hit`)),this.addTracer(r,o,16739179),!a)return;this.playSound(`hit`),this.hp-=Math.round(e.weapon.damage*.45);let u=this.player.root.worldToLocal(e.h.root.position.clone());this.player.hit(u.x>0),this.opts.onEvent?.({type:`damage`}),this.hp<=0&&(this.hp=0,this.vehicle&&this.toggleVehicle(),this.player.die(),this.over=`lose`)}addTracer(e,t,n){let r=new N().setFromPoints([e,t]),i=new O(r,new ce({color:new W(n).multiplyScalar(2.5),transparent:!0,opacity:.9}));this.scene.add(i),this.tracers.push({line:i,life:.08})}spawnSparks(e,t,n){let r=new M({color:t});for(let t=0;t<n;t++){let t=new P(this.unitBox,r);t.scale.setScalar(.08+Math.random()*.1),t.position.copy(e),this.scene.add(t),this.sparks.push({mesh:t,vel:new L((Math.random()-.5)*6,Math.random()*5,(Math.random()-.5)*6),life:.4+Math.random()*.3})}}updateEffects(e){this.flash.visible&&(this.flash.userData.t-=e,this.flash.rotation.z+=1.3,this.flash.userData.t<=0&&(this.flash.visible=!1)),this.tracers=this.tracers.filter(t=>(t.life-=e,t.line.material.opacity=Math.max(0,t.life/.08),t.life>0||(this.scene.remove(t.line),t.line.geometry.dispose(),t.line.material.dispose(),!1))),this.sparks=this.sparks.filter(t=>(t.life-=e,t.vel.y-=ut*.6*e,t.mesh.position.addScaledVector(t.vel,e),t.life>0||(this.scene.remove(t.mesh),!1))),this.debris=this.debris.filter(t=>{t.life-=e,t.vel.y-=ut*e,t.mesh.position.addScaledVector(t.vel,e);let n=t.mesh.scale.y/2;return t.mesh.position.y<n&&(t.mesh.position.y=n,t.vel.y*=-.3,t.vel.x*=.7,t.vel.z*=.7,t.spin.multiplyScalar(.6)),t.mesh.rotation.x+=t.spin.x*e,t.mesh.rotation.y+=t.spin.y*e,t.life<1&&t.mesh.scale.multiplyScalar(1-e*2),t.life>0||(this.scene.remove(t.mesh),!1)});let t=performance.now()/1e3;for(let e of[...this.pickups,...this.medkitPickups])e.taken||(e.group.children[0].rotation.y=t*1.5,e.group.position.y=.9+Math.sin(t*2+e.group.position.x)*.12);if(this.snow.visible){let n=this.snow.geometry.attributes.position;for(let r=0;r<n.count;r++){let i=n.getY(r)-e*3;i<-5&&(i=30),n.setY(r,i),n.setX(r,n.getX(r)+Math.sin(t+r)*e*.3)}n.needsUpdate=!0,this.snow.position.set(this.pos.x,0,this.pos.z)}for(let n of this.birds){n.angle+=n.speed*e;let r=this.pos.x+Math.cos(n.angle)*n.radius,i=this.pos.z+Math.sin(n.angle)*n.radius;n.group.position.set(r,n.height+Math.sin(t*1.4+n.angle*2)*1.5,i),n.group.rotation.y=-n.angle;let a=Math.sin(t*9+n.angle*3)*.5;n.wingL.rotation.z=.25+a,n.wingR.rotation.z=-.25-a}}updateBiome(e){let t=this.islandAt(this.pos.x,this.pos.z);t&&t!==this.biome&&(this.biome=t,this.opts.onEvent?.({type:`biome`,text:t.name}));let n=this.biome,r=Math.min(1,e*1.5);this.scene.background instanceof W&&this.scene.background.lerp(new W(n.sky),r),this.scene.fog.color.lerp(new W(n.fog),r),this.sun.color.lerp(new W(n.sun),r),this.sun.intensity+=(n.sunIntensity-this.sun.intensity)*r,this.hemi.intensity+=(n.ambient-this.hemi.intensity)*r,this.hemi.groundColor.lerp(new W(n.ground).multiplyScalar(.5),r),this.snow.visible=n.id===`snow`,this.sun.position.set(this.pos.x+30,60,this.pos.z+20),this.sun.target.position.set(this.pos.x,0,this.pos.z)}updateCamera(e){let t=this.input.aim&&!this.vehicle,n=this.vehicle?11.5:t?2.4:3.8,r=this.vehicle?0:t?.55:.8,i=this.vehicle?4.8:this.crouching?1.4:1.9,a=t?this.weapon.id===`sniper`?30:50:68;this.camera.fov+=(a-this.camera.fov)*Math.min(1,e*10),this.camera.updateProjectionMatrix();let o=this.yaw,s=this.pitch+this.camKick;this.camKick*=Math.max(0,1-e*12);let c=new L(Math.sin(o)*Math.cos(s),-Math.sin(s),Math.cos(o)*Math.cos(s)),l=new L(-Math.cos(o),0,Math.sin(o)),u=(this.vehicle?this.vehicle.group.position:this.pos).clone().add(new L(0,i,0)).addScaledVector(l,r),d=u.clone().addScaledVector(c,-n);d.y<.3&&(d.y=.3),this.camera.position.lerp(d,Math.min(1,e*18)),this.camera.lookAt(u.clone().addScaledVector(c,20)),this.vehicle&&Math.abs(this.vehicle.speed)>2&&(this.yaw=_t(this.yaw,this.vehicle.heading,Math.min(1,e*2)))}emitHud(){let e=this.hostage,t=e?e.pos.x-this.pos.x:0,n=e?e.pos.z-this.pos.z:0,r=Math.hypot(t,n),i=vt(Math.atan2(t,n)-this.yaw),a=!!e&&!e.rescued&&!this.vehicle&&r<2.6,o=a&&this.input.interactHeld;this.opts.onHud({hp:this.hp,ammo:this.ammo,mag:this.weapon.mag,reloading:this.reloadT>0,weapon:this.weapon.name,primaryWeapon:this.weapons[0].name,secondaryWeapon:this.weapons[1]?.name??null,activeWeapon:this.activeWeapon,kills:this.kills,alive:this.bots.filter(e=>e.alive).length+ +(this.hp>0),biome:this.biome.name,biomeId:this.biome.id,canEnter:!this.vehicle&&!!this.nearestVehicle(),inVehicle:!!this.vehicle,nearDoor:!this.vehicle&&!!this.nearestClosedDoor(3),crouching:this.crouching,hostageDist:r,hostageAngle:i,nearHostage:a,rescuing:o,rescueProgress:this.rescueTimer/3,speed:this.vehicle?Math.abs(Math.round(this.vehicle.speed*3.6)):0,medkits:this.medkits,healing:this.healT>0?1-this.healT/this.healDuration():0,x:this.pos.x,z:this.pos.z,yaw:this.yaw,over:this.over})}dispose(){this.disposed=!0,_e(),cancelAnimationFrame(this.raf),window.removeEventListener(`resize`,this.resize),this.scene.traverse(e=>{e instanceof P&&e.geometry.dispose()}),this.composer.dispose(),this.renderer.dispose(),this.renderer.domElement.remove()}};function gt(e){let t=e=>new M({color:new W(e).multiplyScalar(3.5)});return{palmTrunk:$(ct(9136958)),palmLeaf:$(ct(3050302)),pineTrunk:$(ct(5978654)),pine:$(ct(2055999)),snowCap:$(st(16317180),{roughness:.6}),cactus:$(ct(4165447)),rock:$(st(10512186)),snowRock:$(st(9082534)),pole:e,neonPink:t(16727212),neonCyan:t(2282478)}}function _t(e,t,n){let r=t-e;for(;r>Math.PI;)r-=Math.PI*2;for(;r<-Math.PI;)r+=Math.PI*2;return e+r*n}function vt(e){for(;e>Math.PI;)e-=Math.PI*2;for(;e<-Math.PI;)e+=Math.PI*2;return e}export{ht as Game};