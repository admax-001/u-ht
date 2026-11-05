import { tickRing, departmentGraph, departments, roleNames, menuNames } from "./graph.js";
import { constellation, updateConstellation } from "./constellation.js";

const $ = (s, r = document) => r.querySelector(s),
	$$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const icons = {
	grid: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
	users: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M16 3a4 4 0 0 1 0 8 M22 21v-2a4 4 0 0 0-3-3.87 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8",
	user: "M20 21v-2a7 7 0 0 0-14 0v2 M13 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8",
	shield: "M12 3 3 7v5c0 5 9 10 9 10s9-5 9-10V7z M8 12l3 3 5-6",
	menu: "M3 6h18 M3 12h14 M3 18h8",
	tree: "M12 3v6 M5 13V9h14v4 M3 14h4v7H3z M10 14h4v7h-4z M17 14h4v7h-4z",
	briefcase: "M3 7h18v14H3z M8 7V3h8v4 M3 12h18",
	book: "M5 3h15v18H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2 M5 17h15 M8 7h8 M8 11h5",
	settings: "m9 3-1 3-3 1-2 4 2 2v3l4 3 3-1 3 1 4-3v-3l2-2-2-4-3-1-1-3z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
	file: "M5 2h9l5 5v15H5z M14 2v6h5 M8 12h8 M8 16h6",
	lock: "M5 10h14v11H5z M8 10V6a4 4 0 0 1 8 0v4 M12 14v3",
	code: "m8 7-5 5 5 5 m8-10 5 5-5 5 M14 3l-4 18",
	search: "M20 20l-5-5 M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0",
	sun: "M12 3v18 M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0",
	collapse: "M3 3h18v18H3z M9 3v18",
	chevron: "m9 5 7 7-7 7",
	down: "m6 9 6 6 6-6",
	arrow: "M4 12h16 m-6-6 6 6-6 6",
	refresh: "M20 7v5h-5 M4 17v-5h5 M5 8a8 8 0 0 1 14-2l1 1 M4 17l1 1a8 8 0 0 0 14-2",
	plus: "M12 4v16 M4 12h16",
	minus: "M4 12h16",
	close: "m5 5 14 14 M5 19 19 5",
	check: "m5 12 4 4L19 6",
	edit: "m15 3 6 6-12 12H3v-6z M12 6l6 6",
	trash: "M3 6h18 M9 6V3h6v3 M5 6l1 15h12l1-15 M10 10v7 M14 10v7",
	key: "M14 10a5 5 0 1 1-10 0 5 5 0 0 1 10 0 M12 14l8 8 M16 18l3-3 M18 20l3-3",
	eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12 M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
	download: "M12 3v12 m-5-5 5 5 5-5 M4 17v4h16v-4",
	activity: "M2 12h5l3-8 4 16 3-8h5",
	logout: "M9 4H3v16h6 M9 12h12 m-5-5 5 5-5 5",
	layers: "m12 3 10 6-10 6L2 9z M2 13l10 6 10-6 M2 17l10 6 10-6",
	expand: "M8 3H3v5 M16 3h5v5 M21 16v5h-5 M3 16v5h5",
	pause: "M8 4v16 M16 4v16",
	play: "m7 3 14 9-14 9z",
	command: "M9 7V5a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3v13a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3z",
};
function icon(name, cls = "") {
	return `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[name] || icons.file}"/></svg>`;
}
function button(label, action, ico = "", cls = "btn", extra = "") {
	return `<button class="${cls}" data-action="${action}" ${extra}>${ico ? icon(ico) : ""}${label}</button>`;
}
function ib(name, action, label, extra = "") {
	return button("", action, name, "icon-btn", `aria-label="${label}" title="${label}" ${extra}`);
}
function badge(text = "正常", color = "") {
	return `<span class="pill ${color}"><i class="dot"></i>${text}</span>`;
}
function read(key, fallback) {
	try {
		return JSON.parse(localStorage.getItem(key)) ?? fallback;
	} catch {
		return fallback;
	}
}
const routes = [
	{ id: "dashboard", name: "工作台", icon: "grid", group: "" },
	{ id: "users", name: "用户管理", icon: "users", group: "系统管理" },
	{ id: "roles", name: "角色管理", icon: "shield", group: "系统管理" },
	{ id: "menus", name: "菜单管理", icon: "menu", group: "系统管理" },
	{ id: "departments", name: "部门管理", icon: "tree", group: "系统管理" },
	{ id: "posts", name: "岗位管理", icon: "briefcase", group: "系统管理" },
	{ id: "dictionaries", name: "字典管理", icon: "book", group: "系统管理" },
	{ id: "settings", name: "参数配置", icon: "settings", group: "系统管理" },
	{ id: "operations", name: "操作日志", icon: "file", group: "系统监控" },
	{ id: "logins", name: "登录日志", icon: "lock", group: "系统监控" },
	{ id: "generator", name: "代码生成", icon: "code", group: "系统工具" },
];
const defaultUsers = [
	{
		id: 1,
		name: "周明远",
		account: "admin",
		dept: "平台架构部",
		post: "技术总监",
		role: "超级管理员",
		phone: "138-0011-8800",
		active: true,
		color: "#8251cb",
	},
	{
		id: 2,
		name: "陈思远",
		account: "chensy",
		dept: "平台架构部",
		post: "架构师",
		role: "系统管理员",
		phone: "139-0022-1010",
		active: true,
		color: "#b46c58",
	},
	{
		id: 3,
		name: "吴敏",
		account: "wumin",
		dept: "应用开发部",
		post: "研发工程师",
		role: "业务管理员",
		phone: "137-0033-1012",
		active: true,
		color: "#70a65b",
	},
];
const dictionarySeed = [
	{
		name: "用户性别",
		key: "sys_user_sex",
		desc: "用户性别列表",
		items: [
			["男", "0", "green"],
			["女", "1", "blue"],
			["未知", "2", "gray"],
		],
	},
	{
		name: "系统开关",
		key: "sys_normal_disable",
		desc: "系统启用状态",
		items: [
			["正常", "1", "green"],
			["停用", "0", "red"],
		],
	},
	{
		name: "是否",
		key: "sys_yes_no",
		desc: "是否状态",
		items: [
			["是", "Y", "green"],
			["否", "N", "red"],
		],
	},
	{
		name: "操作类型",
		key: "sys_oper_type",
		desc: "审计操作分类",
		items: [
			["新增", "1", "green"],
			["修改", "2", "blue"],
			["删除", "3", "red"],
			["查询", "4", "gray"],
		],
	},
	{
		name: "登录状态",
		key: "sys_login_status",
		desc: "登录结果状态",
		items: [
			["成功", "0", "green"],
			["失败", "1", "red"],
		],
	},
	{
		name: "通知类型",
		key: "sys_notice_type",
		desc: "系统消息类型",
		items: [
			["通知", "1", "blue"],
			["公告", "2", "green"],
		],
	},
];
const state = {
	route: "dashboard",
	dark: localStorage.getItem("admin-demo-theme") === "dark" || read("admin-demo-theme", "light") === "dark",
	collapsed: false,
	period: "24 小时",
	views: {
		users: "列表",
		roles: "列表",
		menus: "星图",
		departments: "组织图",
		dictionaries: "样本册",
		posts: "列表",
		operations: "列表",
		logins: "列表",
		generator: "列表",
	},
	graphFocus: "",
	graphDetail: "",
	dept: 0,
	zoom: 1,
	dictOpen: -1,
	users: read("admin-demo-users", defaultUsers),
	dicts: read("admin-demo-dictionaries", dictionarySeed),
	userFilter: "",
	userStatus: "全部状态",
	userDept: "",
	settings: read("admin-demo-settings", { captcha: true, appearance: "light", systemName: "管理后台" }),
	draft: null,
	commandIndex: 0,
	commandQuery: "",
	recent: read("admin-demo-recent", ["users"]),
	loginBusy: false,
	auth: localStorage.getItem("admin-demo-session") === "yes" || sessionStorage.getItem("admin-demo-session") === "yes",
};
document.documentElement.dataset.theme = state.dark ? "dark" : "light";
const app = $("#app"),
	overlays = $("#overlay-root");
function persistUsers() {
	localStorage.setItem("admin-demo-users", JSON.stringify(state.users));
}
function persistDicts() {
	localStorage.setItem("admin-demo-dictionaries", JSON.stringify(state.dicts));
}
function digits(value) {
	return (
		`<span role="img" aria-label="${value}">` +
		String(value)
			.split("")
			.map((c, i) =>
				/\d/.test(c)
					? `<span class="digit-slot"><span class="digit-reel" aria-hidden="true" style="--digit:${c};--index:${i}">${Array.from({ length: 10 }, (_, n) => `<span>${n}</span>`).join("")}</span></span>`
					: c
			)
			.join("") +
		"</span>"
	);
}
function avatar(u) {
	return `<span class="avatar" style="background:${u.color || "#8251cb"}">${esc(u.name.slice(-2))}</span>`;
}
function segmented(options, current, action, extra = "") {
	return `<div class="segmented">${options.map(o => `<button class="${o === current ? "active" : ""}" data-action="${action}" data-value="${o}" ${extra}>${o}</button>`).join("")}</div>`;
}
function heading(title, desc = "", actions = "") {
	return `<div class="page-heading"><div><h1>${title}</h1><p>${desc}</p></div>${actions ? `<div class="row">${actions}</div>` : ""}</div>`;
}
function toast(message) {
	const el = document.createElement("div");
	el.className = "toast";
	el.innerHTML = icon("check") + `<span>${esc(message)}</span>`;
	$("#toasts").append(el);
	setTimeout(() => {
		el.classList.add("out");
		setTimeout(() => el.remove(), 300);
	}, 2800);
}

