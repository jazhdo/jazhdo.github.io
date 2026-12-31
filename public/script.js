// v0.2.5

/**
 * Handle info logs
 * 
 * @param {string} data 
 * @param {string} process 
 */
function info(data, process) {
    const now = new Date();
    console.info(`[${now.toISOString()}] [${process}]: ${data}`);
}
/**
 * Handle error logs
 * 
 * @param {string} error The error message
 * @param {string} process The process that errored
 * @param {boolean} toAlert Whether or not to show it as a alert to the client (default true)
 */
function err(error, process, toAlert = true) {
    console.error(`[${(new Date()).toISOString()}] [${process} Error]: ${error}`);
    if (toAlert) alert(process + " gave error: " + error);
}
/**
 * Load a script after page loads
 * 
 * @param {string} url The url of the script to load
 * @param {() => {}} callback What to run afterwards
 */
function loadScript(url, callback = () => {}) {
    info("Loading " + url, "Dynamic Script");
    let script = document.createElement("script");
    script.type = "text/javascript";
    script.src = url;

    script.onload = callback;
    script.onerror = e => err((e instanceof Event) ? e.type : e, "Dynamic Script", false);
    document.head.appendChild(script);
}
/**
 * Fetch JSON data
 * 
 * @param {string} url 
 * @returns The JSON data in the format of {ok: true, data: JSON_Data} if OK and {ok: false, data: (int)status} if not
 */
async function getJSON(url) {
    let response;
    try {
        response = await fetch(url);
    } catch (error) {
        err(error, "getJSON");
        return {
            ok: false,
            data: error
        }
    }
    if (response.ok) {
        response = await response.json();
        return {
            ok: true,
            data: response
        };
    } else {
        return {
            ok: false,
            data: response.status
        }
    }
}
/**
 * Copy text to clipboard
 * 
 * @param {string} text The text to copy
 */
async function copy(text) {
    try {
        await navigator.clipboard.writeText(text);
        info(`Copied message: "${text}"`, "Copy");
    } catch (e) {
        err(e, "Copy");
    }
}
/**
 * Test if online
 * 
 * @returns Whether or not we are online
 */
async function networkTest() {
    // If client is not connected to any interfaces
    if (!navigator.onLine) return false;

    try {
        let response = await fetch("https://jazhdo.pages.dev");
        if (response.ok) return true;
        response = await fetch("https://jazhdo.github.io");
        if (response.ok) return true;
    } catch (error) {
        err("Error: " + error, "Network Test", false);
    }

    return false;
}
// Check if there are updates
async function checkLastUpdated() {
    const currentVersion = document.getElementById("darktest").textContent.match(/v(\d+).(\d+).(\d+)/).slice(1, 4);
    if (!(await networkTest())) {
        err("Network offline.", "Version", false);
        return;
    }
    let response = await getJSON("https://api.github.com/repos/jazhdo/jazhdo.github.io/commits?per_page=1");
    if (!response.ok) return;
    const latestVersion = response.data[0].commit.message.match(/v(\d+).(\d+).(\d+)/)?.slice(1, 4);
    if (!latestVersion) return;
    if (currentVersion[0] !== latestVersion[0] || currentVersion[1] !== latestVersion[1] || currentVersion[2] !== latestVersion[2]) {
        err(`Version outdated. Please hard refresh the page to get the latest content (Latest: v${latestVersion.join(".")}, Current: v${currentVersion.join(".")}).`, "Version");
    } else {
        info("Up to date (v" + latestVersion.join(".") + " & v" + currentVersion.join(".") + ").", "Version");
    }
}
/**
 * Stuff to run after cookies have been accepted
 */
async function afterCookies() {
    // Analytics
    // Possibly add data collection in the future
    const parser = new UAParser();
    const userAgent = parser.getResult();
    // const now = new Date();
    console.log(userAgent);
}
/**
 * Check and update mode
 */
function updateMode() {
    const mode = getLightmode();
    document.querySelectorAll("*").forEach(e => (mode ? e.classList.remove("darkmode") : e.classList.add("darkmode")));
    info("Color theme updated to " + (mode ? "light" : "dark") + ".", "Lightmode");
}
/**
 * Determines whether or not lightmode is to be used
 * 
 * @returns whether or not lightmode should be used
 */
function getLightmode() {
    let mode = localStorage.getItem("lightmode");
    switch (mode) {
        case "dark":
            return false;
        case "light":
            return true;
        case "auto":
            if (window.matchMedia("(prefers-color-scheme: light)").matches) return true;
            if (window.matchMedia("(prefers-color-scheme: dark)").matches) return false;
            else {
                info("Mode was auto, but no type was detected. Defaulting to light mode.", "Lightmode");
                return true;
            }
        default:
            err("localStorage item 'lightmode' returned neither dark, light, or auto. Defaulting to light mode.", "Lightmode");
            localStorage.setItem("lightmode", "light");
            return true;
    }
}
/**
 * Show a custom alert instead of alert() (non-blocking)
 * 
 * @param {string} message 
 */
