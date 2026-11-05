const escapeText = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
export const roleNames = ["超级管理员", "系统管理员", "业务管理员", "研发工程师", "审计专员", "只读访客"];
export const menuNames = ["用户管理", "角色管理", "菜单管理", "部门管理", "岗位管理", "字典管理", "参数配置"];
export const departments = [
	{ name: "酷炫科技集团", lead: "周明远", x: 685, y: 155, parent: -1, count: 3 },
	{ name: "研发中心", lead: "陈思远", x: 475, y: 290, parent: 0, count: 3 },
	{ name: "产品中心", lead: "赵丽", x: 785, y: 290, parent: 0, count: 0 },
	{ name: "职能中心", lead: "冯敏", x: 1025, y: 290, parent: 0, count: 0 },
	{ name: "平台架构部", lead: "李维", x: 335, y: 420, parent: 1, count: 2 },
	{ name: "应用开发部", lead: "吴敏", x: 485, y: 420, parent: 1, count: 1 },
	{ name: "测试质量部", lead: "董雷", x: 635, y: 420, parent: 1, count: 0 },
	{ name: "产品设计部", lead: "孙浩", x: 785, y: 420, parent: 2, count: 0 },
	{ name: "用户研究部", lead: "王瑶", x: 935, y: 420, parent: 2, count: 0 },
	{ name: "人力资源部", lead: "冯敏", x: 1085, y: 420, parent: 3, count: 0 },
];
export function tickRing(cx, cy, r, count = 60, color = "currentColor", inner = 5) {
	return Array.from({ length: count }, (_, i) => {
		const a = (i * Math.PI * 2) / count - Math.PI / 2;
		const r1 = r - (i % 5 === 0 ? inner * 1.7 : inner);
		return `<line class="clock-tick" style="--i:${i}" x1="${cx + Math.cos(a) * r1}" y1="${cy + Math.sin(a) * r1}" x2="${cx + Math.cos(a) * r}" y2="${cy + Math.sin(a) * r}" stroke="${color}" stroke-width="${i % 5 === 0 ? 2.3 : 1.5}" stroke-linecap="round"/>`;
	}).join("");
}
export function departmentGraph(selected = 0, zoom = 1) {
	const ancestry = [];
	let i = selected;
	while (i > 0) {
		ancestry.push(i);
		i = departments[i].parent;
	}
	return `<svg class="graph-svg" viewBox="0 0 1200 620" aria-label="部门组织结构"><g style="transform:scale(${zoom});transform-origin:65% 50%;transition:transform .5s cubic-bezier(.2,.8,.2,1)">${departments
		.slice(1)
		.map((n, i) => {
			const p = departments[n.parent],
				mid = (p.y + n.y) / 2;
			const d = `M ${p.x} ${p.y + 23} L ${p.x} ${mid - 8} Q ${p.x} ${mid} ${p.x + (n.x > p.x ? 8 : -8)} ${mid} L ${n.x + (n.x > p.x ? -8 : 8)} ${mid} Q ${n.x} ${mid} ${n.x} ${mid + 8} L ${n.x} ${n.y - 23}`;
			return `<path class="dept-line" d="${d}"/>${ancestry.includes(i + 1) ? `<path class="dept-trace" d="${d}"/>` : ""}`;
		})
		.join(
			""
		)}${departments.map((n, i) => `<g class="dept-node ${i === selected ? "active" : ""}" data-action="dept-select" data-index="${i}" role="button" tabindex="0" aria-label="${escapeText(n.name)}" style="animation:leaf-in .8s ${i * 0.045}s both"><rect x="${n.x - 68}" y="${n.y - 24}" width="136" height="48" rx="9"/><rect class="dept-bar" x="${n.x - 63}" y="${n.y - 16}" width="3" height="31" rx="2"/><text x="${n.x - 54}" y="${n.y - 3}" style="font-weight:500">${escapeText(n.name)}</text><text class="subtext" x="${n.x - 54}" y="${n.y + 13}" style="font-size:8px">${escapeText(n.lead)}</text><text x="${n.x + 30}" y="${n.y + 13}" style="font-size:8px;fill:#a9a16d">${n.count} 人</text></g>`).join("")}</g></svg>`;
}
