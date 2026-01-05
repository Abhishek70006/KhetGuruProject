import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import svgr from "vite-plugin-svgr";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    svgr({
      svgrOptions: {
        icon: true,
        // This will transform your SVG to a React component
        exportType: "named",
        namedExport: "ReactComponent",
      },
    }),
  ],
});

// import { defineConfig } from "vite";
// import react from "@vitejs/plugin-react";
// import svgr from "vite-plugin-svgr";

// export default defineConfig({
//   plugins: [
//     react(),
//     svgr({
//       svgrOptions: {
//         icon: true,
//         exportType: "named",
//         namedExport: "ReactComponent", // Enables CRA-style imports
//       },
//     }),
//   ],
//   server: {
//     port: 5173, // default Vite dev port
//     proxy: {
//       "/api": {
//         target: "https://rmspro.geecomindia.in", // backend server
//         changeOrigin: true, // rewrite Origin header
//         secure: true, // keep SSL validation
//       },
//     },
//   },
// });
