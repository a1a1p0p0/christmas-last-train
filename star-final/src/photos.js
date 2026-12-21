// 情侣照片环绕轨道（本项目新增）：树点亮后照片从树下飞出，多层轨道环绕，
// 左右滑动带动轨道旋转（惯性），点击照片飞向镜头并显示日期/回忆，点空白返回。
import * as THREE from "three";
import { roundedBox } from "./lib.js";

export function createPhotoOrbit(scene, camera, canvas, cfg) {
  const group = new THREE.Group(); scene.add(group);
  const loader = new THREE.TextureLoader();
  const pearl = new THREE.MeshPhysicalMaterial({ color: 0xf7e8e2, roughness: .24, metalness: .08, iridescence: .22, iridescenceIOR: 1.28, clearcoat: .75, clearcoatRoughness: .16 });
  const gold = new THREE.MeshPhysicalMaterial({ color: 0xd9b77a, metalness: .82, roughness: .22, clearcoat: .35, emissive: 0x2a1c05 });
  const photos = (cfg.photos || []).slice(0, 6).map((p, i, arr) => {
    const g = new THREE.Group();
    const W = 1.18, H = 1.56;
    const frame = new THREE.Mesh(roundedBox(W + .1, H + .1, .05, .015, { rc: .01 }), pearl); g.add(frame);
    const trim = new THREE.Mesh(roundedBox(W + .04, H + .04, .058, .012, { rc: .008 }), gold); trim.position.z = .004; g.add(trim);
    const tex = loader.load(p.src); tex.colorSpace = THREE.SRGBColorSpace;
    const imgMat = new THREE.MeshBasicMaterial({ map: tex });
    const img = new THREE.Mesh(new THREE.PlaneGeometry(W, H), imgMat); img.position.z = .036; img.userData.photoIndex = i; g.add(img);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(W, H), imgMat); back.position.z = -.036; back.rotation.y = Math.PI; g.add(back);
    // 珍珠串边
    const beadGeo = new THREE.SphereGeometry(.017, 10, 10);
    const pts = [[-W/2-.05,H/2+.05],[W/2+.05,H/2+.05],[-W/2-.05,-H/2-.05],[W/2+.05,-H/2-.05],[0,H/2+.05],[0,-H/2-.05],[-W/2-.05,0],[W/2+.05,0]]; // Astra: 只点缀四角与中点，不排满
    const beads = new THREE.InstancedMesh(beadGeo, pearl, pts.length);
    const m = new THREE.Matrix4();
    pts.forEach(([x, y], j) => { m.setPosition(x, y, .03); beads.setMatrixAt(j, m); });
    g.add(beads);
    g.userData = { img, data: p, angle: i / arr.length * Math.PI * 2, radius: 2.42 + (i % 2) * .38, y: 1.75 + (i % 3) * .62, phase: i * 1.7 };
    group.add(g); return g;
  });

  let orbitAngle = .5, velocity = .0016, focused = -1, focusK = 0, appearAt = 19.2, heartK = 0, heartTarget = 0;
  const card = document.querySelector("#photoCard");
  function setFocus(i) {
    focused = i;
    if (i >= 0 && card) {
      const d = photos[i].userData.data;
      card.innerHTML = `<b>${d.date || ""}</b><span>${d.text || ""}</span>`;
      card.classList.add("show");
    } else if (card) card.classList.remove("show");
  }
  let downX = null, moved = 0, lastX = 0;
  canvas.addEventListener("pointerdown", e => { downX = lastX = e.clientX; moved = 0; });
  canvas.addEventListener("pointermove", e => {
    if (downX === null) return;
    const dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx);
    if (focused < 0) { orbitAngle += dx * .005; velocity = dx * .00035; }
  });
  canvas.addEventListener("pointerup", e => {
    if (downX !== null && moved < 8) {
      const ndc = new THREE.Vector2(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
      const ray = new THREE.Raycaster(); ray.setFromCamera(ndc, camera);
      const hits = ray.intersectObjects(photos.map(p => p.userData.img), false);
      setFocus(hits.length ? hits[0].object.userData.photoIndex : -1);
    }
    downX = null;
  });

  const v = new THREE.Vector3(), look = new THREE.Vector3();
  function update(T, dt) {
    const appear = THREE.MathUtils.clamp((T - appearAt) / 2.2, 0, 1);
    heartK += (heartTarget - heartK) * Math.min(1, dt * 1.4);
    group.visible = appear > 0;
    if (!group.visible) return;
    if (focused < 0) { orbitAngle += velocity; velocity += (.0016 - velocity) * .01; }
    focusK += ((focused >= 0 ? 1 : 0) - focusK) * Math.min(1, dt * 3.2);
    photos.forEach((g, i) => {
      const u = g.userData, a = u.angle + orbitAngle;
      const fly = THREE.MathUtils.clamp(appear * 1.4 - i * .07, 0, 1);
      const ease = 1 - Math.pow(1 - fly, 3);
      v.set(Math.sin(a) * u.radius, u.y + Math.sin(T * .8 + u.phase) * .07, Math.cos(a) * u.radius - .25);
      if (heartK > .01) { // 心形聚拢：照片沿心形曲线环绕树身
        const hu = i / photos.length * Math.PI * 2 + T * .05;
        const hx = 16 * Math.pow(Math.sin(hu), 3) * .17;
        const hy = (13 * Math.cos(hu) - 5 * Math.cos(2*hu) - 2 * Math.cos(3*hu) - Math.cos(4*hu)) * .17 + 3.4;
        v.lerp(new THREE.Vector3(hx, hy, 1.15 + Math.sin(hu) * .35), heartK);
      }
      // 从树下礼物处飞出
      v.lerpVectors(new THREE.Vector3(0, .7, .6), v, ease);
      if (i === focused && focusK > .01) {
        camera.getWorldDirection(look);
        const target = camera.position.clone().add(look.multiplyScalar(3.1));
        v.lerp(target, focusK);
      }
      g.position.copy(v);
      g.lookAt(camera.position.x, v.y, camera.position.z);
      const s = ease * 1.14 * (i === focused ? 1 + focusK * .5 : 1);
      g.scale.setScalar(Math.max(.001, s));
    });
  }
  return { update, focus: setFocus, spin: v2 => { velocity = v2; }, setAppearAt: t => { appearAt = t; }, setHeart: v2 => { heartTarget = v2; }, get focused() { return focused; } };
}
