import { tickRing, roleNames, menuNames } from "./graph.js";

const users = ["周明远", "陈思远", "吴敏"];
const codes = ["super_admin", "system_admin", "business_admin", "developer", "auditor", "guest"];
const menuCodes = ["user", "role", "menu", "dept", "post", "dict", "config"];
const ns = "http://www.w3.org/2000/svg";
const controllers = new WeakMap();
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function constellation(type) {
	return `<svg class="graph-svg live-graph" data-graph-type="${type}" viewBox="0 0 1000 640" aria-label="${type === "menus" ? "菜单导航星图" : "角色权限星图"}"><defs><radialGradient id="live-orb" cx="32%" cy="25%" r="85%"><stop stop-color="#fbffff"/><stop offset=".5" stop-color="#e4eded"/><stop offset="1" stop-color="#cdd9bf"/></radialGradient></defs><g class="live-edges"></g><g class="live-selection"></g><g class="live-nodes"></g></svg>`;
}

// One scene for its entire lifetime. Retarget positions/velocities instead of
// replacing SVG nodes, so a second click can interrupt an unfinished transition.
export function updateConstellation(svg, focus = "", detail = "", replay = false) {
	if (!svg) return;
	let scene = controllers.get(svg);
	if (!scene) {
		scene = createScene(svg);
		controllers.set(svg, scene);
	}
	scene.select(focus, detail, replay);
}

