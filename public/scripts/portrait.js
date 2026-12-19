(() => {
  const photo = document.querySelector(".portrait img");
  const canvas = document.createElement("canvas");
  canvas.width = 1448;
  canvas.height = 1150;
  canvas.setAttribute("aria-hidden", "true");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  // Follow the beard contour where the chin meets the neck.
  const face = new Path2D("M350 -5 H865 V414 L779 430 L730 458 C681 480 598 451 563 413 L547 385 C520 403 482 381 469 346 L350 340 Z");
  const eyes = [
    [615.5,276,22.1,22.7,"M568 290 C562 243 648 230 652 283 Q653 294 639 296 Q570 306 568 290Z"],
    [721.8,262.5,20.2,21.8,"M704 268 C700 226 765 218 767 268 Q769 282 730 284 Q704 287 704 268Z"]
  ];
  const base = document.createElement("canvas");
  base.width=1448;
  base.height=1086;
  function prepareBody() {
    const b=base.getContext("2d");
    b.drawImage(photo,0,0);
    b.save();
    b.globalCompositeOperation="destination-out";
    b.lineWidth=6;
    b.lineJoin="round"; b.stroke(face);
    b.fill(face);
    b.globalCompositeOperation="source-over";

    b.fillStyle="#302321";
    b.fill(new Path2D("M459 347 Q513 334 560 364 L569 424 H475Z"));
    const skin=b.createLinearGradient(560,420,730,420);
    skin.addColorStop(0,"#ffb85b");
    skin.addColorStop(.12,"#c96533");
    skin.addColorStop(.75,"#9c4021");
    skin.addColorStop(1,"#e88555");
    b.fillStyle=skin;
    b.fill(new Path2D("M555 380 L566 424 Q649 496 728 465 V385Z"));
    b.restore();
  }
  function drawEye([x,y,rx,ry,path],dx,dy) {
    ctx.save();
    ctx.clip(new Path2D(path));
    const white=ctx.createRadialGradient(x,y,6,x,y,44);
    white.addColorStop(0,"#fff9ed");
    white.addColorStop(1,"#ebc3aa");
    ctx.fillStyle=white;
    ctx.fillRect(x-55,y-35,110,70);
    ctx.translate(dx,dy);
    ctx.beginPath();
    ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
    ctx.clip();
    ctx.drawImage(photo,x-25,y-25,50,50,x-25,y-25,50,50);
    ctx.restore();
  }
  let tx=0,ty=0,hx=0,hy=0,ex=0,ey=0,frame=0,last=0,ready=false;
  let paused = false;
  function render(now) {
    frame=0;
    const dt=Math.min(50,now-last);
    last=now;
    const follow=(value,target,delay)=>target+(value-target)*Math.exp(-dt/delay);
    ex=follow(ex,tx,55); ey=follow(ey,ty,55);
    hx=follow(hx,tx,180); hy=follow(hy,ty,180);
    ctx.clearRect(0,0,1448,1150);
    ctx.save();
    ctx.translate(0,64);
    ctx.drawImage(base,0,0);
    ctx.translate(650+hx*6,430+hy*10);
    ctx.rotate(hx*.069);
    ctx.translate(-650,-430);
    ctx.clip(face);
    ctx.drawImage(photo,350,0,520,480,350,0,520,480);
    for(const eye of eyes) drawEye(eye,ex*13,ey*7);
    ctx.restore();
    if(Math.abs(tx-hx)+Math.abs(ty-hy)>.0003) wake();
  }
  function wake(){
    if(ready && !frame && !paused) frame=requestAnimationFrame(render);
  }
  function aim(event){
    if (!ready || paused) return;
    const box=canvas.getBoundingClientRect();
    if (!box.width || box.bottom < 0) return;
    const x=(event.clientX-box.left)/box.width-.46;
    const y=(event.clientY-box.top)/box.height-.29;
    const distance=Math.hypot(x,y,.17);
    tx=x/distance; ty=y/distance;
    wake();
  }
  function center(){ tx=ty=0; wake(); }
  window.addEventListener("pointermove",aim);
  canvas.addEventListener("pointerdown",aim);
  document.documentElement.addEventListener("pointerleave",center);
  window.addEventListener("blur",center);

  function syncMotion() {
    paused = reduced.matches || document.body.classList.contains("paused");
    if (paused) {
      cancelAnimationFrame(frame);
      frame = tx = ty = hx = hy = ex = ey = 0;
      canvas.remove();
      photo.style.opacity = "";
    } else if (ready) {
      photo.after(canvas);
      render(performance.now());
      photo.style.opacity = "0";
    }
  }
  function init() {
    prepareBody();
    ready = true;
    syncMotion();
  }
  document.querySelector("#motion").addEventListener("click", syncMotion);
  reduced.addEventListener("change", syncMotion);
  window.addEventListener("pointercancel", center);
  window.addEventListener("pointerup", event => {
    if (event.pointerType === "touch") center();
  });
  if (photo.complete && photo.naturalWidth) init();
  else photo.addEventListener("load", init, {once:true});
})();
