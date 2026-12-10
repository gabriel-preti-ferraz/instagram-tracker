function openModal() {
    if (document.getElementById("extension-modal")) return

    const host = document.createElement("div")
    host.id = "extension-modal"

    const index = host.attachShadow({ mode: "open" })

    index.innerHTML = `
    <div style="position:fixed; top:50%; left:50%; transform:translate(-50%,-50%);
                z-index:2147483647; background:#fff; color:#000; padding:24px;
                border:1px solid #ccc; border-radius:8px">
        <h1>TEST</h1>
        <button id="close">Close</button>
    </div>`
    index.getElementById("close").addEventListener("click", () => host.remove())
    document.body.appendChild(host)
}

chrome.runtime.sendMessage({ type: "READY_CONTENT" }).then((response) => {
    if (response?.openModal) openModal()
})