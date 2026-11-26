import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { build } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const BOOKS = [
  { slug: 'phys10', short: 'فیزیک ۱۰', subject: 'فیزیک' },
  { slug: 'phys11', short: 'فیزیک ۱۱', subject: 'فیزیک' },
  { slug: 'phys12', short: 'فیزیک ۱۲', subject: 'فیزیک' },
  { slug: 'chem10', short: 'شیمی ۱۰', subject: 'شیمی' },
  { slug: 'chem11', short: 'شیمی ۱۱', subject: 'شیمی' },
  { slug: 'chem12', short: 'شیمی ۱۲', subject: 'شیمی' },
  { slug: 'math10', short: 'ریاضی ۱۰', subject: 'ریاضی' },
  { slug: 'math11', short: 'ریاضی ۱۱', subject: 'ریاضی' },
  { slug: 'math12', short: 'ریاضی ۱۲', subject: 'ریاضی' },
];

const LAB_BENCHES = [
  { slug: 'physics', appDir: 'lab-physics', short: '⚡ میز فیزیک', color: 'cyan' },
  { slug: 'chemistry', appDir: 'lab-chemistry', short: '🧪 میز شیمی', color: 'emerald' },
  { slug: 'math', appDir: 'lab-math', short: '📐 میز ریاضی', color: 'violet' },
];

function createPortalBarSnippet(activeKey, isLab = false) {
  const homeHref = '../../';
  const bookPrefix = isLab ? '../../books/' : '../';
  const labPrefix = isLab ? '../' : '../../labs/';

  const labPills = LAB_BENCHES.map((l) => {
    const isActive = isLab && l.slug === activeKey;
    return `<a href="${labPrefix}${l.slug}/" class="tpb-lab${isActive ? ' tpb-lab-active' : ''}">${l.short}</a>`;
  }).join('');

  const bookPills = BOOKS.map((b) => {
    const isActive = !isLab && b.slug === activeKey;
    return `<a href="${bookPrefix}${b.slug}/" class="tpb-pill${isActive ? ' tpb-active' : ''}">${b.short}</a>`;
  }).join('');

  return `
<!-- Unified Tajrobi Portal Top Navigation Bar -->
<style>
  #tajrobi-portal-bar {
    position: relative;
    z-index: 60;
    direction: rtl;
    font-family: 'Vazirmatn', system-ui, sans-serif;
    background: linear-gradient(90deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%);
    color: #e2e8f0;
    border-bottom: 1px solid rgba(148, 163, 184, 0.22);
    font-size: 12px;
  }
  #tajrobi-portal-bar .tpb-inner {
    max-width: 1440px;
    margin: 0 auto;
    padding: 6px 12px;
    display: flex;
    align-items: center;
    gap: 8px;
    overflow-x: auto;
    scrollbar-width: none;
  }
  #tajrobi-portal-bar .tpb-inner::-webkit-scrollbar { display: none; }
  #tajrobi-portal-bar .tpb-home {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
    background: rgba(99, 102, 241, 0.28);
    border: 1px solid rgba(129, 140, 248, 0.55);
    color: #ffffff;
    text-decoration: none;
    font-weight: 800;
    padding: 4px 11px;
    border-radius: 9999px;
    transition: background 0.15s ease;
    white-space: nowrap;
  }
  #tajrobi-portal-bar .tpb-home:hover {
    background: rgba(99, 102, 241, 0.5);
  }
  #tajrobi-portal-bar .tpb-sep {
    width: 1px;
    height: 18px;
    background: rgba(148, 163, 184, 0.28);
    flex-shrink: 0;
  }
  #tajrobi-portal-bar .tpb-pills {
    display: flex;
    align-items: center;
    gap: 5px;
    flex-shrink: 0;
  }
  #tajrobi-portal-bar .tpb-lab {
    color: #fde68a;
    background: rgba(245, 158, 11, 0.14);
    border: 1px solid rgba(251, 191, 36, 0.35);
    text-decoration: none;
    padding: 3px 9px;
    border-radius: 9999px;
    font-weight: 800;
    white-space: nowrap;
    transition: all 0.15s ease;
  }
  #tajrobi-portal-bar .tpb-lab:hover {
    color: #ffffff;
    background: rgba(245, 158, 11, 0.35);
  }
  #tajrobi-portal-bar .tpb-lab.tpb-lab-active {
    color: #0f172a;
    background: linear-gradient(135deg, #fbbf24, #f97316);
    border-color: rgba(255, 255, 255, 0.35);
    box-shadow: 0 1px 8px rgba(245, 158, 11, 0.45);
  }
  #tajrobi-portal-bar .tpb-pill {
    color: #cbd5e1;
    text-decoration: none;
    padding: 3px 9px;
    border-radius: 8px;
    font-weight: 600;
    white-space: nowrap;
    border: 1px solid transparent;
    transition: all 0.15s ease;
  }
  #tajrobi-portal-bar .tpb-pill:hover {
    color: #ffffff;
    background: rgba(255, 255, 255, 0.1);
  }
  #tajrobi-portal-bar .tpb-pill.tpb-active {
    color: #ffffff;
    background: linear-gradient(135deg, #4f46e5, #06b6d4);
    border-color: rgba(255, 255, 255, 0.25);
    font-weight: 800;
    box-shadow: 0 1px 6px rgba(79, 70, 229, 0.45);
  }
</style>
<nav id="tajrobi-portal-bar" aria-label="ناوبری سایت جامع کنکور تجربی">
  <div class="tpb-inner">
    <a href="${homeHref}" class="tpb-home">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
      <span>سایت اصلی</span>
    </a>
    <span class="tpb-sep"></span>
    <div class="tpb-pills">${labPills}</div>
    <span class="tpb-sep"></span>
    <div class="tpb-pills">${bookPills}</div>
  </div>
</nav>
`;
}

