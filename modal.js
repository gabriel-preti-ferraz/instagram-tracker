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

async function runLoad(button, task, onError) {
    button.disabled = true
    button.textContent = "Loading..."
    try {
        await task()
    } catch (err) {
        console.error(err)
        onError?.(err)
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

function renderList(root, id, users, { onSelect, onRemove, emptyText = "Nothing to show yet." } = {}) {
    const list = root.getElementById(id)
    list.replaceChildren()

    if (users.length === 0) {
        const empty = document.createElement("li")
        empty.className = "empty"
        empty.textContent = emptyText
        list.appendChild(empty)
        return
    }

    [...users]
        .sort((a, b) => {
            if (a.change === "+" && b.change !== "+") return -1
            if (a.change !== "+" && b.change === "+") return 1
            return 0
        })

        .forEach((profile) => {
            const { username, avatar, change, status } = profile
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

            if (status) {
                const badge = document.createElement("span")
                badge.className = `badge ${status}`
                badge.textContent = status === "unavailable" ? "Unavailable" : "Reactivated"
                user.appendChild(badge)
            }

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

            if (onRemove) {
                item.className = "row"
                item.dataset.username = username

                const remove = document.createElement("button")
                remove.className = "remove"
                remove.textContent = "✕"
                remove.title = `Remove @${username}`
                remove.setAttribute("aria-label", remove.title)
                remove.addEventListener("click", () => onRemove(username))
                item.append(remove)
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

    await setupProfiles(root, api)
}

async function setupProfiles(root, api) {
    const form = root.getElementById("add-form")
    const input = root.getElementById("add-input")
    const addButton = form.querySelector("button")
    const error = root.getElementById("profile-error")
    let selected

    const showError = (message = "") => {
        error.textContent = message
        error.hidden = !message
    }

    const types = ["followers", "following"]
    const loadButton = (type) => root.querySelector(`[data-their-load="${type}"]`)

    const showResult = (type, data, emptyText) => {
        renderList(root, `their-${type}`, data?.users ?? [], { emptyText: data?.emptyText ?? emptyText })
        root.querySelector(`[data-their-date="${type}"]`).textContent = formatDate(data?.loadedAt)
    }

    const showProfile = async (username) => {
        selected = username
        const data = await api.getProfile(username)
        if (selected !== username) return

        showError()
        for (const type of types) {
            showResult(type, data?.[type], "Click Load to fetch this list.")
            if (loadButton(type).textContent === "Load") loadButton(type).disabled = false
        }
    }

    const clearSelection = () => {
        selected = undefined
        for (const type of types) {
            showResult(type, undefined, "Select a profile above.")
            loadButton(type).disabled = true
        }
    }

    for (const type of types) {
        const button = loadButton(type)

        button.addEventListener("click", async () => {
            const username = selected
            await runLoad(button, async () => {
                const result = await api.loadProfile(username, type)
                if (selected === username) showResult(type, result)
            }, (err) => {
                if (selected === username) renderList(root, `their-${type}`, [], { emptyText: err.message })
            })
            button.disabled = !selected
        })
    }

    const refresh = async () => {
        renderList(root, "profiles", await api.getProfiles(), {
            emptyText: "No profiles yet. Add one above.",
            onSelect: showProfile,
            onRemove: async (username) => {
                await api.removeProfile(username)
                if (selected === username) clearSelection()
                await refresh()
            },
        })
    }

    input.addEventListener("keydown", (event) => event.stopPropagation())

    form.addEventListener("submit", async (event) => {
        event.preventDefault()
        if (!input.value.trim() || addButton.disabled) return

        showError()
        addButton.disabled = true
        addButton.textContent = "Adding..."
        try {
            const username = await api.addProfile(input.value)
            input.value = ""
            await refresh()
            const row = [...root.querySelectorAll("#profiles .row")].find((r) => r.dataset.username === username)
            row?.querySelector(".user").click()
        } catch (err) {
            console.error(err)
            showError(err.message)
        } finally {
            addButton.disabled = false
            addButton.textContent = "Add"
        }
    })

    clearSelection()
    await refresh()
}

async function loadFont() {
    try {
        const buffer = await fetch(chrome.runtime.getURL("Inter.ttf")).then((res) => res.arrayBuffer())
        const font = new FontFace("Inter", buffer, { weight: "100 900" })
        document.fonts.add(await font.load())
    } catch {}
}