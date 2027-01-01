import fs from 'fs';
import path from 'path';
import os from 'os';

/**
 * Resolve ordered storage candidates for a JSON file.
 * Priority:
 *   1. process.env.DATA_DIR (Docker volume / Render persistent disk)
 *   2. ./src/data/<filename> (local project data directory)
 *   3. os.tmpdir()/teachmelegal-<filename> (ephemeral writable fallback)
 */
export function getJsonFilePaths(filename) {
  if (process.env.DATA_DIR) {
    return [path.resolve(process.env.DATA_DIR, filename)];
  }

  return [
    ...new Set([
      path.resolve(process.cwd(), 'src', 'data', filename),
      path.resolve(os.tmpdir(), `teachmelegal-${filename}`),
    ]),
  ];
}

/**
 * Load persistent JSON array from the highest-priority readable file, falling
 * back cleanly to bundled seed data inside src/data/<filename> or fallbackData.
 */
export function loadJsonArray(globalKey, filename, fallbackData = []) {
  if (Array.isArray(global[globalKey])) {
    return global[globalKey];
  }

  const paths = getJsonFilePaths(filename);
  const usingExplicitDataDir = Boolean(process.env.DATA_DIR);
  let loaded = null;

  for (const fp of paths) {
    try {
      if (fs.existsSync(fp)) {
        const raw = fs.readFileSync(fp, 'utf-8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && (usingExplicitDataDir || parsed.length > 0)) {
          loaded = parsed;
          break;
        }
      }
    } catch (e) {
      // Ignore corrupt/unreadable candidate and continue
    }
  }

  if (loaded === null) {
    try {
      const seedPath = path.resolve(process.cwd(), 'src', 'data', filename);
      if (fs.existsSync(seedPath)) {
        const seedParsed = JSON.parse(fs.readFileSync(seedPath, 'utf-8'));
        if (Array.isArray(seedParsed) && seedParsed.length > 0) {
          loaded = seedParsed;
        }
      }
    } catch (e) {
      // Ignore
    }
  }

  global[globalKey] = Array.isArray(loaded) ? loaded : [...fallbackData];

  // Ensure persistent DATA_DIR or tmp has an initial copy
  saveJsonArray(globalKey, filename, global[globalKey]);
  return global[globalKey];
}

/**
 * Write JSON array across writable candidate destinations without failing on
 * read-only code layers.
 */
export function saveJsonArray(globalKey, filename, data) {
  global[globalKey] = data;
  const serialized = JSON.stringify(data, null, 2);
  const paths = getJsonFilePaths(filename);

  for (const fp of paths) {
    try {
      const dir = path.dirname(fp);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(fp, serialized, 'utf-8');
    } catch (e) {
      // Expected on read-only layers; continue to remaining writable targets
    }
  }
}

/**
 * Resolve upload directories so runtime uploads work seamlessly inside Docker
 * persistent volumes (/var/data or /app/data), Next.js standalone public/, and /tmp.
 */
export function getUploadPaths(relativeSubpath = '') {
  const safeSubpath = relativeSubpath.replace(/^\/+/, '');
  if (process.env.UPLOAD_DIR) {
    return [path.resolve(process.env.UPLOAD_DIR, safeSubpath)];
  }
  if (process.env.DATA_DIR) {
    return [path.resolve(process.env.DATA_DIR, 'uploads', safeSubpath)];
  }

  return [
    ...new Set([
      path.resolve(process.cwd(), 'public', safeSubpath),
      path.resolve(os.tmpdir(), 'teachmelegal-uploads', safeSubpath),
    ]),
  ];
}
