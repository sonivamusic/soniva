#!/bin/sh
# Yeni sürümü derler: sh yeni/derle.sh   (React, react-dom ve esbuild gerekir; çıktı app.js depoya eklenir)
cd "$(dirname "$0")" || exit 1
M="${SONIVA_MODULLER:-/opt/npm-tools/node_modules}"
E="$(command -v esbuild || echo "$M/.bin/esbuild")"
NODE_PATH="$M" "$E" src/main.tsx --bundle --minify --target=es2020 --jsx=automatic --define:process.env.NODE_ENV='"production"' --legal-comments=eof --outfile=app.js
