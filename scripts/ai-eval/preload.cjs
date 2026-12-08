// Lets server modules (which import 'server-only') run in this Node script.
const Module = require('module')
const path = require('path')
const empty = path.join(__dirname, 'empty.cjs')
const orig = Module._resolveFilename
Module._resolveFilename = function (request, ...rest) {
  if (request === 'server-only') return empty
  return orig.call(this, request, ...rest)
}