function createScene(svg) {
	const isMenu = svg.dataset.graphType === "menus";
	const groups = isMenu
		? [
				{ id: "workbench", name: "工作台", x: 500, y: 165, r: 32, color: "#ac9a57", labels: [], count: "", sub: "/dashboard" },
				{
					id: "system",
					name: "系统管理",
					x: 730,
					y: 380,
					r: 45,
					color: "#83a891",
					labels: menuNames,
					count: 29,
					sub: "7 个页面",
					prefix: "menu",
					start: -65,
					end: 67,
				},
				{
					id: "monitor",
					name: "系统监控",
					x: 280,
					y: 430,
					r: 38,
					color: "#a38ab8",
					labels: ["操作日志", "登录日志"],
					count: 4,
					sub: "2 个页面",
					prefix: "monitor-leaf",
					start: 130,
					end: 205,
				},
				{
					id: "tools",
					name: "系统工具",
					x: 280,
					y: 240,
					r: 33,
					color: "#bd8396",
					labels: ["代码生成"],
					count: 1,
					sub: "1 个页面",
					prefix: "tools-leaf",
					start: 210,
					end: 210,
				},
			]
		: [
				{
					id: "roles",
					name: "角色",
					x: 500,
					y: 180,
					r: 48,
					color: "#a190bd",
					labels: roleNames,
					count: 6,
					sub: "刻度：有人持有占比",
					prefix: "role",
					start: -145,
					end: -35,
				},
				{
					id: "users",
					name: "用户",
					x: 240,
					y: 430,
					r: 42,
					color: "#82a4c2",
					labels: users,
					count: 3,
					sub: "3 位系统用户",
					prefix: "user",
					start: 155,
					end: 220,
				},
				{
					id: "menus",
					name: "菜单",
					x: 760,
					y: 430,
					r: 42,
					color: "#83a891",
					labels: menuNames,
					count: 38,
					sub: "页面与操作权限",
					prefix: "menu",
					start: -40,
					end: 90,
				},
			];
	const nodes = [],
		edges = [];
	const append = (tag, parent, attrs = {}) => {
		const el = document.createElementNS(ns, tag);
		for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
		parent.append(el);
		return el;
	};
	function addNode(id, name, action, x, y, r, markup, group, index = -1) {
		const el = append("g", svg.querySelector(".live-nodes"), {
			class: "live-node",
			"data-action": action,
			"data-index": index,
			"data-node": id,
			role: "button",
			tabindex: 0,
			"aria-label": name,
		});
		el.innerHTML = markup;
		const n = {
			id,
			name,
			group,
			index,
			el,
			home: { x, y, r, a: 0, o: 1, f: 0 },
			p: { x, y, r, a: 0, o: 0, f: 0 },
			v: { x: 0, y: 0, r: 0, a: 0, o: 0, f: 0 },
			target: { x, y, r, a: 0, o: 1, f: 0 },
		};
		nodes.push(n);
		return n;
	}
	const root = addNode(
		"root",
		"权限全景",
		"graph-home",
		500,
		340,
		47,
		`<g class="root-ticks">${tickRing(0, 0, 62, 60, "#a6b7be", 4)}</g><circle class="orb" r="47" fill="url(#live-orb)"/><text class="root-label" y="81" text-anchor="middle" font-size="14">${isMenu ? "导航" : "权限全景"}</text><text class="subtext root-sub" y="99" text-anchor="middle">${isMenu ? "38 项" : "3 条授权"}</text>`
	);
	function edge(from, to, color) {
		const path = append("path", svg.querySelector(".live-edges"), { fill: "none", stroke: color, "stroke-width": 1 });
		const dot = append("circle", svg.querySelector(".live-edges"), { r: 1.8, fill: color, class: "live-flow" });
		edges.push({ from, to, path, dot, phase: edges.length * 0.137 });
	}
	groups.forEach(g => {
		g.node = addNode(
			g.id,
			g.name,
			"graph-" + g.id,
			g.x,
			g.y,
			g.r,
			`<circle class="node-ring" r="${g.r}"/><g class="graph-ticks">${tickRing(0, 0, g.r - 7, 60, g.color, 4)}</g><text y="-7" text-anchor="middle" style="fill:${g.color};font-size:15px">${g.id === "roles" ? "♢" : g.id === "users" ? "♧" : "☰"}</text><text class="hub-count" y="15" text-anchor="middle" font-size="25" font-weight="600">${g.count}</text><text class="hub-name" y="${g.r + 25}" text-anchor="middle" font-size="13" font-weight="600">${g.name}</text><text class="subtext hub-sub" y="${g.r + 42}" text-anchor="middle">${g.sub}</text>`,
			g
		);
		edge(root, g.node, g.color);
		g.leaves = g.labels.map((name, i) => {
			const a = g.start + ((g.end - g.start) * i) / Math.max(1, g.labels.length - 1),
				angle = (a * Math.PI) / 180;
			const radius = isMenu ? 125 : g.r + 43 + (i % 2) * 7;
			const flip = a > 90 || a < -90;
			const code =
				g.prefix === "role"
					? codes[i]
					: g.prefix === "user"
						? "系统用户 · 正常"
						: g.prefix === "menu"
							? "system:" + menuCodes[i]
							: g.prefix === "monitor-leaf"
								? "monitor:" + ["operation", "login"][i]
								: "tool:generator";
			const leaf = addNode(
				g.id + "-" + i,
				name,
				"graph-" + g.prefix,
				g.x + Math.cos(angle) * radius,
				g.y + Math.sin(angle) * radius,
				3,
				`<rect class="leaf-hit" x="${flip ? -name.length * 11 - 14 : -14}" y="-16" width="${name.length * 11 + 28}" height="32" rx="16" fill="transparent"/><circle class="leaf-dot" r="3" style="stroke:${g.color};fill:var(--solid)"/><text class="leaf-label" x="${flip ? -10 : 10}" y="4" text-anchor="${flip ? "end" : "start"}" font-size="10">${name}</text><text class="subtext leaf-code" x="22" y="16" opacity="0">${code}</text>`,
				g,
				i
			);
			leaf.home.a = isMenu ? 0 : flip ? a + 180 : a;
			leaf.p.a = leaf.target.a = leaf.home.a;
			leaf.flip = flip && !isMenu;
			if (isMenu) {
				leaf.el.querySelector(".leaf-label").setAttribute("text-anchor", "start");
				leaf.el.querySelector(".leaf-label").setAttribute("x", 10);
			}
			edge(g.node, leaf, g.color);
			return leaf;
		});
	});
	if (!isMenu) {
		const roleGroup = groups.find(g => g.id === "roles"),
			userGroup = groups.find(g => g.id === "users");
		userGroup.leaves.forEach((leaf, i) => edge(leaf, roleGroup.leaves[i], "#b7aad3"));
	}
	const capsule = append("rect", svg.querySelector(".live-selection"), {
		x: -20,
		y: -24,
		width: 210,
		height: 48,
		rx: 24,
		fill: "var(--panel)",
		stroke: "#83a891",
		"pointer-events": "none",
	});
	const selection = { p: { x: 550, y: 330, o: 0 }, v: { x: 0, y: 0, o: 0 }, target: { x: 550, y: 330, o: 0 } };
	let activeGroup,
		activeLeaf,
		last = 0,
		phase = 0,
		raf = 0,
		dirty = true;
	function select(focus, detail, replay) {
		if (replay)
			nodes.forEach(n => {
				n.p.o = 0;
				n.v.o = 0;
			});
		activeGroup = groups.find(g => g.name === focus || g.labels.includes(focus) || (focus === "菜单" && g.id === "system"));
		activeLeaf = activeGroup?.leaves.find(n => n.name === focus);
		const focused = !!activeGroup,
			shift = detail ? 45 : 0;
		svg.dataset.focus = focus;
		root.target = { ...root.home, x: focused ? 180 - shift : 500, y: focused ? 330 : 340, r: focused ? 40 : 47, f: focused ? 1 : 0 };
		root.el.querySelector(".root-label").textContent = focused ? "权限全景" : isMenu ? "导航" : "权限全景";
		root.el.querySelector(".root-sub").style.opacity = focused ? 0 : 1;
		groups.forEach(g => {
			const active = g === activeGroup;
			g.node.target = { ...g.node.home, x: active ? 340 - shift : g.x, y: active ? 330 : g.y, o: focused ? (active ? 1 : 0) : 1, f: active ? 1 : 0 };
			g.node.el.querySelector(".hub-count").textContent = active ? g.labels.length : g.count;
			g.node.el.querySelector(".hub-name").textContent = active && g.id === "system" ? "菜单" : g.name;
			g.node.el.querySelector(".hub-sub").textContent = active ? "点击节点查看关系" : g.sub;
			g.leaves.forEach((n, i) => {
				n.target = {
					...n.home,
					x: active ? 550 - shift : n.home.x,
					y: active ? 330 + (i - (g.leaves.length - 1) / 2) * 61 : n.home.y,
					a: active ? 0 : n.home.a,
					r: n === activeLeaf ? 12 : active ? 7 : 3,
					o: focused ? (active ? 1 : 0) : 1,
					f: active ? 1 : 0,
				};
				n.el.setAttribute("aria-pressed", String(n === activeLeaf));
			});
		});
		nodes.forEach(n => {
			n.el.style.pointerEvents = n.target.o ? "" : "none";
			n.el.setAttribute("tabindex", n.target.o ? "0" : "-1");
			n.el.setAttribute("aria-hidden", String(!n.target.o));
		});
		if (activeLeaf) {
			if (selection.target.o === 0) {
				selection.p.x = activeLeaf.target.x;
				selection.p.y = activeLeaf.target.y;
				selection.v.x = selection.v.y = 0;
			}
			selection.target = { x: activeLeaf.target.x, y: activeLeaf.target.y, o: 1 };
			capsule.setAttribute("stroke", activeGroup.color);
		} else selection.target.o = 0;
		dirty = true;
		if (!raf) raf = requestAnimationFrame(frame);
	}
	function step(obj, dt) {
		let moving = false;
		for (const k of Object.keys(obj.target)) {
			if (reduced()) {
				obj.p[k] = obj.target[k];
				obj.v[k] = 0;
				continue;
			}
			// Critically damped spring. Never resets velocity on rapid selections.
			obj.v[k] += (obj.target[k] - obj.p[k]) * 210 * dt - obj.v[k] * 29 * dt;
			obj.p[k] += obj.v[k] * dt;
			if (Math.abs(obj.target[k] - obj.p[k]) > 0.015 || Math.abs(obj.v[k]) > 0.015) moving = true;
			else {
				obj.p[k] = obj.target[k];
				obj.v[k] = 0;
			}
		}
		return moving;
	}
	function frame(now) {
		raf = 0;
		if (!svg.isConnected) return;
		const dt = Math.min((now - (last || now - 16)) / 1000, 0.032);
		last = now;
		const paused = svg.closest(".graph-panel").classList.contains("paused");
		if (!paused) phase += dt;
		let moving = false;
		if (dirty) {
			nodes.forEach(n => {
				moving = step(n, dt) || moving;
				const p = n.p;
				n.el.setAttribute("transform", `translate(${p.x.toFixed(3)} ${p.y.toFixed(3)}) rotate(${p.a.toFixed(3)})`);
				n.el.style.opacity = p.o;
				if (n === root) {
					n.el.querySelector(".orb").setAttribute("r", p.r);
					n.el.querySelector(".root-ticks").style.opacity = 1 - p.f;
				}
				if (n.index >= 0) {
					n.el.querySelector(".leaf-dot").setAttribute("r", p.r);
					n.el.querySelector(".leaf-dot").style.fill = n === activeLeaf ? n.group.color : "var(--solid)";
					const label = n.el.querySelector(".leaf-label");
					label.setAttribute("x", (n.flip ? -10 : 10) * (1 - p.f) + 22 * p.f);
					label.setAttribute("y", 4 - 5 * p.f);
					label.setAttribute("font-size", 10 + 3 * p.f);
					label.setAttribute("text-anchor", p.f > 0.5 ? "start" : n.flip ? "end" : "start");
					n.el.querySelector(".leaf-code").style.opacity = p.f;
					const hit = n.el.querySelector(".leaf-hit");
					hit.setAttribute("x", p.f > 0.5 ? -20 : n.flip ? -n.name.length * 11 - 14 : -14);
					hit.setAttribute("y", p.f > 0.5 ? -24 : -16);
					hit.setAttribute("width", p.f > 0.5 ? 210 : n.name.length * 11 + 28);
					hit.setAttribute("height", p.f > 0.5 ? 48 : 32);
				}
			});
			moving = step(selection, dt) || moving;
			capsule.setAttribute("transform", `translate(${selection.p.x} ${selection.p.y})`);
			capsule.style.opacity = selection.p.o;
		}
		edges.forEach(e => {
			const a = e.from.p,
				b = e.to.p;
			// Endpoints live on the circumference; curves follow the moving nodes.
			const angle = Math.atan2(b.y - a.y, b.x - a.x),
				r = e.from === root ? a.r : e.from.index < 0 ? e.from.home.r : 0;
			const tangent = e.from.index < 0 && e.from !== root ? a.f : 0;
			const x = a.x + (Math.cos(angle) * (1 - tangent) + tangent) * r,
				y = a.y + Math.sin(angle) * r * (1 - tangent);
			const bend = b.f,
				cx = x + (b.x - x) * 0.5,
				cy = y + (b.y - y) * 0.5 * (1 - bend);
			if (dirty) {
				e.path.setAttribute("d", `M${x} ${y} C${cx} ${cy} ${cx} ${b.y} ${b.x} ${b.y}`);
				e.path.style.opacity = Math.min(a.o, b.o) * (activeLeaf && e.to !== activeLeaf ? 0.3 : 0.6);
			}
			const t = (phase / (3.5 + e.phase) + e.phase) % 1,
				u = 1 - t;
			e.dot.setAttribute("cx", u * u * u * x + 3 * u * u * t * cx + 3 * u * t * t * cx + t * t * t * b.x);
			e.dot.setAttribute("cy", u * u * u * y + 3 * u * u * t * cy + 3 * u * t * t * b.y + t * t * t * b.y);
			e.dot.style.opacity = Math.min(a.o, b.o) * 0.6;
		});
		dirty = moving;
		if (!reduced() || moving) raf = requestAnimationFrame(frame);
	}
	return { select };
}
