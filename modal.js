async function openModal() {
    if (document.getElementById("extension-modal")) return

    const host = document.createElement("div")
    host.id = "extension-modal"

    const root = host.attachShadow({ mode: "open" })
    
    const load = (file) => fetch(chrome.runtime.getURL(file)).then((res => res.text()))
    const [html, css] = await Promise.all([load("modal.html"), load("modal.css")])

    root.innerHTML = `<style>${css}</style>${html}`
    root.getElementById("close").addEventListener("click", () => host.remove())
    document.body.appendChild(host)
}