function loginPage() {
	document.title = "登录 · 管理后台";
	const features = [
		["shield", "角色与按钮权限", "菜单、按钮两级授权，前后端同一套权限码"],
		["layers", "数据权限", "全部 / 本部门及下级 / 本部门 / 本人"],
		["file", "操作审计", "登录日志与操作日志自动记录"],
		["code", "代码生成", "导入数据表，生成业务模块开发骨架"],
	];
	app.innerHTML = `<main class="login"><section class="login-story"><div class="brand"><div class="brand-mark"></div><div><strong>通用后台管理系统</strong><small>ADMIN CONSOLE</small></div></div><div class="particles">${Array.from(
		{ length: 28 },
		(_, i) => {
			const x = i < 11 ? 35 + i * 0.7 : 42 + (i - 11) * 0.8125,
				y = i < 11 ? 64 + i * 0.8 : 72 - (i - 11) * 0.96;
			return `<i class="particle" style="--x:${(i * 37 + 12) % 94}%;--y:${((i * 23 + 27) % 84) + 8}%;--i:${i};--cx:${x}%;--cy:${y}%"></i>`;
		}
	).join(
		""
	)}</div><div class="story-main"><div class="story-copy"><div class="eyebrow">通用后台底座 · v1.0.0</div><h1>统一的后台底座，<br>专注业务本身。</h1><p>用户、角色、菜单、部门、字典与审计开箱即用，新业务模块只需关注字段与流程。</p></div><div class="clock"><svg viewBox="0 0 300 300">${tickRing(150, 150, 137, 60, "#9af034", 10)}</svg><div class="clock-text"><div class="clock-time" id="clock-time"></div><div class="clock-date" id="clock-date"></div></div></div></div><div class="story-bottom"><div class="service-status"><small>服务状态</small><strong><i class="dot"></i> 运行正常</strong><small>1 ms</small></div><div class="feature-grid">${features.map(f => `<div class="feature">${icon(f[0])}<div><b>${f[1]}</b><p>${f[2]}</p></div></div>`).join("")}</div></div><svg class="success-mark" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 48 L35 100 L100 0" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg></section><section class="login-side"><form class="login-card" id="login-form"><small>账号登录</small><h1>登录</h1><p>使用管理员分配的账号登录系统</p><label class="field"><span>账号</span><div class="input-icon">${icon("user")}<input name="account" aria-label="账号" autocomplete="username" value="admin" required></div></label><label class="field"><span>密码</span><div class="input-icon">${icon("lock")}<input name="password" aria-label="密码" autocomplete="current-password" type="password" value="admin" required></div></label>${state.settings.captcha ? `<label class="field"><span>验证码</span><div class="captcha-row"><div class="input-icon">${icon("shield")}<input name="captcha" aria-label="验证码" value="TV4Z" autocomplete="off" maxlength="4" required></div><button type="button" class="captcha" data-action="captcha" title="点击更换验证码">TV4Z</button></div></label>` : ""}<label class="remember"><input type="checkbox" name="remember" checked>记住登录状态</label><div class="login-error" role="alert"></div><button class="login-submit primary" type="submit">登录</button></form><div class="login-hint">演示账号：admin　密码：admin</div></section></main>`;
	updateClock();
}
function updateClock() {
	const now = new Date();
	if ($("#clock-time")) $("#clock-time").textContent = now.toLocaleTimeString("en-GB", { timeZone: "Asia/Shanghai" });
	if ($("#clock-date"))
		$("#clock-date").textContent =
			now.toLocaleDateString("sv-SE", { timeZone: "Asia/Shanghai" }).replaceAll("-", ".") +
			" · " +
			now.toLocaleDateString("en-US", { weekday: "short", timeZone: "Asia/Shanghai" }).toUpperCase();
}
setInterval(updateClock, 1000);
async function login(form) {
	if (state.loginBusy) return;
	const data = new FormData(form),
		error = $(".login-error");
	if (data.get("account") !== "admin" || data.get("password") !== "admin") {
		error.textContent = "账号或密码不正确，请使用 admin / admin";
		form.animate([{ transform: "translateX(0)" }, { transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "translateX(0)" }], {
			duration: 300,
		});
		return;
	}
	if (state.settings.captcha && String(data.get("captcha")).toUpperCase() !== $(".captcha").textContent) {
		error.textContent = "验证码不正确，请输入右侧字符";
		return;
	}
	state.loginBusy = true;
	error.textContent = "";
	const button = $(".login-submit"),
		loginRoot = $(".login");
	const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
	const wait = ms => new Promise(resolve => setTimeout(resolve, reduce ? 0 : ms));
	button.disabled = true;
	button.classList.add("loading");
	await wait(220);
	button.classList.add("contracting");
	await wait(650);
	button.classList.add("confirmed");
	button.innerHTML = '<svg viewBox="0 0 24 24" aria-label="登录成功"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg>';
	await wait(260);
	loginRoot.classList.add("leaving");
	await wait(1080);
	state.auth = true;
	(data.get("remember") ? localStorage : sessionStorage).setItem("admin-demo-session", "yes");
	state.route = "dashboard";
	history.replaceState(null, "", "#/dashboard");
	// Keep the fully painted login above the workspace while it mounts. There is
	// never a blank frame between removing the login and creating the dashboard.
	loginRoot.classList.add("login-handoff");
	loginRoot.inert = true;
	document.body.append(loginRoot);
	renderShell();
	await loginRoot.animate(
		[
			{ opacity: 1, transform: "scale(1)" },
			{ opacity: 0, transform: "scale(1.015)" },
		],
		{ duration: reduce ? 1 : 480, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" }
	).finished;
	loginRoot.remove();
	state.loginBusy = false;
	toast("欢迎回来，周明远");
}
function renderShell() {
	let last = "";
	app.innerHTML = `<div class="shell ${state.collapsed ? "collapsed" : ""}"><aside class="sidebar"><div class="brand"><div class="brand-mark"></div><div><strong>管理后台</strong><small>ADMIN CONSOLE</small></div></div><nav aria-label="主导航">${routes
		.map(r => {
			let label = r.group !== last && r.group ? `<div class="nav-label">${r.group}</div>` : "";
			last = r.group;
			return (
				label +
				`<button class="nav-item ${state.route === r.id ? "active" : ""}" data-action="navigate" data-route="${r.id}" title="${r.name}">${icon(r.icon)}<span>${r.name}</span></button>`
			);
		})
		.join(
			""
		)}</nav><div class="sidebar-footer">v1.0.0</div></aside><header class="topbar"><div class="breadcrumb">${ib("collapse", "collapse", "折叠侧边栏")}<span id="crumb-group"></span><b id="crumb-name"></b></div><div class="top-actions"><button class="search-trigger" data-action="command">${icon("search")}<span>搜索菜单</span><kbd class="kbd">⌘ K</kbd></button>${ib("sun", "theme", "切换深浅色")}<button class="profile" data-action="profile">${avatar(defaultUsers[0])}<span><b>周明远</b><small>平台架构部</small></span>${icon("down")}</button></div></header><main class="main" id="main"></main></div>`;
	renderPage();
}
function navigate(id) {
	if (!routes.some(r => r.id === id)) return;
	closeOverlay();
	$(".profile-menu")?.remove();
	if (state.route !== id) {
		state.graphFocus = "";
		state.graphDetail = "";
		state.recent = [state.route, ...state.recent.filter(r => r !== state.route)].slice(0, 4);
		localStorage.setItem("admin-demo-recent", JSON.stringify(state.recent));
	}
	state.route = id;
	history.replaceState(null, "", `#/${id}`);
	renderPage();
	window.scrollTo({ top: 0, behavior: "instant" });
}
function renderPage() {
	if (!$("#main")) return;
	const route = routes.find(r => r.id === state.route);
	$("#crumb-group").innerHTML = route.group ? `<span class="muted">${route.group}　›</span>` : "";
	$("#crumb-name").textContent = route.name;
	$$(".nav-item").forEach(el => {
		const active = el.dataset.route === state.route;
		el.classList.toggle("active", active);
		if (active) el.setAttribute("aria-current", "page");
		else el.removeAttribute("aria-current");
	});
	const pages = {
		dashboard: dashboardPage,
		users: usersPage,
		roles: rolesPage,
		menus: menusPage,
		departments: departmentsPage,
		dictionaries: dictionariesPage,
		settings: settingsPage,
		operations: () => logsPage(false),
		logins: () => logsPage(true),
		posts: postsPage,
		generator: generatorPage,
	};
	$("#main").innerHTML = `<div class="page-enter">${pages[state.route]()}</div>`;
	applyGenericEdits();
	updateGraph();
	document.title = `${route.name} · 管理后台`;
}
function lineChart() {
	const week = state.period !== "24 小时";
	const path = week
		? "M20 163 C45 165 45 168 68 164 S98 161 118 150 S145 125 163 135 S190 164 212 158 S245 220 265 199 S300 157 330 171"
		: "M20 213 C31 213 35 210 44 213 S60 217 69 214 S80 210 88 214 S120 215 145 215 S166 210 177 213 S190 215 198 215 C205 215 202 120 211 115 S220 180 228 180 S230 218 242 215 S250 205 260 207 S267 218 282 215 S289 216 298 211 S308 216 314 199 S320 192 330 191";
	return `<svg class="chart" preserveAspectRatio="none" viewBox="0 0 350 245" role="img" aria-label="登录次数趋势"><defs><linearGradient id="chart-gradient" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#99b583" stop-opacity=".22"/><stop offset="1" stop-color="#99b583" stop-opacity="0"/></linearGradient></defs>${[70, 118, 166, 215].map((y, i) => `<line class="grid-line" x1="20" y1="${y}" x2="337" y2="${y}"/><text x="1" y="${y + 3}">${60 - i * 20}</text>`).join("")}<path class="chart-area" d="${path} L330 218 L20 218Z"/><path class="line-path" d="${path}"/><circle cx="330" cy="${week ? 171 : 191}" r="6" fill="#6b8daf20"/><circle cx="330" cy="${week ? 171 : 191}" r="3" fill="var(--solid)" stroke="var(--text)" stroke-width="1.5"/>${(week ? ["10/05", "10/06", "10/07", "10/08", "10/09", "10/11"] : ["18:00", "23:00", "04:00", "09:00", "14:00", "17:00"]).map((v, i) => `<text x="${20 + i * 62}" y="237" text-anchor="middle">${v}</text>`).join("")}</svg>`;
}
function dashboardPage() {
	const n = state.period === "24 小时" ? 66 : state.period === "7 天" ? 290 : 1248;
	return `<div class="dashboard-date">${new Date().toLocaleDateString("zh-CN", { year: "numeric", month: "long", day: "numeric", weekday: "long", timeZone: "Asia/Shanghai" })}</div>${heading("下午好，周明远", "系统运行概况、登录脉搏与今日操作轨迹。")}<div class="dashboard-grid"><section class="panel pulse-card card-enter" style="--i:0"><div class="between"><h3>登录脉搏</h3>${segmented(["24 小时", "7 天", "30 天"], state.period, "period")}</div><div class="pulse-body"><div><div class="big-number">${digits(n)}<small>次</small></div><div class="growth"><span class="pill">▴ +${state.period === "24 小时" ? "340" : "82"}%</span><span class="muted">较上一周期</span></div><div class="pulse-stats"><div><small>峰值</small><b>${state.period === "24 小时" ? "38" : "66"}</b></div><div><small>均值</small><b>${state.period === "24 小时" ? "2.8" : "41.4"}</b></div><div><small>范围</small><b>近 ${state.period}</b></div></div></div>${lineChart()}</div><div class="pulse-bottom">${button("查看登录日志", "navigate", "arrow", "btn black", 'data-route="logins"')}${button("刷新", "refresh-dashboard", "refresh")}</div></section><div class="metrics-stack"><section class="panel metric-card card-enter" style="--i:1"><div class="between"><small>在线用户 · 近 1 小时</small><span class="icon-box">${icon("activity")}</span></div><div class="big-number">${digits(8)}<small>人</small></div><small>最近 1 小时登录</small></section><section class="panel metric-card card-enter" style="--i:2"><div class="between"><small>接口调用 · 近 24 小时</small><span class="icon-box">${icon("file")}</span></div><div class="big-number">${digits(54)}<small>次</small></div><div class="between"><small>最近 24 小时操作</small><span class="pill">▴ +260%</span></div></section></div><section class="panel chart-card card-enter" style="--i:3"><div class="between"><h3>近 7 天操作量</h3><small>344 次</small></div><div class="bar-chart">${[63, 45, 56, 57, 59, 8, 56].map((v, i) => `<div class="bar-col" style="--h:${(v / 70) * 100}%;--i:${i}"><span>${v} 次</span><small>${["10/05", "10/06", "10/07", "10/08", "10/09", "10/10", "今天"][i]}</small></div>`).join("")}</div></section><section class="panel chart-card card-enter" style="--i:4"><div class="between"><h3>操作成功率</h3><small>近 24 小时</small></div><div class="gauge-wrap"><div class="gauge"><svg viewBox="0 0 180 180">${tickRing(90, 90, 81, 60, "currentColor", 12)}<circle cx="90" cy="9" r="4" fill="var(--green)"><animateTransform attributeName="transform" type="rotate" from="0 90 90" to="360 90 90" dur="30s" repeatCount="indefinite"/></circle></svg><div class="gauge-center"><strong>98.1<small>%</small></strong><p>系统运行稳定</p></div></div><div class="gauge-detail"><div><small>操作</small><b>54</b></div><div><small>成功率</small><b>98.1%</b></div></div></div></section><section class="panel chart-card card-enter" style="--i:5"><div class="between"><h3>数据权限分布</h3><small>按角色范围</small></div><div class="distribution">${[
		["仅本人", 50, 6, "#9d8b5b"],
		["自定义", 25, 3, "#7192b5"],
		["全部数据", 8, 1, "#8e7aac"],
		["本部门", 8, 1, "#ad6e87"],
		["本部门及以下", 8, 1, "#7caa83"],
	]
		.map(
			([label, v, n, c]) =>
				`<div class="dist-row"><span>${label}</span><div class="dist-track"><span style="--w:${v * 2}%;--c:${c}"></span></div><span><b>${n}</b> 人 · ${v}%</span></div>`
		)
		.join(
			""
		)}</div></section><section class="panel activity card-enter" style="--i:6"><div class="between"><h3>今日操作轨迹</h3>${button("全部日志", "navigate", "arrow", "icon-btn", 'data-route="operations" aria-label="全部日志"')}</div><div class="activity-list">${[
		["周明远", "更新了系统配置", "17:56"],
		["陈思远", "调整了角色权限", "16:42"],
		["吴敏", "新增了字典条目", "15:30"],
		["周明远", "登录了管理后台", "14:08"],
	]
		.map(
			([n, t, time], i) =>
				`<div class="activity-item">${avatar(defaultUsers[i % 3])}<div>${n} <span class="muted">${t}</span><small>${time} · 操作成功</small></div></div>`
		)
		.join("")}</div></section></div>`;
}
function filters(placeholder = "名称 / 关键字", kind = "generic") {
	return `<form class="panel filter-panel" data-filter="${kind}"><label class="field"><span>关键词</span><input name="keyword" aria-label="关键词" placeholder="${placeholder}" value="${kind === "users" ? esc(state.userFilter) : ""}"></label><label class="field"><span>状态</span><select name="status" aria-label="状态筛选">${["全部状态", "正常", "停用"].map(v => `<option ${kind === "users" && state.userStatus === v ? "selected" : ""}>${v}</option>`).join("")}</select></label><div class="filter-actions">${button("重置", "reset-filter", "refresh", "btn")}<button type="submit" class="btn primary">${icon("search")}查询</button></div></form>`;
}
function tableFooter(n) {
	return `<div class="table-footer between"><span>共 <b>${n}</b> 条，当前 <b>${n ? "1–" + n : "0"}</b></span><div class="row"><select aria-label="每页条数"><option>10 条/页</option><option>20 条/页</option></select><button class="icon-btn" disabled aria-label="上一页">‹</button><b>1</b><button class="icon-btn" disabled aria-label="下一页">›</button></div></div>`;
}
function usersPage() {
	const list = state.users.filter(
		u =>
			(u.name + u.account + u.phone).toLowerCase().includes(state.userFilter.toLowerCase()) &&
			(state.userStatus === "全部状态" || u.active === (state.userStatus === "正常")) &&
			(!state.userDept || u.dept === state.userDept)
	);
	const content =
		state.views.users === "列表"
			? `<section class="panel table-panel"><div class="table-title between"><h3><i class="dot"></i>　用户列表 <small>共 ${list.length} 条</small></h3><div class="row">${ib("refresh", "refresh-list", "刷新列表")}${ib("download", "export-users", "导出用户")}</div></div><div class="table-scroll"><table><thead><tr><th><input type="checkbox" aria-label="全选用户" data-check-all></th><th>用户</th><th>部门</th><th>岗位</th><th>角色</th><th>手机号</th><th>状态</th><th>操作</th></tr></thead><tbody>${list.map(u => `<tr data-id="${u.id}"><td><input type="checkbox" aria-label="选择${esc(u.name)}" class="row-check"></td><td><div class="table-user">${avatar(u)}<div><b>${esc(u.name)}</b><small>@${esc(u.account)}</small></div></div></td><td>${esc(u.dept)}</td><td>${esc(u.post)}</td><td><span class="pill purple">${esc(u.role)}</span></td><td>${esc(u.phone)}</td><td><button data-action="toggle-user" data-id="${u.id}">${badge(u.active ? "正常" : "停用", u.active ? "" : "red")}</button></td><td><div class="table-actions">${ib("edit", "edit-user", "编辑用户", `data-id="${u.id}"`)}${ib("shield", "user-role", "查看角色权限", `data-id="${u.id}"`)}${ib("key", "reset-password", "重置演示密码", `data-id="${u.id}"`)}${ib("trash", "delete-user", "删除用户", `data-id="${u.id}"`)}</div></td></tr>`).join("")}</tbody></table>${!list.length ? '<div class="empty">没有找到匹配的用户</div>' : ""}</div>${tableFooter(list.length)}</section>`
			: `<div class="user-cards">${list.map(u => `<article class="panel user-card card-enter">${avatar(u)}<h3>${esc(u.name)}</h3><small>@${esc(u.account)}</small><p style="margin-top:16px">${esc(u.dept)} · ${esc(u.post)}<br>${esc(u.phone)}</p><div class="between">${badge(u.role, "purple")}${ib("edit", "edit-user", "编辑用户", `data-id="${u.id}"`)}</div></article>`).join("") || '<div class="empty">没有找到匹配的用户</div>'}</div>`;
	return (
		heading(
			"用户管理",
			"维护后台账号、所属部门、岗位与角色；停用的账号无法登录。",
			segmented(["列表", "看板"], state.views.users, "view") + button("新增用户", "new-user", "plus", "btn primary")
		) +
		`<div class="users-layout"><aside class="panel tree-panel"><div class="input-icon">${icon("search")}<input placeholder="搜索部门" aria-label="搜索部门" id="dept-search"></div><button class="tree-line ${!state.userDept ? "active" : ""}" data-action="filter-dept" data-value="">${icon("down")}酷炫科技集团</button>${["研发中心", "平台架构部", "应用开发部", "产品中心", "职能中心"].map(n => `<button class="tree-line child ${state.userDept === n ? "active" : ""}" data-action="filter-dept" data-value="${n}">${icon("chevron")}${n}</button>`).join("")}</aside><div>${filters("账号 / 姓名 / 手机号", "users")}${content}</div></div>`
	);
}
function graphPanel(type) {
	const isMenu = type === "menus";
	return `<section class="panel graph-panel"><div class="graph-top">${button(isMenu ? "导航全景" : "权限全景", "graph-home", isMenu ? "layers" : "shield", "btn")}<span class="muted graph-breadcrumb">${state.graphFocus ? `　/　${esc(state.graphFocus)}` : ""}</span></div><div class="graph-summary">${(isMenu
		? [
				["目录", 3],
				["页面", 10],
				["按钮", 25],
				["外链菜单", 14],
				["隐藏菜单", 0],
				["停用菜单", 0],
			]
		: [
				["用户", state.users.length],
				["角色", 6],
				["菜单", 38],
				["闲置角色", 1],
				["孤立菜单", 38],
				["无角色用户", 0],
			]
	)
		.map(
			([n, v], i) =>
				`<div class="${i > 2 ? "warning" : ""}"><small>${i < 3 ? `<span style="color:${["#719bc1", "#a08cc5", "#80ab8c"][i]}">●</span> ` : ""}${n}</small><b>${v}</b></div>`
		)
		.join(
			""
		)}</div><div class="graph-controls">${button("重播", "graph-replay", "refresh", "")}${button("暂停", "graph-pause", "pause", "")}</div>${constellation(type, state.graphFocus)}${!isMenu ? `<div class="graph-question"><form class="question-box" id="graph-question">${icon("command")}<input name="question" placeholder="问问权限…例如「谁能删除用户」" aria-label="询问权限"><button aria-label="查询权限">${icon("arrow")}</button></form><div class="question-chips">${["谁能删除用户？", "哪些角色没人用？", "哪些用户还没分配角色？"].map(q => button(q, "graph-ask", "", "", `data-value="${q}"`)).join("")}</div></div>` : ""}${graphDetail()}</section>`;
}
function graphDetail() {
	const name = state.graphDetail;
	return `<aside class="graph-detail" aria-label="关系详情" aria-hidden="true" inert><div class="graph-detail-content"><div class="between"><span class="muted">${icon("shield")}　${roleNames.includes(name) ? "角色" : "关系详情"}</span>${ib("close", "graph-close", "关闭关系详情")}</div><h2>${esc(name)}</h2><small>${roleNames.includes(name) ? ["super_admin", "system_admin", "business_admin", "developer", "auditor", "guest"][roleNames.indexOf(name)] : "system:permission"}</small><p>${roleNames.includes(name) ? "全部数据权限 · 内置角色" : "查看关联的用户、角色与菜单授权。"}</p><div class="detail-list">${state.users
		.slice(0, name === "超级管理员" ? 1 : 3)
		.map(
			u =>
				`<button data-action="edit-user" data-id="${u.id}">${avatar(u)}<span>${esc(u.name)}<small style="display:block;margin-top:3px">${esc(u.dept)}</small></span></button>`
		)
		.join(
			""
		)}</div><p>已授权页面</p><div class="detail-list">${["用户管理", "角色管理", "菜单管理"].map((n, i) => button(n, "navigate", routes[i + 1].icon, "", `data-route="${routes[i + 1].id}"`)).join("")}</div></div></aside>`;
}
function rolesPage() {
	const head = heading(
		"角色管理",
		"角色决定用户可见的菜单、可用的按钮以及可查看的数据范围。",
		segmented(["列表", "矩阵", "溯源"], state.views.roles, "view") + button("新增角色", "new-role", "plus", "btn primary")
	);
	if (state.views.roles === "溯源") return head + graphPanel("roles");
	if (state.views.roles === "矩阵")
		return (
			head +
			`<section class="panel table-panel"><div class="table-title"><h3>角色权限矩阵</h3></div><div class="table-scroll"><table class="matrix"><thead><tr><th>角色 / 权限</th>${menuNames.map(n => `<th>${n}</th>`).join("")}</tr></thead><tbody>${roleNames.map((n, i) => `<tr><td>${esc(n)}</td>${menuNames.map((m, j) => `<td><input type="checkbox" aria-label="${n} ${m}" ${(permissionEdits[i + "-" + j] ?? (i < 2 || j < i)) ? "checked" : ""} data-permission="${i}-${j}"></td>`).join("")}</tr>`).join("")}</tbody></table></div></section>`
		);
	return (
		head +
		filters("角色名称 / 权限标识") +
		`<section class="panel table-panel"><div class="table-title"><h3><i class="dot"></i>　角色列表 <small>共 ${roleNames.length} 条</small></h3></div><div class="table-scroll"><table><thead><tr><th>角色名称</th><th>权限标识</th><th>数据权限</th><th>用户数</th><th>排序</th><th>状态</th><th>创建时间</th><th>操作</th></tr></thead><tbody>${roleNames.map((n, i) => `<tr><td><b>${esc(n)}</b>${i === 0 ? '<span class="pill" style="margin-left:7px">内置</span>' : ""}</td><td class="muted">${["super_admin", "system_admin", "business_admin", "developer", "auditor", "guest"][i] || "custom_role_" + i}</td><td>${["全部数据权限", "自定义权限", "本部门及以下", "仅本人", "全部数据权限", "仅本人"][i] || "仅本人"}</td><td>${i < 3 ? 1 : 0}</td><td>${i + 1}</td><td>${badge()}</td><td class="muted">2026-10-10 10:20</td><td><div class="table-actions">${ib("edit", "edit-role", "编辑角色", `data-index="${i}"`)}${ib("shield", "role-trace", "查看权限溯源", `data-index="${i}"`)}</div></td></tr>`).join("")}</tbody></table></div>${tableFooter(roleNames.length)}</section>`
	);
}
function menusPage() {
	const head = heading(
		"菜单管理",
		"配置系统导航、页面路由与操作权限，探索菜单之间的关系。",
		segmented(["列表", "星图"], state.views.menus, "view") + button("新增菜单", "new-menu", "plus", "btn primary")
	);
	if (state.views.menus === "星图") return head + graphPanel("menus");
	return (
		head +
		genericTable(
			"菜单列表",
			routes.map((r, i) => [r.name, `/${r.id}`, r.group || "主导航", String(i + 1)]),
			["菜单名称", "路由地址", "所属目录", "排序"],
			"menu"
		)
	);
}
function departmentsPage() {
	const d = departments[state.dept];
	const head = heading(
		"部门管理",
		"组织结构、部门成员与负责人，在一张图中清晰呈现。",
		segmented(["组织图", "列表"], state.views.departments, "view") + button("新增部门", "new-dept", "plus", "btn primary")
	);
	if (state.views.departments === "列表")
		return (
			head +
			genericTable(
				"部门列表",
				departments.map(d => [d.name, d.lead, d.parent === -1 ? "根部门" : departments[d.parent].name, d.count + " 人"]),
				["部门名称", "负责人", "上级部门", "成员"],
				"dept"
			)
		);
	return (
		head +
		`<section class="panel graph-panel department-panel"><div class="dept-info"><small>${state.dept === 0 ? "根部门" : departments[d.parent].name}</small><h2>${esc(d.name)}</h2><dl><dt>负责人</dt><dd>${esc(d.lead)}</dd><dt>电话</dt><dd>010–8800–${state.dept ? "1011" : "1000"}</dd><dt>邮箱</dt><dd>${state.dept ? "arch" : "hq"}@yunyuan.com</dd><dt>状态</dt><dd>${badge()}</dd></dl></div><div class="dept-members"><small>成员 · 含下级 ${d.count} 人</small>${(d.count ? state.users.slice(0, d.count) : []).map(u => `<div class="dept-member">${avatar(u)}<span>${esc(u.name)}</span><small>${esc(u.post)}</small></div>`).join("") || '<p class="muted" style="font-size:11px;margin-top:14px">暂无部门成员</p>'}</div>${departmentGraph(state.dept, state.zoom)}<div class="zoom-controls">${ib("plus", "zoom-in", "放大组织图")}${ib("minus", "zoom-out", "缩小组织图")}${ib("expand", "zoom-reset", "重置视图")}</div></section>`
	);
}
const colorMap = { green: "#97e632", blue: "#4387dd", gray: "#99a4a7", red: "#e96a80" };
function dictionariesPage() {
	const head = heading(
		"字典管理",
		"维护各业务页面的下拉选项和状态标签，统一选项名称、取值和显示样式。",
		segmented(["样本册", "表格"], state.views.dictionaries, "view") + button("新增类型", "new-dict", "plus", "btn primary")
	);
	if (state.views.dictionaries === "表格")
		return (
			head +
			genericTable(
				"字典列表",
				state.dicts.map(d => [d.name, d.key, d.items.length + " 项", d.desc]),
				["字典名称", "字典标识", "条目数量", "说明"],
				"dict"
			)
		);
	return head + `<div class="dictionary-grid">${state.dicts.map((d, i) => dictionaryCard(d, i)).join("")}</div>`;
}
function dictionaryCard(d, i) {
	const open = state.dictOpen === i;
	return `<article class="panel dictionary-card ${open ? "expanded" : ""}" data-dict="${i}">
		<button class="dict-title" data-action="dict-expand" data-index="${i}" aria-expanded="${open}"><div><h3>${esc(d.name)}</h3><code>${esc(d.key)}</code></div><span class="row"><span class="dict-count">${d.items.length}<small>项</small></span>${icon("chevron")}</span></button>
		<div class="dict-tags">${d.items.map(([n, v, c]) => `<span class="pill ${c === "green" ? "" : c}" style="color:${colorMap[c]}">● ${esc(n)}</span>`).join("")}</div>
		<div class="color-strip">${d.items.map(([, v, c]) => `<i style="--c:${colorMap[c]}"></i>`).join("")}</div>
		<div class="dict-expanded-content" ${open ? "" : "inert"}><div class="dict-items">${d.items
			.map(
				([n, v, c], j) =>
					`<div class="dict-item"><span class="pill ${c === "green" ? "" : c}">● ${esc(n)}</span><code>${esc(v)}</code><div class="color-options">${Object.entries(
						colorMap
					)
						.map(
							([key, value]) =>
								`<button class="color-option ${key === c ? "selected" : ""}" data-action="dict-color" data-index="${i}" data-item="${j}" data-value="${key}" style="--c:${value}" aria-label="${n}标签颜色${key}"></button>`
						)
						.join(
							""
						)}</div><button data-action="dict-default" data-index="${i}" data-item="${j}" class="muted">${(d.default ?? 0) === j ? "✓ 默认" : "设为默认"}</button><button data-action="dict-toggle" data-index="${i}" data-item="${j}" class="muted"><span class="switch ${d.disabled?.includes(j) ? "" : "on"}"></span>${d.disabled?.includes(j) ? "停用" : "启用"}</button>${ib("edit", "edit-dict-item", "编辑字典条目", `data-index="${i}" data-item="${j}"`)}</div>`
			)
			.join(
				""
			)}</div><div class="dict-edit">${button("编辑类型", "edit-dict", "edit", "", `data-index="${i}"`)}${button("新增条目", "new-dict-item", "plus", "", `data-index="${i}"`)}</div></div>
		<div class="dict-footer">${badge()}<span>${esc(d.desc)}</span></div></article>`;
}
function settingsPage() {
	const s = state.draft || state.settings;
	return (
		heading("参数配置", "按业务场景管理系统参数，修改后统一保存。") +
		`<div class="settings-layout"><aside class="panel settings-nav">${["全部参数", "用户管理", "账号自助", "主框架"].map((n, i) => button(n + ` <small>${i ? 1 : 3}</small>`, "settings-section", "", "", `data-value="${i}"`)).join("")}<small style="display:block;padding:15px 12px;font-size:10px;line-height:1.7">配置在当前浏览器中保存。</small></aside><div class="stack"><section class="panel settings-card" id="setting-1"><h3>用户管理</h3><div class="setting-row"><div><h4>账号初始密码 ${icon("lock")}</h4><code>sys.user.initPassword</code><p>初始化密码</p></div><div class="row"><code id="demo-password">••••••</code>${ib("eye", "show-password", "查看初始演示密码")}</div></div></section><section class="panel settings-card" id="setting-2"><h3>账号自助</h3><div class="setting-row"><div><h4>验证码开关 ${icon("lock")}</h4><code>sys.account.captchaEnabled</code><p>是否开启登录验证码</p></div><button data-action="setting-captcha"><span class="switch ${s.captcha ? "on" : ""}"></span><span class="muted">${s.captcha ? "开启" : "关闭"}</span></button></div></section><section class="panel settings-card" id="setting-3"><h3>主框架</h3><div class="setting-row"><div><h4>默认外观</h4><code>sys.index.appearance</code><p>可选 light / dark / auto</p></div>${segmented(["浅色", "深色", "跟随系统"], { light: "浅色", dark: "深色", auto: "跟随系统" }[s.appearance], "setting-theme")}</div></section></div></div>${state.draft ? `<div class="save-bar"><span>有未保存改动</span>${button("查看差异", "settings-diff", "", "")}${button("放弃", "settings-discard", "", "")}${button("保存改动", "settings-save", "", "btn primary")}</div>` : ""}`
	);
}
const logs = Array.from({ length: 8 }, (_, i) => ({
	name: ["参数管理", "字典管理", "用户管理", "角色管理"][i % 4],
	method: i === 5 ? "DELETE" : i === 7 ? "POST" : "PUT",
	path: ["/api/system/config/1", "/api/system/config/3", "/api/system/dict/data/7", "/api/system/users/78"][i % 4],
	ip: i === 4 ? "10.20.4.2" : "127.0.0.1",
	time: `2026-10-11 ${["17:06:48", "17:06:01", "17:05:57", "17:05:21", "17:04:09", "17:03:17", "17:02:43", "17:01:06"][i]}`,
	duration: [21, 17, 12, 15, 8, 22, 6, 14][i],
}));
function logsPage(isLogin) {
	const title = isLogin ? "登录日志" : "操作日志";
	return (
		heading(title, isLogin ? "查看账号登录记录、登录状态和访问来源。" : "记录每一次关键操作，追踪变更与请求详情。") +
		filters(isLogin ? "账号 / IP 地址" : "操作模块 / 请求地址") +
		`<section class="panel table-panel"><div class="table-title between"><h3><i class="dot"></i>　${isLogin ? "登录记录" : "操作记录"} <small>共 8 条</small></h3><div class="row">${ib("refresh", "refresh-list", "刷新日志")}${ib("download", "export-logs", "导出日志")}</div></div><div class="table-scroll"><table><thead><tr><th>${isLogin ? "用户" : "操作模块"}</th><th>操作人</th><th>${isLogin ? "登录方式" : "请求"}</th><th>来源</th><th>状态</th><th>耗时</th><th>操作时间</th><th>操作</th></tr></thead><tbody>${logs.map((l, i) => `<tr data-log="${i}" data-action="log-detail" tabindex="0" role="button" aria-label="查看${l.name}${l.time}详情"><td><b>${isLogin ? "账号登录" : l.name}</b><small>${isLogin ? "系统登录" : "更新"}</small></td><td>admin</td><td>${isLogin ? "账号密码" : `<span class="pill ${l.method === "DELETE" ? "red" : "blue"}">${l.method}</span> <code style="font-size:10px">${l.path}</code>`}</td><td><span>${l.ip}</span><small>本机</small></td><td>${badge("成功")}</td><td class="muted">${l.duration} ms</td><td class="muted">${l.time}</td><td>${ib("eye", "log-detail", "查看日志详情", `data-log="${i}"`)}</td></tr>`).join("")}</tbody></table></div>${tableFooter(8)}</section>`
	);
}
function genericTable(title, rows, headers, kind) {
	return `<section class="panel table-panel"><div class="table-title"><h3><i class="dot"></i>　${title} <small>共 ${rows.length} 条</small></h3></div><div class="table-scroll"><table><thead><tr>${headers.map(h => `<th>${h}</th>`).join("")}<th>状态</th><th>操作</th></tr></thead><tbody>${rows.map((row, i) => `<tr>${row.map(v => `<td>${esc(v)}</td>`).join("")}<td>${badge()}</td><td>${ib("edit", "generic-edit", "编辑" + headers[0], `data-kind="${kind}" data-index="${i}"`)}</td></tr>`).join("")}</tbody></table></div>${tableFooter(rows.length)}</section>`;
}
function postsPage() {
	return (
		heading("岗位管理", "维护组织岗位，为用户分配职责与职务。", button("新增岗位", "new-post", "plus", "btn primary")) +
		filters("岗位名称 / 岗位编码") +
		genericTable(
			"岗位列表",
			[
				["技术总监", "cto", "1"],
				["架构师", "architect", "2"],
				["研发工程师", "developer", "3"],
				["测试工程师", "tester", "4"],
			],
			["岗位名称", "岗位编码", "排序"],
			"post"
		)
	);
}
function generatorPage() {
	return (
		heading("代码生成", "配置业务表与字段，预览并导出前端模块。", button("导入表", "import-table", "plus", "btn primary")) +
		genericTable(
			"数据表",
			[
				["sys_user", "用户信息表", "2026-10-11 10:20"],
				["sys_role", "角色信息表", "2026-10-11 10:20"],
				["sys_dept", "部门信息表", "2026-10-11 10:20"],
			],
			["表名", "说明", "创建时间"],
			"generator"
		) +
		`<div class="panel" style="padding:24px;margin-top:20px"><div class="between"><div><h3>前端模板预览</h3><p class="muted" style="font-size:12px;margin-top:8px">选择数据表，生成可下载的界面模板。</p></div>${button("生成代码", "generate-code", "code", "btn primary")}</div><pre class="code-block" id="generated-code">&lt;template&gt;\n  &lt;section class="user-management"&gt;\n    &lt;h1&gt;用户管理&lt;/h1&gt;\n    &lt;UserTable :rows="users" /&gt;\n  &lt;/section&gt;\n&lt;/template&gt;</pre></div>`
	);
}

let focusBeforeOverlay = null;
function showOverlay(content, kind = "dialog") {
	focusBeforeOverlay = document.activeElement;
	overlays.innerHTML = `<div class="overlay" data-backdrop><div class="${kind}" role="dialog" aria-modal="true" aria-label="${kind === "command" ? "搜索菜单" : "详情与编辑"}">${content}</div></div>`;
	document.body.style.overflow = "hidden";
	requestAnimationFrame(() => {
		const first = $("input:not([type=hidden]),button,select", overlays);
		first?.focus({ preventScroll: true });
	});
}
function closeOverlay() {
	if (!overlays.children.length) return;
	const overlay = $(".overlay", overlays);
	overlay?.classList.add("closing");
	const old = overlay;
	setTimeout(() => {
		old?.remove();
		if (!overlays.children.length) document.body.style.overflow = "";
	}, 200);
	focusBeforeOverlay?.focus?.({ preventScroll: true });
}
function drawer(title, body, subtitle = "") {
	showOverlay(
		`<div class="between"><div><h2>${esc(title)}</h2><p class="drawer-meta">${esc(subtitle)}</p></div>${ib("close", "close-overlay", "关闭详情")}</div>${body}`,
		"drawer"
	);
}
function confirmDialog(title, message, onConfirm) {
	showOverlay(
		`<h2>${esc(title)}</h2><p>${esc(message)}</p><div class="drawer-actions">${button("取消", "close-overlay")}${button("确定", "confirm-action", "", "btn primary")}</div>`,
		"modal"
	);
	state.confirmAction = onConfirm;
}
function formField(label, name, value = "", type = "text", options = null) {
	return `<label class="field"><span>${esc(label)}</span>${options ? `<select name="${name}" aria-label="${label}">${options.map(o => `<option ${o === value ? "selected" : ""}>${esc(o)}</option>`).join("")}</select>` : `<input type="${type}" name="${name}" value="${esc(value)}" aria-label="${label}" ${["name", "account", "key"].includes(name) ? "required" : ""}>`}</label>`;
}
function editUser(id) {
	const u = state.users.find(u => u.id === id) || {
		id: 0,
		name: "",
		account: "",
		dept: "平台架构部",
		post: "研发工程师",
		role: "业务管理员",
		phone: "",
		active: true,
	};
	drawer(
		u.id ? "编辑用户" : "新增用户",
		`<form id="user-form" data-id="${u.id}">${formField("姓名", "name", u.name)}${formField("账号", "account", u.account)}${formField(
			"所属部门",
			"dept",
			u.dept,
			"text",
			departments.slice(4).map(d => d.name)
		)}${formField("岗位", "post", u.post, "text", ["技术总监", "架构师", "研发工程师", "测试工程师"])}${formField("角色", "role", u.role, "text", roleNames)}${formField("手机号", "phone", u.phone, "tel")}<label class="remember"><input type="checkbox" name="active" ${u.active ? "checked" : ""}>账号启用</label><div class="drawer-actions">${button("取消", "close-overlay")}<button class="btn primary">保存用户</button></div></form>`,
		"配置账号信息与组织角色"
	);
}
function saveUser(form) {
	const data = Object.fromEntries(new FormData(form)),
		id = Number(form.dataset.id);
	if (state.users.some(u => u.account === data.account && u.id !== id)) {
		toast("该账号已存在，请使用其他账号");
		return;
	}
	if (id === 1 && data.account !== "admin") {
		toast("默认演示账号固定为 admin");
		return;
	}
	const existing = state.users.find(u => u.id === id);
	const u = {
		...existing,
		...data,
		id: id || Date.now(),
		active: data.active === "on",
		color: existing?.color || ["#8251cb", "#b46c58", "#70a65b"][state.users.length % 3],
	};
	if (existing) state.users.splice(state.users.indexOf(existing), 1, u);
	else state.users.push(u);
	persistUsers();
	closeOverlay();
	renderPage();
	toast("用户已保存");
}
function logDetail(index, source) {
	const log = logs[index];
	if (!log) return;
	const rect = source?.closest("tr")?.getBoundingClientRect();
	drawer(
		"操作详情",
		`<div class="detail-grid"><div><small>操作模块</small>${log.name}</div><div><small>操作类型</small>更新</div><div><small>操作人</small>admin</div><div><small>操作时间</small>${log.time}</div><div style="grid-column:span 2"><small>请求</small><code>${log.method} ${log.path}</code></div><div><small>来源</small>${log.ip} 本机</div><div><small>执行结果</small>${badge("成功")}　${log.duration} ms</div></div><h3><i class="dot"></i> 请求参数</h3><pre class="code-block">${esc(JSON.stringify({ id: index + 1, configName: "默认外观", configKey: "sys.index.appearance", configValue: state.dark ? "dark" : "light", configType: "Y", remark: "系统默认主题" }, null, 2))}</pre><h3 style="margin-top:25px"><i class="dot"></i> 响应结果</h3><pre class="code-block">${esc(JSON.stringify({ code: 200, message: "操作成功", data: null }, null, 2))}</pre><div class="drawer-actions">${button("关闭", "close-overlay")}${button("复制详情", "copy-log", "file", "btn primary", `data-index="${index}"`)}</div>`,
		"请求信息、变更内容与响应结果"
	);
	if (rect && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
		const el = $(".drawer");
		const target = el.getBoundingClientRect();
		el.animate(
			[
				{
					clipPath: `inset(${Math.max(0, rect.top)}px 0 ${Math.max(0, innerHeight - rect.bottom)}px 0 round 12px)`,
					transform: `translateX(${rect.left - target.left}px) scaleX(${Math.min(1, rect.width / target.width)})`,
					opacity: 0.5,
				},
				{ clipPath: "inset(0 0 0 0 round 0)", transform: "none", opacity: 1 },
			],
			{ duration: 650, easing: "cubic-bezier(.16,1,.3,1)" }
		);
	}
}
function toggleDictionary(i) {
	const cards = $$(".dictionary-card"),
		grid = $(".dictionary-grid");
	const before = cards.map(el => el.getBoundingClientRect());
	const oldHeight = grid.getBoundingClientRect().height;
	cards.forEach(el => el.getAnimations().forEach(a => a.cancel()));
	grid.getAnimations().forEach(a => a.cancel());
	state.dictOpen = state.dictOpen === i ? -1 : i;
	cards.forEach(el => {
		const open = Number(el.dataset.dict) === state.dictOpen;
		el.classList.toggle("expanded", open);
		$(".dict-title", el).setAttribute("aria-expanded", String(open));
		$(".dict-expanded-content", el).inert = !open;
	});
	if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
	const after = cards.map(el => el.getBoundingClientRect());
	const height = grid.getBoundingClientRect().height;
	const timing = { duration: 460, easing: "cubic-bezier(.22,1,.36,1)" };
	// Animate real dimensions, not scale(): type, borders and icons stay crisp.
	cards.forEach((el, j) => {
		const a = before[j],
			b = after[j];
		el.animate(
			[
				{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px)`, width: a.width + "px", height: a.height + "px" },
				{ transform: "translate(0,0)", width: b.width + "px", height: b.height + "px" },
			],
			timing
		);
		if (Number(el.dataset.dict) === state.dictOpen) {
			const content = $(".dict-expanded-content", el);
			content.getAnimations().forEach(a => a.cancel());
			content.animate(
				[
					{ opacity: 0, transform: "translateY(10px)" },
					{ opacity: 1, transform: "none" },
				],
				{ duration: 300, delay: 90, fill: "backwards", easing: "ease-out" }
			);
		}
	});
	grid.animate([{ height: oldHeight + "px" }, { height: height + "px" }], timing);
}
function updateDictionary(index) {
	const card = $(`[data-dict="${index}"]`);
	if (!card) return;
	const template = document.createElement("template");
	template.innerHTML = dictionaryCard(state.dicts[index], index);
	for (const selector of [".dict-tags", ".color-strip", ".dict-expanded-content", ".dict-footer"]) {
		const target = $(selector, card);
		target.replaceChildren(...$(selector, template.content).childNodes);
	}
}
function editDictionary(index, item = -1) {
	const d = state.dicts[index];
	if (item >= 0 || item === -2) {
		const v = d.items[item] || ["", "", "green"];
		drawer(
			item === -2 ? "新增字典条目" : "编辑字典条目",
			`<form id="dict-item-form" data-index="${index}" data-item="${item}">${formField("显示名称", "name", v[0])}${formField("字典取值", "value", v[1])}${formField("标签颜色", "color", v[2], "text", Object.keys(colorMap))}<div class="drawer-actions">${button("取消", "close-overlay")}<button class="btn primary">保存条目</button></div></form>`,
			d.name
		);
		return;
	}
	drawer(
		d ? "编辑字典类型" : "新增字典类型",
		`<form id="dict-form" data-index="${index}">${formField("字典名称", "name", d?.name)}${formField("字典标识", "key", d?.key)}${formField("说明", "desc", d?.desc)}<div class="drawer-actions">${button("取消", "close-overlay")}<button class="btn primary">保存类型</button></div></form>`
	);
}
function theme(dark, event) {
	if (state.dark === dark) return;
	const x = event?.clientX || innerWidth * 0.9,
		y = event?.clientY || 35;
	document.documentElement.style.setProperty("--tx", `${x}px`);
	document.documentElement.style.setProperty("--ty", `${y}px`);
	const update = () => {
		state.dark = dark;
		document.documentElement.dataset.theme = dark ? "dark" : "light";
		localStorage.setItem("admin-demo-theme", JSON.stringify(dark ? "dark" : "light"));
	};
	if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) document.startViewTransition(update);
	else update();
}
function download(name, content, type = "text/plain") {
	const url = URL.createObjectURL(new Blob([content], { type }));
	const a = document.createElement("a");
	a.href = url;
	a.download = name;
	a.click();
	setTimeout(() => URL.revokeObjectURL(url), 500);
	toast("文件已生成");
}
function commandOpen(query = "") {
	state.commandQuery = query;
	state.commandIndex = 0;
	showOverlay(
		`<div class="command-input">${icon("search")}<input id="command-search" placeholder="搜索页面、用户或动作" aria-label="搜索页面、用户或动作" value="${esc(query)}" autocomplete="off"><button class="kbd" data-action="close-overlay">Esc</button></div><div class="command-body" id="command-results"></div><div class="command-footer"><span>↑ ↓　选择</span><span>↵　打开</span><span>?　问系统</span><span>命令</span></div>`,
		"command"
	);
	renderCommand();
}
function renderCommand() {
	const q = state.commandQuery.trim(),
		ask = q.startsWith("?") || /谁|哪些|权限|角色没人/.test(q),
		target = $("#command-results");
	if (!target) return;
	if (ask) {
		target.innerHTML = `<div class="command-chips">${["谁能删除用户？", "哪些角色没人用？", "哪些用户还没分配角色？"].map(q => button(q, "command-suggest", "", "", `data-value="?${q}"`)).join("")}</div><div class="command-answer">${q.replace("?", "").trim() ? answerQuestion(q) : "输入权限问题，查看当前演示数据中的授权关系。"}</div>${button("在权限星图中查看", "command-graph", "arrow", "command-item active")}`;
		return;
	}
	const matched = routes.filter(r => (r.name + r.id + r.group).toLowerCase().includes(q.toLowerCase()));
	const people = q ? state.users.filter(u => (u.name + u.account).includes(q)) : [];
	const extra = [
		{ name: state.dark ? "切换浅色模式" : "切换深色模式", action: "theme", icon: "sun" },
		{ name: "退出登录", action: "logout", icon: "logout" },
	].filter(a => q && (a.name.includes(q) || q.toLowerCase() === "theme"));
	const recent = !q
		? state.recent
				.map(id => routes.find(r => r.id === id))
				.filter(Boolean)
				.slice(0, 1)
		: [];
	let index = 0;
	const item = (r, recent = false) =>
		`<button class="command-item ${index === state.commandIndex ? "active" : ""}" data-action="navigate" data-route="${r.id}" data-command-index="${index++}">${icon(r.icon)}<b>${r.name}</b><small>${r.group}</small><span class="arrow">↗</span></button>`;
	target.innerHTML = `${recent.length ? '<div class="command-group">最近访问</div>' + recent.map(r => item(r, true)).join("") : ""}${matched.length ? '<div class="command-group">页面</div>' + matched.map(r => item(r)).join("") : ""}${people.length ? '<div class="command-group">用户</div>' + people.map(u => `<button class="command-item" data-action="edit-user" data-id="${u.id}" data-command-index="${index++}">${avatar(u)}${esc(u.name)}<small>@${esc(u.account)}</small></button>`).join("") : ""}${extra.map(a => `<button class="command-item" data-action="${a.action}" data-command-index="${index++}">${icon(a.icon)}${a.name}</button>`).join("")}${!index ? '<div class="empty">没有找到结果，试试输入“用户”或“?权限”。</div>' : ""}`;
}
function answerQuestion(q) {
	if (q.includes("删除"))
		return '<b style="color:var(--text)">周明远、陈思远</b> 拥有删除用户权限。<br>授权链路：用户 → 超级管理员 / 系统管理员 → 用户管理 → 删除用户。';
	if (q.includes("没人") || q.includes("闲置")) return '<b style="color:var(--text)">只读访客</b> 暂未分配用户。<br>可在角色星图中查看关联和权限范围。';
	if (q.includes("没分配")) return '当前 <b style="color:var(--text)">0 位用户</b> 未分配角色。<br>所有演示用户均已关联角色。';
	return "可查询：谁能删除用户、哪些角色没人用、哪些用户还没分配角色。这里依据本地演示数据展示权限链路。";
}

function genericEditor(kind, index = -1) {
	const titles = { role: "角色", menu: "菜单", dept: "部门", post: "岗位", generator: "数据表" };
	let name = "",
		key = "";
	if (index >= 0) {
		if (kind === "role") name = roleNames[index];
		else if (kind === "dept") name = departments[index]?.name;
		else name = $$("tbody tr")[index]?.cells[0]?.textContent;
		key = $$("tbody tr")[index]?.cells[1]?.textContent || "";
	}
	drawer(
		(index < 0 ? "新增" : "编辑") + (titles[kind] || "项目"),
		`<form id="generic-form" data-kind="${kind}" data-index="${index}">${formField((titles[kind] || "项目") + "名称", "name", name)}${formField(kind === "dept" ? "负责人" : "标识 / 编码", "key", kind === "dept" ? departments[index]?.lead || "" : key)}${kind === "role" ? formField("数据权限", "scope", "全部数据权限", "text", ["全部数据权限", "本部门及下级", "本部门", "仅本人"]) : ""}<div class="drawer-actions">${button("取消", "close-overlay")}<button class="btn primary">保存</button></div></form>`,
		"本地前端演示数据"
	);
}
const genericEdits = read("admin-demo-generic", {});
const savedRoles = read("admin-demo-roles", null);
if (savedRoles) roleNames.splice(0, roleNames.length, ...savedRoles);
const savedDepartments = read("admin-demo-departments", null);
if (savedDepartments) departments.splice(0, departments.length, ...savedDepartments);
const permissionEdits = read("admin-demo-permissions", {});
function applyGenericEdits() {
	const edits = genericEdits[state.route];
	if (!edits) return;
	const rows = $$("tbody tr");
	for (const [index, data] of Object.entries(edits)) {
		const row = rows[Number(index)];
		if (row) {
			row.cells[0].textContent = data.name;
			if (row.cells[1]) row.cells[1].textContent = data.key;
		} else if ($("tbody")) {
			const tr = document.createElement("tr");
			const count = $$("thead th").length;
			tr.innerHTML =
				`<td>${esc(data.name)}</td><td>${esc(data.key)}</td>` +
				Array.from({ length: Math.max(0, count - 4) }, () => "<td>—</td>").join("") +
				`<td>${badge()}</td><td>${ib("edit", "generic-edit", "编辑记录", `data-kind="${state.route === "posts" ? "post" : state.route === "menus" ? "menu" : "generator"}" data-index="${index}"`)}</td>`;
			$("tbody").append(tr);
		}
	}
}
function refreshPage() {
	renderPage();
}
// Local scene updates: page/header/SVG/detail container keep their identities.
function updateGraph(replay = false) {
	const panel = $(".graph-panel:has(.live-graph)");
	if (!panel) return;
	updateConstellation($(".live-graph", panel), state.graphFocus, state.graphDetail, replay);
	$(".graph-breadcrumb", panel).textContent = state.graphFocus ? "　/　" + state.graphFocus : "";
	panel.classList.toggle("has-focus", !!state.graphFocus);
	panel.classList.toggle("has-detail", !!state.graphDetail);
	const detail = $(".graph-detail", panel);
	detail.inert = !state.graphDetail;
	detail.setAttribute("aria-hidden", String(!state.graphDetail));
	if (state.graphDetail && detail.dataset.name !== state.graphDetail) {
		const template = document.createElement("template");
		template.innerHTML = graphDetail();
		const content = $(".graph-detail-content", detail);
		content.replaceChildren(...$(".graph-detail-content", template.content).childNodes);
		if (detail.dataset.name && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
			content.getAnimations().forEach(a => a.cancel());
			content.animate(
				[
					{ opacity: 0.55, transform: "translateY(5px)" },
					{ opacity: 1, transform: "none" },
				],
				{ duration: 180, easing: "ease-out" }
			);
		}
		detail.dataset.name = state.graphDetail;
	}
}
function handleGraphAction(action, el) {
	if (action === "graph-pause") {
		const p = $(".graph-panel"),
			paused = p.classList.toggle("paused");
		el.innerHTML = icon(paused ? "play" : "pause") + (paused ? "继续" : "暂停");
		$$("svg", p).forEach(svg => (paused ? svg.pauseAnimations?.() : svg.unpauseAnimations?.()));
		return;
	}
	if (action === "graph-replay") {
		state.graphFocus = "";
		state.graphDetail = "";
		updateGraph(true);
		return;
	}
	if (action === "graph-home") {
		state.graphFocus = "";
		state.graphDetail = "";
		updateGraph();
		return;
	}
	if (action === "graph-close") {
		state.graphDetail = "";
		updateGraph();
		return;
	}
	if (action === "graph-workbench") {
		navigate("dashboard");
		return;
	}
	if (action === "graph-ask") {
		commandOpen("?" + el.dataset.value);
		return;
	}
	const map = {
		"graph-roles": "角色",
		"graph-users": "用户",
		"graph-menus": "菜单",
		"graph-system": "系统管理",
		"graph-monitor": "系统监控",
		"graph-tools": "系统工具",
	};
	if (map[action]) {
		state.graphFocus = map[action];
		state.graphDetail = "";
		updateGraph();
		return;
	}
	const i = Number(el.dataset.index);
	if (action === "graph-monitor-leaf" || action === "graph-tools-leaf") {
		state.graphFocus = action === "graph-tools-leaf" ? "代码生成" : ["操作日志", "登录日志"][i];
		state.graphDetail = state.graphFocus;
	}
	if (action === "graph-role") {
		state.graphFocus = roleNames[i];
		state.graphDetail = roleNames[i];
	}
	if (action === "graph-user") {
		state.graphFocus = state.users[i]?.name || "周明远";
		state.graphDetail = state.graphFocus;
	}
	if (action === "graph-menu") {
		state.graphFocus = menuNames[i];
		state.graphDetail = menuNames[i];
	}
	updateGraph();
}
async function action(action, el, event) {
	const id = Number(el.dataset.id),
		i = Number(el.dataset.index),
		j = Number(el.dataset.item),
		value = el.dataset.value;
	if (action.startsWith("graph-")) {
		handleGraphAction(action, el);
		return;
	}
	switch (action) {
		case "navigate":
			navigate(el.dataset.route);
			break;
		case "collapse":
			state.collapsed = !state.collapsed;
			$(".shell").classList.toggle("collapsed", state.collapsed);
			break;
		case "theme":
			closeOverlay();
			theme(!state.dark, event);
			break;
		case "command":
			commandOpen();
			break;
		case "command-suggest":
			state.commandQuery = value;
			$("#command-search").value = value;
			renderCommand();
			break;
		case "command-graph":
			state.views.roles = "溯源";
			navigate("roles");
			state.graphFocus = "超级管理员";
			state.graphDetail = "超级管理员";
			renderPage();
			break;
		case "close-overlay":
			closeOverlay();
			break;
		case "profile":
			if ($(".profile-menu")) {
				$(".profile-menu").remove();
				break;
			}
			$(".shell").insertAdjacentHTML(
				"beforeend",
				`<div class="profile-menu"><small>已登录为 admin</small>${button("个人信息", "edit-user", "user", "", `data-id="1"`)}${button("退出登录", "logout", "logout", "")}</div>`
			);
			break;
		case "logout":
			state.auth = false;
			localStorage.removeItem("admin-demo-session");
			sessionStorage.removeItem("admin-demo-session");
			overlays.innerHTML = "";
			document.body.style.overflow = "";
			history.replaceState(null, "", "#/login");
			loginPage();
			break;
		case "captcha": {
			const text = ["TV4Z", "8QCU", "K7P2", "M6RX"][Math.floor(Math.random() * 4)];
			el.textContent = text;
			break;
		}
		case "period":
			state.period = value;
			renderPage();
			break;
		case "refresh-dashboard":
			renderPage();
			toast("工作台数据已刷新");
			break;
		case "view":
			state.views[state.route] = value;
			state.graphFocus = "";
			state.graphDetail = "";
			refreshPage();
			break;
		case "reset-filter":
			if (state.route === "users") {
				state.userFilter = "";
				state.userStatus = "全部状态";
				state.userDept = "";
			}
			refreshPage();
			break;
		case "filter-dept":
			state.userDept = ["研发中心", "产品中心", "职能中心"].includes(value) ? (value === "研发中心" ? "" : value) : value;
			renderPage();
			break;
		case "refresh-list":
			refreshPage();
			toast("列表已刷新");
			break;
		case "new-user":
			editUser(0);
			break;
		case "edit-user":
			$(".profile-menu")?.remove();
			editUser(id);
			break;
		case "toggle-user": {
			const u = state.users.find(u => u.id === id);
			if (id === 1) {
				toast("默认演示管理员保持启用");
				break;
			}
			u.active = !u.active;
			persistUsers();
			renderPage();
			break;
		}
		case "delete-user":
			if (id === 1) {
				toast("默认演示管理员不可删除");
				break;
			}
			confirmDialog("删除用户", "删除后，该用户将从本地演示数据中移除。", () => {
				state.users = state.users.filter(u => u.id !== id);
				persistUsers();
				renderPage();
				toast("用户已删除");
			});
			break;
		case "confirm-action": {
			const fn = state.confirmAction;
			closeOverlay();
			fn?.();
			state.confirmAction = null;
			break;
		}
		case "reset-password":
			confirmDialog("重置演示密码", "将该用户的演示密码重置为 admin。", () => toast("演示密码已重置为 admin"));
			break;
		case "user-role": {
			const u = state.users.find(u => u.id === id);
			state.views.roles = "溯源";
			navigate("roles");
			state.graphFocus = u.role;
			state.graphDetail = u.role;
			renderPage();
			break;
		}
		case "export-users":
			download(
				"用户列表.csv",
				"\uFEFF姓名,账号,部门,岗位,角色,手机号,状态\n" +
					state.users.map(u => [u.name, u.account, u.dept, u.post, u.role, u.phone, u.active ? "正常" : "停用"].map(csvCell).join(",")).join("\n"),
				"text/csv;charset=utf-8"
			);
			break;
		case "export-logs":
			download("操作日志.json", JSON.stringify(logs, null, 2), "application/json");
			break;
		case "log-detail":
			logDetail(Number(el.dataset.log), el);
			break;
		case "copy-log":
			try {
				await navigator.clipboard.writeText(JSON.stringify(logs[i], null, 2));
				toast("详情已复制");
			} catch {
				toast("浏览器未允许复制，请从详情中选择文本");
			}
			break;
		case "role-trace":
			state.views.roles = "溯源";
			state.graphFocus = roleNames[i];
			state.graphDetail = roleNames[i];
			renderPage();
			break;
		case "new-role":
			genericEditor("role");
			break;
		case "edit-role":
			genericEditor("role", i);
			break;
		case "new-menu":
			genericEditor("menu");
			break;
		case "new-dept":
			genericEditor("dept");
			break;
		case "new-post":
			genericEditor("post");
			break;
		case "import-table":
			genericEditor("generator");
			break;
		case "generic-edit":
			if (el.dataset.kind === "dict") editDictionary(i);
			else genericEditor(el.dataset.kind, i);
			break;
		case "dept-select":
			state.dept = i;
			updateDepartment();
			break;
		case "zoom-in":
			state.zoom = Math.min(1.5, state.zoom + 0.15);
			updateDepartment();
			break;
		case "zoom-out":
			state.zoom = Math.max(0.55, state.zoom - 0.15);
			updateDepartment();
			break;
		case "zoom-reset":
			state.zoom = 1;
			updateDepartment();
			break;
		case "dict-expand":
			toggleDictionary(i);
			break;
		case "dict-color":
			state.dicts[i].items[j][2] = value;
			persistDicts();
			updateDictionary(i);
			break;
		case "dict-default":
			state.dicts[i].default = j;
			persistDicts();
			updateDictionary(i);
			break;
		case "dict-toggle": {
			const d = state.dicts[i];
			d.disabled ??= [];
			d.disabled = d.disabled.includes(j) ? d.disabled.filter(v => v !== j) : [...d.disabled, j];
			persistDicts();
			updateDictionary(i);
			break;
		}
		case "new-dict":
			editDictionary(-1);
			break;
		case "edit-dict":
			editDictionary(i);
			break;
		case "edit-dict-item":
			editDictionary(i, j);
			break;
		case "new-dict-item":
			editDictionary(i, -2);
			break;
		case "setting-captcha":
			state.draft ??= { ...state.settings };
			state.draft.captcha = !state.draft.captcha;
			renderPage();
			break;
		case "setting-theme":
			state.draft ??= { ...state.settings };
			state.draft.appearance = { 浅色: "light", 深色: "dark", 跟随系统: "auto" }[value];
			renderPage();
			break;
		case "settings-save":
			state.settings = { ...state.draft };
			state.draft = null;
			localStorage.setItem("admin-demo-settings", JSON.stringify(state.settings));
			theme(state.settings.appearance === "dark" || (state.settings.appearance === "auto" && matchMedia("(prefers-color-scheme: dark)").matches), event);
			renderPage();
			toast("参数已保存");
			break;
		case "settings-discard":
			state.draft = null;
			renderPage();
			break;
		case "settings-diff":
			drawer("查看差异", `<pre class="code-block">${esc(JSON.stringify({ 原配置: state.settings, 新配置: state.draft }, null, 2))}</pre>`);
			break;
		case "settings-section":
			if (value === "0") window.scrollTo({ top: 0, behavior: "smooth" });
			else $("#setting-" + value)?.scrollIntoView({ behavior: "smooth", block: "center" });
			break;
		case "show-password":
			$("#demo-password").textContent = $("#demo-password").textContent === "admin" ? "••••••" : "admin";
			break;
		case "generate-code":
			download(
				"UserManagement.vue",
				`<template>\n  <section>\n    <h1>用户管理</h1>\n    <table><thead><tr><th>姓名</th><th>账号</th><th>部门</th></tr></thead>\n    <tbody><tr v-for="user in users" :key="user.id"><td>{{ user.name }}</td><td>{{ user.account }}</td><td>{{ user.dept }}</td></tr></tbody></table>\n  </section>\n</template>\n<script setup>\nimport { ref } from 'vue';\nconst users = ref(${JSON.stringify(state.users, null, 2)});\n<\/script>\n<style scoped>table{border-collapse:collapse;width:100%}th,td{text-align:left;padding:12px;border-bottom:1px solid #ddd}</style>`
			);
			break;
	}
}
function csvCell(v) {
	const s = String(v);
	return '"' + (/^[=+\-@]/.test(s) ? "'" : "") + s.replaceAll('"', '""') + '"';
}
document.addEventListener("click", event => {
	const el = event.target.closest("[data-action]");
	if (el) {
		event.preventDefault();
		action(el.dataset.action, el, event);
	} else if (event.target.matches("[data-backdrop]")) closeOverlay();
	if (!event.target.closest(".profile-menu,[data-action=profile]")) $(".profile-menu")?.remove();
});
document.addEventListener("submit", event => {
	const form = event.target;
	event.preventDefault();
	if (form.id === "login-form") {
		login(form);
		return;
	}
	if (form.id === "user-form") {
		saveUser(form);
		return;
	}
	if (form.id === "graph-question") {
		commandOpen("?" + new FormData(form).get("question"));
		return;
	}
	if (form.dataset.filter) {
		const data = new FormData(form);
		if (form.dataset.filter === "users") {
			state.userFilter = String(data.get("keyword"));
			state.userStatus = String(data.get("status"));
			renderPage();
		} else {
			const key = String(data.get("keyword")).toLowerCase();
			let count = 0;
			$$("tbody tr").forEach(row => {
				const visible = row.textContent.toLowerCase().includes(key) && data.get("status") !== "停用";
				row.hidden = !visible;
				if (visible) count++;
			});
			toast(`找到 ${count} 条匹配记录`);
		}
		return;
	}
	if (form.id === "dict-form") {
		const data = Object.fromEntries(new FormData(form)),
			i = Number(form.dataset.index);
		if (state.dicts.some((d, j) => j !== i && d.key === data.key)) {
			toast("字典标识已存在");
			return;
		}
		if (i < 0) state.dicts.push({ ...data, items: [] });
		else Object.assign(state.dicts[i], data);
		persistDicts();
		closeOverlay();
		renderPage();
		toast("字典类型已保存");
		return;
	}
	if (form.id === "dict-item-form") {
		const data = Object.fromEntries(new FormData(form)),
			i = Number(form.dataset.index),
			j = Number(form.dataset.item),
			item = [data.name, data.value, data.color];
		if (j === -2) state.dicts[i].items.push(item);
		else state.dicts[i].items[j] = item;
		persistDicts();
		closeOverlay();
		renderPage();
		toast("字典条目已保存");
		return;
	}
	if (form.id === "generic-form") {
		const data = Object.fromEntries(new FormData(form)),
			kind = form.dataset.kind,
			i = Number(form.dataset.index);
		if (kind === "role") {
			if (i >= 0) roleNames[i] = data.name;
			else roleNames.push(data.name);
			state.views.roles = "列表";
			localStorage.setItem("admin-demo-roles", JSON.stringify(roleNames));
		} else if (kind === "dept") {
			if (i >= 0) {
				departments[i].name = data.name;
				departments[i].lead = data.key;
			} else departments.push({ name: data.name, lead: data.key, parent: 0, x: 500, y: 535, count: 0 });
			state.views.departments = "列表";
			localStorage.setItem("admin-demo-departments", JSON.stringify(departments));
		} else {
			genericEdits[state.route] ??= {};
			const baseCount = { menus: routes.length, posts: 4, generator: 3 }[state.route] || 0;
			const nextIndex = Math.max(baseCount, ...Object.keys(genericEdits[state.route]).map(key => Number(key) + 1));
			genericEdits[state.route][i < 0 ? nextIndex : i] = data;
			localStorage.setItem("admin-demo-generic", JSON.stringify(genericEdits));
			if (state.route === "menus") state.views.menus = "列表";
		}
		closeOverlay();
		refreshPage();
		toast("已保存到演示数据");
		return;
	}
});
document.addEventListener("input", event => {
	if (event.target.id === "command-search") {
		state.commandQuery = event.target.value;
		state.commandIndex = 0;
		renderCommand();
	}
	if (event.target.id === "dept-search") {
		$$(".tree-line.child").forEach(el => (el.hidden = !el.textContent.includes(event.target.value)));
	}
});
document.addEventListener("change", event => {
	if (event.target.matches("[data-check-all]")) $$(".row-check").forEach(el => (el.checked = event.target.checked));
	if (event.target.matches("[data-permission]")) {
		permissionEdits[event.target.dataset.permission] = event.target.checked;
		localStorage.setItem("admin-demo-permissions", JSON.stringify(permissionEdits));
		toast(event.target.checked ? "已授予该演示权限" : "已移除该演示权限");
	}
});
document.addEventListener("keydown", event => {
	if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k" && state.auth) {
		event.preventDefault();
		if ($(".command")) closeOverlay();
		else commandOpen();
		return;
	}
	if (event.key === "Escape") {
		closeOverlay();
		$(".profile-menu")?.remove();
		return;
	}
	if ($(".command") && ["ArrowDown", "ArrowUp", "Enter"].includes(event.key)) {
		const items = $$(".command-item");
		if (!items.length) return;
		event.preventDefault();
		if (event.key === "Enter") {
			(items[state.commandIndex] || items[0]).click();
			return;
		}
		state.commandIndex = (state.commandIndex + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
		items.forEach((el, i) => el.classList.toggle("active", i === state.commandIndex));
		items[state.commandIndex].scrollIntoView({ block: "nearest" });
		return;
	}
	if (event.key === "Tab" && $(".overlay")) {
		const items = $$('button:not(:disabled),input,select,textarea,[tabindex="0"]', overlays).filter(el => el.getClientRects().length);
		if (items.length) {
			const first = items[0],
				last = items.at(-1);
			if (event.shiftKey && document.activeElement === first) {
				event.preventDefault();
				last.focus();
			} else if (!event.shiftKey && document.activeElement === last) {
				event.preventDefault();
				first.focus();
			}
		}
	}
	if ((event.key === "Enter" || event.key === " ") && event.target.matches("g[role=button],tr[role=button]")) {
		event.preventDefault();
		action(event.target.dataset.action, event.target, event);
	}
});
window.addEventListener("hashchange", () => {
	const id = location.hash.replace("#/", "");
	if (state.auth && routes.some(r => r.id === id)) {
		state.route = id;
		refreshPage();
	}
});
if (state.auth) {
	const id = location.hash.replace("#/", "");
	if (routes.some(r => r.id === id)) state.route = id;
	renderShell();
} else loginPage();

function updateDepartment() {
	const temp = document.createElement("div");
	temp.innerHTML = departmentsPage();
	for (const selector of [".dept-info", ".dept-members", ".graph-svg"]) {
		const old = $(selector),
			next = $(selector, temp);
		if (old && next) {
			old.replaceWith(next);
			if (selector === ".graph-svg") $$(".dept-node,.dept-line", next).forEach(el => (el.style.animation = "none"));
		}
	}
}
