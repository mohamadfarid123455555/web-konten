---
name: minecraft-voxel-edu
description: Membuat video edukasi vertikal 9:16 bergaya Minecraft-inspired voxel 3D dengan SATU karakter tetap bernama Jeson, pegawai IT Hotel (hoodie biru, celana hitam, sepatu putih, rambut hitam, mata biru), tampilan SOFT, dari naskah per scene. Berisi kode lengkap. Gunakan saat user melampirkan file ini lalu memberi naskah atau topik, atau mengirim audio narasi.
---

# Minecraft Voxel Edu

File ini SUDAH BERISI seluruh kode. Tulis ulang setiap blok di bagian KODE persis ke folder `kit/` (nama file sesuai judul blok). JANGAN menulis engine dari nol.

```bash
# ekstrak otomatis (jalankan dari folder kerja)
python3 -c "
import re,os;t=open('/mnt/user-data/uploads/skill.md').read();os.makedirs('kit',exist_ok=True)
for n,c in re.findall(r'^### FILE: (\S+)\n\n~~~\w*\n(.*?)^~~~$',t,re.M|re.S):open('kit/'+n,'w').write(c)
"
```
(Sesuaikan path bila nama file skill berbeda.)

## IDENTITAS KARAKTER (berlaku di semua video)
- Nama: **Jeson**.
- Pekerjaan: pegawai IT Hotel.
- Gaya bicara di pembuka: santai, pakai "gw".

### Pembuka tetap untuk konten hotel
Setiap video bertema hotel dibuka dengan Jeson menghadap kamera:

> "Balik lagi sama gw, Jeson, anak IT Hotel! Hari ini gw mau ..."

Lanjutkan titik-titik sesuai topik video. Contoh: "Hari ini gw mau benerin Wi-Fi kamar tamu yang lemot."
Jika user memberi naskah sendiri dengan pembuka berbeda, ikuti naskah user.
Jika konten bukan tentang hotel, pembuka ini tidak wajib.

## Perintah tetap dari user (berlaku tanpa diminta ulang)
- Portrait 9:16, 1080x1920, 30 fps, MP4. Selalu buat efek suara latar (lihat bagian EFEK SUARA). Suara pembicara hanya dari rekaman user.
- Gaya Minecraft-inspired voxel 3D, soft lighting, cinematic, animasi halus. Tanpa aset atau logo Mojang.
- Durasi sesuai naskah (acuan: 50 detik, 5 scene: hook, penyebab, tutorial, solusi, penutup), totalnya tepat.
- Karakter yang sama di semua scene, gerakan natural, disinkronkan dengan narasi.
- Variasi kamera: medium shot, close-up, zoom, pan. Transisi antar-scene halus (crossfade 12 frame).
- Komputer dan UI Windows mudah dikenali.
- Tidak ada objek melayang, distorsi, flickering, atau perubahan bentuk karakter.
- Pencahayaan soft, tidak gelap dan tidak neon.
- Monitor dan karakter tidak terpotong. Sisakan safe area TikTok: sisi kanan dan 20% bagian bawah.
- Alur: buat scene, cek screenshot tiap scene, perbaiki framing, render, gabungkan, verifikasi.

## EFEK SUARA LATAR (otomatis di setiap video)
Buat dengan `sfx.py` (tanpa internet), sesuaikan dengan aksi di layar:
- Langkah kaki saat karakter berjalan, ketikan keyboard saat mengetik.
- Bel, error, klik kabel, tanda cek, dan nada sukses sesuai kejadian.
- Suasana lobby, ruang server, atau jalan raya, plus suara transisi antar-scene.
- Volume pelan, mengecil otomatis saat pembicara bicara.

Cara pakai: isi bagian EDIT di `sfx.py`, jalankan `python3 sfx.py`, lalu gabungkan:
`ffmpeg -y -i video.mp4 -i mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest hasil.mp4`
Jika ada rekaman pembicara, susun dulu menjadi `voice.wav` (48 kHz mono 16-bit) sesuai waktu tiap scene. Jangan percepat atau potong suara; panjangkan scene bila perlu. `mix.wav` dipakai sebagai satu-satunya audio (menggantikan `track.raw`).

## KARAKTER (TERKUNCI)
`drawChar()` dan konstanta warna di `engine.js` tidak boleh diubah: hoodie #2f6fe6 (gelap #2253b9), tali putih, logo RGB kecil, celana #1c1c21, sepatu putih, rambut #14141a, kulit #e8b48f, iris biru, kepala 8x8x8, badan 8x12x4, lengan/kaki 4x12x4. Jangan membuat karakter baru. Per scene hanya boleh mengatur pose (`aLx aRx aLz aRz hy hp bob lL lR mouth thumb blink`), posisi `x z yaw`, dan skala `k`.

## TAMPILAN (TERKUNCI)
Lampu, bayangan, emisi, bloom, vignette di `engine.js`. Ruangan (dinding biru keabu-abuan, lantai kayu, karpet, meja, monitor, tower, keyboard, jam, rak buku, tanaman) di `room()`. Font Poppins. Panel judul navy dengan teks putih dan kuning, label bagian berbentuk pil biru.

## Yang diubah per video
`scenes.js` berisi CONTOH topik "PC lemot saat startup". Pertahankan `room()`, helper, dan gaya overlay. Ganti: isi fungsi scene di `S[]`, gambar layar monitor, teks judul, `SCN`, dan konstanta durasi di `sync.py` (`D`, `A`). Properti khusus topik boleh ditambah dengan `box()`. Properti contoh yang tidak relevan boleh diganti.

## Alur kerja
1. Ekstrak kode. `export NODE_PATH=/opt/npm-global/lib/node_modules:/opt/npm-tools/node_modules`
2. Pecah naskah jadi scene dan durasi. Ubah `scenes.js`. Jalankan `python3 notiming.py`.
3. `node snap.js <nomor frame...>` untuk tiap scene, buat contact sheet, lihat, perbaiki framing.
4. Render bertahap, maksimal 300 frame per panggilan (`timeout 295`): `node render.js 0 300 seg/c1.mp4`, dan seterusnya (buat folder `seg` dulu).
5. Gabungkan: `ffmpeg -f concat -safe 0 -i list.txt -c copy -movflags +faststart hasil.mp4`. Verifikasi dengan ffprobe.
6. `node thumb.js thumbnail.jpg` (thumbnail tanpa teks; sesuaikan isinya dengan topik).
7. Kirim video, thumbnail, dan narasi per scene beserta timestamp. Selesaikan dan kirim hasil dalam satu balasan.

## Saat user mengirim audio (audio_1 = scene 1, dst.)
1. Cari jeda bicara: `ffmpeg -i audio_1.wav -af silencedetect=n=-38dB:d=0.18 -f null -`
2. Di `sync.py`, isi `A`: per scene, pasangan (detik di rekaman asli, detik di animasi) agar aksi muncul saat kalimatnya diucapkan. Angka contoh hanya berlaku untuk rekaman video contoh.
3. `python3 sync.py` menghasilkan `timing.js` (mulut mengikuti suara) dan `track.raw`. Jeda dirapatkan ke 0,3 detik; tempo maksimal 1,15. Jika lebih, tanyakan: percepat atau perpanjang video.
4. Cek snap, render ulang semua frame, lalu gabungkan dengan suara:
```bash
ffmpeg -y -f concat -safe 0 -i list.txt -f f32le -ar 24000 -ac 1 -i track.raw -map 0:v -map 1:a -c:v copy -af "alimiter=limit=0.84:level=false,aresample=48000" -c:a aac -b:a 160k -shortest -movflags +faststart hasil_suara.mp4
```
5. Beri tahu user bila isi audio tidak bisa didengar langsung, dan minta ia memutar hasilnya.

## Pelajaran framing (wajib)
- Meja menempati x -13..28, z -12..10, tinggi 14. Karakter yang berdiri di dalam rentang x itu harus di z >= 14, atau berdiri di kiri meja (x <= -19). Jika tidak, badannya TEMBUS MEJA.
- Lebar kamera `w` 52-57 bila karakter dan monitor tampil bersama. Close-up monitor `w` 36: geser karakter ke x -22 agar tidak terlihat terpotong sebagian.
- Judul di y 215-480 px. Tidak ada teks penting di bawah y 1536.
- Tiap scene cek awal, tengah, akhir, dan saat kamera bergerak.

## KODE

### FILE: engine.js

~~~js
const W=1080,H=1920;
const HOOD='#2f6fe6',HOODD='#2253b9',PANTS='#1c1c21',SHOE='#f2f3f5',SOLE='#c3c7cd',SKIN='#e8b48f',HAIR='#14141a',IRIS='#2f6fe6';
const glc=document.createElement('canvas');glc.width=W;glc.height=H;
const gl=glc.getContext('webgl2',{antialias:true,preserveDrawingBuffer:true,alpha:false});
const out=document.createElement('canvas');out.width=W;out.height=H;const g=out.getContext('2d');document.body.appendChild(out);
const scr=document.createElement('canvas');scr.width=1080;scr.height=800;const s=scr.getContext('2d');
/* mat4, column major */
const I=()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
function mul(a,b){const r=new Array(16);for(let c=0;c<4;c++)for(let w=0;w<4;w++)r[c*4+w]=a[w]*b[c*4]+a[4+w]*b[c*4+1]+a[8+w]*b[c*4+2]+a[12+w]*b[c*4+3];return r}
const T=(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1];
const RX=a=>{const c=Math.cos(a),n=Math.sin(a);return[1,0,0,0,0,c,n,0,0,-n,c,0,0,0,0,1]};
const RY=a=>{const c=Math.cos(a),n=Math.sin(a);return[c,0,-n,0,0,1,0,0,n,0,c,0,0,0,0,1]};
const RZ=a=>{const c=Math.cos(a),n=Math.sin(a);return[c,n,0,0,-n,c,0,0,0,0,1,0,0,0,0,1]};
const S3=(k)=>[k,0,0,0,0,k,0,0,0,0,k,0,0,0,0,1];
function persp(fy,a,n,f){const t=1/Math.tan(fy/2);return[t/a,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]}
function ortho(r,t,n,f){return[1/r,0,0,0,0,1/t,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1]}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],nor=a=>{const l=Math.hypot(...a);return a.map(v=>v/l)},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function look(e,t){const z=nor(sub(e,t)),x=nor(cr([0,1,0],z)),y=cr(z,x);return[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1]}
/* geometry batch */
let V=[];const hex={};const rgb=h=>hex[h]||(hex[h]=[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255));
const F=[[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]],[[1,0,0],[0,0,-1],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[1,0,0],[0,0,-1]],[[0,-1,0],[1,0,0],[0,0,1]]];
/* box centred at x,y,z inside transform M */
function box(M,x,y,z,w,h,d,col,e=0){const c=rgb(col),hs=[w/2,h/2,d/2];
 for(const[n,u,v]of F){const nx=M[0]*n[0]+M[4]*n[1]+M[8]*n[2],ny=M[1]*n[0]+M[5]*n[1]+M[9]*n[2],nz=M[2]*n[0]+M[6]*n[1]+M[10]*n[2],l=Math.hypot(nx,ny,nz);
  const p=(a,b)=>{const q=[0,1,2].map(i=>(n[i]+a*u[i]+b*v[i])*hs[i]+[x,y,z][i]);return[M[0]*q[0]+M[4]*q[1]+M[8]*q[2]+M[12],M[1]*q[0]+M[5]*q[1]+M[9]*q[2]+M[13],M[2]*q[0]+M[6]*q[1]+M[10]*q[2]+M[14]]};
  const P=[p(-1,-1),p(1,-1),p(1,1),p(-1,1)];
  for(const i of[0,1,2,0,2,3])V.push(...P[i],nx/l,ny/l,nz/l,c[0],c[1],c[2],e)}}
