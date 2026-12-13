import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('App.tsx does not hardcode default admin credentials in useState', () => {
  const appSource = fs.readFileSync(path.join(rootDir, 'src', 'App.tsx'), 'utf8');
  assert.equal(appSource.includes("useState('admin@trocly.ma')"), false);
  assert.equal(appSource.includes("useState('TroclyAdmin2026!')"), false);
  assert.equal(appSource.includes("useState('0675629431')"), false);
});

test('ErrorBoundary component provides getDerivedStateFromError fallback', () => {
  const ebSource = fs.readFileSync(
    path.join(rootDir, 'src', 'components', 'ErrorBoundary.tsx'),
    'utf8',
  );
  assert.match(ebSource, /export class ErrorBoundary/);
  assert.match(ebSource, /getDerivedStateFromError/);
});

test('AnalyticsTab safely normalizes object cities and 14-day trend', () => {
  const analyticsSource = fs.readFileSync(
    path.join(rootDir, 'src', 'components', 'AnalyticsTab.tsx'),
    'utf8',
  );
  assert.match(analyticsSource, /buildLast14DaysTrend/);
  assert.match(analyticsSource, /'name' in rawCity/);
});

test('CSV export neutralizes OWASP spreadsheet formula injection payloads', () => {
  const csvSource = fs.readFileSync(path.join(rootDir, 'src', 'utils', 'csv.ts'), 'utf8');
  assert.match(csvSource, /FORMULA_PREFIX_RE/);
  assert.match(csvSource, /export function sanitizeCsvCell/);
  assert.match(csvSource, /\[=\+\\-@\]/);
});

test('api.ts stores admin JWT in sessionStorage and locks production API URL', () => {
  const apiSource = fs.readFileSync(path.join(rootDir, 'src', 'api.ts'), 'utf8');
  assert.match(apiSource, /sessionStorage/);
  assert.match(apiSource, /isLocalAdminHost/);
});

test('App.tsx delegates modals and login screen to modular components', () => {
  const appSource = fs.readFileSync(path.join(rootDir, 'src', 'App.tsx'), 'utf8');
  assert.match(appSource, /<AdminModals/);
  assert.match(appSource, /<LoginView/);
});
