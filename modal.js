// api: { getList, loadList, getProfiles, addProfile, removeProfile, loadProfile, getProfile } (definidos no index.js)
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

// Mostra a seção da aba clicada e esconde as outras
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

// Data no formato do navegador; sem data, mostra "Never loaded"
function formatDate(date) {
    if (!date) return "Never loaded"
    return new Date(date).toLocaleString(undefined, { dateStyle: "short", timeStyle: "short" })
}

// Desativa o botão enquanto carrega, para evitar cliques repetidos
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

// Botões de "My Profile"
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

// Foto do perfil: o círculo cinza fica no lugar se não houver foto ou se ela falhar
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

// users: [{ username: "fulano", avatar: "https://..." (opcional), change: "+" | "-" (opcional), lastLoad (opcional) }]
// onLoad: se for passado, cada item ganha a data do último carregamento e um botão "Load"
// onSelect: se for passado, cada item vira um botão de seleção em vez de um link
function renderList(root, id, users, { onSelect, onLoad, onRemove, onError, emptyText = "Nothing to show yet." } = {}) {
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

        // textContent (e não innerHTML) para não executar nada vindo da API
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
            item.dataset.username = username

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
                    user.click() // seleciona o perfil e mostra o resultado
                }, onError)
            )

            item.append(date, button)

            if (onRemove) {
                const remove = document.createElement("button")
                remove.className = "remove"
                remove.textContent = "✕"
                remove.title = `Remove @${username}`
                remove.setAttribute("aria-label", remove.title)
                remove.addEventListener("click", () => onRemove(username))
                item.append(remove)
            }
        }

        list.appendChild(item)
    })
}

// Estado inicial das listas e seleção de perfis
async function setupLists(root, api) {
    // Mostra a última lista salva de "My Profile", se houver
    for (const id of ["not-following-back", "my-followers"]) {
        const saved = await api.getList(id)
        renderList(root, id, saved?.users ?? [], { emptyText: saved?.emptyText })
        root.querySelector(`[data-date="${id}"]`).textContent = formatDate(saved?.loadedAt)
    }

    await setupProfiles(root, api)
}

// Seção "Third-Party Profiles": adicionar, remover, selecionar e carregar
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

    const showResults = (data, emptyText) => {
        renderList(root, "their-followers", data?.followers ?? [], { emptyText: data?.emptyText ?? emptyText })
        renderList(root, "their-following", data?.following ?? [], { emptyText: data?.emptyText ?? emptyText })
    }

    const showProfile = async (username) => {
        selected = username
        const data = await api.getProfile(username)
        if (selected === username) showResults(data, "Click Load to fetch this profile.")
    }

    const refresh = async () => {
        renderList(root, "profiles", await api.getProfiles(), {
            emptyText: "No profiles yet. Add one above.",
            onSelect: showProfile,
            onLoad: async (username) => {
                showError()
                return (await api.loadProfile(username)).loadedAt
            },
            onError: (err) => showError(err.message),
            onRemove: async (username) => {
                await api.removeProfile(username)
                if (selected === username) {
                    selected = undefined
                    showResults(undefined, "Select a profile above.")
                }
                await refresh()
            },
        })
    }

    // Impede que os atalhos do Instagram capturem o que é digitado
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
            // Faz o primeiro load do perfil recém-adicionado
            const row = [...root.querySelectorAll("#profiles .row")].find((r) => r.dataset.username === username)
            row?.querySelector(".load").click()
        } catch (err) {
            console.error(err)
            showError(err.message)
        } finally {
            addButton.disabled = false
            addButton.textContent = "Add"
        }
    })

    showResults(undefined, "Select a profile above.")
    await refresh()
}

// Opcional: usa o Inter.ttf se ele estiver na extensão
async function loadFont() {
    try {
        const buffer = await fetch(chrome.runtime.getURL("Inter.ttf")).then((res) => res.arrayBuffer())
        const font = new FontFace("Inter", buffer, { weight: "100 900" })
        document.fonts.add(await font.load())
    } catch {
        // Sem a fonte, o CSS usa a fonte padrão do sistema
    }
}