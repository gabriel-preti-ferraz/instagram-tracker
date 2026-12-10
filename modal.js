async function openModal(api) {
    if (document.getElementById("extension-modal")) return

    const host = document.createElement("div")
    host.id = "extension-modal"
    const root = host.attachShadow({ mode: "open" })

    const load = (file) => fetch(chrome.runtime.getURL(file)).then((res) => res.text())
    const [html, css] = await Promise.all([load("modal.html"), load("modal.css")])
    root.innerHTML = `<style>${css}</style>${html}`

    root.getElementById("close").addEventListener("click", () => host.remove())
    setupTabs(root)
    await setupLists(root, api)
    setupLoadButtons(root, api)

    document.body.appendChild(host)
    loadFont()
}

function setupTabs(root) {
    const tabs = root.querySelectorAll(".tab")
    const panels = root.querySelectorAll("[data-panel]")

    tabs.forEach((tab) => {
        tab.addEventListener("click", () => {
            tabs.forEach((t) => t.classList.toggle("active", t === tab))
            panels.forEach((p) => (p.hidden = p.dataset.panel !== tab.dataset.tab))
        })
    })
}

function formatDate(date) {
    if (!date) return "Never loaded"
    return new Date(date).toLocaleString(undefined, { dateStyle: "short", timeStyle: "short" })
}

async function runLoad(button, task) {
    button.disabled = true
    button.textContent = "Loading..."
    try {
        await task()
    } catch (err) {
        console.error(err)
    } finally {
        button.disabled = false
        button.textContent = "Load"
    }
}

function setupLoadButtons(root, api) {
    root.querySelectorAll("[data-load]").forEach((button) => {
        const id = button.dataset.load

        button.addEventListener("click", () =>
            runLoad(button, async () => {
                const { users, loadedAt, emptyText } = await api.loadList(id)
                renderList(root, id, users, { emptyText })
                root.querySelector(`[data-date="${id}"]`).textContent = formatDate(loadedAt)
            })
        )
    })
}

function createAvatar(url) {
    const avatar = document.createElement("span")
    avatar.className = "avatar"

    if (url) {
        const img = document.createElement("img")
        img.src = url
        img.alt = ""
        img.referrerPolicy = "no-referrer"
        img.addEventListener("error", () => img.remove())
        avatar.appendChild(img)
    }

    return avatar
}

function renderList(root, id, users, { onSelect, onLoad, emptyText = "Nothing to show yet." } = {}) {
    const list = root.getElementById(id)
    list.replaceChildren()

    if (users.length === 0) {
        const empty = document.createElement("li")
        empty.className = "empty"
        empty.textContent = emptyText
        list.appendChild(empty)
        return
    }

    users.forEach((profile) => {
        const { username, avatar, change } = profile
        const item = document.createElement("li")
        const user = document.createElement(onSelect ? "button" : "a")
        user.className = "user"

        if (change) {
            const sign = document.createElement("span")
            sign.className = `change ${change === "+" ? "positive" : "negative"}`
            sign.textContent = change === "+" ? "+" : "−"
            user.appendChild(sign)
        }

        user.appendChild(createAvatar(avatar))

        user.append(`@${username}`)

        if (onSelect) {
            user.addEventListener("click", () => {
                list.querySelectorAll(".user").forEach((u) => u.classList.remove("selected"))
                user.classList.add("selected")
                onSelect(username)
            })
        } else {
            user.href = `https://www.instagram.com/${encodeURIComponent(username)}/`
            user.target = "_blank"
            user.rel = "noopener"
        }

        item.appendChild(user)

        if (onLoad) {
            item.className = "row"

            const date = document.createElement("span")
            date.className = "last-load"
            date.textContent = formatDate(profile.lastLoad)

            const button = document.createElement("button")
            button.className = "load"
            button.textContent = "Load"
            button.addEventListener("click", () =>
                runLoad(button, async () => {
                    profile.lastLoad = await onLoad(username)
                    date.textContent = formatDate(profile.lastLoad)
                    user.click()
                })
            )

            item.append(date, button)
        }

        list.appendChild(item)
    })
}

async function setupLists(root, api) {
    for (const id of ["not-following-back", "my-followers"]) {
        const saved = await api.getList(id)
        renderList(root, id, saved?.users ?? [], { emptyText: saved?.emptyText })
        root.querySelector(`[data-date="${id}"]`).textContent = formatDate(saved?.loadedAt)
    }

    const showProfile = (username) => {
        const data = api.getProfile(username)
        const emptyText = "Click Load to fetch this profile."
        renderList(root, "their-followers", data?.followers ?? [], { emptyText })
        renderList(root, "their-following", data?.following ?? [], { emptyText })
    }

    const emptyText = "Select a profile above."
    renderList(root, "their-followers", [], { emptyText })
    renderList(root, "their-following", [], { emptyText })

    renderList(root, "profiles", api.profiles, {
        onSelect: showProfile,
        onLoad: async (username) => (await api.loadProfile(username)).loadedAt,
    })
}

async function loadFont() {
    try {
        const buffer = await fetch(chrome.runtime.getURL("Inter.ttf")).then((res) => res.arrayBuffer())
        const font = new FontFace("Inter", buffer, { weight: "100 900" })
        document.fonts.add(await font.load())
    } catch {}
}