/* LOCKED character: head 8x8x8, body 8x12x4, limbs 4x12x4 */
function drawChar(p){
 const R=mul(T(p.x,p.bob||0,p.z),mul(RY(p.yaw||0),S3(p.k||1)));
 for(const side of[-1,1]){ /* legs */
  const L=mul(R,mul(T(side*2,12,0),RX(-(side<0?p.lR||0:p.lL||0))));
  box(L,0,-4.5,0,3.96,9,3.96,PANTS);box(L,0,-10.1,.15,4.15,2.4,4.4,SHOE);box(L,0,-11.65,.15,4.2,.7,4.5,SOLE);}
 box(R,0,18,0,8,12,4,HOOD);
 box(R,0,12.55,0,8.15,1.1,4.15,HOODD);                       /* hem */
 box(R,0,15,2.05,5.4,3,.2,HOODD);                            /* pocket */
 box(R,0,23.4,0,8.3,1.3,4.6,HOODD);                          /* collar */
 box(R,0,22.3,-2.6,6.4,3.6,1.3,HOODD);                       /* hood */
 for(const q of[-1.1,1.1]){box(R,q,20.9,2.12,.35,3.6,.2,'#f4f4f4');box(R,q,18.9,2.14,.55,.6,.25,'#f4f4f4')}
 ['#e0605a','#5cc877','#5aa2f0'].forEach((c,i)=>box(R,1.9+i*.6,18,2.08,.5,.9,.12,c,.25)); /* RGB logo */
 const Hd=mul(R,mul(T(0,24,0),mul(RY(p.hy||0),RX(p.hp||0))));
 box(Hd,0,4,0,8,8,8,SKIN);
 box(Hd,0,7.6,0,8.4,1.5,8.4,HAIR);box(Hd,0,4.6,-3.6,8.4,6,1.3,HAIR);
 for(const q of[-1,1]){box(Hd,q*3.85,5.6,-.9,.6,3.4,6.6,HAIR);box(Hd,q*3.85,6.2,3,.6,2,1.6,HAIR)}
 box(Hd,-1.8,6.5,4.05,4.6,1,.3,HAIR);box(Hd,2.4,6.75,4.05,3.4,.6,.3,HAIR);
 const bl=p.blink?0.15:1;
 for(const q of[-1,1]){box(Hd,q*2,3.9,4.04,2,1.1*bl,.12,'#ffffff',.08);box(Hd,q*1.55,3.9,4.12,1,1.1*bl,.12,IRIS,.1);
  box(Hd,q*2,5.05,4.05,2,.35,.12,HAIR)}
 box(Hd,0,2.7,4.15,.9,.8,.4,'#d69d78');
 const m=p.mouth||'flat';
 if(m==='smile'){box(Hd,0,1.25,4.06,2.4,.55,.14,'#8d4a3c');for(const q of[-1,1])box(Hd,q*1.5,1.7,4.06,.6,.55,.14,'#8d4a3c')}
 else if(m==='open')box(Hd,0,1.3,4.06,1.8,1.1,.14,'#6d342c');
 else box(Hd,0,1.35,4.06,2,.5,.14,'#8d4a3c');
 for(const side of[-1,1]){ /* arms: side -1 = character's right */
  const f=side<0?p.aRx||0:p.aLx||0,o=side<0?p.aRz||0:p.aLz||0;
  const A=mul(R,mul(T(side*6,22,0),mul(RZ(side*o),RX(-f))));
  box(A,0,-2.5,0,3.96,9,3.96,HOOD);box(A,0,-6.6,0,4.15,1.3,4.15,HOODD);box(A,0,-8.6,0,3.8,2.8,3.8,SKIN);
  if(p.thumb&&side<0){const th=mul(A,mul(T(0,-8.6,0),mul(RX(f),RZ(-side*o))));box(th,0,0,0,4.1,3.6,4.1,SKIN);box(th,-.4,3.2,.6,1.7,3.4,1.7,SKIN)}}
}
/* GL */
function prog(v,f){const p=gl.createProgram();for(const[t,src]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,'#version 300 es\nprecision highp float;precision highp sampler2DShadow;\n'+src);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(h);gl.attachShader(p,h)}gl.linkProgram(p);return p}
const main=prog(`layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec4 c;uniform mat4 VP,LP;out vec3 N,P;out vec4 C,L;
void main(){N=n;P=p;C=c;L=LP*vec4(p,1.);gl_Position=VP*vec4(p,1.);}`,
`in vec3 N,P;in vec4 C,L;uniform sampler2DShadow SM;uniform vec3 LD,glow;out vec4 o;
void main(){vec3 n=normalize(N);vec3 q=L.xyz/L.w*.5+.5;float sh=0.;
for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)sh+=texture(SM,vec3(q.xy+vec2(x,y)/900.,q.z-.0025));sh/=9.;
vec3 amb=mix(vec3(.43,.40,.42),vec3(.55,.58,.66),n.y*.5+.5);
vec3 key=vec3(.62,.57,.50)*max(dot(n,LD),0.)*mix(.35,1.,sh);
vec3 fill=vec3(.10,.13,.20)*max(dot(n,normalize(vec3(-.7,.2,.5))),0.);
vec3 d=P-vec3(8.,27.,2.);float g=max(dot(n,-normalize(d)),0.)/(1.+dot(d,d)/350.);
o=vec4(C.rgb*(amb+key+fill+glow*g)+C.rgb*clamp(C.a,0.,1.2)*.95,1.);}`);
const depth=prog(`layout(location=0)in vec3 p;uniform mat4 LP;void main(){gl_Position=LP*vec4(p,1.);}`,`out vec4 o;void main(){o=vec4(1.);}`);
const tex=prog(`uniform mat4 VP;uniform vec4 R;uniform float Z;out vec2 u;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);u=vec2(q.x,1.-q.y);gl_Position=VP*vec4(R.xy+q*R.zw,Z,1.);}`,
`in vec2 u;uniform sampler2D T;out vec4 o;void main(){o=vec4(texture(T,u).rgb*.93,1.);}`);
const vao=gl.createVertexArray(),vbo=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
[[0,3,0],[1,3,12],[2,4,24]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,40,o)});
const SS=1536,sm=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,sm);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SS,SS);
for(const[k,v]of[[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,sm,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
const st=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,st);
const U=(p,n)=>gl.getUniformLocation(p,n);
function render3d(cam,glow){
 const LD=nor([.35,.75,.6]),LP=mul(ortho(62,62,10,260),look([LD[0]*130,LD[1]*130+15,LD[2]*130],[0,15,0]));
 const eye=[cam.x+cam.d*Math.sin(cam.a),cam.y+cam.d*cam.el,cam.d*Math.cos(cam.a)];
 const VP=mul(persp(40*Math.PI/180,W/H,8,600),look(eye,[cam.x,cam.y,0]));
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V),gl.DYNAMIC_DRAW);const n=V.length/10;
 gl.enable(gl.DEPTH_TEST);
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,SS,SS);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(depth);gl.uniformMatrix4fv(U(depth,'LP'),false,LP);
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,null);gl.drawArrays(gl.TRIANGLES,0,n);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.clearColor(.3,.33,.42,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.bindTexture(gl.TEXTURE_2D,sm);gl.useProgram(main);gl.uniformMatrix4fv(U(main,'VP'),false,VP);gl.uniformMatrix4fv(U(main,'LP'),false,LP);gl.uniform3fv(U(main,'LD'),LD);gl.uniform3fv(U(main,'glow'),glow);gl.uniform1i(U(main,'SM'),1);gl.drawArrays(gl.TRIANGLES,0,n);
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,st);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,scr);gl.generateMipmap(gl.TEXTURE_2D);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 gl.useProgram(tex);gl.uniformMatrix4fv(U(tex,'VP'),false,VP);gl.uniform4f(U(tex,'R'),SCREEN.x-SCREEN.w/2,SCREEN.y-SCREEN.h/2,SCREEN.w,SCREEN.h);gl.uniform1f(U(tex,'Z'),SCREEN.z);gl.uniform1i(U(tex,'T'),0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
}
const small=document.createElement('canvas');small.width=270;small.height=480;const sg=small.getContext('2d');
function post(){ /* soft bloom 0.28, vignette 0.32 */
 g.globalCompositeOperation='source-over';g.globalAlpha=1;g.drawImage(glc,0,0);
 sg.filter='brightness(.8) contrast(2.2) blur(5px)';sg.drawImage(glc,0,0,270,480);
 g.globalCompositeOperation='screen';g.globalAlpha=.16;g.drawImage(small,0,0,W,H);g.globalCompositeOperation='source-over';g.globalAlpha=1;
 const v=g.createRadialGradient(W/2,H*.48,500,W/2,H*.48,1200);v.addColorStop(0,'rgba(10,12,25,0)');v.addColorStop(1,'rgba(10,12,25,.32)');g.fillStyle=v;g.fillRect(0,0,W,H);
}
~~~

### FILE: scenes.js

