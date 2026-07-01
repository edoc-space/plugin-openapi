import e from "react";
import { jsx as t, jsxs as n } from "react/jsx-runtime";
//#region src/index.tsx
var r = [
	"get",
	"post",
	"put",
	"patch",
	"delete",
	"options",
	"head",
	"trace"
];
function i({ title: r, source: i, operations: a = [], groupBy: s = "tag", showSearch: c = !0, defaultExpanded: l = !1 }) {
	let [d, h] = e.useState(""), [g, _] = e.useState({
		loading: !1,
		error: null,
		title: null,
		version: null,
		operations: []
	});
	e.useEffect(() => {
		if (!i || a.length > 0) {
			_({
				loading: !1,
				error: null,
				title: null,
				version: null,
				operations: []
			});
			return;
		}
		let e = new AbortController();
		return _((e) => ({
			...e,
			loading: !0,
			error: null
		})), fetch(i, { signal: e.signal }).then((e) => {
			if (!e.ok) throw Error(`OpenAPI source returned ${e.status}`);
			return e.json();
		}).then((t) => {
			if (e.signal.aborted) return;
			let n = u(t);
			_({
				loading: !1,
				error: null,
				title: n.info?.title ?? null,
				version: n.info?.version ?? null,
				operations: f(n)
			});
		}).catch((t) => {
			e.signal.aborted || _({
				loading: !1,
				error: t instanceof Error ? t.message : "Не удалось загрузить OpenAPI спецификацию.",
				title: null,
				version: null,
				operations: []
			});
		}), () => e.abort();
	}, [i, a.length]);
	let v = a.length > 0 ? a : g.operations, y = e.useMemo(() => m(v, d), [v, d]), b = r || g.title || "API Reference", x = e.useMemo(() => p(y, s), [y, s]);
	return /* @__PURE__ */ n("section", {
		className: "edoc-openapi",
		children: [
			/* @__PURE__ */ n("header", {
				className: "edoc-openapi__header",
				children: [/* @__PURE__ */ n("div", { children: [
					/* @__PURE__ */ t("p", {
						className: "edoc-plugin-eyebrow",
						children: "OpenAPI"
					}),
					/* @__PURE__ */ t("h2", { children: b }),
					g.version ? /* @__PURE__ */ n("p", {
						className: "edoc-openapi__version",
						children: ["Версия ", g.version]
					}) : null
				] }), i ? /* @__PURE__ */ t("a", {
					href: i,
					children: "Спецификация"
				}) : null]
			}),
			c && v.length > 3 ? /* @__PURE__ */ n("label", {
				className: "edoc-openapi__search",
				children: [/* @__PURE__ */ t("span", { children: "Фильтр API" }), /* @__PURE__ */ t("input", {
					type: "search",
					value: d,
					placeholder: "Метод, путь, тег или описание",
					onChange: (e) => h(e.currentTarget.value)
				})]
			}) : null,
			g.loading ? /* @__PURE__ */ t("p", {
				className: "edoc-openapi__empty",
				children: "Загружаем спецификацию..."
			}) : null,
			g.error ? /* @__PURE__ */ t("p", {
				className: "edoc-openapi__error",
				children: g.error
			}) : null,
			!g.loading && v.length === 0 && !g.error ? /* @__PURE__ */ t("p", {
				className: "edoc-openapi__empty",
				children: "Добавьте список operations или подключите источник спецификации."
			}) : null,
			v.length > 0 && y.length === 0 ? /* @__PURE__ */ t("p", {
				className: "edoc-openapi__empty",
				children: "По этому фильтру endpoints не найдены."
			}) : null,
			x.length > 0 ? /* @__PURE__ */ t("div", {
				className: "edoc-openapi__groups",
				children: x.map((e) => /* @__PURE__ */ n("section", {
					className: "edoc-openapi__group",
					children: [s === "tag" ? /* @__PURE__ */ n("h3", { children: [e.title, /* @__PURE__ */ t("span", { children: e.operations.length })] }) : null, /* @__PURE__ */ t("div", {
						className: "edoc-openapi__operations",
						children: e.operations.map((e) => /* @__PURE__ */ t(o, {
							operation: e,
							defaultExpanded: l
						}, `${e.method}:${e.path}:${e.operationId ?? ""}`))
					})]
				}, e.title))
			}) : null
		]
	});
}
function a(e) {
	return /* @__PURE__ */ t(i, { ...e });
}
function o({ operation: e, defaultExpanded: r }) {
	let i = h(e);
	return /* @__PURE__ */ n("article", {
		className: "edoc-openapi__operation",
		children: [
			/* @__PURE__ */ n("div", {
				className: "edoc-openapi__route",
				children: [/* @__PURE__ */ t("span", {
					"data-method": e.method.toLowerCase(),
					children: e.method.toUpperCase()
				}), /* @__PURE__ */ t("code", { children: e.path })]
			}),
			e.summary ? /* @__PURE__ */ t("h4", { children: e.summary }) : null,
			e.description ? /* @__PURE__ */ t("p", { children: e.description }) : null,
			e.operationId ? /* @__PURE__ */ t("code", {
				className: "edoc-openapi__operation-id",
				children: e.operationId
			}) : null,
			e.tags?.length ? /* @__PURE__ */ t("div", {
				className: "edoc-openapi__tags",
				children: e.tags.map((e) => /* @__PURE__ */ t("small", { children: e }, e))
			}) : null,
			i ? /* @__PURE__ */ n("details", {
				className: "edoc-openapi__details",
				open: r,
				children: [/* @__PURE__ */ t("summary", { children: "Детали endpoint" }), /* @__PURE__ */ t(s, { operation: e })]
			}) : null
		]
	});
}
function s({ operation: e }) {
	return /* @__PURE__ */ n("div", {
		className: "edoc-openapi__details-content",
		children: [
			e.parameters?.length ? /* @__PURE__ */ n("section", {
				className: "edoc-openapi__subsection",
				children: [/* @__PURE__ */ t("h5", { children: "Parameters" }), /* @__PURE__ */ t("div", {
					className: "edoc-openapi__table-wrap",
					children: /* @__PURE__ */ n("table", {
						className: "edoc-openapi__table",
						children: [/* @__PURE__ */ t("thead", { children: /* @__PURE__ */ n("tr", { children: [
							/* @__PURE__ */ t("th", { children: "Имя" }),
							/* @__PURE__ */ t("th", { children: "Где" }),
							/* @__PURE__ */ t("th", { children: "Тип" }),
							/* @__PURE__ */ t("th", { children: "Описание" })
						] }) }), /* @__PURE__ */ t("tbody", { children: e.parameters.map((e) => /* @__PURE__ */ n("tr", { children: [
							/* @__PURE__ */ n("td", { children: [/* @__PURE__ */ t("code", { children: e.name }), e.required ? /* @__PURE__ */ t("strong", { children: "required" }) : null] }),
							/* @__PURE__ */ t("td", { children: e.in }),
							/* @__PURE__ */ t("td", { children: C(e.schema) }),
							/* @__PURE__ */ t("td", { children: e.description ?? "" })
						] }, `${e.in}:${e.name}`)) })]
					})
				})]
			}) : null,
			e.requestBody ? /* @__PURE__ */ n("section", {
				className: "edoc-openapi__subsection",
				children: [
					/* @__PURE__ */ t("h5", { children: "Request body" }),
					e.requestBody.description ? /* @__PURE__ */ t("p", { children: e.requestBody.description }) : null,
					/* @__PURE__ */ t(c, { content: e.requestBody.content })
				]
			}) : null,
			e.responses ? /* @__PURE__ */ n("section", {
				className: "edoc-openapi__subsection",
				children: [/* @__PURE__ */ t("h5", { children: "Responses" }), /* @__PURE__ */ t("div", {
					className: "edoc-openapi__responses",
					children: Object.entries(e.responses).map(([e, r]) => /* @__PURE__ */ n("article", {
						className: "edoc-openapi__response",
						children: [/* @__PURE__ */ n("div", { children: [/* @__PURE__ */ t("code", { children: e }), r.description ? /* @__PURE__ */ t("span", { children: r.description }) : null] }), /* @__PURE__ */ t(c, { content: r.content })]
					}, e))
				})]
			}) : null
		]
	});
}
function c({ content: e }) {
	return !e || Object.keys(e).length === 0 ? null : /* @__PURE__ */ t("div", {
		className: "edoc-openapi__media",
		children: Object.entries(e).map(([e, r]) => /* @__PURE__ */ n("div", {
			className: "edoc-openapi__media-item",
			children: [/* @__PURE__ */ t("code", { children: e }), /* @__PURE__ */ t(l, { schema: r.schema })]
		}, e))
	});
}
function l({ schema: e }) {
	if (!e) return /* @__PURE__ */ t("span", { children: "schema" });
	let r = e.properties ? Object.entries(e.properties) : [];
	return /* @__PURE__ */ n("div", {
		className: "edoc-openapi__schema",
		children: [
			/* @__PURE__ */ t("span", { children: C(e) }),
			e.description ? /* @__PURE__ */ t("p", { children: e.description }) : null,
			r.length > 0 ? /* @__PURE__ */ t("ul", { children: r.slice(0, 8).map(([e, r]) => /* @__PURE__ */ n("li", { children: [/* @__PURE__ */ t("code", { children: e }), /* @__PURE__ */ t("span", { children: C(r) })] }, e)) }) : null
		]
	});
}
function u(e) {
	return w(e) ? {
		info: w(e.info) ? {
			title: T(e.info.title),
			version: T(e.info.version)
		} : void 0,
		paths: w(e.paths) ? Object.fromEntries(Object.entries(e.paths).filter(([, e]) => w(e)).map(([e, t]) => [e, d(t)])) : void 0
	} : {};
}
function d(e) {
	let t = {}, n = b(e.parameters);
	n && (t.parameters = n);
	for (let i of r) {
		let r = e[i];
		if (!w(r)) continue;
		let a = [...n ?? [], ...b(r.parameters) ?? []];
		t[i] = {
			summary: T(r.summary),
			description: T(r.description),
			operationId: T(r.operationId),
			tags: E(r.tags),
			parameters: a.length > 0 ? a : void 0,
			requestBody: g(r.requestBody),
			responses: _(r.responses)
		};
	}
	return t;
}
function f(e) {
	if (!e.paths) return [];
	let t = [];
	for (let [n, i] of Object.entries(e.paths)) for (let e of r) {
		let r = i[e];
		r && t.push({
			method: e,
			path: n,
			summary: r.summary,
			description: r.description,
			operationId: r.operationId,
			tags: r.tags,
			parameters: r.parameters,
			requestBody: r.requestBody,
			responses: r.responses
		});
	}
	return t;
}
function p(e, t) {
	if (t === "none") return [{
		title: "Operations",
		operations: e
	}];
	let n = /* @__PURE__ */ new Map();
	for (let t of e) {
		let e = t.tags?.length ? t.tags : ["Без тега"];
		for (let r of e) n.set(r, [...n.get(r) ?? [], t]);
	}
	return Array.from(n.entries()).map(([e, t]) => ({
		title: e,
		operations: t
	}));
}
function m(e, t) {
	let n = t.trim().toLocaleLowerCase("ru-RU");
	return n === "" ? e : e.filter((e) => [
		e.method,
		e.path,
		e.summary,
		e.description,
		e.operationId,
		...e.tags ?? [],
		...(e.parameters ?? []).map((e) => `${e.name} ${e.description ?? ""}`)
	].join(" ").toLocaleLowerCase("ru-RU").includes(n));
}
function h(e) {
	return !!(e.parameters?.length || e.requestBody || e.responses && Object.keys(e.responses).length > 0);
}
function g(e) {
	if (w(e)) return {
		description: T(e.description),
		required: e.required === !0,
		content: y(e.content)
	};
}
function _(e) {
	if (!w(e)) return;
	let t = Object.fromEntries(Object.entries(e).filter((e) => w(e[1])).map(([e, t]) => [e, v(t)]));
	return Object.keys(t).length > 0 ? t : void 0;
}
function v(e) {
	return {
		description: T(e.description),
		content: y(e.content)
	};
}
function y(e) {
	if (!w(e)) return;
	let t = Object.fromEntries(Object.entries(e).filter(([, e]) => w(e)).map(([e, t]) => [e, { schema: S(t.schema) }]));
	return Object.keys(t).length > 0 ? t : void 0;
}
function b(e) {
	if (!Array.isArray(e)) return;
	let t = e.map(x).filter((e) => e !== null);
	return t.length > 0 ? t : void 0;
}
function x(e) {
	if (!w(e)) return null;
	let t = T(e.name), n = T(e.in);
	return !t || !n ? null : {
		name: t,
		in: n,
		required: e.required === !0,
		description: T(e.description),
		schema: S(e.schema)
	};
}
function S(e) {
	if (!w(e)) return;
	let t = w(e.properties) ? Object.fromEntries(Object.entries(e.properties).map(([e, t]) => [e, S(t)]).filter((e) => e[1] !== void 0)) : void 0;
	return {
		$ref: T(e.$ref),
		type: T(e.type),
		format: T(e.format),
		description: T(e.description),
		enum: Array.isArray(e.enum) ? e.enum : void 0,
		items: S(e.items),
		properties: t && Object.keys(t).length > 0 ? t : void 0,
		required: E(e.required)
	};
}
function C(e) {
	return e ? e.$ref ? e.$ref.split("/").pop() || e.$ref : e.enum?.length ? e.enum.map((e) => String(e)).join(" | ") : e.type === "array" ? `${C(e.items)}[]` : e.type === "object" && e.properties ? "object" : e.type ? e.format ? `${e.type}:${e.format}` : e.type : "schema" : "schema";
}
function w(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
function T(e) {
	return typeof e == "string" && e.trim() !== "" ? e.trim() : void 0;
}
function E(e) {
	if (!Array.isArray(e)) return;
	let t = e.filter((e) => typeof e == "string" && e.trim() !== "").map((e) => e.trim());
	return t.length > 0 ? t : void 0;
}
//#endregion
export { a as ApiReference, i as OpenApi };
