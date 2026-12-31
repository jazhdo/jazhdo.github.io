import { defineConfig } from "astro/config";

// For if any script modules are parsed by vite
const firebasePaths = {
    "firebase/app": "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js",
    "firebase/firestore": "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js",
    "firebase/auth": "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js"
};

export default defineConfig({
    vite: {
        plugins: [
            {
                name: "Firebase Import Map",
                enforce: "pre",
                resolveId(id) {
                    if (firebasePaths[id]) {
                        return {
                            id: firebasePaths[id],
                            external: true
                        }
                    }
                }
            }
        ]
    }
});