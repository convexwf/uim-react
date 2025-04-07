#!/usr/bin/env bash
# build.sh - 前端构建
set -e
cd "$(dirname "$0")/.."
npm run build