~~~js
const SCREEN={x:8,y:28,z:-5.9,w:31,h:22.6};
const SCN=[8,10,11,11,10],FPS=30,XF=12;
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ss=(a,b,t)=>{const x=cl((t-a)/(b-a));return x*x*(3-2*x)};
const mix=(a,b,k)=>a+(b-a)*k;
/* keyframes [t,{...}] with smooth easing */
function kf(t,K){let i=0;while(i<K.length-1&&t>K[i+1][0])i++;const A=K[i],B=K[Math.min(i+1,K.length-1)],k=A===B?0:ss(A[0],B[0],t),o={};for(const n in A[1])o[n]=mix(A[1][n],B[1][n],k);return o}
/* ---------- 2D helpers ---------- */
const FONT='Poppins,"DejaVu Sans",sans-serif';
function rr(c,x,y,w,h,r,f){c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function tx(c,t,x,y,size,col='#fff',al='center',wt='bold'){c.font=`${wt} ${size}px ${FONT}`;c.textAlign=al;c.textBaseline='middle';c.fillStyle=col;c.fillText(t,x,y)}
function spinner(x,y,t,r=55){for(let i=0;i<6;i++){const a=t*4.2-i*.45+Math.sin(t*4.2-i*.45)*.5;s.globalAlpha=1-i*.12;s.fillStyle='#fff';s.beginPath();s.arc(x+Math.cos(a)*r,y+Math.sin(a)*r,9,0,7);s.fill()}s.globalAlpha=1}
const APPS=[['Chat','#7b68d9','C'],['Musik','#35a864','♪'],['Cloud','#3f91d8','☁'],['Game Hub','#d4694f','G'],['Meeting','#3c78d0','M'],['Updater','#c99532','↻'],['Browser','#2f9e9a','B'],['Toko App','#c45c92','T'],['Editor Foto','#8a7360','F']];
function icon(x,y,sz,a){rr(s,x-sz/2,y-sz/2,sz,sz,sz*.22,a[1]);tx(s,a[2],x,y+2,sz*.55)}
function bgBlue(){const gr=s.createLinearGradient(0,0,1080,800);gr.addColorStop(0,'#1c4f91');gr.addColorStop(1,'#2a74b8');s.fillStyle=gr;s.fillRect(0,0,1080,800)}
function off(){s.fillStyle='#161b26';s.fillRect(0,0,1080,800)}
function loading(t,label){bgBlue();rr(s,480,170,120,120,60,'#dbe9f8');rr(s,518,192,44,44,22,'#3c6ea8');rr(s,500,240,80,36,18,'#3c6ea8');tx(s,'Windows',540,360,70);spinner(540,500,t);tx(s,label,540,640,48)}
function desktop(a=1){bgBlue();s.globalAlpha=a;
 for(const[i,n]of[[0,'PC Ini'],[1,'Dokumen'],[2,'Sampah']]){rr(s,45,50+i*170,100,86,14,['#8fc4ee','#e8c46a','#c3ccd6'][i]);tx(s,n,95,170+i*170,32)}
 rr(s,0,712,1080,88,0,'#e7edf5');for(let i=0;i<7;i++)rr(s,330+i*62,732,48,48,10,i?APPS[i][1]:'#2f6fe6');tx(s,'08.00',1000,756,34,'#1d2633');s.globalAlpha=1}
/* ---------- Task Manager ---------- */
const ROWS=[['Chat','#7b68d9','C',1],['Game Hub','#d4694f','G',1],['Musik','#35a864','♪',1],['Updater','#c99532','↻',1],['Antivirus','#3c78d0','✓',0],['Driver Audio','#59636f','A',0]];
function taskmgr(tab,hl,offT){ /* offT: per-row disabled progress */
 s.fillStyle='#f4f6f9';s.fillRect(0,0,1080,800);
 s.fillStyle='#fff';s.fillRect(0,0,1080,86);tx(s,'Task Manager',30,45,44,'#17202c','left');tx(s,'—   □   ✕',1050,44,34,'#444','right','normal');
 s.fillStyle='#e8ecf2';s.fillRect(0,86,300,714);
 ['Processes','Performance','App history','Startup apps','Users','Services'].forEach((n,i)=>{const y=150+i*92,sel=i===(tab?3:0);if(sel){rr(s,12,y-36,276,72,12,'#d3def0');rr(s,16,y-22,8,44,4,'#2f6fe6')}tx(s,n,40,y,34,'#1b2531','left',sel?'bold':'normal')});
 if(hl>0){const y=150+3*92;s.strokeStyle=`rgba(236,142,20,${hl})`;s.lineWidth=10;s.beginPath();s.roundRect(8,y-42,284,84,14);s.stroke()}
 if(!tab){tx(s,'Processes',330,135,44,'#17202c','left');for(let i=0;i<7;i++){rr(s,330,190+i*82,720,66,8,'#fff');rr(s,348,203+i*82,40,40,8,APPS[i][1]);tx(s,APPS[i][0],410,224+i*82,32,'#222','left','normal');tx(s,(i*37%9+2)+'%',1020,224+i*82,30,'#555','right','normal')}return}
 tx(s,'Startup apps',330,135,44,'#17202c','left');tx(s,'Status',1030,135,30,'#667','right');
 ROWS.forEach((r,i)=>{const y=215+i*94,k=offT?offT[i]:0,safe=!r[3];rr(s,325,y-41,735,82,10,safe?'#eaf5ea':'#fff');icon(375,y,56,r);
  tx(s,r[0],425,y-(safe?13:0),36,'#1a2330','left');if(safe)tx(s,'biarkan aktif',425,y+23,25,'#2e7d43','left');
  rr(s,930,y-24,104,48,24,k>.5?'#aab2bd':'#2e9b57');s.fillStyle='#fff';s.beginPath();s.arc(mix(1008,956,k),y,18,0,7);s.fill();
  tx(s,k>.5?'Disabled':'Enabled',905,y,30,k>.5?'#8a5a10':'#245c37','right')})}
/* ---------- HDD vs SSD ---------- */
function compare(t){s.fillStyle='#eef2f7';s.fillRect(0,0,1080,800);tx(s,'HDD vs SSD',540,60,54,'#17202c');
 rr(s,35,115,490,650,28,'#fff');rr(s,555,115,490,650,28,'#fff');
 tx(s,'HDD',280,175,62,'#8a5a20');tx(s,'SSD',800,175,62,'#1f7a46');
 rr(s,150,230,260,300,24,'#8b929c');s.fillStyle='#d9dee4';s.beginPath();s.arc(280,350,105,0,7);s.fill();s.strokeStyle='#aab2bc';s.lineWidth=6;for(const r of[75,45]){s.beginPath();s.arc(280,350,r,0,7);s.stroke()}
 s.save();s.translate(280,350);s.rotate(t*3);s.fillStyle='#8b929c';s.fillRect(30,-5,65,10);s.restore();rr(s,265,335,30,30,15,'#555d68');
 s.strokeStyle='#353b44';s.lineWidth=16;s.lineCap='round';s.beginPath();s.moveTo(375,495);s.lineTo(315+Math.sin(t*5)*18,385);s.stroke();
 rr(s,670,240,260,280,24,'#2e3947');for(let i=0;i<2;i++)for(let j=0;j<2;j++)rr(s,698+i*112,268+j*112,92,92,10,'#596a80');rr(s,720,492,160,20,4,'#d5ac4c');
 tx(s,'piringan berputar',280,570,32,'#56606d','center','normal');tx(s,'chip, tanpa putaran',800,570,32,'#56606d','center','normal');
 tx(s,'Proses booting',540,630,34,'#333d49');
 for(const[x,p,c]of[[70,cl(t/4.6),'#d08a34'],[590,cl(t/1.6),'#2e9b57']]){rr(s,x,665,420,34,17,'#dde2e9');rr(s,x,665,Math.max(34,420*p),34,17,c)}
 tx(s,t>4.6?'Selesai':'Memuat…',280,732,34,'#8a5a20');tx(s,t>1.6?'Selesai ✓':'Memuat…',800,732,34,'#1f7a46');}
/* ---------- world ---------- */
function room(t,o){const M=I();
 box(M,0,45,-18,220,120,2,'#8d9bb8');box(M,0,6,-16.8,220,.8,.5,'#66718c');
 for(let i=-8;i<8;i++)for(let j=-2;j<12;j++)box(M,i*12+6,-1,j*12,11.8,2,11.8,(i+j)&1?'#a98466':'#b59072');
 box(M,6,-.02,18,56,.3,34,'#56708f');
 /* desk */
 box(M,7.5,13,-1,41,2,22,'#9a6b47');box(M,7.5,13,10.1,41,1.3,.3,'#b9885e');
 for(const x of[-11.5,26])for(const z of[-10,8])box(M,x,6,z,2,12,2,'#5c4434');
 /* monitor */
 box(M,8,28,-7,33,24.6,2,'#242a35');box(M,8,15.4,-7.5,4,3,1.5,'#39414f');box(M,8,14.25,-6,13,.5,6,'#39414f');
 /* tower */
 box(M,-10,20,-7,5,12,7,'#333b4a');box(M,-10,23.6,-3.4,3.6,.5,.2,'#596376');box(M,-10,22,-3.4,3.6,.5,.2,'#596376');
 box(M,-10,18,-3.35,1.4,1.4,.3,o.power?'#5fd08a':'#737d8d',o.power?.7:0);box(M,-12.6,22,-6,.4,1.6,1.6,o.power?'#5fa8f0':'#aab3c0',o.power?.5:0);
 /* keyboard + mouse */
 box(M,-6,14.4,4,10.6,.8,5.4,'#2c3340');
 for(let r=0;r<3;r++)for(let c=0;c<7;c++){const id=r*7+c,on=o.keys&&o.keys.includes(id);box(M,-10.2+c*1.4,on?14.85:15.05,2.6+r*1.5,1.1,.5,1.15,on?'#f0b445':'#d3d9e2',on?.35:0)}
 box(M,2,14.6,5,2.2,1.1,3,'#d3d9e2');
 /* mug */
 box(M,20,15.8,3,3,3.6,3,'#d9675a');box(M,22,16,3,1,2,.8,'#d9675a');
 /* wall clock */
 const C=T(-15,45,-16.6);box(C,0,0,0,10,10,.8,'#4a3b32');box(C,0,0,.45,8.4,8.4,.3,'#e9e4d8');
 for(const[x,y]of[[0,3.3],[3.3,0],[0,-3.3],[-3.3,0]])box(C,x,y,.65,.5,.5,.2,'#333333');
 const sec=o.clock||0;box(mul(C,RZ(-sec*.7)),0,1.4,.75,.35,3.2,.2,'#c0473c');box(mul(C,RZ(-1.2-sec*.06)),0,1,.7,.55,2.4,.2,'#222222');
 /* shelf, books, plant */
 box(M,17,45,-15,20,1,4,'#8a5f42');[['#c56b5d',5],['#5c86b8',6],['#d3a955',4.4],['#6f9a72',5.6]].forEach(([c,h],i)=>box(M,10+i*1.7,45.5+h/2,-15,1.4,h,3,c));
 box(M,23,47,-15,3.4,3,3,'#b9735a');box(M,23,50,-15,4.6,3,4,'#5f955f');box(M,23.5,52.2,-15,2.6,2,2.6,'#73aa6c');
 box(M,34,4,-10,7,8,7,'#b9735a');box(M,34,13,-10,10,10,9,'#5f955f');box(M,34,20,-10,6,5,6,'#73aa6c');
}
/* ---------- overlay ---------- */
function title(t,a,b,tag){const k=ss(.15,.6,t);g.globalAlpha=k;const dy=(1-k)*-25;
 rr(g,70,225+dy,940,b?222:140,34,'rgba(22,30,52,.86)');
 tx(g,a,540,295+dy,fit(a,66),'#ffffff');if(b)tx(g,b,540,388+dy,fit(b,66),'#ffd166');
 if(tag){rr(g,390,194+dy,300,58,29,'#2f6fe6');tx(g,tag,540,224+dy,32)}g.globalAlpha=1}
function fit(t,sz){g.font=`bold ${sz}px ${FONT}`;return Math.min(sz,sz*880/g.measureText(t).width)}
function keycaps(t,t0){const names=['Ctrl','Shift','Esc'],w=ss(t0-.5,t0,t)*(1-ss(6,6.5,t));if(w<=0)return;g.globalAlpha=w;
 names.forEach((n,i)=>{const x=185+i*260,on=t>t0+i*.55,press=on&&t>t0+1.9?5:0;rr(g,x,490+press,190,120,22,'#39435a');rr(g,x+8,492+press,174,100,18,on?'#ffc857':'#eef1f6');tx(g,n,x+95,544+press,50,'#1b2334');if(i<2)tx(g,'+',x+225,545,56)});g.globalAlpha=w}
/* ---------- scenes: return camera, pose, world state ---------- */
const talk=(t,a,b)=>t>a&&t<b&&Math.sin(t*15)+Math.sin(t*9.3)>.35?'open':null;
const P=(t,o)=>Object.assign({x:-19,z:2,yaw:.6,bob:0,blink:(t%3.1)<.12,aRz:.04+.02*Math.sin(t*2),aLz:.04+.02*Math.sin(t*2),aRx:.03*Math.sin(t*1.6),aLx:-.03*Math.sin(t*1.6),hp:.02*Math.sin(t*1.9)},o);
const CAM=(x,y,w,a=0,el=.14)=>({x,y,d:w/2/Math.tan(11.57*Math.PI/180),a,el});
const full={x:0,y:25,w:57,a:-.1};
const S=[
function(t){ /* hook */
 const press=ss(.5,1.1,t)*(1-ss(1.6,2.2,t)),on=t>1.15;
 const c=kf(t,[[0,{...full,a:-.2}],[2.3,full],[4.9,{x:-1,y:26,w:56,a:0}],[6,{x:-1,y:26,w:56,a:0}],[7.7,{x:8,y:28,w:37,a:0}]]);
 const turn=ss(2.4,3,t),clock=ss(3.6,4.3,t)*(1-ss(5.5,6.1,t));
 const p=P(t,{x:mix(-19,-23,ss(6,7.4,t)),yaw:mix(mix(2,.55,turn),.15,clock),aLx:press*1.55,hy:mix(0,-.45,clock),hp:mix(mix(0,.14,turn),-.5,clock),mouth:talk(t,.1,7.8)||'flat'});
 const tap=ss(2.8,3.3,t);p.lR=tap*.1*Math.max(0,Math.sin(t*9))*(1-clock);
 if(!on)off();else loading(t,'Mohon tunggu…');
 title(t,'PC lemot saat','masuk Windows?');
 return{c,p,power:on,clock:t,glow:on?[.1,.2,.38]:[0,0,0]}},
function(t){ /* cause */
 const c=kf(t,[[0,{x:1,y:27,w:53,a:0}],[3,{x:1,y:27,w:52,a:-.05}],[7,{x:1.5,y:27,w:52,a:.05}],[10,{x:1,y:27,w:53,a:0}]]);
 desktop(1-ss(.3,1,t)*.8);
 APPS.forEach((a,i)=>{const k=ss(.9+i*.62,1.3+i*.62,t);if(k<=0)return;const x=220+(i%3)*320,y=235+Math.floor(i/3)*185,z=1+Math.sin(Math.PI*k)*.12;s.globalAlpha=k;icon(x,y,120*z,a);tx(s,a[0],x,y+92,34);s.globalAlpha=1});
 const n=APPS.filter((a,i)=>t>1.1+i*.62).length,load=cl((t-1)/6);rr(s,60,30,960,120,24,'rgba(10,20,40,.88)');tx(s,n+' aplikasi aktif',95,68,40,'#fff','left');tx(s,load>.7?'Berat':'Beban startup',985,68,36,load>.7?'#ff9d7a':'#cfe0f5','right');
 rr(s,95,102,890,26,13,'#3a4964');rr(s,95,102,Math.max(26,890*load),26,13,load>.7?'#e06d52':load>.4?'#e0a93e':'#4dad6c');
 const pt=ss(.8,1.6,t)*(1-ss(8.6,9.5,t)),look_=ss(4.6,5.2,t)*(1-ss(7,7.6,t));
 const p=P(t,{x:-11.5,z:14,yaw:mix(.25,.05,look_),aLz:.06+pt*(1.38+.09*Math.sin(t*3.2)),aLx:pt*.15,hy:mix(.45,0,look_),aRx:.35*ss(4.6,5.3,t)*(1-ss(7,7.7,t)),mouth:talk(t,.1,9.4)||(t>7?'flat':'smile')});
 title(t,'Terlalu banyak','aplikasi startup','PENYEBAB');
 return{c,p,power:true,clock:t,glow:[.1,.2,.38]}},
function(t){ /* tutorial */
 const c=kf(t,[[0,{x:1,y:25,w:54,a:-.12,el:.2}],[3.6,{x:0,y:23,w:52,a:-.05,el:.3}],[5.2,{x:0,y:25,w:53,a:0,el:.2}],[7,{x:8,y:28,w:36,a:0,el:.12}],[11,{x:8,y:28,w:35.5,a:0,el:.12}]]);
 const keys=[];if(t>1.9&&t<5)keys.push(14);if(t>2.45&&t<5)keys.push(7);if(t>3&&t<5)keys.push(0);
 if(t<4.1)desktop();else{taskmgr(t>8.4,ss(6.6,7.2,t),null);
  if(t>7.2&&t<9.2){const k=ss(7.2,8.2,t),x=mix(720,200,k),y=mix(640,440,k);s.fillStyle='#fff';s.strokeStyle='#111';s.lineWidth=5;s.beginPath();s.moveTo(x,y);s.lineTo(x,y+70);s.lineTo(x+19,y+52);s.lineTo(x+33,y+82);s.lineTo(x+48,y+75);s.lineTo(x+34,y+46);s.lineTo(x+58,y+44);s.closePath();s.fill();s.stroke()}}
 const h=ss(.8,1.7,t)*(1-ss(4.4,5.2,t)),press=Math.max(...[1.9,2.45,3].map(a=>ss(a-.12,a,t)*(1-ss(a+.05,a+.3,t))));
 const p=P(t,{x:mix(-19,-22,ss(5,6.6,t)),z:2,yaw:mix(1.2,.6,ss(4.6,5.6,t)),aRx:h*(.78-.07*press),aLx:h*(.78-.07*ss(1.7,1.9,t)*(1-ss(3.2,3.6,t))),aRz:mix(.04,-.05,h),hp:h*.22,mouth:talk(t,.1,10.6)||'flat'});
 title(t,'Buka Task Manager',t>8.4?'pilih Startup apps':'Ctrl + Shift + Esc','TUTORIAL');keycaps(t,1.9);
 return{c,p,keys,power:true,clock:t,glow:[.22,.25,.3]}},
function(t){ /* solution */
 const c=kf(t,[[0,{x:8,y:28,w:36,a:0}],[1.3,{x:0,y:26,w:56,a:-.06}],[5.6,{x:0,y:26,w:56,a:0}],[7,{x:8,y:28,w:37,a:0}],[11,{x:8,y:28,w:35.5,a:0}]]);
 const taps=[1.2,2.1,3,3.9],offT=[0,1,2,3,4,5].map(i=>i<4?ss(taps[i],taps[i]+.35,t):0);
 taskmgr(true,0,offT);
 if(t>4.5&&t<6.4){const k=ss(4.5,4.9,t);s.strokeStyle=`rgba(46,155,87,${k})`;s.lineWidth=10;s.beginPath();s.roundRect(318,215+4*94-46,748,186,14);s.stroke()}
 const cm=ss(6.1,6.8,t);if(cm>0){const tmp=document.createElement('canvas');tmp.width=1080;tmp.height=800;tmp.getContext('2d').drawImage(scr,0,0);compare(Math.max(0,t-6.4));const nw=document.createElement('canvas');nw.width=1080;nw.height=800;nw.getContext('2d').drawImage(scr,0,0);s.drawImage(tmp,0,0);s.globalAlpha=cm;s.drawImage(nw,0,0);s.globalAlpha=1}
 const press=Math.max(...taps.map(a=>ss(a-.3,a,t)*(1-ss(a+.1,a+.45,t)))),h=ss(.3,1,t)*(1-ss(4.2,4.8,t)),warn=ss(4.4,5,t)*(1-ss(5.8,6.4,t));
 const p=P(t,{x:mix(mix(-22,-19,ss(0,1.2,t)),-22,ss(5.8,6.8,t)),z:2,yaw:mix(1.1,.35,ss(4.1,4.9,t)),aRx:h*(.72+.1*press)+warn*1.5,aRz:.05+warn*.35,hy:warn*Math.sin(t*8)*.18,hp:h*.18,mouth:talk(t,.1,10.6)||(t>6.5?'smile':'flat')});
 if(t<4.3)title(t,'Matikan yang','tidak diperlukan','SOLUSI');else if(t<6.4)title(t,'Jangan matikan','driver & keamanan','PENTING');else title(t,'Masih pakai HDD?','Upgrade ke SSD','BONUS');
 if(cm>.9){rr(g,250,1310,580,64,32,'rgba(22,30,52,.75)');tx(g,'Ilustrasi, bukan hasil tes',540,1343,30)}
 return{c,p,power:true,clock:t,glow:[.22,.25,.3]}},
function(t){ /* outro */
 const c=kf(t,[[0,{...full}],[2.6,{x:1,y:25,w:54,a:0}],[4.2,{x:1,y:26,w:54,a:.05}],[5.8,{x:0,y:26,w:53,a:.02}],[10,{x:0,y:26,w:52,a:-.04}]]);
 const on=t>1;if(!on)off();else if(t<2.6)loading(t,'Selamat datang');else{desktop(ss(2.6,3.1,t));const k=ss(3,3.5,t);s.globalAlpha=k;rr(s,300,260,540,250,36,'#fff');rr(s,515,290,110,110,55,'#2e9b57');tx(s,'✓',570,348,70);tx(s,'Masuk lebih cepat!',570,455,44,'#17202c');s.globalAlpha=1}
 const press=ss(.4,.95,t)*(1-ss(1.3,1.9,t)),face=ss(2.8,3.8,t),th=ss(4.6,5.4,t);
 const p=P(t,{x:mix(-19,-11.5,face),z:mix(2,15,ss(2.8,3.5,t)),yaw:mix(2,.18,face),aLx:press*1.55,aRx:th*1.05,aRz:.05+th*.75,thumb:th>.5,hy:-.1*face,hp:-.05*th+(t>5.4?.05*Math.sin((t-5.4)*4)*(1-ss(7,8,t)):0),bob:t>5.4&&t<6.4?Math.sin((t-5.4)*Math.PI)*.8:0,mouth:t>3&&t<9&&talk(t,3,8.8)?'open':t>2.6?'smile':'flat'});
 p.lL=Math.sin(t*9)*.25*face*(1-face)*3;p.lR=-p.lL;
 title(t,'Startup lebih ringan','PC lebih cepat!');
 const f=ss(6,6.6,t);if(f>0){g.globalAlpha=f;const z=1+.025*Math.sin(t*5);g.save();g.translate(500,1390);g.scale(z,z);rr(g,-330,-70,660,140,70,'#2f6fe6');tx(g,'+ Follow',0,-18,60);tx(g,'tips troubleshooting PC',0,38,32);g.restore();g.globalAlpha=1}
 return{c,p,power:on,clock:t,glow:on?[.14,.22,.36]:[0,0,0]}}];
let CUR=0;
function shot(i,t){V=[];s.globalAlpha=1;g.globalAlpha=1;
 const r=S[i](t);if(VOICE[CUR])r.p.mouth='open';else if(VOICE.length&&r.p.mouth==='open')r.p.mouth='flat';
 r.c=CAM(r.c.x,r.c.y,r.c.w,r.c.a,r.c.el);room(t,r);drawChar(r.p);render3d(r.c,r.glow);post();S[i](t);}
const warp=(K,x)=>{let j=0;while(j<K.length-2&&x>K[j+1][0])j++;const[a,b]=K[j],[c,d]=K[j+1];return b+(d-b)*cl((x-a)/(c-a))};
window.frame=function(f){CUR=f;let i=0;while(i<SCN.length-1&&f>=TIMING[i+1].start)i++;const a=f-TIMING[i].start;
 shot(i,Math.min(warp(TIMING[i].keys,a/FPS),SCN[i]-1/FPS));
 if(i>0&&a<XF){const cur=document.createElement('canvas');cur.width=W;cur.height=H;cur.getContext('2d').drawImage(out,0,0);shot(i-1,SCN[i-1]-1/FPS);g.globalAlpha=ss(-1,XF,a);g.drawImage(cur,0,0);g.globalAlpha=1}
 return out.toDataURL('image/jpeg',.95)};
~~~

### FILE: index.html

~~~html
<!doctype html><meta charset="utf-8"><body style="margin:0"><script src="engine.js"></script><script src="timing.js"></script><script src="scenes.js"></script></body>
~~~

### FILE: common.js

~~~js
const {chromium}=require('playwright');
exports.open=async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>console.log(m.text()));
await p.goto('file://'+__dirname+'/index.html');return{b,p}};
exports.buf=u=>Buffer.from(u.split(',')[1],'base64');
~~~

