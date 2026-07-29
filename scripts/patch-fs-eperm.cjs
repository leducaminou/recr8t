/**
 * Windows junction-point EPERM fix for Next.js build on Node.js 24.
 * Injected via NODE_OPTIONS=--require ./scripts/patch-fs-eperm.cjs
 *
 * webpack/enhanced-resolve's readdir walks parent dirs of node_modules,
 * hitting Windows junction points (Application Data, Cookies, Ma musique...)
 * that return EPERM. We intercept readdir and return [] for any path
 * outside the project root.
 */
const origFs = require("fs");

const PROJECT_ROOT = "D:\\Projects\\recr8t\\recr8t";
const PROJECT_ROOT_SLASH = "D:/Projects/recr8t/recr8t";

function isOutsideProject(p) {
  if (!p || typeof p !== "string") return false;
  const normalized = p.replace(/\//g, "\\");
  return (
    !normalized.startsWith(PROJECT_ROOT) &&
    !normalized.startsWith("D:\\Projects") // allow broader project tree
  );
}

// Patch async readdir (callback style)
const origReaddir = origFs.readdir;
origFs.readdir = function patchedReaddir(p) {
  if (isOutsideProject(p)) {
    const cb = arguments[arguments.length - 1];
    if (typeof cb === "function") {
      process.nextTick(cb, null, []);
      return;
    }
  }
  return origReaddir.apply(origFs, arguments);
};

// Patch promises.readdir
const origReaddirPromise = origFs.promises.readdir;
origFs.promises.readdir = async function patchedReaddirPromise(p, options) {
  if (isOutsideProject(p)) return [];
  return origReaddirPromise.call(origFs.promises, p, options);
};

// Patch readdirSync
const origReaddirSync = origFs.readdirSync;
origFs.readdirSync = function patchedReaddirSync(p, options) {
  if (isOutsideProject(p)) return [];
  return origReaddirSync.call(origFs, p, options);
};
