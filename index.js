const IG_APP_ID = "936619743392459"

const pause = () => new Promise((resolve) => setTimeout(resolve, 800 + Math.random() * 700))

function getLoggedUserId() {
    const match = document.cookie.match(/(?:^|;\s*)ds_user_id=(\d+)/)
    if (!match) throw new Error("Log in to Instagram.")
    return match[1]
}

async function getJson(url) {
    const response = await fetch(url, { headers: { "X-IG-App-ID": IG_APP_ID }, credentials: "include" })
    const route = url.split("?")[0]
    if (!response.ok) throw new Error(`Instagram returned ${response.status} on ${route}`)

    try {
        return await response.json()
    } catch {
        throw new Error(`Instagram returned a page instead of data on ${route}`)
    }
}

const MAX_PASSES = 3

async function fetchPass(userId, type, limit) {
    const users = new Map()
    let received = 0
    let maxId

    do {
        const params = new URLSearchParams({ count: type === "following" ? 200 : 50 })
        if (type === "following") params.set("order", "date_followed_latest")
        if (maxId) params.set("max_id", maxId)

        const response = await fetch(`/api/v1/friendships/${userId}/${type}/?${params}`, {
            headers: { "X-IG-App-ID": IG_APP_ID },
            credentials: "include",
        })

        if (!response.ok) throw new Error(`Instagram returned ${response.status} in ${type}`)
        const data = await response.json()
        if (!Array.isArray(data.users)) throw new Error(`Unexpected response in ${type}`)

        for (const user of data.users) {
            users.set(String(user.pk), { username: user.username, avatar: user.profile_pic_url })
        }
        received += data.users.length

        console.log({ type, received: data.users.length, totalStored: users.size, next_max_id: data.next_max_id })

        if (users.size > limit) throw new Error(`This profile is too large (limit: ${limit}).`)

        maxId = data.next_max_id
        if (maxId) await pause()
    } while (maxId)

    return { users, received }
}

async function fetchAllUsers(userId, type, limit = Infinity) {
    const all = new Map()
    let expected = 0

    for (let pass = 1; pass <= MAX_PASSES; pass++) {
        if (pass > 1) await pause()

        const { users, received } = await fetchPass(userId, type, limit)
        for (const [id, user] of users) all.set(id, user)
        expected = Math.max(expected, received)

        console.log(`${type}, pass ${pass}: ${all.size}/${expected}`)

        if (all.size >= expected || all.size > 1000) break
    }

    return all
}

async function getNotFollowingBack() {
    const userId = getLoggedUserId()
    const following = await fetchAllUsers(userId, "following")
    await pause()
    const followers = await fetchAllUsers(userId, "followers")
    console.log(`following: ${following.size}`)
    console.log(`followers: ${followers.size}`)

    return [...following]
        .filter(([id]) => !followers.has(id))
        .map(([, user]) => user)
        .sort((a, b) => a.username.localeCompare(b.username))
}

const MAX_LIST_SIZE = 5000

function compareUsers(previous, current) {
    const diff = (from, other, change) =>
        Object.entries(from)
            .filter(([id]) => !(id in other))
            .map(([, user]) => ({ ...user, change }))
            .sort((a, b) => a.username.localeCompare(b.username))

    return [...diff(current, previous, "+"), ...diff(previous, current, "-")]
}

const FIRST_LOAD = "First load saved. Load again later to see changes."
const NO_CHANGES = "No changes since the previous load."

async function loadFollowerUpdates(key) {
    const userId = getLoggedUserId()
    const snapshotKey = `snapshot:${userId}:followers`

    const current = Object.fromEntries(await fetchAllUsers(userId, "followers"))
    const previous = (await chrome.storage.local.get(snapshotKey))[snapshotKey]

    const result = {
        users: previous ? compareUsers(previous, current) : [],
        emptyText: previous ? NO_CHANGES : FIRST_LOAD,
        loadedAt: Date.now(),
    }
    await chrome.storage.local.set({ [snapshotKey]: current, [key]: result })
    return result
}

// ---------- Third-Party Profiles ----------

const profilesKey = () => `profiles:${getLoggedUserId()}`
const snapshotKeyFor = (id) => `snapshot:${getLoggedUserId()}:profile:${id}`
const resultKeyFor = (id) => `result:${getLoggedUserId()}:${id}`

