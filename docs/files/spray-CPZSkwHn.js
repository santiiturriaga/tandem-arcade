import{aN as ce,aO as P,aP as N,aQ as ne,aR as me,aS as O,aT as ue}from"./index-BnNx6Z3o.js";import{c as be,f as he,k as ve}from"./froth-Btfo3mqN.js";import{c as T,r as le,v as X}from"./navigation-BK0vJqwm.js";import{g as xe,c as we,f as ge}from"./aerial_grass_rock_diff-mI8kcU65.js";import{s as ye,g as Me}from"./gravelly_sand_diff-CN3u5dxG.js";import{n as ke}from"./rock_boulder_dry_nor_gl-DkqLI-3f.js";import"./modulepreload-polyfill-B5Qt9EMX.js";import"./fittings-LyuovMLe.js";import"./preload-helper-fuI49dHP.js";import"./groupRoom-mwT51spL.js";import"./audio-1DtSTJXz.js";import"./RoundedBoxGeometry-CyIeMh-S.js";import"./three.module-C5JwUtmJ.js";import"./three.core-isjm6Ccj.js";const{sin:Q,cos:Se,PI:I}=Math,D="#101b28",Y="#263844",W="#829baa",R="#eee9d9",L="#f04c15",fe="#ffe45e",je="#09bbd1";function oe(e){e.onBeforeCompile=m=>{m.fragmentShader=m.fragmentShader.replace("#include <opaque_fragment>",`
      vec3 sight=normalize(vViewPosition);
      vec3 ray=inverseTransformDirection(reflect(-sight,normal),viewMatrix);
      float sky=smoothstep(.06,.37,ray.y+.12*(1.-abs(ray.x)));
      vec3 gloss=mix(vec3(.012,.096,.099),vec3(.77,.879,.956),sky);
      float grazing=1.-max(dot(normal,sight),0.);
      float lacquer=smoothstep(.052,.33,max(vColor.r,vColor.g));
      float shine=(.028+.41*pow(grazing,4.))*(.25+.75*lacquer);
      outgoingLight=mix(outgoingLight,gloss,shine);
      #include <opaque_fragment>
    `)}}function ze(e,m,l,i,o){const r=[],n=[],x=[],w=new e.Color;for(let d=0;d<l.length;d++){const[M,c,y]=l[d];for(let b=0;b<i.length;b++){const[h,u,s]=i[b];if(w.set(o[s]),r.push(h*c,y+u,M),x.push(w.r,w.g,w.b),d&&b){const p=d*i.length+b,g=p-i.length;n.push(g-1,g,p-1,p-1,g,p)}}}const f=new e.BufferGeometry;f.setAttribute("position",new e.Float32BufferAttribute(r,3)),f.setAttribute("color",new e.Float32BufferAttribute(x,3)),f.setIndex(n),f.computeVertexNormals();const v=new e.Mesh(f,new e.MeshPhongMaterial({vertexColors:!0,side:e.DoubleSide,specular:6775400,shininess:57}));oe(v.material),m.add(v)}function Ae(e,m,l){const{Batch:i,group:o}=l,r=o(m),n=new i,x=[[0,-.32,0],[.63,-.184,0],[.87,-.11,1],[.99,.048,1],[1,.12,2],[1,.162,2],[.99,.18,3],[.96,.235,3],[.94,.253,4],[.85,.305,4],[.63,.329,5],[0,.33,5]],w=[...x.slice(1).reverse().map(([t,a,S])=>[-t,a,S]),...x];ze(e,r,[[-1.84,.025,.295],[-1.73,.21,.251],[-1.52,.394,.19],[-1.19,.539,.115],[-.75,.614,.061],[-.11,.644,.031],[.58,.625,.026],[1.14,.602,.02],[1.48,.534,.028],[1.6,.39,.039],[1.61,.01,.038]],w,[D,"#1c4250",D,R,L,Y]),n.soft(D,0,.365,1.18,1.02,.085,.63);for(let t=0;t<12;t++)n.box("#40515b",0,.412,.908+t*.049,.84,.011,.022);n.soft(L,0,.345,1.48,.94,.127,.112),n.soft(Y,0,.48,.08,.523,.37,1.91,.045),n.soft(D,0,.71,.126,.454,.236,1.63,-.065),n.soft("#314357",0,.806,.48,.465,.14,.88,-.08),n.soft(L,0,.584,.869,.52,.22,.26,-.14),n.soft(R,0,.509,.924,.49,.079,.195),n.soft(L,0,.567,-1.05,.853,.38,1.15,.05),n.soft(R,0,.722,-1.08,.73,.217,.868,-.164),n.soft(Y,0,.776,-.902,.58,.25,.603,.29),n.soft(L,0,.789,-.593,.338,.385,.538,-.39),n.soft(D,0,.996,-.639,.365,.192,.171,-.39),n.soft("#60c9d3",0,1.029,-.55,.226,.077,.038,-.45);for(let t=0;t<5;t++)n.box(R,-.083+t*.035,1.027,-.525,.011,.051,.009,-.45);n.soft(W,0,.455,1.556,.51,.095,.052),n.cyl(D,0,.074,1.56,.182,.24,I/2),n.cyl(W,0,.074,1.69,.144,.044,I/2),n.cyl(D,0,.074,1.718,.115,.035,I/2);for(const t of[-1,1]){n.soft(D,t*.436,.368,.16,.237,.055,1.55);for(let a=0;a<19;a++)n.box("#4d6371",t*.447,.399,-.53+.076*a,.156,.008,.018);n.soft(L,t*.264,.54,.04,.083,.255,1.46),n.soft(R,t*.263,.628,-.34,.093,.196,.657,.074),n.bar(D,[t*.43,.48,-1.29],[t*.47,.61,-.576],.044),n.soft(Y,t*.378,.722,-.92,.122,.109,.389,0,t*.24);for(let a=0;a<5;a++)n.box(W,t*.386,.778,-1.046+a*.047,.058,.011,.013);n.bar(W,[t*.19,.79,.82],[t*.41,.606,1.14],.036),n.bar(D,[t*.39,.621,1.12],[t*.39,.484,1.42],.046),n.soft("#cf2820",t*.372,.389,1.532,.174,.06,.036),n.soft(fe,t*.367,.397,1.552,.108,.023,.016),n.bar(D,[t*.08,.906,-.587],[t*.359,1.115,-.486],.036),n.bar(Y,[t*.315,1.111,-.482],[t*.432,1.12,-.457],.044),n.bar(W,[t*.392,1.103,-.494],[t*.394,1.17,-.69],.017),n.soft(D,t*.39,1.181,-.718,.173,.095,.065,.18,t*.17),n.soft("#7eaaba",t*.39,1.187,-.681,.137,.069,.018,.18,t*.17)}const v=document.createElement("canvas");v.width=256,v.height=80;const d=v.getContext("2d");d.fillStyle="#15242a",d.fillRect(0,0,256,80),d.fillStyle="#fff6de",d.font="italic 900 45px Arial",d.textAlign="center",d.fillText("SAR  07",128,57);const M=new e.CanvasTexture(v);M.colorSpace=e.SRGBColorSpace;const c=new e.Mesh(new e.PlaneGeometry(.49,.133),new e.MeshBasicMaterial({map:M}));c.position.set(0,.597,1.009),r.add(c),oe(n.mesh(r).material);const y=[re(e,r,l,!1),re(e,r,l,!0)],b=Be(e,m,l),h=new e.BufferGeometry,u=new e.BufferAttribute(new Float32Array(69),3);h.setAttribute("position",u);const s=new e.Line(h,new e.LineBasicMaterial({color:16767580}));s.frustumCulled=!1,m.add(s);const p=new e.Vector3,g=new e.Vector3;return{ski:r,survivor:b,cable:s,update(t){const a=-Math.atan(ce(t.d)+t.vx/Math.max(10,t.speed));if(r.position.set(P(t.d)+t.x,t.y-.038,-t.d),r.rotation.set(t.pitch,a,t.roll,"YXZ"),y.forEach(V=>V(t)),s.visible=b.visible=!!t.rescue,!t.rescue)return;const S=t.wake[Math.max(0,t.wake.length-6)],k=S&&t.speed>9?S.x:r.position.x+Q(a)*4.6,z=S&&t.speed>9?-S.d:r.position.z+Se(a)*4.6,j=Math.hypot(k-r.position.x,z-r.position.z)||1,A=r.position.x+(k-r.position.x)*4.63/j,B=-r.position.z-(z-r.position.z)*4.63/j;b.position.set(A,.16+N(A,B,t.t),-B);const $=(N(A,B+1,t.t)-N(A,B-1,t.t))*.5;b.rotation.set($,Math.atan2(k-r.position.x,z-r.position.z),-.05*Q(t.t*1.8)),r.localToWorld(p.set(0,.35,1.5)),b.localToWorld(g.set(0,.05,-1.2));for(let V=0;V<23;V++){const E=V/22;u.setXYZ(V,p.x+(g.x-p.x)*E,p.y+(g.y-p.y)*E-.11*Q(I*E),p.z+(g.z-p.z)*E)}u.needsUpdate=!0}}}function re(e,m,{Batch:l,group:i},o){const r=i(m,0,o?.865:.797,o?.587:-.056),n=o?je:L,x=o?"#ffbb24":R,w="#122735",f="#304756",v=i(r),d=new l;d.soft(w,0,.185,0,.405,.44,.277,-.09),d.soft(n,0,.313,-.02,.468,.395,.335,-.075),d.soft(D,0,.337,.15,.314,.287,.042,-.06);for(let t=0;t<4;t++)d.soft(n,0,.225+t*.061,.171,.291,.048,.034,-.08);d.soft(R,0,.425,.182,.272,.038,.025),d.box(D,0,.164,.131,.446,.046,.036),d.soft(W,.112,.163,.157,.063,.054,.021),d.cyl("#a6664a",0,.529,-.049,.088,.166),d.soft(w,0,.505,-.063,.257,.106,.235);for(const t of[-1,1])d.soft(D,t*.151,.345,.135,.047,.321,.055,-.061),d.soft(fe,t*.15,.396,.164,.046,.114,.018),d.soft(n,t*.172,.462,-.019,.091,.115,.289);d.mesh(v);const M=i(v,0,.648,-.075),c=new l;c.ball("#bc7850",0,.012,-.01,.134,.16,.139),c.ball(D,0,.038,.006,.153,.161,.165),c.ball(x,0,.066,.013,.159,.15,.171),c.soft("#162433",0,.046,-.117,.29,.125,.134),c.soft("#2b7284",0,.062,-.164,.261,.084,.046),c.soft("#bad9e0",0,.092,-.189,.207,.009,.012),c.soft(x,0,.145,-.12,.328,.039,.19,-.13),c.soft(n,0,.084,.173,.212,.035,.025);for(const t of[-1,1])c.cyl(D,t*.15,.01,.011,.066,.028,0,0,I/2),c.cyl(W,t*.165,.009,.011,.039,.018,0,0,I/2),c.bar(D,[t*.132,.008,-.023],[t*.073,-.093,-.114],.015),c.soft(n,t*.058,.201,.023,.023,.017,.134,.051);oe(c.mesh(M).material);const y=[];for(const t of[-1,1]){const a=new l,S=[t*.29,-.171,-.311],k=[t*.37,-.35,-.09];a.bar(w,[t*.127,-.02,.028],S,.12),a.ball(f,...S,.111,.116,.126),a.bar(w,S,k,.077),a.soft(D,t*.371,-.387,-.164,.148,.102,.249),a.soft(W,t*.37,-.409,-.171,.143,.033,.236),a.mesh(r);const z=[];for(let j=0;j<2;j++){const A=new l;A.cyl(j?f:w,0,.5,0,j?.061:.078,1),A.cyl(j?D:n,0,.72,0,j?.063:.081,.11),A.ball(j?D:f,0,1,0,j?.068:.079,.205,j?.077:.079),z.push(A.mesh(r))}y.push({segments:z,d:t})}const b=new e.Vector3,h=new e.Vector3,u=new e.Vector3,s=new e.Vector3,p=new e.Vector3(0,1,0);function g(t,a,S){s.copy(S).sub(a),t.position.copy(a),t.scale.y=s.length(),t.quaternion.setFromUnitVectors(p,s.normalize())}return t=>{const a=t.speed*.003+Math.min(.13,t.air*.11);v.rotation.x=(o?-.19:-.36)-a+.016*Q(t.t*4),v.rotation.z=t.roll*.36-(o?t.lean*.12:0),v.rotation.y=o?-t.aim*.023:-t.turn*.12,M.rotation.set(-v.rotation.x*.52,o?-t.aim*.013:-t.turn*.21,t.roll*-.55);for(const{segments:S,d:k}of y){if(b.set(k*.222,.423,-.065).applyQuaternion(v.quaternion),h.set(k*.362,1.108-r.position.y,-.468-r.position.z),o){const z=t.tow&&k===1;h.set(k*.26,.199,-.535),z&&h.set(.34+t.aim*.009,.41+Q(t.t*13)*.089,-.57)}u.copy(b).lerp(h,.54),u.x+=k*.064,u.y-=.079,u.z+=.094,g(S[0],b,u),g(S[1],u,h)}}}function Be(e,m,{Batch:l,group:i}){const o=i(m),r=new l;r.soft(D,0,0,0,1.12,.18,2.32);for(const n of[-1,1]){r.bar(L,[n*.48,.074,-.88],[n*.48,.074,.92],.141),r.ball(L,n*.48,.074,.9,.142,.14,.15),r.bar(L,[n*.48,.074,-.87],[0,.074,-1.14],.133);for(const x of[-.68,.66])r.cyl(R,n*.48,.074,x,.148,.127,I/2)}r.soft("#334c5d",0,.167,.33,.459,.19,1.1),r.soft("#ffbf28",0,.259,-.372,.495,.255,.687,-.2),r.ball("#b47458",0,.331,-.805,.134,.164,.157),r.ball(R,0,.382,-.829,.153,.16,.169);for(let n=0;n<3;n++)r.box(D,0,.344,.84-n*.66,1.12,.028,.077);return r.mesh(o),o.visible=!1,o}const{sin:J,cos:De,PI:_,min:Ce,abs:Pe}=Math,U="#ffc738",C="#fa5c19",Z="#405160",G="#152538",q="#f2f4e6",ae="#12d6eb";function qe(e,m){const l=new m;l.ball(q,0,1.05,0,1.1,1.16,3.22),l.ball("#274454",0,1.56,.2,1.01,.94,1.83),l.box(C,0,2.17,0,11.6,.34,1.89);for(let i=0;i<3;i++)l.cyl(q,0,1.3,-2-i*.87,.86-.21*i,1.38,_/2);l.box(C,0,2.16,-4.4,.23,2.11,1.29,-.26),l.box(C,0,1.6,-4.29,3.89,.16,1.12),l.cyl(Z,0,1.14,2.83,.71,.87,_/2),l.cyl(C,0,1.14,3.32,.53,.22,_/2),l.box(G,0,1.14,3.48,.14,3.15,.12,0,0,.75),l.ball(q,0,1.14,3.55,.24,.25,.22);for(const i of[-1,1])l.box(q,i*4.92,2.16,0,.44,.36,1.91),l.box(G,i*4.29,2.17,0,.32,.36,1.92),l.bar(G,[i*.7,.64,.45],[i*4.11,2.12,.47],.062),l.bar(C,[i*.88,.55,.84],[i*1.13,-.48,1.11],.09),l.ball(q,i*1.17,-.43,.37,.39,.37,3.47),l.box(C,i*.98,1.01,.16,.08,.34,2.79);l.mesh(e)}function Ge(e,m,l){const{Batch:i,group:o}=l,r=1253,n=o(m,P(r),0,-r),x=new i(!0);for(const f of[-1,1]){x.box("#727473",f*23,3.2,0,27,11,8),x.box("#454a4c",f*10,4.5,.5,1.8,12,9);for(let v=0;v<7;v++)x.box("#b4b4a5",f*(13+v*4),4,4.02,.67,10,1.5),x.box(C,f*(13+v*4),9.19,4.23,.56,.39,.42);x.box(Z,f*10,10,0,3.11,2,5.32),x.cyl(Z,f*10,13,0,.125,5),x.box(q,f*10,15.3,0,.69,.44,.46)}for(let f=-20;f<=20;f++)x.box(U,f*1.8,10.1,2.78,.075,1.19,.075);x.box(Z,0,9.2,0,77,.45,6),x.box(U,0,10.6,2.78,75,.083,.081),x.box("#eee4be",15,11.25,-.5,7,3.8,3.8),x.box(G,15,11.69,1.45,6.44,1.71,.17),x.box(C,15,13.27,-.5,8,.33,5.29),x.mesh(n);const w=new i(!0);w.box("#364c58",0,2.72,0,19,9.49,1.8);for(let f=-5;f<=5;f++)w.box("#718487",f*1.5,2.7,1,.19,9.45,.26);for(let f=0;f<6;f++)w.box("#819290",0,f*1.49-.75,1.28,18.7,.17,.33);return w.box(C,0,1.86,1.62,18.67,.54,.05),w.mesh(n)}function se(e,m,l,i){const o=new l(!0);if(i==="gate")for(const r of[-1,1]){const n=r*4.3,x=r>0?"#fb481e":"#06cbb1";o.cyl(G,n,.055,0,.53,.35),o.cyl(x,n,.455,0,.41,.64),o.cyl(q,n,.49,0,.419,.19),o.cyl(G,n,1.78,0,.046,2.84),o.box(x,n+r*.373,2.27,0,.75,1.72,.065);for(let w=0;w<2;w++)o.box(q,n+r*.373,1.89+w*.49,.049,.49,.129,.033,0,0,(w?1:-1)*r*.72);o.ball(q,n,3.24,0,.095,.12,.095)}else if(i==="log"){o.cyl("#553c29",0,.09,0,.355,2,0,0,_/2);for(const r of[-1,1])o.cyl("#c0824e",r,.09,0,.3,.015,0,0,_/2),o.cyl(C,r*.74,.09,0,.367,.079,0,0,_/2),o.cyl(q,r*.61,.09,0,.369,.051,0,0,_/2);o.bar("#6e462f",[.17,.32,0],[.21,.75,.16],.08)}else if(i==="ramp"){o.box("#555d65",0,.454,2.73,7.32,.23,6.44,.189);for(let r=0;r<10;r++)o.box("#966945",0,.06+r*.116,5.54-r*.61,7.1,.15,.58,.189);for(const r of[-1,1]){o.box(U,r*3.34,.693,2.72,.4,.096,6.3,.189);for(let n=0;n<3;n++)o.box(q,r*.94,.539+n*.282,3.88-n*1.51,2.46,.15,.35,.189,-r*.47)}}else if(i==="supply")o.cyl(ae,0,.392,0,.43,.88),o.cyl(q,0,.45,0,.44,.39),o.cyl(G,0,.858,0,.44,.092),o.box(C,0,.451,.45,.26,.101,.04),o.box(C,0,.45,.45,.1,.278,.04),o.cyl(ae,0,1.17,0,.09,.64);else if(i==="case"){o.box(C,0,.53,0,1.37,.83,.92),o.box(q,0,.79,0,1.41,.13,.94);for(const r of[-1,1])o.box(G,r*.471,.51,0,.123,.87,.96);o.cyl(U,0,1.15,0,.061,.5),o.cyl(G,.38,1.41,0,.031,1.26),o.ball(C,.38,2.04,0,.092,.102,.092)}else if(i==="pilot")o.cyl(C,0,.23,0,.75,.24),o.ball(G,0,.55,0,.32,.55,.19),o.soft(C,0,.66,.011,.56,.46,.37),o.box(q,0,.72,.2,.46,.074,.04),o.ball("#c08058",0,1.046,.015,.16,.208,.171),o.ball(q,0,1.16,-.004,.178,.14,.18),o.box(G,0,1.084,.165,.255,.055,.047),o.bar(G,[.25,.8,0],[.48,1.34,.08],.084),o.bar(G,[-.24,.8,0],[-.56,.31,.07],.083),o.ball("#bd8254",.48,1.4,.079,.068,.12,.087),o.cyl(C,.48,1.59,.08,.046,.32);else{o.cyl(Z,0,.81,0,.742,2.58),o.cyl(U,0,1.36,0,.76,.68);for(let r=0;r<4;r++)o.cyl(G,0,.27+r*.32,0,.77,.077);o.bar(Z,[0,1.47,0],[0,2.83,.46],.113),o.cyl(C,0,2.84,.47,.159,1.38,0,0,_/2)}o.mesh(m)}function Le(e,m,l,i){const{group:o,Batch:r}=l,n=i.objects.map(s=>{if(s.type==="rock")return null;const p=o(m);return se(e,p,r,s.type),s.type==="log"&&(p.scale.x=s.w),p}),x=o(m,P(665)+13,.51,-669);x.rotation.set(.077,-.38,-.29),qe(x,r);const w=Ge(e,m,l),f=ne.map(s=>{const p=o(m);return se(e,p,r,s.kind),p}),v=new e.Mesh(new e.TorusGeometry(1.46,.089,9,42),new e.MeshBasicMaterial({color:U}));m.add(v);const d=new e.Mesh(new e.CylinderGeometry(.088,.26,16,10),new e.MeshBasicMaterial({color:"#ffd761",transparent:!0,depthWrite:!1,opacity:.44}));m.add(d);const M=o(m),c=Array.from({length:10},(s,p)=>{const g=new e.Mesh(new e.IcosahedronGeometry(1,1),new e.MeshBasicMaterial({color:"#e83b14",transparent:!0,depthWrite:!1,opacity:.22}));return M.add(g),g}),y=new e.BufferGeometry,b=new e.BufferAttribute(new Float32Array(69),3);y.setAttribute("position",b);const h=new e.Line(y,new e.LineBasicMaterial({color:U}));h.frustumCulled=!1,m.add(h);const u=new e.Mesh(new e.TorusGeometry(.26,.069,8,18),new e.MeshBasicMaterial({color:"#ff7425"}));return m.add(u),s=>{const p=s.tow&&me(s);if(s.objects.forEach((g,t)=>{const a=n[t];if(!a)return;const S=s.tow?.target===g.d;if(a.visible=!g.done&&g.d-s.d<165&&g.d-s.d>-16,S&&s.tow.mode==="reel"){a.visible=!0,a.position.set(p.x,p.y-.27,-p.d);return}if(!a.visible)return;const k=P(g.d)+g.x;a.position.set(k,N(k,g.d,s.t),-g.d),a.rotation.z=.036*J(t+s.t*2)}),x.visible=Pe(s.d-665)<168,w.position.y=s.after?Ce(1,(5.6-s.after)*.69)*8.49:0,h.visible=u.visible=!!p,p){const g=P(s.d)+s.x+.31;for(let t=0;t<=22;t++){const a=t/22;b.setXYZ(t,g+(p.x-g)*a,s.y+1.12+(p.y-s.y-1.12)*a-.28*J(a*_),-s.d+.32-(p.d-s.d+.32)*a)}b.needsUpdate=!0,u.position.set(p.x,p.y,-p.d)}d.visible=v.visible=M.visible=!1,f.forEach((g,t)=>{const a=ne[t],S=a.d-s.d;if(g.visible=t===s.chapter&&S<185,!g.visible)return;const k=P(a.d)+a.x,z=N(k,a.d,s.t);g.position.set(k,z,-a.d),p&&s.tow.mission&&s.tow.mode==="reel"&&a.kind!=="lever"&&g.position.set(p.x,p.y-.31,-p.d),v.visible=d.visible=!s.tow?.mission,v.position.set(k,z+1.79,-a.d),v.scale.setScalar(1+.06*J(s.t*4)),d.position.set(k,10,-a.d),a.kind==="pilot"&&!s.tow?.mission&&(M.visible=!0,M.position.set(k+.48,z+1.71,-a.d),c.forEach((j,A)=>{const B=(s.t*.31+A*.1)%1;j.position.set(B*B*6+J(A+s.t)*B*.58,B*8,De(A+s.t)*B),j.scale.setScalar(.13+B*1.48),j.material.opacity=(1-B)*.42}))})}}const{sin:F,cos:H,min:Fe,PI:te}=Math,ee=(e,m,l)=>e+(m-e)*l;function de(e,m){return .46*F(e*.091+m*.083)+.31*H(e*.17-m*.13)+.13*F(e*.72+m*.31)+.1*H(e*1.52+m*.89)}function K(e,m,l){if(m<0)return m*.53;const i=T((m-8)/62,0,1),o=de(m*l,e),r=.64+.31*H(e*.039+l*1.6)+.17*F(e*.017+m*.063);return .14+m*.195+o*Fe(m*.46,5)+i*(r*(47+17*o)+9*F(m*.19+l+e*.089)+19*o)}function Ve(e,m,l,i){const o=[],r=[],n=[],x=[],w=[-4,-1.4,0,.64,1.34,2.3,3.7,5.1,7,9,11.5,14,17,20,24,28,32,36,42,48,54,62,69,77,85,94,105,118,140,175,228];for(let d=0;d<=535;d++){const M=d*3-100;for(let c=0;c<w.length;c++){const y=w[c],b=K(M,y,i),h=P(M)+i*(O(M)+y);o.push(h,b,-M),r.push((y+b*.24)*.092,M*.091);const u=.79+.18*de(y*2,M*3);if(x.push(u,u,u),!d||!c)continue;const s=o.length/3-1,p=s-w.length;i>0?n.push(p-1,p,s,p-1,s,s-1):n.push(p-1,s,p,p-1,s-1,s)}}const f=new e.BufferGeometry;for(const[d,M,c]of[["position",o,3],["uv",r,2],["color",x,3]])f.setAttribute(d,new e.Float32BufferAttribute(M,c));f.setIndex(n),f.computeVertexNormals();const v=new e.MeshLambertMaterial({map:l.grass,vertexColors:!0,side:e.DoubleSide});v.onBeforeCompile=d=>{d.uniforms.cliff={value:l.cliff},d.uniforms.sand={value:l.sand},d.vertexShader=`varying vec3 earth; varying vec3 normalLand;
`+d.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 earth=position; normalLand=normal;`),d.fragmentShader=`varying vec3 earth; varying vec3 normalLand; uniform sampler2D cliff; uniform sampler2D sand;
`+d.fragmentShader.replace("#include <map_fragment>",`
      vec3 slopes=abs(normalize(normalLand));
      vec3 meadow=texture2D(map,vMapUv).rgb*.81;
      vec3 granite=texture2D(cliff,vec2(earth.z*.054,(earth.y+.34*earth.x)*.058)).rgb;
      granite*=.67+texture2D(cliff,vMapUv*2.37).r*.42;
      vec3 grit=texture2D(sand,vMapUv*1.8).rgb;
      float stone=max(smoothstep(.21,.58,1.-slopes.y),smoothstep(17.,31.,earth.y));
      vec3 bank=mix(meadow,granite,stone);
      bank=mix(grit*.74,bank,smoothstep(.15,2.25,earth.y+.52*meadow.g));
      bank*=mix(.38,1.,smoothstep(-.3,.84,earth.y));
      bank=mix(bank,vec3(.84,.91,.97),smoothstep(51.,67.,earth.y+granite.r*4.)*smoothstep(.48,.88,slopes.y));
      diffuseColor.rgb*=bank;
    `)},m.add(new e.Mesh(f,v))}function Re(e,m,l,i){const o=new e.MeshLambertMaterial({map:l.forest,alphaTest:.38,vertexColors:!0,side:e.DoubleSide}),r=new e.Group;m.add(r);for(let n=0;n<16;n++){let M=function(y,b,h,u,s,p,g,t,a,S,k){const z=u*.5*H(S),j=u*.5*F(S),A=x.length/3;x.push(y-z,b,h-j,y+z,b,h+j,y+z,b+s,h+j,y-z,b+s,h-j),f.push(p,1-g-a,p+t,1-g-a,p+t,1-g,p,1-g),v.push(A,A+1,A+2,A,A+2,A+3);for(let B=0;B<4;B++){d.push(0,.91,.39);const $=k*(B<2?.49:1.04);w.push($*.88,$,$*.87)}};const x=[],w=[],f=[],v=[],d=[];for(const y of[-1,1]){for(let b=0;b<240;b++){const h=n*96-66+i()*96,u=2.3+i()**1.34*71,s=K(h,u,y);if(s>42||s<.4)continue;const p=P(h)+(O(h)+u)*y,g=Math.floor(i()*6),t=2.8+i()*3.7*(u>7?1:.49),a=t*(g===5?2.3:3.28),S=i()*te,k=.69+i()*.46,z=g*.15625+.001;for(let j=0;j<2;j++)M(p,s-t*.21,-h,t,a,z,.001,.154,.398,S+j*te*.5,k)}for(let b=0;b<95;b++){const h=n*96-66+i()*96,u=.55+i()**1.7*15,s=K(h,u,y),p=P(h)+(O(h)+u)*y,g=.64+i()*2.16,t=i()<.6?0:i()<.32?2:3;M(p,s-.25,-h,g,g*.88,t*.25,.601,.249,.195,i()*2.2-1.1,1.02)}}const c=new e.BufferGeometry;for(const[y,b,h]of[["position",x,3],["normal",d,3],["uv",f,2],["color",w,3]])c.setAttribute(y,new e.Float32BufferAttribute(b,h));c.setIndex(v),r.add(new e.Mesh(c,o))}}function _e(e,m,l,i,o){const r=new e.DodecahedronGeometry(1,1),n=new e.MeshStandardMaterial({map:l.rock,normalMap:l.normal,normalScale:new e.Vector2(.73,.73),roughness:.91}),x=new e.Matrix4,w=new e.Quaternion,f=new e.Vector3,v=new e.Vector3,d=new e.Euler,M=new e.Color;for(let c=0;c<12;c++){const y=new e.InstancedMesh(r,n,235);let b=0;const h=(u,s,p,g,t,a)=>{w.setFromEuler(d.set(i()*.89,i()*te,i()*.58)),x.compose(v.set(u,s,p),w,f.set(g,t,a)),y.setMatrixAt(b,x);const S=.33+i()*.53;y.setColorAt(b++,M.setRGB(S,S*.99,S*.94))};for(let u=0;u<196;u++){const s=c*127-72+i()*127,p=i()>.5?-1:1,g=-.69+i()**2*15,t=(.28+i()**2*2.61)*(g<1?.66:1.13),a=P(s)+p*(O(s)+g);h(a,K(s,g,p)-t*.16,-s,t,t*(.41+i()*.54),t*(.7+.59*i()))}for(const u of o.objects)if(u.type==="rock"&&Math.floor((u.d+72)/127)===c){const s=P(u.d)+u.x;h(s,-.43,-u.d,u.w,u.w*.79,u.w*.78),h(s-.4*u.w,-.59,-u.d+.54*u.w,u.w*.6,u.w*.57,u.w*.5)}y.count=b,m.add(y)}}function $e(e,m,l,i){const o=new e.BufferGeometry,r=[],n=[],x=[];for(let v=0;v<18;v++)for(let d=0;d<=122;d++){const M=(d-61)*9,c=v/17,y=.47+.18*F(d*.21)+.17*H(d*.63)+.09*F(d*1.15),b=-13+c*(43+109*y+14*(l()-.5))+8*F(d*.37+v*.6),h=305+c*113+F(M*.071)*23+F(d*.13)*34+l()*16;r.push(M,b,-h);const u=T((b-89+l()*17)/21,0,1);n.push(ee(.077,.85,u),ee(.15,.93,u),ee(.225,1,u));const s=r.length/3-1;d&&v&&x.push(s-124,s-123,s,s-124,s,s-1)}o.setAttribute("position",new e.Float32BufferAttribute(r,3)),o.setAttribute("color",new e.Float32BufferAttribute(n,3)),o.setIndex(x),o.computeVertexNormals();const w=new e.ShaderMaterial({uniforms:{cliff:{value:i.cliff}},side:e.DoubleSide,vertexShader:`
      varying vec3 world,N;
      void main(){
        world=position;N=normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,fragmentShader:`
      uniform sampler2D cliff;
      varying vec3 world,N;
      void main(){
        vec3 g=texture2D(cliff,world.xy*.022).rgb;
        float rim=texture2D(cliff,(world.xy+world.zz*.28)*.069).g;
        float exposure=abs(dot(normalize(N),normalize(vec3(.62,.52,.5))));
        vec3 stone=vec3(.41,.48,.58)+vec3(.16,.14,.092)*exposure+(g-.35)*.23;
        float cap=smoothstep(77.,99.,world.y+19.*rim+13.*exposure);
        vec3 snow=mix(vec3(.74,.83,.92),vec3(1.,.94,.81),exposure*.82+rim*.23);
        vec3 col=mix(stone,snow,cap);
        float mist=.29+.71*(1.-smoothstep(3.,80.,world.y));
        gl_FragColor=vec4(mix(col,vec3(.798,.852,.884),mist),1.);
      }`}),f=new e.Mesh(o,w);return m.add(f),f}function We(e,m,l){const{Batch:i}=l,o="#624332",r="#253741",n="#afb4b0",x="#bc4424";for(const w of[4,202,482,634,869,1185]){const f=new i(!0),v=w===4||w===634?-1:1,d=P(w)+v*(O(w)-5),M=l.group(m,d,0,-w);for(let c=-13;c<=13;c++)if(f.box(c%2?"#9d7353":"#835f43",0,.68,c*.42,7.7,.16,.41),c%6===0)for(const y of[-1,1])f.cyl(o,y*3.51,.21,c*.42,.16,2.4),f.cyl(n,y*3.51,1.44,c*.42,.17,.13);f.box(o,v*4,1.61,0,5.4,3.45,7.4);for(const c of[-1.93,1.93])f.box(r,v*1.26,2.13,c,.15,1.48,2.26),f.box("#6699a2",v*1.16,2.17,c,.09,1.31,2.13),f.box(o,v*1.08,2.17,c,.09,1.37,.09);for(let c=0;c<11;c++)f.box("#8c5433",v*1.27,1.04+c*.216,0,.08,.067,7.37);for(let c=-1;c<=1;c+=2)f.box(x,v*4+c*1.69,4.12,0,3.84,.169,8.9,0,0,-c*.406);f.cyl(r,0,3.5,4,.065,6);for(let c=0;c<4;c++)f.box(c%2?"#f1d3a0":x,1.74,6.3,4,.91,.68,.08,0,0,0);f.box(x,.86,6.1,4,1.7,.78,.057),f.box("#fff0d4",.68,6.09,4,.19,.67,.075),f.box("#fff0d4",.68,6.09,4,.67,.19,.075),f.mesh(M)}for(const w of[166,535,921]){const f=new i(!0),v=l.group(m,P(w),0,-w),d=w===535?"#8a3525":r;f.box(r,0,10,0,88,.65,5.4);for(const M of[-1,1]){const c=M*2.58;f.box(d,0,14.57,c,86,.34,.33);for(let y=-9;y<=9;y++)f.box(d,y*4.29,12.4,c,.24,4.5,.24),f.bar(d,[y*4.29,10.2,c],[(y+1)*4.29,14.57,c],.148);for(const y of[-1,1]){const b=y*(O(w)-.4);f.box("#695e52",b,4.25,c,1.78,11.27,1.4),f.box(n,b,8.74,c,2.49,1.13,1.93)}}f.mesh(v)}}function Ie(e,m,l,i,o){const r=le(881);for(const x of[-1,1])Ve(e,m,l,x);Re(e,m,l,r),_e(e,m,l,r,o),We(e,m,i);const n=$e(e,m,r,l);return x=>{n.position.z=-x}}const Ue=`
float channel(float d){return 21.*sin(d*.013)+9.*sin(d*.027+1.25)+31.*sin(d*.0064-.7);}
float shore(float d){
  float m=cos(d*.006);
  return 24.+4.4*sin(d*.021+2.)+3.1*sin(d*.038)+6.*m*m*m*m;
}
`,ie=`
float sea(vec2 x,float time){
  return .115*sin(dot(x,vec2(.47,.67))+time*1.63)+.068*sin(dot(x,vec2(.98,-.38))+time*1.98)+.046*cos(dot(x,vec2(1.43,1.17))-time*2.4);
}
// Differentiate the three swells seen by the physics probes. Mesh
// triangles move with the chase camera, the water normals must not.
vec2 waterSlope(vec2 x,float t){
  vec2 a=vec2(.47,.67),b=vec2(.98,-.38),c=vec2(1.43,1.17);
  return .115*a*cos(dot(x,a)+t*1.63)+.068*b*cos(dot(x,b)+t*1.98)-.046*c*sin(dot(x,c)-t*2.4);
}
`,Ee=`
float hash(vec2 v){
  vec3 p=fract(v.xyx*vec3(.1031,.11369,.13787));
  p+=dot(p,p.yzx+19.19);
  return fract((p.x+p.y)*p.z);
}
float noise(vec2 p){
  vec2 a=floor(p),q=fract(p);q=q*q*(3.-2.*q);
  return mix(mix(hash(a),hash(a+vec2(1,0)),q.x),mix(hash(a+vec2(0,1)),hash(a+vec2(1,1)),q.x),q.y);
}
`;function Ne(e,m,l){const i=new e.ShaderMaterial({uniforms:{sun:l},side:e.BackSide,depthWrite:!1,vertexShader:`varying vec3 ray;
    void main(){
      ray=position;
      gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);
    }`,fragmentShader:`
    varying vec3 ray;
    uniform vec3 sun;
    ${Ee}
    void main(){
      vec3 n=normalize(ray);
      float h=max(0.,n.y);
      vec3 sky=mix(vec3(.99,.87,.74),vec3(.095,.40,.68),pow(smoothstep(.0,.77,h),.64));
      vec2 uv=n.xz/(h+.055)*2.1;
      float clouds=noise(uv)*.54+noise(uv*2.1)*.24+noise(uv*4.1)*.14+noise(uv*9.)*.08;
      float cloud=smoothstep(.43,.69,clouds)*smoothstep(.02,.20,h);
      float light=max(0.,dot(n,sun));
      sky=mix(sky,vec3(.84,.86,.9)+vec3(.21,.099,.02)*light,cloud*.82);
      sky+=vec3(.5,.26,.12)*pow(light,26.)+vec3(.82,.64,.37)*pow(light,370.);
      sky+=vec3(1.)*smoothstep(.99965,.99992,light);
      gl_FragColor=vec4(sky,1.);
    }`}),o=new e.Mesh(new e.SphereGeometry(650,30,18),i);o.frustumCulled=!1,o.renderOrder=-20,m.add(o)}function Ze(e,m,l,i,o){const r=new e.WebGLRenderTarget(608,342,{depthBuffer:!0});r.depthTexture=new e.DepthTexture(r.width,r.height,e.UnsignedIntType);const n=new e.PerspectiveCamera(55,16/9,.095,820),x=new e.Matrix4,w={sun:o,time:{value:0},distanceRun:{value:0},craft:{value:new e.Vector4},reflection:{value:r.texture},mirrorDepth:{value:r.depthTexture},vp:{value:x},foam:{value:i.foam},bed:{value:i.sand}},f=new e.ShaderMaterial({uniforms:w,side:e.DoubleSide,vertexShader:`
      uniform float distanceRun,time;
      varying vec3 world;
      varying float bank;
      ${Ue}
      ${ie}
      void main(){
        float d=distanceRun-19.+268.*pow(uv.y,1.76);
        float w=shore(d);
        float x=channel(d)+(uv.x-.5)*(w*2.+8.);
        float y=sea(vec2(x,d),time);
        world=vec3(x,y,-d);
        bank=w-abs(x-channel(d));
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,fragmentShader:`
      uniform vec3 sun;
      uniform mat4 vp;
      uniform sampler2D reflection,mirrorDepth,foam,bed;
      uniform vec4 craft;
      uniform float time,distanceRun;
      varying vec3 world;
      varying float bank;
      ${be}
      ${ie}
      float shadowOfBridge(float d){
        // The bridge deck is ten metres above the valley. Trace up to it
        // along the sun vector and soften the span at a distance.
        float at=d+10.*(-sun.z)/sun.y;
        float deck=min(abs(at-166.),min(abs(at-535.),abs(at-921.)));
        return 1.-smoothstep(2.1,3.25,deck);
      }
      void main(){
        vec2 p=world.xz;
        vec3 v=cameraPosition-world;float dst=length(v);v/=dst;
        vec2 slope=waterSlope(vec2(p.x,-p.y),time);
        vec3 n=vec3(-slope.x,1.,slope.y);
        vec2 wind=vec2(time*.037,-time*.087);
        vec3 a=texture2D(foam,p*.067+wind).rgb;
        vec3 b=texture2D(foam,p.yx*.127-wind*.73).rgb;
        vec3 k=texture2D(foam,p*.53+wind*1.62).rgb;
        vec2 rip=(a.rg-b.gr)*.215+(k.rg-.5)*.087;
        rip+=.023*vec2(sin(p.y*11.+time*3.4),sin(p.x*16.+time*2.1));
        float aft=max(0.,p.y-craft.y);
        float span=abs(p.x-craft.x);
        float r=length(vec2(span,p.y-craft.y));
        float ride=craft.z*(1.-smoothstep(0.,.8,craft.w));
        float bow=exp(-abs(r-1.24)*4.)*ride;
        float wash=exp(-abs(span-.53-aft*.38)*3.)*smoothstep(.0,.7,aft)*exp(-aft*.19)*ride;
        float small=1.-smoothstep(17.,76.,dst);
        n.xz+=rip*(.36+.64*small)+vec2(a.r-.5,b.g-.5)*(bow+wash)*.47;
        n.xz*=.64+.36*smoothstep(.1,2.7,bank);
        n=normalize(n);
        vec3 reflected=reflect(-v,n);
        float fresnel=.025+.87*pow(1.-max(0.,dot(n,v)),4.7);
        vec4 pos=vp*vec4(world.x,0.,world.z,1.);
        vec2 base=pos.xy/pos.w*.5+.5;
        vec2 inside=min(base,1.-base);
        float border=smoothstep(0.,.067,min(inside.x,inside.y));
        float depthSample=texture2D(mirrorDepth,clamp(base,.002,.998)).r;
        float objectZ=(.095*820.)/max(.095,820.-depthSample*(820.-.095));
        // A post touching the river barely moves in its reflection. The
        // reflected skyline, behind it, responds to the whole wave slope.
        float travel=clamp((objectZ-pos.w)/max(objectZ,.1),0.,1.);
        vec2 warp=n.xz*vec2(.112,.197)*(.07+.93*travel)*border;
        vec2 uv=base+warp*(.41+small*.59);
        vec3 mirror=texture2D(reflection,clamp(uv,.003,.997)).rgb;
        mirror=pow(max(mirror,vec3(.0)),vec3(.4545));
        float depth=clamp(bank*.39+.26*a.r,.04,7.7);
        vec3 transmitted=refract(-v,n,.75);
        float path=depth/max(.51,-transmitted.y);
        vec3 loss=lakeOpticalDepth(path,depth*1.37,depth*.27);
        vec2 below=p+transmitted.xz*path;
        vec3 pebble=texture2D(bed,below*.17).rgb;
        vec3 shallow=pow(pebble,vec3(.4545))*vec3(.58,.83,.74);
        float crest=1.-smoothstep(.009,.057,abs(a.r-b.r));
        shallow+=crest*.16*max(0.,n.y-.2);
        vec3 deep=mix(vec3(.032,.162,.195),vec3(.055,.34,.35),.37+.45*n.z+.29*a.r);
        vec3 color=mix(deep,shallow,exp(-loss));
        float shade=shadowOfBridge(-p.y);
        color*=mix(vec3(1.),vec3(.47,.64,.77),shade);
        color=mix(color,mirror,clamp(fresnel*.86+.092,.07,.93));
        float sunlight=max(0.,dot(sun,reflected));
        color+=vec3(1.,.84,.52)*(.24*pow(sunlight,46.)+.77*pow(sunlight,510.)+1.1*pow(sunlight,2300.))*(1.-shade);
        float rim=(1.-smoothstep(.04,1.1,bank))*smoothstep(.12,.58,b.r+.18*a.g);
        float froth=clamp(rim+(wash+bow)*(.46+1.5*k.r),0.,1.);
        color=mix(color,vec3(.89,.99,1.),froth);
        float hull=length((p-craft.xy)*vec2(1.1,.52));
        color*=1.-.49*(1.-smoothstep(.29,1.22,hull))/(1.+craft.w*2.);
        color=mix(color,vec3(.81,.84,.84),smoothstep(51.,247.,dst)*.81);
        gl_FragColor=vec4(color,1.);
      }`}),v=new e.Mesh(new e.PlaneGeometry(1,1,111,197),f);v.frustumCulled=!1,m.add(v);const d=Oe(e,m,i.foam);let M=!1,c=0,y=-1;return{detail(b){M=b,r.setSize(b?384:608,b?216:342),y=-1},dispose(){r.dispose()},render(b,h,u){if(w.distanceRun.value=b.d,w.time.value=b.t,w.craft.value.set(P(b.d)+b.x,-b.d,Math.min(1,b.speed/13),b.air),d.update(b),!M||++c%2||y<0||Math.abs(b.d-y)>2.2){y=b.d,n.position.copy(h.position),n.position.y*=-1,n.fov=h.fov,n.updateProjectionMatrix(),n.up.set(0,-1,0),n.lookAt(u.x,-u.y,u.z),n.updateMatrixWorld(),x.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),v.visible=d.group.visible=!1;const s=l.getRenderTarget();l.setRenderTarget(r),l.render(m,n),l.setRenderTarget(s),v.visible=d.group.visible=!0}l.render(m,h)}}}function Oe(e,m,l){const i=new e.Group;m.add(i);const o=new e.BufferGeometry,r=new e.BufferAttribute(new Float32Array(441*3),3),n=new e.BufferAttribute(new Float32Array(441*2),2),x=[];for(let h=0;h<48;h++)for(let u=0;u<8;u++){const s=h*9+u;x.push(s,s+9,s+1,s+1,s+9,s+10)}o.setAttribute("position",r),o.setAttribute("uv",n),o.setIndex(x);const w={value:0},f=new e.Mesh(o,new e.ShaderMaterial({uniforms:{foam:{value:l},time:w},transparent:!0,side:e.DoubleSide,depthWrite:!1,vertexShader:`varying vec2 q;
      void main(){q=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 q;
      uniform sampler2D foam;uniform float time;
      void main(){
        float x=abs(q.x),age=q.y;
        vec3 a=texture2D(foam,q*vec2(.73,1.7)+vec2(0.,time*.23)).rgb;
        vec3 b=texture2D(foam,q*vec2(1.5,4.5)-vec2(.13,time*.27)).rgb;
        float edge=exp(-abs(x-.68+.23*(b.g-.5))*10.);
        float center=exp(-x*3.)*exp(-age*2.4);
        float opacity=(center*.96+edge*.78+.14)*(1.-smoothstep(.78,1.,x))*(1.-smoothstep(.0,2.55,age));
        opacity*=clamp(.52+1.13*a.r+.7*b.r,.28,1.2);
        gl_FragColor=vec4(mix(vec3(.34,.72,.77),vec3(.97,1.,1.),.3+.74*b.r+center*.44),opacity);
      }`}));i.add(f),f.frustumCulled=!1;const v=new e.BufferGeometry,d=new e.BufferAttribute(new Float32Array(410*3),3),M=new e.BufferAttribute(new Float32Array(410),1),c=le(813),y=Array.from({length:410},()=>[c(),c(),c(),c()]);v.setAttribute("position",d),v.setAttribute("mist",M);const b=new e.Points(v,new e.ShaderMaterial({transparent:!0,depthWrite:!1,vertexShader:`
      attribute float mist;varying float a;
      void main(){a=mist;vec4 p=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;
        gl_PointSize=clamp((5.+mist*38.)/(-p.z),1.,16.);}`,fragmentShader:`varying float a;void main(){
      gl_FragColor=vec4(.91,.99,1.,a*(1.-smoothstep(.09,.49,length(gl_PointCoord-.5))));
    }`}));return b.frustumCulled=!1,i.add(b),{group:i,update(h){w.value=h.t;const u=h.wake.length;for(let p=0;p<u;p++){const g=h.wake[u-p-1],t=h.t-g.t;for(let a=0;a<9;a++){const S=(a-4)*.25,k=g.x+S*(.86+t*(3.5+g.v*.21)),z=g.d-.53,j=N(k,z,h.t)+.049+.071*Math.exp(-t*3)*Math.abs(S);r.setXYZ(p*9+a,k,j,-z),n.setXY(p*9+a,S,t)}}o.setDrawRange(0,Math.max(0,u-1)*48),r.needsUpdate=n.needsUpdate=!0;const s=T(h.speed/15,0,1.4)+h.land*1.54;if(b.visible=s>.1&&h.air<.32,!!b.visible){for(let p=0;p<y.length;p++){const[g,t,a,S]=y[p],k=(g+h.t*(1.62+t*1.14))%1,z=p%2?1:-1,j=(.46+k*(.76+a*1.6))*z+k*k*h.turn*1.8,A=.16+(1-k)*k*(.42+S*3.17)*s;d.setXYZ(p,P(h.d)+h.x+j,h.y+A,-h.d+.34+t*.65+k*h.speed*.34),M.setX(p,(.3+.67*a)*(1-k)*s)}d.needsUpdate=M.needsUpdate=!0}}}}function it(e,m,l){const i=new e.Scene,o=new e.PerspectiveCamera(54,16/9,.095,820),r=new e.TextureLoader,n={},x=[];for(const[a,S]of Object.entries({forest:ge,cliff:we,grass:xe,sand:Me,rock:ye,normal:ke,foam:he}))x.push(new Promise((k,z)=>{const j=n[a]=r.load(S,k,void 0,z);a!=="normal"&&a!=="foam"&&(j.colorSpace=e.SRGBColorSpace),j.wrapS=j.wrapT=a==="forest"?e.ClampToEdgeWrapping:e.RepeatWrapping,j.anisotropy=a==="forest"?2:4}));const w=new e.Vector3,f=new e.Vector3,v={value:new e.Vector3(.34,.33,-.87).normalize()},d=new e.HemisphereLight(13494271,8826288,1.52),M=new e.DirectionalLight(16769204,2.74);M.position.copy(v.value).multiplyScalar(90);const c=new e.DirectionalLight(16774365,.92);c.position.set(-36,25,41),i.add(d,M,c),i.background=new e.Color(14740719),i.fog=new e.FogExp2(13359583,.0078),Ne(e,i,v);const y=ve(e),b=Ie(e,i,n,y,l),h=Le(e,i,y,l),u=Ae(e,i,y);y.release();const s=Ze(e,i,m,n,v);function p(a,S,k){return f.set(a,S,k).project(o),{x:(1+f.x)*640,y:(1-f.y)*360}}const g=matchMedia("(prefers-reduced-motion: reduce)").matches;function t(a,S,k){const z=P(a.d)+a.x,j=Math.atan(ce(a.d)+a.turn*.18),A=a.started?T(1-a.elapsed/2.15,0,1):1,B=g?0:A*A*(3-2*A),$=X(j*.54,.96+Math.sin(a.t*.48)*.065,B),V=X(5.86+a.speed*.025+a.rescue*2.55,4.89,B),E=X(2.56+a.speed*.021+a.rescue*1.44,1.58,B),pe=g?0:a.land*.12*Math.sin(a.t*30);o.position.set(z+Math.sin($)*V,E+.46*a.air+pe,-a.d+Math.cos($)*V),w.set(z-Math.sin(j)*.42,.82+a.air*.56,-a.d-2.46+2.32*B+a.rescue*1.87),a.started&&(w.x=X(w.x,z+(P(a.d+6)-P(a.d))*.59+a.turn*.48,1-B)),o.fov=X(54+(g?0:Math.min(7,a.speed*.26)),45,B),o.updateProjectionMatrix(),o.lookAt(w),o.updateMatrixWorld(),b(a.d),u.update(a),h(a),s.render(a,o,w),ue(k,a,S,p)}return{scene:i,preload:()=>Promise.all(x),draw:t,performance:a=>s.detail(a),dispose(){s.dispose();for(const a of Object.values(n))a.dispose()}}}export{it as createScene};