### FILE: snap.js

~~~js
const {open,buf}=require('./common');const fs=require('fs');
(async()=>{const{b,p}=await open();fs.mkdirSync('snap',{recursive:true});const t0=Date.now();
for(const f of process.argv.slice(2))fs.writeFileSync(`snap/${f.padStart(4,'0')}.jpg`,buf(await p.evaluate(n=>frame(n),+f)));
console.log('s/frame',(Date.now()-t0)/1000/(process.argv.length-2));await b.close()})();
~~~

### FILE: render.js

~~~js
const {open,buf}=require('./common');const {spawn}=require('child_process');
(async()=>{const[a,z,name]=process.argv.slice(2);const{b,p}=await open();
const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-an',name],{stdio:['pipe','inherit','inherit']});
for(let f=+a;f<+z;f++){if(!ff.stdin.write(buf(await p.evaluate(n=>frame(n),f))))await new Promise(r=>ff.stdin.once('drain',r))}
ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();console.log('ok',name)})();
~~~

### FILE: thumb.js

~~~js
const {open,buf}=require('./common');const fs=require('fs');
(async()=>{const{b,p}=await open();
fs.writeFileSync(process.argv[2]||'thumb.jpg',buf(await p.evaluate(()=>{
V=[];s.globalAlpha=1;g.globalAlpha=1;desktop();rr(s,300,230,540,330,48,'#fff');rr(s,480,305,180,180,90,'#2e9b57');tx(s,'✓',570,400,120);
const pose=P(0,{x:-10,z:15,yaw:.3,aRx:1.05,aRz:.8,thumb:true,mouth:'smile',blink:false});
room(0,{power:true});drawChar(pose);render3d(CAM(-2,27,46,-.06,.12),[.14,.22,.36]);post();return out.toDataURL('image/jpeg',.95)})));await b.close()})();
~~~

### FILE: notiming.py

~~~py
# silent version: timing.js straight from SCN in scenes.js
import re,json
D=[float(x) for x in re.search(r'SCN=\[([^\]]+)\]',open('scenes.js').read()).group(1).split(',')]
T=[];f=0
for d in D:
    n=round(d*30);T.append({'start':f,'frames':n,'keys':[[0,0],[d,d]]});f+=n
open('timing.js','w').write('const TIMING=%s,VOICE=[];'%json.dumps(T))
~~~

### FILE: sync.py

