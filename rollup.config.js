/**
 * Run using npx rollup -c
 */

import resolve from "@rollup/plugin-node-resolve";
import commonjs from "@rollup/plugin-commonjs";

export default [
  // ESM build
  {
    input: "container.js",
    output: { file: "dist/ex-component.js", format: "esm", sourcemap: true },
    plugins: [resolve(), commonjs()],
    external: [] 
  },
  {
    input: "container.js",
    output: { file: "demo/js/ex-component.js", format: "esm", sourcemap: true },
    plugins: [resolve(), commonjs()],
    external: [] 
  },
  // UMD/IIFE for browsers (single file usable via <script>)
  {
    input:  "dist/ex-component.js",
    output: {
      file: "dist/ex-component.umd.js",
      format: "umd",
      name: "ex-component",
      sourcemap: true
    },
    plugins: [resolve(), commonjs()]
  }
];