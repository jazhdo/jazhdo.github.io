import { defineConfig } from "astro/config";

export default defineConfig({
    vite: {
        resolve: {
            alias: {
                "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js": "firebase/app",
                "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js": "firebase/firestore"
            }
        }
    }
})