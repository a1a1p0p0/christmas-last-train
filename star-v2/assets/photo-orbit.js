// star-v2: couple-photo orbit grafted under the spruce.
// Swipe rotates with inertia, tap a photo to fly it to camera + date/memory card,
// tap blank space to return. Overlay #photo-touch captures input only in photo mode.
export function createPhotoOrbit(T, stage, camera) {
  const cfg = globalThis.CARD_CONFIG || {};
  const data = (cfg.photos || []).filter(p => p && p.src).slice(0, 6);
  const group = new T.Group(); group.visible = false; stage.add(group);
  const pearl = new T.MeshPhysicalMaterial({color:0xf7e8e2,roughness:.24,metalness:.08,clearcoat:.75,clearcoatRoughness:.16,iridescence:.22,iridescenceIOR:1.28});
  const gold = new T.MeshPhysicalMaterial({color:0xd9b77a,metalness:.82,roughness:.22,clearcoat:.35,emissive:0x2a1c05});
  const loader = new T.TextureLoader();
  const W=.74,H=.99;
  const photos = data.map((p,i,arr)=>{
    const g=new T.Group();
    const frame=new T.Mesh(new T.BoxGeometry(W+.09,H+.09,.045),pearl); g.add(frame);
    const trim=new T.Mesh(new T.BoxGeometry(W+.035,H+.035,.052),gold); trim.position.z=.004; g.add(trim);
    const tex=loader.load(p.src); tex.colorSpace=T.SRGBColorSpace; tex.anisotropy=4;
    const mat=new T.MeshBasicMaterial({map:tex});
    const img=new T.Mesh(new T.PlaneGeometry(W,H),mat); img.position.z=.033; img.userData.photoIndex=i; g.add(img);
    const back=new T.Mesh(new T.PlaneGeometry(W,H),mat); back.position.z=-.033; back.rotation.y=Math.PI; g.add(back);
    const bead=new T.SphereGeometry(.016,10,10);
    const pts=[[-W/2-.045,H/2+.045],[W/2+.045,H/2+.045],[-W/2-.045,-H/2-.045],[W/2+.045,-H/2-.045],[0,H/2+.045],[0,-H/2-.045]];
    const beads=new T.InstancedMesh(bead,pearl,pts.length); const m=new T.Matrix4();
    pts.forEach(([x,y],j)=>{m.setPosition(x,y,.028);beads.setMatrixAt(j,m);});
    g.add(beads);
    g.userData={img,data:p,angle:i/Math.max(1,arr.length)*Math.PI*2,
      radius:1.85+(i%2)*.30,y:1.55+(i%3)*.55,phase:i*1.7};
    group.add(g); return g;
  });
  let angle=.6, velocity=.0016, focused=-1, focusK=0, appear=0;
  const card=document.querySelector('#photo-card');
  function setFocus(i){
    focused=i;
    if(i>=0&&card){const d=photos[i].userData.data;
      card.innerHTML='';
      const b=document.createElement('b'); b.textContent=d.date||'';
      const s=document.createElement('span'); s.textContent=d.text||'';
      card.append(b,s); card.classList.add('show');
    }else if(card)card.classList.remove('show');
  }
  const touch=document.querySelector('#photo-touch');
  let downX=null,moved=0,lastX=0;
  touch?.addEventListener('pointerdown',e=>{downX=lastX=e.clientX;moved=0;touch.setPointerCapture(e.pointerId);});
  touch?.addEventListener('pointermove',e=>{
    if(downX===null)return;
    const dx=e.clientX-lastX; lastX=e.clientX; moved+=Math.abs(dx);
    if(focused<0){angle+=dx*.006;velocity=dx*.00045;}
  });
  touch?.addEventListener('pointerup',e=>{
    if(downX!==null&&moved<8){
      const ndc=new T.Vector2(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1);
      const ray=new T.Raycaster(); ray.setFromCamera(ndc,camera);
      const hits=ray.intersectObjects(photos.map(p=>p.userData.img),false);
      setFocus(hits.length?hits[0].object.userData.photoIndex:-1);
    }
    downX=null;
  });
  touch?.addEventListener('pointercancel',()=>{downX=null;});
  const v=new T.Vector3(),look=new T.Vector3(),base=new T.Vector3(0,.55,.9);
  function update(time,dt,active){
    appear=T.MathUtils.clamp(appear+(active?dt/1.6:-dt/1.2),0,1);
    group.visible=appear>0&&photos.length>0;
    if(!group.visible){if(focused>=0)setFocus(-1);return;}
    if(focused<0){angle+=velocity;velocity+=(.0016-velocity)*.012;}
    focusK+=((focused>=0?1:0)-focusK)*Math.min(1,dt*3.4);
    photos.forEach((g,i)=>{
      const u=g.userData,a=u.angle+angle;
      const fly=T.MathUtils.clamp(appear*1.35-i*.06,0,1);
      const ease=1-Math.pow(1-fly,3);
      v.set(Math.sin(a)*u.radius,u.y+Math.sin(time*.8+u.phase)*.06,Math.cos(a)*u.radius-.2);
      v.lerpVectors(base,v,ease);
      if(i===focused&&focusK>.01){
        camera.getWorldDirection(look);
        const target=camera.position.clone().add(look.multiplyScalar(4.3));
        target.y-=0.15;
        v.lerp(target,focusK);
      }
      g.position.copy(v);
      g.lookAt(camera.position.x,v.y,camera.position.z);
      g.scale.setScalar(Math.max(.001,ease*(i===focused?1+focusK*.38:1)));
    });
  }
  return {update,get count(){return photos.length;}};
}