async function main() {
  const t0 = Date.now();
  const distDir = path.resolve(rootDir, 'dist');
  fs.rmSync(distDir, { recursive: true, force: true });

  const totalTargets = 1 + BOOKS.length + LAB_BENCHES.length;

  console.log(`=== [1/${totalTargets}] Building Unified Portal Hub ===`);
  await build({
    configFile: false,
    root: rootDir,
    base: './',
    plugins: [react(), tailwindcss()],
    build: {
      outDir: distDir,
      emptyOutDir: true,
    },
    logLevel: 'warn',
  });

  for (let i = 0; i < BOOKS.length; i++) {
    const book = BOOKS[i];
    const appDir = path.resolve(rootDir, 'apps', book.slug);
    const outDir = path.resolve(distDir, 'books', book.slug);
    if (!fs.existsSync(appDir)) {
      throw new Error(`Missing sub-app directory: ${appDir}`);
    }
    console.log(`=== [${i + 2}/${totalTargets}] Building ${book.slug} (${book.short}) ===`);
    await build({
      configFile: false,
      root: appDir,
      base: './',
      plugins: [react(), tailwindcss()],
      build: {
        outDir,
        emptyOutDir: true,
      },
      logLevel: 'warn',
    });

    const htmlPath = path.join(outDir, 'index.html');
    const html = fs.readFileSync(htmlPath, 'utf-8');
    const injected = html.replace(/(<body[^>]*>)/i, `$1${createPortalBarSnippet(book.slug, false)}`);
    fs.writeFileSync(htmlPath, injected, 'utf-8');
  }

  for (let j = 0; j < LAB_BENCHES.length; j++) {
    const lab = LAB_BENCHES[j];
    const appDir = path.resolve(rootDir, 'apps', lab.appDir);
    const outDir = path.resolve(distDir, 'labs', lab.slug);
    if (!fs.existsSync(appDir)) {
      throw new Error(`Missing lab bench directory: ${appDir}`);
    }
    console.log(`=== [${1 + BOOKS.length + j + 1}/${totalTargets}] Building labs/${lab.slug} (${lab.short}) ===`);
    await build({
      configFile: false,
      root: appDir,
      base: './',
      plugins: [react(), tailwindcss()],
      build: {
        outDir,
        emptyOutDir: true,
      },
      logLevel: 'warn',
    });

    const htmlPath = path.join(outDir, 'index.html');
    const html = fs.readFileSync(htmlPath, 'utf-8');
    const injected = html.replace(/(<body[^>]*>)/i, `$1${createPortalBarSnippet(lab.slug, true)}`);
    fs.writeFileSync(htmlPath, injected, 'utf-8');
  }

  fs.writeFileSync(path.join(distDir, '.nojekyll'), '');

  const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
  console.log(`\n✓ Built Unified Portal + ${BOOKS.length} books + ${LAB_BENCHES.length} Free Lab Benches into dist/ in ${elapsed}s!`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
