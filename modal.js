function openModal() {
    if (document.getElementById("extension-modal")) return

    const host = document.createElement("div")
    host.id = "extension-modal"

    const root = host.attachShadow({ mode: "open" })
    root.innerHTML = ``
    root.getElementById("close").addEventListener("click", () => host.remove())
    document.body.appendChild(host)
}