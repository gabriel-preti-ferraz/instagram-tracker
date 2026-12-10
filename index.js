const IG_APP_ID = "936619743392459"

const pause = () => new Promise((resolve) => setTimeout(resolve, 800 + Math.random() * 700))

function getLoggedUserId() {
    const match = document.cookie.match(/(?:^|;\s*)ds_user_id=(\d+)/)
    if (!match) throw new Error("Faça login no Instagram.")
    return match[1]
}

async function fetchAllUsers(userId, type) {
    const users = new Map()
    let maxId

    do {
        const params = new URLSearchParams({ count: "50" })
        if (maxId) params.set("max_id", maxId)

        const response = await fetch(`/api/v1/friendships/${userId}/${type}/?${params}`, {
            headers: { "X-IG-App-ID": IG_APP_ID },
            credentials: "include",
        })

        if (!response.ok) throw new Error(`Instagram respondeu ${response.status} em ${type}`)
        const data = await response.json()
        if (!Array.isArray(data.users)) throw new Error(`Resposta inesperada em ${type}`)

        for (const user of data.users) {
            users.set(String(user.pk), { username: user.username, avatar: user.profile_pic_url })
        }

        maxId = data.next_max_id
        if (maxId) await pause()
    } while (maxId)

    return users
}

async function getNotFollowingBack() {
    const userId = getLoggedUserId()
    const following = await fetchAllUsers(userId, "following")
    await pause()
    const followers = await fetchAllUsers(userId, "followers")

    return [...following]
        .filter(([id]) => !followers.has(id))
        .map(([, user]) => user)
        .sort((a, b) => a.username.localeCompare(b.username))
}

const results = {}
const wait = () => new Promise((resolve) => setTimeout(resolve, 600))

const listKey = (id) => `list:${getLoggedUserId()}:${id}`

const api = {
    profiles: [{ username: "perfil_a" }, { username: "perfil_b" }],

    async getList(id) {
        try {
            const key = listKey(id)
            const data = await chrome.storage.local.get(key)
            return data[key]
        } catch (err) {
            console.error(err)
        }
    },

    async loadList(id) {
        if (id === "not-following-back") {
            const key = listKey(id)
            const result = { users: await getNotFollowingBack(), loadedAt: Date.now() }
            await chrome.storage.local.set({ [key]: result })
            return result
        }

        await wait()
        const examples = {
            "my-followers": [
                { username: "exemplo_tres", change: "+" },
                { username: "exemplo_quatro", change: "-" },
            ],
        }
        return { users: examples[id], loadedAt: new Date() }
    },

    async loadProfile(username) {
        await wait()
        results[username] = {
            followers: [{ username: `seguidor_de_${username}`, change: "+" }],
            following: [{ username: `seguido_por_${username}`, change: "-" }],
            loadedAt: new Date(),
        }
        return results[username]
    },

    getProfile(username) {
        return results[username]
    },
}

chrome.runtime.sendMessage({ type: "READY_CONTENT" }).then((response) => {
    if (response?.openModal) openModal(api)
})
