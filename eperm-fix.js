// Patch fs.readdir and fs.readdirSync to silently ignore EPERM errors
// on Windows junction point paths (Application Data, Cookies, etc.)
const fs = require('fs');
const origReaddir = fs.readdir;
const origReaddirSync = fs.readdirSync;

fs.readdir = function(p, opts, cb) {
  if (typeof opts === 'function') { cb = opts; opts = {}; }
  return origReaddir.call(fs, p, opts, function(err, files) {
    if (err && err.code === 'EPERM') return cb(null, []);
    return cb(err, files);
  });
};

fs.readdirSync = function(p, opts) {
  try {
    return origReaddirSync.call(fs, p, opts);
  } catch (e) {
    if (e.code === 'EPERM') return [];
    throw e;
  }
};
