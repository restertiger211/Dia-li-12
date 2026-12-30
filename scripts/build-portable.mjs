import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const rootDir = process.cwd();
const distOfflineDir = path.join(rootDir, 'dist-offline');
const portableDir = path.join(rootDir, 'portable');
const mobileOfflineHtmlPath = path.join(rootDir, 'DiaLi12-HK1-Mobile-Offline.html');
const backupOfflineHtmlPath = path.join(portableDir, 'DiaLi12-HK1-Offline.html');
const exePath = path.join(rootDir, 'DiaLi12-HK1-Portable.exe');

console.log('1. Đang build bản PWA chuẩn (dist/)...');
execFileSync('cmd.exe', ['/c', 'npm.cmd', 'run', 'build'], { cwd: rootDir, stdio: 'inherit' });

console.log('\n2. Đang build bản IIFE tương thích 100% file:// & điện thoại offline (dist-offline/)...');
execFileSync('cmd.exe', ['/c', 'npx.cmd', 'vite', 'build', '--config', 'vite.offline.config.js'], {
  cwd: rootDir,
  stdio: 'inherit',
});

console.log('\n3. Đang đóng gói 1 file HTML duy nhất 100% offline cho điện thoại (Android & iOS)...');
const cssPath = path.join(distOfflineDir, 'app.css');
const jsPath = path.join(distOfflineDir, 'app.js');
const iconSvgPath = path.join(rootDir, 'public', 'icon.svg');

if (!fs.existsSync(cssPath) || !fs.existsSync(jsPath)) {
  throw new Error('Không tìm thấy app.css hoặc app.js trong dist-offline/');
}

const cssContent = fs.readFileSync(cssPath, 'utf8').replace(/<\/style>/gi, '<\\/style>');
const jsContent = fs.readFileSync(jsPath, 'utf8').replace(/<\/script>/gi, '<\\/script>');
const iconDataUri =
  'data:image/svg+xml;base64,' + fs.readFileSync(iconSvgPath).toString('base64');

// Pure self-contained HTML:
// - ZERO external URLs (no Google Fonts, no CDN) -> loads instantly in Airplane Mode!
// - Classic <script> (IIFE, NO type="module") -> runs directly via file:// and content:// on Android & iOS!
const offlineHtml = `<!doctype html>
<html lang="vi">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <meta name="theme-color" content="#0284c7" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="default" />
    <meta name="apple-mobile-web-app-title" content="Địa lí 12 HK1" />
    <meta name="mobile-web-app-capable" content="yes" />
    <title>Địa lí 12 HK1 (2026–2027) | Ôn tập & Thi thử Offline</title>
    <link rel="icon" type="image/svg+xml" href="${iconDataUri}" />
    <link rel="apple-touch-icon" href="${iconDataUri}" />
    <style>
${cssContent}
    </style>
  </head>
  <body class="bg-slate-50 text-slate-800 antialiased selection:bg-sky-200 selection:text-sky-900">
    <div id="root"></div>
    <script>window.__DIALI12_SINGLEFILE__ = true;</script>
    <script>
${jsContent}
    </script>
  </body>
</html>
`;

// Strict offline verification checks
if (offlineHtml.includes('./assets/') || offlineHtml.includes('fonts.googleapis.com')) {
  throw new Error('Phát hiện liên kết tài nguyên ngoài trong bản Mobile Offline HTML!');
}
if (offlineHtml.includes('type="module"')) {
  throw new Error('Bản Mobile Offline HTML không được chứa type="module" để đảm bảo chạy trên file://!');
}

fs.mkdirSync(portableDir, { recursive: true });
fs.writeFileSync(mobileOfflineHtmlPath, offlineHtml, 'utf8');
fs.writeFileSync(backupOfflineHtmlPath, offlineHtml, 'utf8');

console.log(
  `✔ Đã tạo bản Điện thoại Offline (Android & iOS): ${mobileOfflineHtmlPath} (${(
    Buffer.byteLength(offlineHtml, 'utf8') / 1024
  ).toFixed(1)} KB)`
);

console.log('\n4. Đang biên dịch bản Windows Portable (.exe) 1 double-click...');
const cscCandidates = [
  'C:\\Windows\\Microsoft.NET\\Framework64\\v4.0.30319\\csc.exe',
  'C:\\Windows\\Microsoft.NET\\Framework\\v4.0.30319\\csc.exe',
];
const cscPath = cscCandidates.find((p) => fs.existsSync(p));
if (!cscPath) {
  throw new Error('Không tìm thấy trình biên dịch C# (.NET Framework csc.exe) trên máy.');
}

const launcherCs = path.join(portableDir, 'Launcher.cs');
execFileSync(
  cscPath,
  [
    '/nologo',
    '/optimize+',
    '/codepage:65001',
    '/utf8output',
    '/target:winexe',
    `/out:${exePath}`,
    `/resource:${mobileOfflineHtmlPath},DiaLi12.index.html`,
    '/r:System.dll',
    '/r:System.Drawing.dll',
    '/r:System.Windows.Forms.dll',
    launcherCs,
  ],
  { cwd: rootDir, stdio: 'inherit' }
);

const stat = fs.statSync(exePath);
console.log(`\n✔ THÀNH CÔNG TOÀN BỘ!`);
console.log(`   • Bản Điện thoại 100% Offline : ${mobileOfflineHtmlPath}`);
console.log(`   • Bản Windows 1 Double-Click  : ${exePath} (${(stat.size / 1024).toFixed(1)} KB)`);
console.log(`   • Bản Web PWA Offline (HTTPS) : ${path.join(rootDir, 'dist')}`);
