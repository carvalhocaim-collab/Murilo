// Gera a capa e a foto de perfil com o personagem do canal.
// Uso: node ferramentas/personagem/gerar.js [pasta] [--nome MUHLIPE] [--slogan "..."] [--selo "..."] [--semente 7]
// Precisa do Playwright com Chromium.
const path = require("path");
const fs = require("fs");
const { chromium } = require("playwright");

const args = process.argv.slice(2);
const opcoes = {};
let pasta = "saida";
for (let i = 0; i < args.length; i++) {
  if (args[i].startsWith("--")) opcoes[args[i].slice(2)] = args[++i] ?? "";
  else pasta = args[i];
}

(async () => {
  fs.mkdirSync(pasta, { recursive: true });
  const browser = await chromium.launch();
  const html = "file://" + path.resolve(__dirname, "personagem.html");
  const pecas = [
    { modo: "capa", w: 2048, h: 1152, arquivo: "capa-youtube-personagem.png" },
    { modo: "perfil", w: 800, h: 800, arquivo: "foto-perfil-personagem.png" },
  ];
  for (const p of pecas) {
    const page = await browser.newPage({ viewport: { width: p.w, height: p.h }, deviceScaleFactor: 1 });
    const q = new URLSearchParams({ modo: p.modo, ...opcoes });
    await page.goto(`${html}?${q}`);
    await page.waitForFunction(() => window.pronto === true);
    const destino = path.join(pasta, p.arquivo);
    await page.screenshot({ path: destino, clip: { x: 0, y: 0, width: p.w, height: p.h } });
    console.log("salvo:", destino);
    await page.close();
  }
  await browser.close();
})();
