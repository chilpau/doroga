(() => {
  'use strict';
  const T = window.THREE;
  const settings = window.roadCrewSettings;
  if (!T || !settings) return;
  T.ColorManagement.legacyMode = false;
  const vec = (x, y, z) => new T.Vector3(x, y, z);
  const materials = new Map();
  function plastic(color) {
    if (!materials.has(color)) materials.set(color, new T.MeshStandardMaterial({color, roughness: .36, metalness: .04}));
    return materials.get(color);
  }
  function part(parent, geometry, material, x, y, z) {
    const mesh = new T.Mesh(geometry, typeof material === 'string' ? plastic(material) : material);
    parent.add(mesh);
    mesh.position.set(x,y,z);
    return mesh;
  }
  function group(parent,x=0,y=0,z=0) {
    const g = new T.Group();
    parent.add(g);
    g.position.set(x,y,z);
    return g;
  }
  const cube = new T.BoxGeometry();
  const ball = new T.SphereGeometry(1,24,16);
  const rod = new T.CylinderGeometry(1,1,1,20);
  function shape(parent,geo,color,x,y,z,w,h,d) {
    const m=part(parent,geo,color,x,y,z);
    m.scale.set(w,h,d);
    return m;
  }
  const box=(...args)=>shape(args[0],cube,...args.slice(1));
  const oval=(...args)=>shape(args[0],ball,...args.slice(1));
  const up=vec(0,1,0), delta=vec(0,0,0);
  function span(mesh,a,b,r) {
    delta.subVectors(b,a);
    mesh.position.copy(a).addScaledVector(delta,.5);
    mesh.scale.set(r,delta.length(),r);
    mesh.quaternion.setFromUnitVectors(up,delta.normalize());
  }
  const navy='#14375e', blue='#2467a8', white='#f4eddc', skin='#ffca33', steel='#485666';
  function worker(stage, cfg, role) {
    const base=group(stage,(cfg.x-.81)*700,(.825-cfg.y)*394,0);
    base.scale.setScalar(cfg.scale);
    base.rotation.x=.37;
    // Preserve the image anchors while placing all boots on one inclined plane.
    base.position.z=-(base.position.y+34)/Math.tan(base.rotation.x);
    const rig=group(base);
    rig.rotation.y=cfg.yaw;
    const body=group(rig), chest=group(body,0,.81,0);
    const jacket=role==='inspector'?navy:blue;
    const legs=[-1,1].map(side=>{
      const leg=group(body,side*.195,.82,0);
      box(leg,navy,0,-.34,0,.36,.69,.38);
      box(leg,navy,0,-.72,.07,.37,.20,.53);
      return leg;
    });
    box(chest,jacket,0,.48,0,.85,.91,.47);
    for(const side of [-1,1]) {
      box(chest,white,side*.26,.55,.244,.079,.69,.018).rotation.z=-side*.07;
    }
    box(chest,white,0,.28,.249,.85,.078,.024);
    box(chest,navy,0,.08,.01,.83,.11,.48);
    box(chest,'#d9b677',0,.08,.26,.14,.08,.035);
    const head=group(chest,0,1,0);
    shape(head,rod,skin,0,.23,0,.345,.48,.345);
    oval(head,skin,0,.023,0,.34,.087,.34);
    for(const side of [-1,1]){
      oval(head,'#262125',side*.132,.25,.318,.04,.052,.025);
      oval(head,white,side*.132+.009,.27,.34,.012,.014,.009);
    }
    const smile=new T.QuadraticBezierCurve3(vec(-.103,.144,.329),vec(0,.068,.36),vec(.103,.144,.329));
    part(head,new T.TubeGeometry(smile,12,.014,6,false),'#502f21',0,0,0);
    const hat={grinder:'#ffb325',inspector:'#f4f1e7',finisher:'#ff8127'}[role];
    oval(head,hat,0,.44,.038,.433,.052,.438);
    part(head,new T.SphereGeometry(.393,30,16,0,Math.PI*2,0,Math.PI/2),hat,0,.44,0);
    oval(head,hat,0,.62,0,.057,.226,.337);
    const arms=[-1,1].map(side=>({
      side, upper:part(rig,rod,jacket,0,0,0), lower:part(rig,rod,white,0,0,0),
      glove:oval(rig,white,0,0,0,.135,.145,.131)
    }));
    return {rig,body,chest,head,legs,arms,base};
  }
  function poseArms(w,targets,{outward=.091,forward=-.09}={}) {
    w.chest.updateMatrix();
    w.body.updateMatrix();
    w.arms.forEach(({side,upper,lower,glove},i)=>{
      const shoulder=vec(side*.47,.79,0).applyMatrix4(w.chest.matrix).applyMatrix4(w.body.matrix);
      const hand=targets[i];
      const elbow=shoulder.clone().lerp(hand,.52);
      elbow.x+=side*outward; elbow.y-=.14; elbow.z+=forward;
      span(upper,shoulder,elbow,.132);
      span(lower,elbow,hand,.113);
      glove.position.copy(hand);
    });
  }
  function buildTools(grinder, inspector, finisher) {
    const tool=group(grinder.rig);
    shape(tool,rod,steel,0,.066,.70,.335,.132,.335);
    shape(tool,rod,'#ef9826',0,.18,.70,.286,.13,.286);
    box(tool,navy,0,.32,.71,.39,.2,.34);
    for(const side of [-1,1]) {
      const rail=part(tool,rod,steel,0,0,0);
      span(rail,vec(side*.16,.34,.72),vec(side*.29,1.04,.40),.043);
    }
    const handle=part(tool,rod,navy,0,0,0);
    span(handle,vec(-.37,1.04,.4),vec(.37,1.04,.4),.065);
    const tablet=group(inspector.rig,-.01,1.13,.53);
    tablet.rotation.x=-.72;
    box(tablet,steel,0,0,0,.58,.42,.056);
    box(tablet,'#d5e6e9',0,0,.033,.51,.35,.017);
    for(let i=0;i<3;i++) box(tablet,'#638095',-.04,.087-i*.074,.045,.29,.012,.004);
    const pencil=part(inspector.rig,rod,'#f1a832',0,0,0);
    const thumb=oval(finisher.rig,white,0,0,0,.066,.14,.075);
    return {tool,tablet,pencil,thumb};
  }
  function shadow(parent) {
    const surface=document.createElement('canvas');
    surface.width=surface.height=64;
    const ctx=surface.getContext('2d');
    const fade=ctx.createRadialGradient(32,32,1,32,32,32);
    fade.addColorStop(0,'rgba(24,22,32,.69)');
    fade.addColorStop(.52,'rgba(28,27,36,.40)');
    fade.addColorStop(1,'rgba(34,30,40,0)');
    ctx.fillStyle=fade;ctx.fillRect(0,0,64,64);
    const mat=new T.MeshBasicMaterial({map:new T.CanvasTexture(surface),transparent:true,depthWrite:false});
    const ground=part(parent,new T.PlaneGeometry(1.95,1.27),mat,-.19,.006,.02);
    ground.rotation.x=-Math.PI/2;
    return ground;
  }
  const grinderElbowBend = {outward: .245, forward: .11};
  const pulse=(p,a,b)=>p<a||p>b?0:Math.sin(Math.PI*(p-a)/(b-a))**2;
  function animate(crew,tools,p) {
    const [g,i,f]=crew;
    const rhythm=Math.sin(p*8*Math.PI);
    tools.tool.position.z=.29+.19*rhythm;
    g.chest.rotation.x=.22+.12*rhythm;
    g.head.rotation.x=.12;
    poseArms(g,[-1,1].map(side=>vec(side*.285,1.04,.4+tools.tool.position.z)),grinderElbowBend);
    const write=pulse(p,.18,.62), nod=pulse(p,.61,.90);
    i.head.rotation.x=.12+write*.46+nod*.4;
    i.head.rotation.y=-.23+.23*write;
    const tip=vec(.04+.12*Math.sin(p*16*Math.PI)*write,.034*Math.cos(p*16*Math.PI)*write,.056)
      .applyEuler(tools.tablet.rotation).add(tools.tablet.position);
    const grip=tip.clone().add(vec(.135,.15,.043));
    span(tools.pencil,tip,grip.clone().add(vec(.065,.083,.01)),.023);
    poseArms(i,[vec(-.29,1.09,.49),grip]);
    const crouch=pulse(p,.44,.60)+.68*pulse(p,.73,.85);
    const jump=pulse(p,.59,.75), cheer=pulse(p,.70,1);
    const tilt=.75*crouch;
    f.body.position.y=.48*jump-.82*(1-Math.cos(tilt));
    f.legs.forEach(leg=>{leg.rotation.x=-tilt;leg.position.z=-.82*Math.sin(tilt)});
    f.chest.rotation.x=.17*crouch;
    const raised=vec(.58+.12*jump,1.18+.48*jump+.56*cheer+f.body.position.y,.33);
    poseArms(f,[vec(-.55-.16*jump,1.13+.34*jump+f.body.position.y,.22),raised]);
    tools.thumb.position.copy(raised).add(vec(-.052,.124,.02));
  }
  function mount(canvas) {
    let renderer;
    try {renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'})}
    catch {return ()=>{}}
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=T.PCFSoftShadowMap;
    renderer.outputEncoding=T.sRGBEncoding;
    renderer.setClearColor(0,0);
    const scene=new T.Scene();
    const camera=new T.OrthographicCamera(-98,98,68.95,-68.95,.1,500);
    camera.position.z=300;
    scene.add(new T.HemisphereLight(0xfff1d4,0x8292ae,.88));
    const sun=new T.DirectionalLight(0xffe6bc,1.12);
    sun.position.set(76,125,14);
    sun.target.position.set(-5,-19,0);
    sun.castShadow=true;
    sun.shadow.mapSize.set(1024,1024);
    Object.assign(sun.shadow.camera,{left:-84,right:84,top:69,bottom:-69,near:1,far:240});
    sun.shadow.normalBias=.09;
    scene.add(sun,sun.target);
    const crew=Object.entries(settings.workers).map(([role,cfg])=>worker(scene,cfg,role));
    crew.forEach(w=>shadow(w.rig));
    const tools=buildTools(...crew);
    const toolShadow=shadow(tools.tool);
    toolShadow.position.set(-.04,.003,.7);toolShadow.scale.set(.49,.65,1);
    for (const {base,rig} of crew) {
      rig.traverse(object=>{
        if(object.isMesh && !object.material.transparent) object.castShadow=true;
      });
    }
    const pavement=part(scene,new T.PlaneGeometry(200,340),
      new T.ShadowMaterial({opacity:.48,depthWrite:false}),0,-34.06,0);
    pavement.rotation.x=.37-Math.PI/2;
    pavement.receiveShadow=true;
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    let visible=true, frame=0, elapsed=0, last;
    function draw(now){
      frame=0;
      if(last!==undefined) elapsed+=(now-last)*.001;
      last=now;
      animate(crew,tools,motion.matches ? .23 : (elapsed*settings.speed/settings.secondsPerLoop)%1);
      renderer.render(scene,camera);
      if(visible && !document.hidden && !motion.matches) frame=requestAnimationFrame(draw);
    }
    function refresh(){
      cancelAnimationFrame(frame);last=undefined;
      if(visible && !document.hidden) frame=requestAnimationFrame(draw);
    }
    const size=new ResizeObserver(()=>{
      renderer.setPixelRatio(Math.min(devicePixelRatio,2));
      renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
      refresh();
    });
    size.observe(canvas);
    const visibility=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()});
    visibility.observe(canvas);
    document.addEventListener('visibilitychange',refresh);
    motion.addEventListener('change',refresh);
    return ()=>{
      cancelAnimationFrame(frame);size.disconnect();visibility.disconnect();
      motion.removeEventListener('change',refresh);document.removeEventListener('visibilitychange',refresh);
      scene.traverse(obj=>{if(obj.isMesh){obj.geometry.dispose();obj.material.map?.dispose();obj.material.dispose()}});
      renderer.dispose();
    };
  }
  let active,dispose;
  function sync(){
    const next=document.querySelector('canvas.road-crew');
    if(next===active)return;
    dispose?.();active=next;dispose=next?mount(next):undefined;
  }
  new MutationObserver(sync).observe(document.documentElement,{childList:true,subtree:true});
  sync();
})();
