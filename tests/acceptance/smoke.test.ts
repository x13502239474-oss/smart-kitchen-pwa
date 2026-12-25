import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const DIST = path.resolve(process.cwd(), 'dist');

describe('Production Build & GitHub Pages PWA Acceptance Smoke', () => {
  it('dist/index.html exists and uses relative paths (no root-absolute asset 404 on GitHub Pages)', () => {
    const indexPath = path.join(DIST, 'index.html');
    expect(fs.existsSync(indexPath), 'Run npm run build before acceptance tests').toBe(true);
    const html = fs.readFileSync(indexPath, 'utf8');
    expect(html).toContain('<div id="root"></div>');
    expect(html).not.toMatch(/(?:src|href)="\/(?!\/)/);
  });

  it('PWA manifest, service worker, offline fallback, icons and local WebP photos exist in dist/', () => {
    const manifestPath = path.join(DIST, 'manifest.webmanifest');
    expect(fs.existsSync(manifestPath)).toBe(true);
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    expect(manifest.start_url).toBe('./');
    expect(manifest.display).toBe('standalone');
    expect(Array.isArray(manifest.icons) && manifest.icons.length >= 3).toBe(true);

    expect(fs.existsSync(path.join(DIST, 'sw.js'))).toBe(true);
    expect(fs.existsSync(path.join(DIST, 'offline.html'))).toBe(true);
    expect(fs.existsSync(path.join(DIST, 'icons', 'icon-192.png'))).toBe(true);
    expect(fs.existsSync(path.join(DIST, 'icons', 'icon-512.png'))).toBe(true);
    expect(fs.existsSync(path.join(DIST, 'icons', 'apple-touch-icon.png'))).toBe(true);

    const photosDir = path.join(DIST, 'images', 'recipes');
    expect(fs.existsSync(photosDir)).toBe(true);
    const webps = fs.readdirSync(photosDir).filter((f) => f.endsWith('.webp'));
    expect(webps.length).toBeGreaterThanOrEqual(30);
  });
});