~~~py
import subprocess,re,json,numpy as np
U='/mnt/user-data/uploads/audio_%d.wav';SR=24000
def load(cmd):return np.frombuffer(subprocess.run(['ffmpeg','-v','error']+cmd+['-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout,np.float32).copy()
# EDIT per video: D, A, N files. LEAD/TAIL follow N.
D=[8,10,11,11,10];N=len(D);TOTAL=sum(D)
MAXP=0.3
clips=[];maps=[]
for i in range(1,N+1):
    x=load(['-i',U%i])
    log=subprocess.run(['ffmpeg','-i',U%i,'-af','silencedetect=n=-38dB:d=0.18','-f','null','-'],capture_output=True,text=True).stderr
    st=[float(v) for v in re.findall(r'silence_start: ([\d.]+)',log)];en=[float(v) for v in re.findall(r'silence_end: ([\d.]+)',log)]
    L=len(x)/SR;cuts=[]
    for a,b in zip(st,en+[L]*(len(st)-len(en))):
        if a<0.05: cuts.append((0,max(0,b-.04)))
        elif b>L-0.05: cuts.append((a+.08,L))
        elif b-a>MAXP: cuts.append((a+MAXP/2,b-MAXP/2))
    keep=np.ones(len(x),bool)
    for a,b in cuts: keep[int(a*SR):int(b*SR)]=False
    clips.append(x[keep]);maps.append((np.cumsum(keep)/SR,L))
tot=sum(len(c)/SR for c in clips);LEAD=[.1]+[.2]*(N-1);TAIL=[.1]*(N-1)+[.7]
tempo=max(1.0,tot/(TOTAL-sum(LEAD)-sum(TAIL)));print('capped',tot,'tempo',tempo,'(TOO FAST, ask user)' if tempo>1.15 else '')
# (audio time in the original recording, animation time of the scene)
A=[[(1.2,1.2),(3.3,3.6),(5.0,5.2),(6.6,6.0)],
[(2.3,1.0),(5.85,4.6),(8.3,6.2)],
[(2.1,1.9),(3.5,3.0),(5.2,3.9),(6.0,4.2),(7.9,6.7),(8.8,8.4)],
[(4.58,4.2),(5.2,4.5),(8.9,5.9),(9.73,6.4),(12.12,7.6)],
[(1.2,1.0),(2.8,2.8),(4.7,5.4),(5.5,6.0)]]
scenes=[];track=np.zeros(TOTAL*SR,np.float32);f0=0
for i,c in enumerate(clips):
    c.tofile('c.raw')
    y=load(['-f','f32le','-ar',str(SR),'-ac','1','-i','c.raw','-af',f'atempo={tempo:.5f},loudnorm=I=-16:TP=-1.5:LRA=11'])
    dur=LEAD[i]+len(c)/SR/tempo+TAIL[i]
    frames=round(dur*30) if i<N-1 else TOTAL*30-f0
    at=int((f0/30+LEAD[i])*SR);n=min(len(y),len(track)-at);track[at:at+n]+=y[:n]
    cum,L=maps[i];new=lambda t:LEAD[i]+cum[min(int(t*SR),len(cum)-1)]/tempo
    keys=[(0,0)]+[(new(a),b) for a,b in A[i]]+[(frames/30,D[i])]
    scenes.append({'start':f0,'frames':frames,'keys':keys});print(i+1,'start',f0/30,'dur',frames/30,'speech',len(c)/SR/tempo);f0+=frames
# mouth follows the voice
rms=np.array([np.sqrt(np.mean(track[k*800:(k+2)*800]**2)) if k*800<len(track) else 0 for k in range(0,TOTAL*60,2)])
m=(rms>.07).astype(int)
for k in range(1,len(m)-1):
    if m[k-1]==m[k+1]!=m[k]: m[k]=m[k-1]
track.tofile('track.raw')
open('timing.js','w').write('const TIMING=%s,VOICE=%s;'%(json.dumps(scenes),json.dumps(m.tolist())))
~~~

## HOTEL: KAMAR, RUANG SERVER, MOTOR dan JALAN RAYA (TERKUNCI, sudah disetujui user)
Tata letak, warna, objek, dan sudut kamera tidak boleh diubah kecuali user memintanya.
- Kamar: `shot3()` di `hotel.js`.
- Ruang server: `shot5()` (rak server dan rak jaringan di kiri, pintu kaca bertulisan SERVER IT, meja kerja mentok kanan, AC di tengah meja).
- Motor matic hitam doff velg perunggu (tanpa logo) dan jalan raya depan hotel: `shot6('jalan')` (dikendarai, pakai helm), `shot6('parkir')`.
- Render: ekstrak kode, lalu `cd kit && node hotel_stills.js`. `hotel.html` terpisah dari `index.html` (video). Gedung luar: `shot('luar')`, lobi: `shot('lobi')`.
- Hasil saat ini gambar diam; animasi video di ruangan hotel belum dibuat.

### ATURAN MONITOR ruang server (dari user)
- Jika penjelasan konten TIDAK memakai monitor: monitor menampilkan 4 rekaman CCTV (bawaan).
- Jika penjelasan BUTUH monitor: visual di monitor mengikuti naskah. Isi `window.LAYAR = s => { ... }` (kanvas 1080x800) sebelum render, dan kembalikan ke `null` setelahnya untuk CCTV. Saat video, zoom kamera ke monitor (pusat x 25, y 22, z -62.5) agar terbaca.
- Koridor di CCTV masih ilustrasi 2D.

### FILE: hotel.js

~~~js
const SCREEN={x:0,y:0,z:0,w:0,h:0},SCN=[1],FPS=30,XF=12,FONT='Poppins,"DejaVu Sans",sans-serif';
const O=I(),B=(x,y,z,w,h,d,c,e)=>box(O,x,y,z,w,h,d,c,e);
function sign(txt,x,y,z,w,h,bg,fg){Object.assign(SCREEN,{x,y,z,w,h});s.fillStyle=bg;s.fillRect(0,0,1080,800);
 s.save();const ky=(1080/w)/(800/h);s.translate(540,400);s.scale(1,1/ky);s.fillStyle=fg;s.textAlign='center';s.textBaseline='middle';s.font=`bold 100px ${FONT}`;
 const sz=Math.min(100*1000/s.measureText(txt).width,800*ky*.72);s.font=`bold ${sz}px ${FONT}`;s.fillText(txt,0,sz*.04);s.restore()}
const pose=o=>Object.assign({x:0,z:0,yaw:0,bob:0,aLz:.05,aRz:.05,mouth:'smile'},o);
function plant(x,z,k=1,y0=0){B(x,y0+2*k,z,4*k,4*k,4*k,'#b9735a');B(x,y0+6*k,z,5.4*k,5*k,5*k,'#5f955f');B(x,y0+9.6*k,z,3.4*k,3*k,3.4*k,'#73aa6c')}
function exterior(){
 B(0,-1,20,300,2,260,'#8fae7c');B(0,.02,10,200,.3,22,'#c9c6bf');B(0,.05,40,200,.3,36,'#6b707c');
 for(let x=-60;x<=60;x+=14)B(x,.3,40,7,.2,1,'#e8e4d4');
 B(0,.25,10,12,.2,22,'#b4534e'); /* karpet */
 const Z=-10;
 B(0,37,Z-8,52,74,16,'#eadfca');               /* badan utama */
 for(const q of[-1,1]){B(q*31,29,Z-9,11,58,14,'#d8c7ab');B(q*31,59,Z-9,13,2,16,'#8a5f52');
  for(let f=0;f<4;f++){const y=10+f*12.5;B(q*31,y,Z-1.8,6.4,8,.6,'#f7f3ea');B(q*31,y,Z-1.4,5,6.6,.4,(f+q)%2?'#ffd98a':'#8fb8da',(f+q)%2?.45:.05)}}
 for(const y of[22,35,48,61,74])B(0,y,Z-7.6,54,1.4,17.4,'#b8946f');
 B(0,76,Z-8,44,3,14,'#8a5f52');
 for(let f=0;f<4;f++)for(let c=-2;c<=2;c++){const x=c*10,y=28.6+f*13,lit=(f*3+c+7)%3===0;
  B(x,y,Z+.2,7,8.6,.6,'#f7f3ea');B(x,y,Z+.6,5.6,7.2,.4,lit?'#ffd98a':'#7faed3',lit?.45:.05);B(x,y,Z+.9,.35,7.2,.3,'#f7f3ea');
  B(x,y-4.7,Z+1.2,8,.7,2.4,'#b8946f')}
 /* pintu masuk */
 B(0,9,Z+.2,22,18,.6,'#5a4638');B(0,8,Z+.6,17,16,.4,'#ffe2a6',.42);
 for(const x of[-8.5,-4.25,0,4.25,8.5])B(x,8,Z+1,.5,16,.4,'#c99a45',.1);B(0,16,Z+1,17.5,.6,.4,'#c99a45',.1);
 for(const x of[-.9,.9])B(x,7,Z+1.3,.35,3,.3,'#c99a45',.2);
 /* kanopi + tiang */
 B(0,19.6,Z+5,30,2.2,11,'#27365c');B(0,18.3,Z+5,30.4,.5,11.4,'#d9ab55',.25);
 for(const x of[-13.5,13.5]){B(x,9.2,Z+9.5,1.2,18.4,1.2,'#d9ab55',.08);B(x,.6,Z+9.5,2.4,1.2,2.4,'#8a5f52')}
 B(0,66+14.5,Z-1,34,11,1.2,'#27365c');B(-13,75,Z-1.5,1,4,1,'#444b5c');B(13,75,Z-1.5,1,4,1,'#444b5c');
 for(const x of[-18,18]){plant(x,Z+8,1.1)}
 for(const x of[-33,33]){B(x,5,8,1.4,10,1.4,'#7a5a42');B(x,13,8,9,8,9,'#5f955f');B(x,18.5,8,6,4,6,'#73aa6c')}
 for(const x of[-10,10])for(const z of[6,16]){B(x,2,z,.7,4,.7,'#d9ab55',.1);B(x,4.3,z,1.1,1,1.1,'#d9ab55',.15)}
 sign('GRAND HOTEL',0,80.5,Z-.3,32,9,'#27365c','#ffd166');
}
function lobby(){
 B(0,-1,10,200,2,120,'#e6ddd0');
 for(let x=-6;x<=6;x++)for(let z=-2;z<=8;z++)if((x+z)&1)B(x*9,.03,z*9,9,.1,9,'#d3c6b4');
 B(0,.2,18,13,.2,60,'#a9474a');
 B(0,42,-21,110,84,2,'#efe3cf');B(0,9,-19.6,110,18,1,'#8a6248');B(0,18.4,-19.3,110,1,1.4,'#c99a45',.1);
 for(const x of[-30,30]){B(x,42,-18,5,84,4,'#f7f1e6');B(x,1.5,-18,7,3,6,'#c99a45')}
 /* lift */
 B(15,17,-19,18,30,1,'#c99a45',.08);for(const q of[-1,1])B(15+q*4,15.5,-18.3,7.6,27,.4,'#aeb6c2');B(15,30.6,-18.2,5,1.8,.4,'#ffd166',.6);
 B(25.6,13,-18.6,1.4,3,.5,'#444b5c');B(25.6,13.4,-18.2,.6,.6,.3,'#ffd166',.8);
 /* resepsionis */
 B(-14,6,-9,24,12,6,'#7a5138');B(-14,12.6,-9,26,1.2,7.4,'#f4efe6');B(-14,6,-5.8,20,7,.4,'#27365c');B(-14,6,-5.5,21,.5,.3,'#d9ab55',.3);
 B(-20,14.6,-9,3,2.8,.6,'#242a35');B(-9,13.8,-7,1.8,1.2,1.8,'#d9ab55',.3);
 for(const x of[-20,-8]){B(x,35,-19.5,1,4,1,'#c99a45');B(x,33,-19,3.4,3,2,'#ffe2a6',.7)}
 /* lampu gantung */
 B(0,72,-6,.6,28,.6,'#c99a45');[[14,57],[10,54],[6,51]].forEach(([w,y])=>{B(0,y,-6,w,.8,w,'#d9ab55',.2);
  for(const a of[-1,1])for(const b of[-1,1])B(a*w/2,y-1.6,-6+b*w/2,1.2,2.2,1.2,'#fff0c4',.85)});
 /* sofa */
 B(22,3.5,8,9,3,16,'#3d5a8c');B(26,7,8,2.4,8,16,'#34507f');for(const z of[0,16])B(22,6,z,9,3,2,'#34507f');
 plant(-29,-13,1.3);plant(28,-12,1.3);
 sign('RESEPSIONIS',-14,27,-19.8,22,6,'#27365c','#ffd166');
}
const cc=gl.clearColor.bind(gl);let SKY=[.66,.8,.93];gl.clearColor=()=>cc(...SKY,1);
window.shot=function(kind){V=[];let p,c;
 const cam=(x,y,w,a,el)=>({x,y,d:w/2/Math.tan(11.57*Math.PI/180),a,el});
 if(kind==='luar'){exterior();p=pose({x:0,z:7,yaw:.35,k:.48,aLx:1.5*0,aRz:2.5,aRx:.2});c=cam(0,36,90,-.2,.13)}
 else{SKY=[.93,.89,.81];lobby();p=pose({x:-1,z:8,yaw:.12,k:.7,aRz:2.5,aRx:.2,mouth:'open'});c=cam(0,28,62,-.08,.17)}
 drawChar(p);render3d(c,[0,0,0]);post();return out.toDataURL('image/jpeg',.95)};
function shell(wall,floor,tile){B(0,-1,10,200,2,140,floor);
 if(tile)for(let x=-6;x<=6;x++)for(let z=-3;z<=9;z++)if((x+z)&1)B(x*7,.03,z*7,7,.1,7,tile);
 B(0,60,-23,200,120,2,wall);B(0,1,-21.7,200,2,.8,'#f7f1e6')}
function room1(){
 shell('#e9dcc8','#a87b55');for(let z=-18;z<60;z+=6)B(0,.04,z,200,.05,.18,'#8d6444');
 /* jendela kota + gorden */
 B(-6,31,-21.6,30,24,.6,'#f7f3ea');B(-6,31,-21.2,28,22,.4,'#a9d3f2',.35);
 [[-17,8],[-12,13],[-6,9],[0,15],[5,7]].forEach(([x,h])=>{B(x,20+h/2,-20.9,4.4,h,.3,'#7f95b5',.1);for(let y=22;y<19+h;y+=3)B(x,y,-20.7,2.6,1,.2,'#ffe9a8',.4)});
 B(-6,31,-20.5,.6,22,.3,'#f7f3ea');for(const x of[-23,11]){B(x,29,-20,5,30,1.6,'#3d5a8c');B(x,28,-19.1,1,29,.4,'#34507f')}
 B(-6,44.6,-19.8,40,.8,1,'#c99a45',.1);
 /* AC */
 B(-6,50,-20.4,17,4.6,3,'#f4f6f8');B(-6,48.4,-18.8,14,.5,.2,'#9aa4b2');B(1,50.6,-18.8,.6,.6,.2,'#5fd08a',.8);
 /* ranjang */
 B(-8,9,-19.8,26,18,2.4,'#7a5138');B(-8,2.5,-4,24,5,30,'#8a5f42');B(-8,6.4,-4,23,3.4,29,'#fbfaf6');
 B(-8,8.4,1,23.6,1.2,19.6,'#f4f1ea');B(-8,9.2,6,23.8,.8,7,'#3d5a8c');for(const x of[-14,-2])B(x,9.6,-14,9,3,6,'#ffffff');B(-8,9.6,-10,7,2.6,2,'#d9ab55');
 for(const x of[-25,9]){B(x,4,-18,6,8,6,'#7a5138');B(x,4.6,-14.9,4,.4,.2,'#d9ab55',.2);B(x,9.8,-18,.8,3.6,.8,'#c99a45');B(x,13.4,-18,5,4,5,'#ffe2a6',.6)}
 B(10.6,8.5,-15.6,2,1,1.6,'#242a35'); /* telepon */
 /* meja kerja + komputer */
 B(23,12,-16,19,1.2,10,'#c9935f');for(const x of[14.5,31.5])B(x,5.8,-16,1,11.6,9,'#7a5138');
 B(23,21.5,-18.5,15,11,.8,'#242a35');B(23,15,-19,1.6,4,1,'#39414f');B(23,13,-18,6,.5,3,'#39414f');B(22,13,-13,9,.6,3.4,'#2c3340');B(29,13,-13,1.6,.8,2.2,'#d3d9e2');
 B(23,7,-7,8,1.6,8,'#27365c');B(23,3.5,-7,1,6,1,'#444b5c');B(23,.8,-7,7,.8,7,'#444b5c');B(23,13,-3.4,8,11,1.4,'#27365c');
 /* TV dinding */
 B(24,37,-21.4,19,11.6,.8,'#1b1f29');B(24,37,-20.9,17.6,10.2,.2,'#33476b',.15);
 /* lemari */
 B(-32,19,-2,6,38,18,'#8a5f42');for(const z of[-6.4,2.4]){B(-28.8,19,z,.4,35,8.4,'#a87550');B(-28.4,19,z+(z<0?3:-3),.4,5,.5,'#d9ab55',.2)}
 /* minibar + pemanas air + brankas */
 B(31,6,2,7,12,10,'#dfe4ea');B(27.3,7,5,.4,6,.6,'#8a93a3');B(31,13.8,0,3,3.6,3,'#c0473c');B(31,13,4.6,1.4,1.8,1.4,'#ffffff');B(31,13,6.6,1.4,1.8,1.4,'#ffffff');
 /* karpet, koper, tanaman */
 B(2,.2,18,34,.2,18,'#c56b5d');B(2,.33,18,29,.1,14,'#e8d3b0');
 B(-27,6,16,6,10,4,'#2f9e9a');B(-27,12,16,3,2,.8,'#242a35');plant(29,17,1.1);
 sign('SELAMAT DATANG',23,21.5,-18,14,10,'#2a74b8','#ffffff');
}
function bath(){
 shell('#d5e6ea','#e8edf0','#c7d8de');
 /* bathtub */
 B(-18,5,-13,27,10,15,'#fbfcfd');B(-18,10.1,-13,23,.3,11,'#8fd0e8',.15);B(-27,14,-20,1,6,1,'#c3ccd6',.1);B(-25.8,16.6,-20,3,1,1,'#c3ccd6',.1);
 [[-22,-10],[-18,-12],[-14,-9],[-11,-13]].forEach(([x,z])=>B(x,11,z,2,1.6,2,'#ffffff',.15));
 /* shower */
 B(-27,33,-21,1,26,1,'#aab3c0');B(-24.5,46,-19.5,6,1,4,'#c3ccd6',.15);for(let i=0;i<4;i++)B(-26+i*1.2,42.5-i%2,-19.5,.2,3,.2,'#8fd0e8',.4);
 /* wastafel + cermin */
 B(9,6,-17,20,12,9,'#8a5f42');B(9,12.6,-17,21,1.2,10,'#f4efe6');B(9,14,-16,9,1.8,6,'#ffffff');B(9,15.6,-20,.8,4,.8,'#c99a45',.2);B(9,17.4,-18.8,.8,.6,3,'#c99a45',.2);
 B(9,31,-21.6,18,22,.6,'#c99a45',.1);B(9,31,-21.2,16,20,.4,'#bfe0ee',.2);for(const x of[-2.5,20.5])B(x,34,-20.5,2,8,2,'#fff0c4',.85);
 [['#d9675a',2],['#5cc877',4.2],['#5aa2f0',16]].forEach(([c,x])=>B(x,15,-15,1.4,3.6,1.4,c));
 /* kloset */
 B(27,8,-19,8,12,4,'#fbfcfd');B(27,3,-13,5,6,6,'#eef1f4');B(27,6.6,-12,8,1.4,10,'#fbfcfd');B(27,14.3,-19,2,.6,1.4,'#c3ccd6');
 /* handuk, keset, tanaman */
 B(25,30,-21,14,.8,1,'#c99a45',.2);B(22,24.5,-20.4,5,11,1,'#ffffff');B(28,25.5,-20.4,5,9,1,'#3d5a8c');
 B(-12,.25,2,14,.4,7,'#3d5a8c');plant(28,8,1.1);
}
window.shot2=function(kind){V=[];SCREEN.w=SCREEN.h=0;SKY=[.9,.86,.8];const km=kind==='kamar';km?room1():bath();
 const p=pose(km?{x:10,z:14,yaw:-.25,k:.75,aRz:2.5,aRx:.2,mouth:'open'}:{x:7,z:4,yaw:-.2,k:.75,aRx:1.05,aRz:.8,thumb:true});
 drawChar(p);render3d({x:0,y:km?23:24,d:(km?70:68)/2/Math.tan(11.57*Math.PI/180),a:-.04,el:km?.36:.22},[0,0,0]);post();return out.toDataURL('image/jpeg',.95)};
let SOLID=0;
function aston(){
 /* lantai + karpet greige, garis emas */
 B(0,-1,-20,62,2,140,'#e4ddd0');B(1,.1,-26,34,.2,96,'#9c8f80');
 for(const x of[-13.5,15.5])B(x,.24,-26,.7,.1,91,'#c9a25c',.12);for(const z of[19.5,-71.5])B(1,.24,z,29.7,.1,.7,'#c9a25c',.12);
 B(1,.22,-26,26,.04,87,'#a89b8b');
 /* kasur di kiri */
 B(-27,12,-33,1.6,22,29,'#4a4f5a');B(-13,3,-33,26,6,26,'#3b2a24');B(-13,8,-33,27,4.4,27,'#fbfbf9');B(-10,10.4,-33,21,.8,27.6,'#ffffff',.06);
 for(let x=-19;x<0;x+=2.4)B(x,10.85,-33,.5,.1,27.6,'#e3e5e8');
 for(const z of[-39.5,-26.5]){B(-23.6,13,z,3.4,6,11,'#ffffff',.08);B(-20.8,11.8,z,2.4,3.6,10,'#f3f3f0')}
 /* nakas, telepon, lampu gantung */
 for(const z of[-14,-52]){B(-24.5,9,z,7,1,9,'#3b2a24');B(-24.5,5,z,7,.8,9,'#3b2a24');
  B(-24,34,z,.25,20,.25,'#1c1c1c');B(-24,24,z,1.8,2,1.8,'#22242a');B(-24,22,z,3,2,3,'#22242a');B(-24,20.6,z,4,1,4,'#22242a');B(-24,20,z,3,.3,3,'#ffe2a6',.9)}
 B(-23,10.2,-14,3.4,1.4,3.6,'#e6c34a');B(-23,11.3,-14,1.2,.8,4,'#caa62f');
 /* kursi + meja bulat dekat jendela */
 for(const x of[-2.2,4.2])for(const z of[-72,-66])B(x,3,z,.8,6,.8,'#2a1d18');
 B(1,6.6,-69,8,1.6,8,'#cdb594');B(1,12,-72.6,8,9,1.2,'#2a1d18');for(const x of[-3,5])B(x,9.6,-69.5,.9,.9,7,'#2a1d18');
 B(10.5,8,-66,7,.8,7,'#3b2a24');B(10.5,4,-66,1,8,1,'#2a1d18');B(10.5,.6,-66,4,.8,4,'#2a1d18');
 /* meja kerja + kursi + bunga */
 B(23.5,11,-58,11,1,20,'#4a2c22');B(27,5.5,-49,4,11,1.6,'#3b221b');B(23.5,5.5,-67,11,11,1,'#3b221b');
 B(23,13,-62,2,3,2,'#e9edf0');B(23,15.4,-62,4,2.4,4,'#b9d65a');B(23,16.8,-62,2.4,1,2.4,'#f4f08a');
 B(16,7,-55,7,1.2,7,'#22242a');B(12.8,13,-55,1,10,7,'#22242a');for(const x of[13,19])for(const z of[-58,-52])B(x,3.3,z,.6,6.6,.6,'#9aa0aa');
 /* TV nempel dinding kanan */
 B(29.6,25,-28,.6,28,34,'#59606c');B(29,25,-27,.8,16,27,'#15171d');B(28.5,25,-27,.2,14.8,25.6,'#26324a',.1);B(28.6,14,-28,1.6,1.2,34,'#cfc8bb');
 /* meja konsol depan kanan */
 B(25,9,-9,9,1.2,22,'#4a2c22');B(25,3,-9,9,.8,22,'#3b221b');for(const z of[-19.5,1.5])B(28,4.5,z,3,9,1,'#3b221b');
}
function walls(){
 /* dinding belakang, jendela, gorden */
 B(0,23,-76,62,46,1,'#f1d9a6',.06);
 B(3,23,-75.3,31,19,.4,'#f4f4f2',.1);B(3,23,-75,29,17,.3,'#bfe3f7',.45);B(3,16.3,-74.7,29,3.6,.2,'#6f9a6a',.15);
 for(const x of[-4.5,10.5])B(x,23,-74.6,.6,17,.3,'#f4f4f2',.1);
 for(const x of[-15,21])for(let i=0;i<4;i++)B(x+i*1.3-2,19,-74+(i%2),1.4,32,1.4,i%2?'#8a4a32':'#a35b3d');
 B(3,35.6,-73.5,44,1.4,3,'#f7efe0',.1);
 /* dinding kiri: panel kayu + kisi */
 B(-28.8,22,-20,1,44,112,'#f1d9a6');B(-28.1,22,-33,.4,44,36,'#d8ad86',.04);
 for(const[a,b]of[[-15,30],[-64,-51]])for(let z=a;z<b;z+=2.2)B(-27.9,22,z,.8,44,1.1,'#b9824f');
 for(let z=-48;z<-18;z+=7)B(-27.8,26,z,.1,36,.2,'#b98c68');
 /* dinding kanan + plafon */
 B(30.6,22,-20,1,44,112,'#f1d9a6',.12);
 B(0,45,-20,62,1,112,'#fbfaf6',.55);for(const x of[-24,26])B(x,43,-20,9,3,112,'#f3dcae',.22);
 for(const x of[-23,25])for(const z of[-60,-38,-16])B(x,41.4,z,2.4,.3,2.4,'#ffffff',1.1);
}
const draw0=gl.drawArrays.bind(gl);
window.shot3=function(person){V=[];SCREEN.w=SCREEN.h=0;SKY=[.9,.87,.8];aston();
 if(person)drawChar(pose({x:10,z:-30,yaw:-.3,k:.72,aRz:2.5,aRx:.2,mouth:'open'}));
 SOLID=V.length/10;walls(); /* dinding tidak membuat bayangan */
 const p0=persp;persp=(f,a,n,far)=>p0(66*Math.PI/180,a,n,far);
 let first=true;gl.drawArrays=(m,a,n)=>{if(first){first=false;n=SOLID}draw0(m,a,n)};
 render3d({x:1,y:17,d:62,a:0,el:.16},[0,0,0]);post();persp=p0;gl.drawArrays=draw0;return out.toDataURL('image/jpeg',.95)};
function rackSide(q,z){ /* rak di sisi lorong, q=-1 kiri, 1 kanan */
 const x=q*22,f=x-q*5;B(x,18,z,10,36,12,'#2b313d');
 for(const e of[-5.6,5.6])B(f-q*.2,18,z+e,.5,35,.8,'#59616f');
 for(let i=0;i<11;i++){const y=3+i*2.9;B(f-q*.15,y,z,.4,2.2,10,i%4==3?'#8f98a6':'#454e5e');
  for(let j=0;j<3;j++)B(f-q*.45,y+.3,z-3.5+j*1.2,.2,.5,.5,(i+j)%7==0?'#f0b445':j==2?'#5fa8f0':'#5fd08a',.8)}
}
function rackFront(x,z){
 B(x,18,z,13,36,8,'#2b313d');for(const e of[-6,6])B(x+e,18,z+4.2,.8,35,.5,'#59616f');
 for(let i=0;i<11;i++){const y=3+i*2.9;B(x,y,z+4.1,10.8,2.2,.4,i%4==3?'#8f98a6':'#454e5e');
  for(let j=0;j<4;j++)B(x-4.2+j*1.2,y+.3,z+4.4,.5,.5,.2,(i+j)%7==0?'#f0b445':j==3?'#5fa8f0':'#5fd08a',.8);
  B(x+2.6,y,z+4.4,4,.35,.15,'#20252f')}
}
function server(){
 B(0,-1,-20,62,2,140,'#cfd4dc');
 for(let x=-24;x<=24;x+=8)B(x,.04,-20,.25,.05,140,'#a3abb8');for(let z=-76;z<30;z+=8)B(0,.04,z,62,.05,.25,'#a3abb8');
 for(const q of[-1,1]){B(q*15.6,.12,-30,.9,.1,88,'#e0b23e',.1);for(const z of[-59,-46,-33,-20])rackSide(q,z)}
 rackFront(-20,-71);rackFront(20,-71);
 /* meja monitoring */
 B(0,11,-69,22,1,9,'#e9edf2');for(const x of[-10,10])B(x,5.4,-69,1,10.8,8,'#59616f');
 B(0,19.5,-71,16,11,.8,'#242a35');B(0,13,-71,1.4,4,1,'#39414f');B(0,11.8,-70.5,6,.6,3,'#39414f');B(-1,11.9,-66.5,9,.6,3,'#2c3340');B(6,12,-66.5,1.6,.8,2.2,'#39414f');
 sign('SERVER HOTEL',0,19.5,-70.5,15,10,'#2a74b8','#ffffff');
 /* APAR + UPS */
 B(12.8,5,-70,2.6,9,2.6,'#c9453c');B(12.8,10.2,-70,1.2,1.4,1.2,'#222831');
 B(-13,6,-70,3.6,12,6,'#39414f');B(-13,9,-66.8,2,1.6,.2,'#5fd08a',.6);
}
function serverWalls(){
 B(0,23,-77,62,46,1,'#dde3ea',.06);B(-30.8,22,-20,1,44,112,'#d3dae3',.06);B(30.8,22,-20,1,44,112,'#d3dae3',.14);
 B(0,45,-20,62,1,112,'#f4f6f8',.55);
 /* AC presisi + pendingin */
 B(0,34,-75.6,18,6,2,'#f4f6f8',.15);for(let i=0;i<4;i++)B(0,32.3+i*1.1,-74.4,15,.3,.2,'#9aa4b2');B(7,36,-74.4,.7,.7,.2,'#5fd08a',.9);
 /* tray kabel + lampu */
 for(const x of[-20,20]){for(const e of[-2.4,2.4])B(x+e,39.5,-30,.5,1,94,'#8f98a6');for(let z=-70;z<14;z+=6)B(x,39.2,z,5,.3,.6,'#8f98a6');
  [['#3f86d8',-1.2],['#e0b23e',0],['#5a6270',1.2]].forEach(([c,e])=>B(x+e,39.8,-30,.7,.7,94,c))}
 for(const z of[-64,-44,-24,-4])B(0,44.2,z,9,.4,6,'#ffffff',1.1);
}
window.shot4=function(person){V=[];SCREEN.w=SCREEN.h=0;SKY=[.86,.89,.93];server();
 if(person)drawChar(pose({x:9,z:-24,yaw:-.3,k:.7,aRx:1.05,aRz:.8,thumb:true}));
 SOLID=V.length/10;serverWalls();
 const p0=persp;persp=(f,a,n,far)=>p0(66*Math.PI/180,a,n,far);
 let first=true;gl.drawArrays=(m,a,n)=>{if(first){first=false;n=SOLID}draw0(m,a,n)};
 render3d({x:0,y:18,d:62,a:0,el:.16},[0,0,0]);post();persp=p0;gl.drawArrays=draw0;return out.toDataURL('image/jpeg',.95)};
function server2(){
 B(0,-1,-20,76,2,140,'#d5dae1');
 for(let x=-32;x<=32;x+=10.7)B(x,.04,-20,.18,.05,140,'#b4bbc6');for(let z=-76;z<30;z+=10)B(0,.04,z,76,.05,.18,'#b4bbc6');
 B(-22,.12,-42,.8,.1,48,'#e0b23e',.1);
 turned(()=>{for(const z of[-51,-38,-25])rackSide(-1.2,z)},-6,0,0);
 const n0=V.length;
 /* meja kerja L di kanan */
 B(17,11,-61,28,1.2,11,'#c9935f');B(27,11,-49,8,1.2,14,'#c9935f');
 for(const[x,z]of[[4,-65],[4,-57],[30,-65],[30,-43],[24,-43]])B(x,5.3,z,1,10.6,1,'#39414f');
 B(19,22,-63,20,13.6,.8,'#242a35');B(19,14,-63.5,1.4,4,1,'#39414f');B(19,11.9,-62,6,.6,3,'#39414f');
 cctv(19,22,-62.5,19,12.6);
 B(18,12,-57.5,10,.6,3,'#2c3340');B(25.5,12.1,-57.5,1.6,.8,2.2,'#39414f');B(5.6,13,-60,2,2.8,2,'#d9675a');
 B(27,5,-62,5,10,8,'#333b4a');B(27,7,-57.8,1,1,.2,'#5fd08a',.8);plant(27.5,-48,.6,11.6);
 /* kursi kerja */
 B(18,7,-50,8,1.4,8,'#27365c');B(18,11.5,-46.6,8,8,1.2,'#27365c');B(18,3.6,-50,1,6,1,'#444b5c');B(18,.8,-50,7,.8,7,'#444b5c');
 /* rak dinding + dokumen */
 B(20,34,-74,24,1,4,'#8a5f42');[['#c56b5d',10],['#5c86b8',12.4],['#d3a955',14.8],['#6f9a72',17.2],['#5c86b8',19.6]].forEach(([c,x])=>B(x,38,-74,2,7,3,c));plant(28,-74,.5,34.5);
 for(let k=n0;k<V.length;k+=10)V[k]+=6;SCREEN.x+=6; /* geser mentok kanan */
}
function serverWalls2(){
 B(0,25,-77,76,50,1,'#e3e8ee',.06);B(-37.8,24,-20,1,48,112,'#d3dae3',.06);B(37.8,24,-20,1,48,112,'#d3dae3',.14);B(0,49,-20,76,1,112,'#f4f6f8',.55);
 /* AC */
 /* pintu akses */
 B(-1,17,-75.8,15,34,1,'#8b96a8');B(-1,23,-75.1,11,13,.3,'#bfe3f7',.3);B(4,15,-74.9,.7,3,.6,'#39414f');B(4,10.5,-74.9,1.6,2.4,.3,'#39414f');B(4,11.1,-74.6,.6,.6,.2,'#5fd08a',.9);
 B(-1,24.5,-74.85,11,2.7,.1,'#27365c');voxText('SERVER IT',-1,24.5,-74.7,.27,'#ffffff');
 B(26.3,45,-75.6,18,5,2,'#f4f6f8',.15);B(26.3,43.6,-74.4,15,.3,.2,'#9aa4b2');
 for(const e of[-2.4,2.4])B(-28+e,40,-36,.5,1,80,'#8f98a6');for(let z=-72;z<4;z+=6)B(-28,39.7,z,5,.3,.6,'#8f98a6');
 [['#3f86d8',-1.2],['#e0b23e',0],['#5a6270',1.2]].forEach(([c,e])=>B(-28+e,40.3,-36,.7,.7,80,c));
 for(const x of[-9,13])for(const z of[-58,-30,-2])B(x,48.2,z,8,.4,7,'#ffffff',1.1);
}
window.shot5=function(person){V=[];SCREEN.w=SCREEN.h=0;SKY=[.86,.89,.93];server2();
 if(person)drawChar(pose({x:9,z:2,yaw:-.35,k:.74,aLx:1.05,aLz:.8,mouth:'smile'}));
 SOLID=V.length/10;serverWalls2();
 const p0=persp;persp=(f,a,n,far)=>p0(66*Math.PI/180,a,n,far);
 let first=true;gl.drawArrays=(m,a,n)=>{if(first){first=false;n=SOLID}draw0(m,a,n)};
 render3d({x:1,y:19,d:65,a:.07,el:.22},[0,0,0]);post();persp=p0;gl.drawArrays=draw0;return out.toDataURL('image/jpeg',.95)};
function netRack(x,z){ /* rak jaringan, pintu terbuka */
 B(x,19,z-3.5,15,38,.8,'#1c212b');for(const e of[-7.2,7.2])B(x+e,19,z,.9,38,8,'#3a4252');B(x,38.2,z,15.3,1,8,'#3a4252');B(x,.6,z,15.3,1.2,8,'#3a4252');
 const unit=(y,h,c)=>B(x,y,z+1,13.2,h,5,c),led=(dx,y,c)=>B(x+dx,y,z+3.6,.5,.5,.2,c,.9);
 /* router + antena */
 unit(34,2.6,'#eef1f6');for(const e of[-5,-1.6,1.8,5.2])B(x+e,36.6,z+1,.4,2.8,.4,'#22242a');for(let i=0;i<5;i++)led(-4+i*1.2,34,'#5fd08a');
 /* patch panel + 2 switch + kabel */
 for(const[y,c]of[[29.6,'#4a5262'],[24.6,'#3f6ea8'],[19.6,'#3f6ea8']]){unit(y,2.8,c);
  for(let i=0;i<10;i++){B(x-5.4+i*1.2,y-.3,z+3.55,.85,1,.15,'#10131a');led(-5.4+i*1.2,y+.8,i%4==2?'#f0b445':'#5fd08a')}}
 for(let i=0;i<8;i++){const c=['#f0b445','#3f86d8','#e0605a','#5cc877'][i%4];B(x-5.4+i*1.5,26.8,z+4,.4,5,.4,c,.2)}
 /* NVR */
 unit(13,5,'#22272f');for(let i=0;i<4;i++){B(x-4.6+i*2.6,12.6,z+3.6,2.2,3,.2,'#596376');led(-4.6+i*2.6,14.6,'#5fa8f0')}led(5.8,13,'#e0605a');
 /* UPS */
 unit(5,6,'#39414f');B(x-2,5.6,z+3.6,4,2,.2,'#5fd08a',.6);led(3,5.6,'#5fd08a');
}
const server2a=server2,serverWalls2a=serverWalls2;
function turned(fn,x,z,a){const n0=V.length;fn();const c=Math.cos(a),n=Math.sin(a);
 for(let i=n0;i<V.length;i+=10){const[px,pz,nx,nz]=[V[i],V[i+2],V[i+3],V[i+5]];V[i]=c*px+n*pz+x;V[i+2]=-n*px+c*pz+z;V[i+3]=c*nx+n*nz;V[i+5]=-n*nx+c*nz}}
server2=()=>{server2a();turned(()=>netRack(0,0),-16.5,-68,.12)};
function voxText(txt,cx,cy,z,px,col){ /* huruf voxel 3x5 */
 const F={' ':'000000000000000',S:'111100111001111',E:'111100111100111',R:'110101110101101',V:'101101101101010',I:'111010010010111',T:'111010010010010'};
 let x=cx-(txt.length*4-1)*px/2+px/2;
 for(const ch of txt){[...F[ch]].forEach((v,i)=>{if(v==='1')B(x+(i%3)*px,cy+(2-Math.floor(i/3))*px,z,px*1.02,px*1.02,.2,col,.15)});x+=4*px}
}
let FEEDS=null;
function corridor(x,y){const w=540,h=400,q=(c,p)=>{s.fillStyle=c;s.beginPath();p.forEach(([a,b],i)=>s[i?'lineTo':'moveTo'](x+a,y+b));s.fill()};
 q('#e9dcc8',[[0,0],[w,0],[w,h],[0,h]]);q('#f6f4ef',[[0,0],[w,0],[340,120],[200,120]]);q('#a9474a',[[200,270],[340,270],[470,h],[70,h]]);
 q('#d8c7ab',[[200,120],[340,120],[340,270],[200,270]]);q('#8a6248',[[245,160],[295,160],[295,270],[245,270]]);
 for(const[a,b]of[[40,110],[130,170]])for(const m of[0,1]){const X=v=>m?w-v:v;q('#8a5f42',[[X(a),90+a*.35],[X(b),90+b*.35],[X(b),h-b*.65],[X(a),h-a*.65]])}}
function cctv(cx,cy,z,qw,qh){Object.assign(SCREEN,{x:cx,y:cy,z,w:qw,h:qh});s.fillStyle='#0d1018';s.fillRect(0,0,1080,800);
 if(window.LAYAR){window.LAYAR(s);return} /* visual sesuai naskah */
 ['PINTU MASUK','LOBI','KORIDOR','SERVER'].forEach((n,i)=>{const x=(i%2)*540,y=Math.floor(i/2)*400;
  if(FEEDS){if(i===2)corridor(x,y);else{const k=i===3?2:i;s.drawImage(FEEDS[k],0,[700,720,440][k],1080,800,x,y,540,400)}}
  rr(s,x+10,y+10,n.length*34+90,66,10,'rgba(0,0,0,.65)');rr(s,x+28,y+31,24,24,12,'#ff4d4d');tx(s,n,x+66,y+45,46,'#fff','left')});
 s.fillStyle='#0d1018';s.fillRect(535,0,10,800);s.fillRect(0,395,1080,10)}
const grab=()=>{const c=document.createElement('canvas');c.width=1080;c.height=1920;c.getContext('2d').drawImage(out,0,0);return c};
const shot5a=window.shot5;
window.shot5=person=>{if(!FEEDS){const f=[];SKY=[.66,.8,.93];shot('luar');f.push(grab());shot('lobi');f.push(grab());shot5a(false);f.push(grab());FEEDS=f}return shot5a(person)};
function rr(c,x,y,w,h,r,f){c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function tx(c,t,x,y,size,col='#fff',al='center',wt='bold'){c.font=`${wt} ${size}px ${FONT}`;c.textAlign=al;c.textBaseline='middle';c.fillStyle=col;c.fillText(t,x,y)}
function wheel(x){ const ring=(n,len,h,t,c,off=0)=>{for(let i=0;i<n;i++)box(mul(T(x,5.6,0),RZ(off+i*Math.PI/n)),0,0,0,len,h,t,c)};
 ring(6,11.2,3.1,3.2,'#17181b');ring(6,7.8,2.1,3.5,'#9a7740');ring(6,6,1.6,3.7,'#232428');ring(3,7,.8,4,'#9a7740',.3);ring(4,2.4,1,4.3,'#c3c7cd')}
function motor(){const K='#2a2c33',D='#17181b',M='#3a3d46',tilt=(x,y,a,w,h,d,c,z=0,e=0)=>box(mul(T(x,y,z),RZ(a)),0,0,0,w,h,d,c,e);
 wheel(-12.5);wheel(13);
 B(0,6,0,13,2.4,7,D);B(1,7.5,0,10,.8,7.4,M);                                  /* dek */
 tilt(-9,11,.14,15,5.6,7,K);tilt(-10,9.6,.3,11,2,7.4,D);tilt(-15.5,13.6,.35,6,3,5,K);tilt(-18.3,14.2,.35,1,2,3.6,'#d8433c',0,.5);
 tilt(-7,15,.06,13,2,5.6,D);tilt(-12.5,16.2,.2,4,1.6,5,D);tilt(-16,17,.3,6,.8,7,M);  /* jok + behel */
 tilt(9.5,13,-.3,5,14,7.6,K);tilt(11.6,15,-.3,2.4,9,8.2,K);tilt(7.8,10,-.3,2,9,7.8,M);
 tilt(13.3,16.6,-.55,1.2,2,6.4,'#eef4ff',0,.7);tilt(13.6,14.6,-.3,1,1.4,3,M);
 tilt(13.6,12,.2,8,2,4.6,K);tilt(10,19.5,-.3,3.4,4,5.4,K);                     /* spakbor + kepala */
 for(const q of[-2.3,2.3])tilt(11.5,11,.36,1.4,11,1,'#8d939e',q);
 B(8.6,21.4,0,2,1.4,13,D);for(const q of[-1,1]){B(8.6,21.4,q*6.8,2.2,1.8,2.6,'#0f1012');tilt(9.4,23.6,-.35,.6,4,.6,D,q*5.2);tilt(10,26,-.15,1.2,2.6,3.6,D,q*6)}
 tilt(-12,7.6,.2,13,3.2,2.2,M,3.6);tilt(-16,8.6,.2,7,4,2.6,D,3.8);tilt(-5,6.4,0,8,3,1,D,3.8);  /* knalpot */
}
function place(fn,x,y,z,a,k){const n0=V.length;fn();const c=Math.cos(a),n=Math.sin(a);
 for(let i=n0;i<V.length;i+=10){const px=V[i]*k,pz=V[i+2]*k,nx=V[i+3],nz=V[i+5];V[i]=c*px+n*pz+x;V[i+1]=V[i+1]*k+y;V[i+2]=-n*px+c*pz+z;V[i+3]=c*nx+n*nz;V[i+5]=-n*nx+c*nz}}
function rider(){motor();const x=-5,b=5.2;
 drawChar(pose({x,yaw:Math.PI/2,bob:b,lL:1.08,lR:1.08,aLx:1.15,aRx:1.15,aLz:-.02,aRz:-.02,mouth:'smile'}));
 const H='#24262d';B(x,b+33,0,9.6,3.2,9.6,H);B(x-4.4,b+29,0,1.6,7,9.6,H);for(const q of[-4.7,4.7])B(x-1.4,b+28.6,q,6,6.2,1,H);B(x+4.6,b+31.6,0,1,1,9,'#9a7740')}
function road(){exterior();
 B(0,.4,38,300,.2,40,'#5b606b');for(let x=-84;x<=84;x+=12)B(x,.5,38,6,.1,.9,'#f3efdf');for(const z of[19,57])B(0,.5,z,300,.1,.7,'#e0b23e');
 B(0,.8,17.5,300,1.6,1.6,'#d9d6cf');
 for(const x of[-30,28]){B(x,13,16,.8,26,.8,'#59616f');B(x,26,18.5,.8,.8,6,'#59616f');B(x,25.4,21,2.4,1,2.4,'#ffe9a8',.6)}
 for(const[x,z,c]of[[-27,27,'#c9453c'],[31,28,'#3f86d8']]){B(x,3.8,z,15,4,7,c);B(x-1,7.4,z,8,3.6,6.6,c);B(x-1,7.6,z+3.4,6.8,2.4,.2,'#bfe3f7',.2);for(const e of[-5,5])B(x+e,2,z+3.4,3.4,3.4,1,'#17181b')}
}
window.shot6=function(kind){V=[];SCREEN.w=SCREEN.h=0;SKY=[.66,.8,.93];road();
 if(kind==='jalan')place(rider,0,.4,39,-.22,.64);
 else{place(motor,-5.5,.4,39,-.22,.64);drawChar(pose({x:14.5,z:43,yaw:-.45,k:.64,aRx:1.05,aRz:.8,thumb:true}))}
 for(let i=2;i<V.length;i+=10)V[i]-=39;SCREEN.z-=39;
 render3d({x:kind==='jalan'?0:1,y:21,d:44/2/Math.tan(11.57*Math.PI/180),a:-.05,el:.17},[0,0,0]);post();return out.toDataURL('image/jpeg',.95)};
/* bodi motor dari siluet samping (ekstrusi) */
function prism(pts,z,w,col,e=0){const c=rgb(col),tri=(a,b,d,n)=>{for(const p of[a,b,d])V.push(...p,...n,...c,e)};
 let area=0;pts.forEach(([x,y],i)=>{const[u,v]=pts[(i+1)%pts.length];area+=x*v-u*y});const P=area<0?[...pts].reverse():pts;
 const cr=(a,b,d)=>(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]),id=P.map((_,i)=>i);let guard=0;
 while(id.length>2&&guard++<500)for(let i=0;i<id.length;i++){const a=P[id[(i+id.length-1)%id.length]],b=P[id[i]],d=P[id[(i+1)%id.length]];
  if(cr(a,b,d)<=0||id.some(j=>{const q=P[j];return q!==a&&q!==b&&q!==d&&cr(a,b,q)>=0&&cr(b,d,q)>=0&&cr(d,a,q)>=0}))continue;
  for(const s of[1,-1]){const Z=z+s*w/2;tri([...a,Z],[...(s>0?b:d),Z],[...(s>0?d:b),Z],[0,0,s])}id.splice(i,1);break}
 P.forEach(([x,y],i)=>{const[u,v]=P[(i+1)%P.length],l=Math.hypot(u-x,v-y),n=[(v-y)/l,(x-u)/l,0],A=z-w/2,B_=z+w/2;
  tri([x,y,B_],[x,y,A],[u,v,A],n);tri([x,y,B_],[u,v,A],[u,v,B_],n)})}
motor=function(){const BODY='#383b46',MID='#4b4f5c',DARK='#1c1d22',SEAT='#111216',SILVER='#aab0bb';
 wheel(-12.5);wheel(13);
 prism([[-14,7.4],[-12,4.6],[-3,4.4],[-2,8.6],[-10,9]],0,4.6,DARK);                                  /* mesin */
 prism([[-4,8.8],[9,8.6],[8,5],[-3,5]],0,7,DARK);                                                     /* dek */
 prism([[-19.5,16.4],[-14,16.2],[-4,14],[2,12.6],[1,8.4],[-6,8.6],[-10,11.6],[-15,13.2]],0,6.6,BODY);  /* bodi belakang */
 prism([[-16,14.4],[-5,12.4],[0,9.6],[-6,10],[-10,12.4]],0,6.9,MID);
 prism([[-15,16],[-10,17.4],[-6,15.8],[0,15.6],[2.4,12.8],[-4,13.8]],0,5.2,SEAT);                      /* jok */
 prism([[5.5,8.4],[9,8.2],[13.5,12.6],[17,17],[13,20.6],[10,22],[8.4,19]],0,7,BODY);                   /* tameng depan */
 prism([[8,10.6],[10,10],[15.4,16.2],[12,17.4]],0,7.4,MID);
 prism([[13.6,18],[17.2,16.9],[16,19],[13,20.8]],0,5,'#f2f6ff',.75);                                  /* lampu depan */
 prism([[7.4,10],[10,12.2],[14,12.8],[18,10.8],[19.4,8.6],[17,9.6],[14,11],[10.4,10.4]],0,4.8,BODY);  /* spakbor depan */
 for(const q of[-2.5,2.5]){prism([[12.3,5.4],[13.7,5.8],[11.6,13],[10.2,12.6]],q,1,SILVER)}
 prism([[8.6,19],[11,20],[8,23.4],[5.8,22.6]],0,3.6,DARK);                                            /* setang */
 B(6.6,23,0,1.4,1.3,12,DARK);for(const q of[-1,1]){B(6.6,23,q*6.4,2,1.8,2.4,SEAT);
  const dx=q<0?-3.4:.4;prism([[7,23],[7.5,23],[8.6+dx,27],[8.1+dx,27.1]],q*5,.4,SILVER);
  prism([[6.9+dx,27.6],[7.8+dx,26.6],[10+dx,27],[10.4+dx,28.4],[9.2+dx,29.2],[7.4+dx,28.9]],q*6,1.2,DARK)}
 prism([[-19.5,16.4],[-17.6,11],[-16,11.6],[-15,13.4]],0,3,DARK);B(-19.2,15.8,0,1,1.4,3.2,'#e5463c',.55);
 for(const q of[-2.9,2.9])prism([[-20,17],[-12,17.4],[-12,18.2],[-19,18.2]],q,.7,MID);                /* behel */
 prism([[-18.4,9.6],[-17,7],[-8.4,5.8],[-7.6,8.6],[-16.6,11.6]],4.4,2.6,'#565a66');                    /* knalpot */
 prism([[-15.4,9.8],[-10,8.4],[-9.8,9.2],[-15.2,10.8]],5.8,.3,SILVER);
};
~~~

### FILE: hotel.html

~~~html
<!doctype html><meta charset="utf-8"><body style="margin:0"><script src="engine.js"></script><script src="hotel.js"></script></body>
~~~

### FILE: hotel_stills.js

~~~js
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+__dirname+'/hotel.html');
for(const[n,c]of[['kamar',true],['kamar_kosong',false]])fs.writeFileSync(`hotel_${n}.jpg`,Buffer.from((await p.evaluate(v=>shot3(v),c)).split(',')[1],'base64'));for(const[n,c]of[['server',true],['server_kosong',false]])fs.writeFileSync(`hotel_${n}.jpg`,Buffer.from((await p.evaluate(v=>shot5(v),c)).split(',')[1],'base64'));for(const[n,k]of[['motor_jalan','jalan'],['motor_parkir','parkir']])fs.writeFileSync(`hotel_${n}.jpg`,Buffer.from((await p.evaluate(v=>shot6(v),k)).split(',')[1],'base64'));await b.close()})();
~~~

