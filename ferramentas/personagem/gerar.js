// Gera a capa e a foto de perfil com o personagem do canal.
// Uso: node ferramentas/personagem/gerar.js [pasta] [--nome MUHLIPE] [--slogan "..."] [--selo "..."] [--semente 7]
// Usa o desenho oficial (identidade-visual/personagem-recorte.png) no estilo "rabisco" (papel claro, preto e rosa).
// --estilo vermelho: capa antiga escura/vermelha. --desenho "": personagem antigo em SVG (só no estilo vermelho).
// Precisa do Playwright com Chromium.
const path = require("path");
const fs = require("fs");
const { chromium } = require("playwright");

const args = process.argv.slice(2);
const opcoes = {};
let pasta = "saida";
const recorte = path.resolve(__dirname, "../../identidade-visual/personagem-recorte.png");
if (fs.existsSync(recorte)) opcoes.desenho = "file://" + recorte;
for (let i = 0; i < args.length; i++) {
  if (args[i].startsWith("--")) opcoes[args[i].slice(2)] = args[++i] ?? "";
  else pasta = args[i];
}
if (opcoes.desenho && !opcoes.desenho.startsWith("file://")) opcoes.desenho = "file://" + path.resolve(opcoes.desenho);

(async () => {
  fs.mkdirSync(pasta, { recursive: true });
  const browser = await chromium.launch();
  const estilo = opcoes.estilo || "rabisco";
  delete opcoes.estilo;
  const html = "file://" + path.resolve(__dirname, estilo === "vermelho" ? "personagem.html" : "rabisco.html");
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
