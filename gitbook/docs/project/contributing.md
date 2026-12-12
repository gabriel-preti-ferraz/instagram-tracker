---
description: How to contribute to the project.
---

# Contributing

1. Fork the repository.
2. Create a branch: `git checkout -b <branch_name>`.
3. Make your changes and commit them: `git commit -m '<commit_message>'`.
4. Push the branch: `git push origin <branch_name>`.
5. Open a pull request.

See GitHub's guide on [how to create a pull request](https://help.github.com/en/github/collaborating-with-issues-and-pull-requests/creating-a-pull-request).

## Before opening a pull request

* Load the extension unpacked and test **My Profile** and **Third-Party Profiles**.
* Keep the contract in [index.js and modal.js contract](../reference/api-contract.md): data logic in `index.js`, UI in `modal.js`.
* Never add code that sends user data outside Instagram.
* Update these docs when you change behavior.

## License

See the [LICENSE](https://github.com/gabriel-preti-ferraz/instagram-tracker/blob/main/LICENSE.md) file.