### FILE: sfx.py

~~~py
# Pembuat efek suara latar. Edit hanya bagian EDIT. Waktu = detik lokal tiap scene.
import numpy as np,wave,os
# ---------- EDIT per video ----------
DUR=[8,10]                                  # durasi tiap scene
AMB=['lobby','server']                      # suasana tiap scene: lobby, server, jalan, sunyi
WALK={0:[(0,19,8),(2,-1,8)]}                # scene: [(detik,x,z)], samakan dengan jalur jalan karakter
TYPING=[(1,3,6)]                            # (scene, mulai, selesai)
EVENTS=[(0,3,'bel'),(1,1,'error'),(1,5,'klik'),(1,6,'cek'),(1,8,'sukses')]  # (scene, detik, nama)
VOICE='voice.wav'                           # rekaman pembicara yang sudah disusun sepanjang video (48 kHz mono 16-bit); boleh tidak ada
# ------------------------------------
R=48000;S=[sum(DUR[:i]) for i in range(len(DUR))];x=np.zeros(round(sum(DUR)*R));rng=np.random.default_rng(7)
def add(t,y,v=1.0):
    a=int(t*R);n=min(len(y),len(x)-a)
    if n>0:x[a:a+n]+=y[:n]*v
tt=lambda d:np.arange(int(d*R))/R
lp=lambda y,n:np.convolve(y,np.ones(n)/n,'same')
noise=lambda d:rng.uniform(-1,1,int(d*R))
def tone(f,d,dec=8):
    t=tt(d);return np.sin(2*np.pi*f*t)*np.exp(-dec*t)*np.minimum(1,t/.004)
