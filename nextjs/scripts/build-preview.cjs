const fs = require("node:fs");
const path = require("node:path");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const ts = require("typescript");

const root = path.resolve(__dirname, "..");
const output = path.resolve(root, "../docs/index.html");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const inline = (file, mime) => {
  const data = fs.readFileSync(path.join(root, "public", file)).toString("base64");
  return `data:${mime};base64,${data}`;
};
const company = JSON.parse(read("data/company.json"));
const { outputText } = ts.transpileModule(read("app/page.tsx"), {
  compilerOptions: {
    jsx: ts.JsxEmit.React,
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
    esModuleInterop: true,
  },
});
const imports = {
  "./Interaction": () => null,
  "next/image": ({ unoptimized, ...props }) => React.createElement("img", props),
  "../data/company.json": company,
};
const compiled = {};
const requirePageModule = name => {
  if (!Object.hasOwn(imports, name)) throw new Error(`Unsupported preview import: ${name}`);
  return imports[name];
};
new Function("React", "exports", "require", "process", outputText)(
  React, compiled, requirePageModule, { env: {} },
);
const html = renderToStaticMarkup(React.createElement(compiled.default)).replace(
  /src="(\/[^"]+\.(webp|png))"/g,
  (_, file, format) => `src="${inline(file.slice(1), `image/${format}`)}"`,
);
const media = { webp: "image/webp", svg: "image/svg+xml", ttf: "font/ttf" };
const styleAssets = new Map();
const css = read("app/style.css")
  .replace('@import "tailwindcss";', "")
  .replace(/url\(\x27\/([^')]+)\.(webp|svg|ttf)\x27\)/g, (_, file, ext) => {
    const resource = `${file}.${ext}`;
    if (!styleAssets.has(resource)) {
      styleAssets.set(resource, {name: `--preview-asset-${styleAssets.size + 1}`, ext});
    }
    return `var(${styleAssets.get(resource).name})`;
  });
const assetStyles = Array.from(styleAssets, ([resource, asset]) =>
  `${asset.name}:url(${inline(resource, media[asset.ext])})`,
).join(";");
const navigation = `const menu = document.querySelector(".mobile-menu");
menu.addEventListener("click", event => { if (event.target.closest("a")) menu.open = false; });
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menu.open) {
    menu.open = false;
    menu.querySelector("summary").focus();
  }
});`;
const crew = ["three.min", "settings", "scene"].map(name =>
  `<script>${read(`public/crew/${name}.js`).replaceAll("</script", "<\\/script")}</script>`,
).join("\n");
const page = `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="description" content="Дорожное строительство, содержание автодорог и производство асфальтобетона. Услуги и контакты ДСК Гранит.">
<title>ДСК Гранит — дорожное строительство в Нижегородской области</title>
<link rel="icon" type="image/svg+xml" href="${inline("granit-icon.svg", "image/svg+xml")}">
<style>:root{${assetStyles}}
${css}</style>
</head>
<body>
${html}
<script>${navigation}</script>
${crew}
</body>
</html>
`;
fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, page);
console.log(output);
