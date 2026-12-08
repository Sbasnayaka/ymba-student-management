# Local development script for Windows machines with Application Control policies
# that block the native SWC binary. Uses WASM fallback + Webpack.

$env:NEXT_TEST_WASM = "1"
$env:NEXT_TEST_WASM_DIR = (Resolve-Path ".\node_modules\@next\swc-wasm-nodejs").Path

npm run dev -- --webpack
