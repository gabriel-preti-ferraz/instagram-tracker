const results = {}
const wait = () => new Promise((resolve) => setTimeout(resolve, 600))

const api = {
    profiles: [{ username: "profile_a" }, { username: "profile_b" }],

    async loadList(id) {
        await wait()
        const examples = {
            "not-following-back": [{ username: "example_one" }, { username: "example_two" }],
            "my-followers": [
                { username: "example_three", change: "+" },
                { username: "example_four", change: "-" },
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