def step():
    t=tt(.13);return (lp(noise(.13),40)*2.2+np.sin(2*np.pi*95*t))*np.exp(-38*t)
def key():
    n=noise(.035);return (n-lp(n,8))*np.exp(-150*tt(.035))
def fade(y):
    n=min(int(.6*R),len(y)//2);e=np.ones(len(y));e[:n]=np.linspace(0,1,n);e[-n:]=np.linspace(1,0,n);return y*e
def ambience(kind,a,d):
    t=tt(d)
    if kind=='lobby':add(a,fade(lp(noise(d),60)*.035+sum(np.sin(2*np.pi*f*t) for f in (220,277.2,329.6))*.004))
    if kind=='server':add(a,fade(lp(noise(d),14)*.055+np.sin(2*np.pi*100*t)*.016+np.sin(2*np.pi*200*t)*.007))
    if kind=='jalan':add(a,fade(lp(noise(d),90)*.12*(1+.4*np.sin(2*np.pi*.23*t))))
def notes(t,F,gap,d,dec,v):
    for i,f in enumerate(F):add(t+i*gap,tone(f,d,dec),v)
SFX={'bel':lambda t:(add(t,tone(1568,.9,5),.14),add(t,tone(2637,.7,7),.07)),
 'error':lambda t:notes(t,(330,247),.2,.3,6,.22),
 'klik':lambda t:(add(t,key(),.45),add(t+.07,key(),.3)),
 'cek':lambda t:add(t,tone(1320,.25,14),.12),
 'sukses':lambda t:notes(t,(523.3,659.3,784,1046.5),.11,.8,5,.16),
 'transisi':lambda t:add(t-.15,lp(noise(.45),24)*np.sin(np.pi*tt(.45)/.45)**2,.16)}
for i,d in enumerate(DUR):
    ambience(AMB[i],S[i],d)
    if i:SFX['transisi'](S[i])
for i,P in WALK.items():
    done=0
    for (a,x0,z0),(b,x1,z1) in zip(P,P[1:]):
        d=np.hypot(x1-x0,z1-z0)
        if d<.1:continue
        k=0
        while True:
            q=(np.pi/2+k*np.pi)/.42-done;k+=1   # .42 = irama kaki pada animasi jalan
            if q>d:break
            if q>=0:add(S[i]+a+(b-a)*q/d,step(),.3)
        done+=d
for i,a,b in TYPING:
    t=a
    while t<b:add(S[i]+t,key(),.14*rng.uniform(.6,1));t+=rng.uniform(.08,.17)
for i,t,n in EVENTS:SFX[n](S[i]+t)
out=x
if os.path.exists(VOICE):   # efek dikecilkan saat pembicara bicara
    w=wave.open(VOICE);assert w.getframerate()==R and w.getnchannels()==1 and w.getsampwidth()==2
    v=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32767;v=np.pad(v,(0,max(0,len(x)-len(v))))[:len(x)]
    env=np.convolve(np.abs(v),np.ones(R//5)/(R//5),'same');out=v+x*(1-.55*np.clip(env/.03,0,1))*.8
w=wave.open('mix.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(R);w.writeframes((np.clip(out,-.98,.98)*32767).astype(np.int16).tobytes());w.close()
~~~