function showAlert(message) {
    const box = document.createElement("div");
    const content = document.createElement("p");
    const button = document.createElement("button");

    box.id = "customAlert";
    content.id = "alertMessage";
    button.id = "alertClose";
    if (!getLightmode()) [box, content, button].forEach(e => e.className = "darkmode");

    content.append(message);
    button.innerText = "OK";
    button.onclick = () => box.remove();

    box.append(content, button);
    document.getElementById("main").after(box);
}
/**
 * Handle cookie accept/decline
 * 
 * @param {boolean} status Accepted? then true, otherwise false
 */
function manageCookies(status) {
    if (status === true) {
        info("Accepted.", "Cookies");
        loadScript("https://cdn.jsdelivr.net/npm/ua-parser-js/dist/ua-parser.min.js", afterCookies);
        localStorage.setItem("cookies", JSON.stringify({ value: true, time: Date.now() }));
    } else if (status === false) {
        info("Declined.", "Cookies");
        localStorage.setItem("cookies", JSON.stringify({ value: false, time: Date.now() }))
    } else {
        err(`When calling function manageCookies in script.js, status gave the value: ${status} instead of true or false.`, "Cookies", false);
    }
    document.getElementById("cookies")?.remove();
}
// Show cookies banner
function addCookiesBar() {
    const box = document.createElement("div"), heading = document.createElement("h2"),
    text = document.createElement("p"), privacyLink = document.createElement("a"),
    acceptButton = document.createElement("button"), declineButton = document.createElement("button");

    heading.innerText = "This website uses data storage tools.";
    privacyLink.innerText = "privacy policy";
    privacyLink.href = "/privacy/";
    acceptButton.innerText = "Accept";
    declineButton.innerText = "Decline";

    acceptButton.onclick = () => manageCookies(true);
    declineButton.onclick = () => manageCookies(false);

    box.id = "cookies";
    heading.className = "cookieheading";
    acceptButton.className = "cookiebutton";
    declineButton.className = "cookiebutton";
    if (!getLightmode()) [box, text, heading, acceptButton, declineButton].forEach(e => e.className.add("darkmode"));

    text.append("Accept our ", privacyLink, ", storage tools, and analytics.", document.createElement("br"), acceptButton, declineButton);
    box.append(heading, text);
    document.getElementById("main").after(box);
}

// Initial check (All pages)

// Default localStorage values
Object.entries({ lightmode: "auto" }).forEach(([key, value]) => {
    if (!localStorage.getItem(key)) localStorage.setItem(key, value);
});

// Lightmode
updateMode();
// Add lightmode button
const lightmodeButton = document.createElement("button");
lightmodeButton.id = "lightmode";
lightmodeButton.className = "footer";
lightmodeButton.textContent = "Current Mode: " + localStorage.getItem("lightmode");
/**
 * Response to the light mode/dark mode button being clicked (Not set light mode)
 */
function lightmode() {
    let mode = localStorage.getItem("lightmode");
    let modes = ["auto", "light", "dark"];
    localStorage.setItem("lightmode", modes[(modes.indexOf(mode) + 1) % 3]);
    updateMode();
    lightmodeButton.innerHTML = "Current Mode: " + localStorage.getItem("lightmode");
}
lightmodeButton.onclick = lightmode;
if (!getLightmode()) lightmodeButton.classList.add("darkmode");
document.querySelector('a[href="/terms/"]').after(lightmodeButton);
// Listen for changes
window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    if (localStorage.getItem("lightmode") === "auto") updateMode();
});

// Cookies Banner
getJSON("/privacy.json").then(result => {
    if (result.ok) {
        const cookiesUpdated = new Date(result.data.newest);
        let cookies;
        if (!localStorage.getItem("cookies")) addCookiesBar();
        else {
            cookies = JSON.parse(localStorage.getItem("cookies"));
            if (cookies.time < cookiesUpdated.getTime()) addCookiesBar();
            if (cookies.value === true) loadScript("https://cdn.jsdelivr.net/npm/ua-parser-js/dist/ua-parser.min.js", afterCookies);
        }
        info("Status: " + cookies?.value, "Cookies");
    } else err("Privacy data: " + result.data, "Cookies", false);
});
// Eruda for mobile debugging
if (localStorage.getItem("eruda") == "1") loadScript("https://cdn.jsdelivr.net/npm/eruda", () => eruda.init());
// Check version
checkLastUpdated();

info("Initial Code Completed.", "Script");
