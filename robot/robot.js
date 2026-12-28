// Visite d'un robot : on y entre, puis chaque pièce se détache et raconte le parcours
(() => {
    const root = document.documentElement;
    const fallback = () => root.classList.add('static');
    if (!window.THREE || matchMedia('(prefers-reduced-motion: reduce)').matches) return fallback();
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true }); }
    catch (e) { return fallback(); }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#05070e');
    scene.fog = new THREE.Fog(0x05070e, 16, 40);
    const camera = new THREE.PerspectiveCamera(42, 1, .1, 100);
    scene.add(new THREE.HemisphereLight(0xcdeeff, 0x1c1438, 1));
    const sun = new THREE.DirectionalLight(0xffffff, .9); sun.position.set(4, 8, 6); scene.add(sun);
    const grid = new THREE.GridHelper(80, 80, 0x2f7f9f, 0x14233a); grid.position.y = -4.2; scene.add(grid);

    const std = (color, extra) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: .35, metalness: .55 }, extra));
    const shell = std(0xb9c6dc), darkM = std(0x1a2338), board = std(0x14503f), gold = std(0xd9b45b);
    const parts = {};
    // une pièce = un groupe, sa place dans le robot et sa place une fois détachée
    function part(name, home, away) {
        const g = new THREE.Group();
        g.position.copy(home);
        g.userData = { home, away, glow: std(0x64d8ff, { emissive: 0x64d8ff, emissiveIntensity: .3 }) };
        scene.add(g); parts[name] = g; return g;
    }
    const add = (g, geo, m, x = 0, y = 0, z = 0) => {
        const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o;
    };
    const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
    const C = (r, h) => new THREE.CylinderGeometry(r, r, h, 24);
    const S = r => new THREE.SphereGeometry(r, 24, 16);

    let g = part('brain', V(0, 2.55, 0), V(-2.6, 4.2, .5));
    add(g, B(.8, .5, .6), board); add(g, B(.4, .12, .4), g.userData.glow, 0, .31);
    for (let i = -3; i <= 3; i++) add(g, B(.05, .05, .75), gold, i * .11, -.2);
    g = part('eyes', V(0, 2.55, .55), V(2.4, 3.4, 2));
    add(g, B(1.3, .5, .18), darkM);
    [-.32, .32].forEach(x => add(g, C(.17, .12), g.userData.glow, x, 0, .12).rotation.x = Math.PI / 2);
    g = part('lidar', V(0, 3.25, 0), V(.2, 5.2, -.5));
    add(g, C(.42, .25), darkM); add(g, B(.55, .08, .12), g.userData.glow, .2, .06);
    g = part('antenna', V(.6, 3.55, 0), V(3, 5, -1));
    add(g, C(.04, .9), shell); add(g, S(.14), g.userData.glow, 0, .52);

    // coque de la tête et du torse : s'ouvre quand on entre
    const head = part('head', V(0, 2.6, -.12), V(0, 2.9, -3));
    add(head, B(1.6, 1.15, .8), shell);
    const doorL = part('doorL', V(-.6, .9, .62), V(-2.6, .9, 1));
    const doorR = part('doorR', V(.6, .9, .62), V(2.6, .9, 1));
    [doorL, doorR].forEach((d, i) => { add(d, B(1.18, 1.95, .16), shell); add(d, B(.08, 1.5, .18), d.userData.glow, i ? -.45 : .45); });
    const back = part('back', V(0, .9, -.55), V(0, .9, -2.6));
    add(back, B(2.4, 2, .2), darkM);
    add(part('neck', V(0, 1.95, 0), V(0, 2, -1.5)), C(.25, .3), darkM);

    g = part('core', V(0, 1.15, 0), V(0, 1.2, 2.2));
    const heart = add(g, new THREE.IcosahedronGeometry(.42, 0), g.userData.glow);
    const ring = add(g, new THREE.TorusGeometry(.62, .05, 8, 48), gold);
    g = part('board', V(0, .35, 0), V(-2.7, 1.4, 1.5));
    add(g, B(1.5, .9, .1), board); add(g, B(.45, .45, .16), g.userData.glow, -.3, 0, .05);
    for (let i = 0; i < 6; i++) add(g, B(.12, .12, .2), gold, .2 + (i % 3) * .2, i < 3 ? .2 : -.15, .05);
    g = part('pack', V(0, -.45, 0), V(2.6, -.2, 1.8));
    add(g, B(1.7, .55, .8), darkM);
    [-.5, 0, .5].forEach(x => add(g, C(.17, .65), g.userData.glow, x, 0, .2));

    [['armL', -1], ['armR', 1]].forEach(([n, s]) => {
        const a = part(n, V(s * 1.65, .7, 0), V(s * 4, 1.3, .3));
        add(a, S(.28), a.userData.glow, 0, .7); add(a, C(.2, .9), shell, 0, .15);
        add(a, S(.22), darkM, 0, -.4); add(a, C(.17, .9), shell, 0, -.95);
        [-.14, .14].forEach(x => add(a, B(.11, .4, .2), darkM, x, -1.6));
    });
    const sh = part('shoulders', V(0, 1.75, 0), V(0, 3.9, 1));
    [-1.45, 1.45].forEach(x => add(sh, B(.55, .3, .9), sh.userData.glow, x));
    add(part('hips', V(0, -.95, 0), V(0, -1.1, -1.5)), B(1.7, .35, .8), shell);
    [['legL', -1], ['legR', 1]].forEach(([n, s]) => {
        const l = part(n, V(s * .55, -2.3, 0), V(s * 2.6, -2.2, 1));
        add(l, C(.26, 1), shell, 0, .55); add(l, S(.24), l.userData.glow);
        add(l, C(.21, 1.1), shell, 0, -.65); add(l, B(.65, .28, 1), darkM, 0, -1.35, .15);
    });

    // poussière et éclats
    const dust = new Float32Array(900);
    for (let i = 0; i < 900; i++) dust[i] = (Math.random() - .5) * 24;
    const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dust, 3));
    const points = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0x64d8ff, size: .05 }));
    scene.add(points);

    const sections = [...document.querySelectorAll('section')];
    const names = sections.map(s => s.dataset.part);
    const nav = document.getElementById('dots'), flash = document.getElementById('flash');
    const dots = sections.map((s, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-label', s.querySelector('h1, h2').textContent);
        b.title = b.getAttribute('aria-label');
        b.onclick = () => scrollTo({ top: s.offsetTop + (i ? s.offsetHeight * .35 : 0) });
        nav.appendChild(b); return b;
    });

    let w = 0, h = 0;
    function resize() {
        w = innerWidth; h = document.getElementById('c').clientHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        // le panneau est à gauche (ordinateur) ou en bas (mobile) : on décale le robot
        if (w > 800) camera.setViewOffset(w, h, -w * .18, 0, w, h);
        else camera.setViewOffset(w, h, 0, h * .2, w, h);
        camera.updateProjectionMatrix();
    }
    addEventListener('resize', resize); resize();

    // position continue : 0 = accueil, 1 = première pièce, etc.
    function progress() {
        const y = scrollY + innerHeight * .5;
        let i = sections.findIndex(s => y < s.offsetTop + s.offsetHeight);
        if (i < 0) i = sections.length - 1;
        const f = (y - sections[i].offsetTop) / sections[i].offsetHeight;
        return Math.max(0, i + f - .5);
    }

    const look = V(0, .5, 0), camPos = V(0, 1, 13), clock = new THREE.Clock();
    let p = 0;
    renderer.setAnimationLoop(() => {
        const t = clock.getElapsedTime(), last = sections.length - 1;
        p += (progress() - p) * .09;
        const idx = Math.round(Math.min(p, last)), active = names[idx];
        const open = THREE.MathUtils.smoothstep(p, .25, 1);
        const close = THREE.MathUtils.smoothstep(p, last - .8, last - .1);

        Object.entries(parts).forEach(([name, o]) => {
            const at = names.indexOf(name);
            // les pièces de la coque partent à l'entrée, les autres à leur tour
            let k = at < 0 ? open : THREE.MathUtils.smoothstep(p, at - .65, at - .1);
            k *= 1 - close;
            o.position.lerpVectors(o.userData.home, o.userData.away, k);
            const on = name === active;
            o.scale.setScalar(THREE.MathUtils.lerp(o.scale.x, on && k > .5 ? 1.35 : 1, .1));
            o.userData.glow.emissiveIntensity = on ? 1 + Math.sin(t * 5) * .4 : .25;
            o.rotation.y = on && at >= 0 ? Math.sin(t) * .5 : k * (name < 'm' ? -.25 : .25) * (at < 0 ? 0 : 1);
        });

        const goalPos = V(0, 1, 13), goalLook = V(0, .4, 0);
        if (parts[active]) {
            const o = parts[active].position;
            goalLook.copy(o);
            goalPos.set(o.x * 1.25, o.y + .5, o.z + (w > 800 ? 5.6 : 7.5));
        } else if (w <= 800) goalPos.z = 17;
        camPos.lerp(goalPos, .06); look.lerp(goalLook, .08);
        camera.position.copy(camPos);
        camera.position.x += Math.sin(t * .5) * .15;
        camera.lookAt(look);

        heart.rotation.set(t, t * 1.3, 0); ring.rotation.set(t * .8, t * .5, 0);
        points.rotation.y = t * .02 + p * .15;
        flash.style.opacity = Math.max(0, 1 - Math.abs(p - .65) * 4) * .7;
        dots.forEach((d, i) => d.classList.toggle('on', i === idx));
        renderer.render(scene, camera);
    });
})();