async function readStorage(key) {
    return (await chrome.storage.local.get(key))[key]
}

const readProfiles = async () => (await readStorage(profilesKey())) ?? []

function normalizeUsername(input) {
    const username = input
        .trim()
        .toLowerCase()
        .replace(/^(https?:\/\/)?(www\.)?instagram\.com\//, "")
        .replace(/^@/, "")
        .split(/[/?#]/)[0]

    if (!/^[a-z0-9._]{1,30}$/.test(username)) throw new Error("Invalid username.")
    return username
}

async function findInFollowing(username) {
    const params = new URLSearchParams({ query: username })
    const data = await getJson(`/api/v1/friendships/${getLoggedUserId()}/following/?${params}`)
    const user = data.users?.find((u) => u.username === username)
    return user && { id: String(user.pk), username, avatar: user.profile_pic_url }
}

async function findInProfilePage(username) {
    const response = await fetch(`/${username}/`, { credentials: "include" })
    if (!response.ok) return

    const html = await response.text()
    const id = html.match(/"profile_id":"(\d+)"|profilePage_(\d+)/)
    if (!id) return

    const page = new DOMParser().parseFromString(html, "text/html")
    const avatar = page.querySelector('meta[property="og:image"]')?.content
    return { id: id[1] ?? id[2], username, avatar }
}

async function findProfile(username) {
    const profile = (await findInFollowing(username)) ?? (await findInProfilePage(username))
    if (!profile) throw new Error("Could not find this profile. Check the username.")

    await pause()
    return profile
}

async function loadThirdParty(username) {
    const info = (await readProfiles()).find((p) => p.username === username)
    if (!info) throw new Error("Profile not found.")
    await pause()
    const followers = Object.fromEntries(await fetchAllUsers(info.id, "followers", MAX_LIST_SIZE))
    await pause()
    const following = Object.fromEntries(await fetchAllUsers(info.id, "following", MAX_LIST_SIZE))

    const previous = await readStorage(snapshotKeyFor(info.id))
    const emptyText = previous ? NO_CHANGES : FIRST_LOAD
    const result = {
        followers: previous ? compareUsers(previous.followers, followers) : [],
        following: previous ? compareUsers(previous.following, following) : [],
        emptyText,
        loadedAt: Date.now(),
    }

    const profiles = await readProfiles()
    const profile = profiles.find((p) => p.id === info.id)
    if (!profile) return result

    profile.lastLoad = result.loadedAt
    await chrome.storage.local.set({
        [profilesKey()]: profiles,
        [snapshotKeyFor(info.id)]: { followers, following },
        [resultKeyFor(info.id)]: result,
    })
    return result
}

const listKey = (id) => `list:${getLoggedUserId()}:${id}`

const api = {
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
        const key = listKey(id)

        if (id === "my-followers") return loadFollowerUpdates(key)

        const result = { users: await getNotFollowingBack(), loadedAt: Date.now() }
        await chrome.storage.local.set({ [key]: result })
        return result
    },

    async getProfiles() {
        try {
            return await readProfiles()
        } catch (err) {
            console.error(err)
            return []
        }
    },

    async addProfile(input) {
        const username = normalizeUsername(input)
        if ((await readProfiles()).some((p) => p.username === username)) {
            throw new Error("Profile already added.")
        }

        const info = await findProfile(username)
        await chrome.storage.local.set({ [profilesKey()]: [...(await readProfiles()), info] })
        return info.username
    },

    async removeProfile(username) {
        const profiles = await readProfiles()
        const profile = profiles.find((p) => p.username === username)
        if (!profile) return

        await chrome.storage.local.set({ [profilesKey()]: profiles.filter((p) => p !== profile) })
        await chrome.storage.local.remove([snapshotKeyFor(profile.id), resultKeyFor(profile.id)])
    },

    loadProfile: loadThirdParty,

    async getProfile(username) {
        const profile = (await readProfiles()).find((p) => p.username === username)
        return profile && readStorage(resultKeyFor(profile.id))
    },
}

chrome.runtime.sendMessage({ type: "READY_CONTENT" }).then((response) => {
    if (response?.openModal) openModal(api)
})