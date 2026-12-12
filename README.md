# instagram-tracker

![GitHub repo size](https://img.shields.io/github/repo-size/gabriel-preti-ferraz/instagram-tracker?style=for-the-badge)
![GitHub forks](https://img.shields.io/github/forks/gabriel-preti-ferraz/instagram-tracker?style=for-the-badge)
![GitHub open issues](https://img.shields.io/github/issues/gabriel-preti-ferraz/instagram-tracker?style=for-the-badge)
![GitHub open pull requests](https://img.shields.io/github/issues-pr/gabriel-preti-ferraz/instagram-tracker?style=for-the-badge)

<img src="assets/docs/my-profile.png" width="420">

> Chrome extension that tracks Instagram followers and following: see who doesn't follow you back and who started or stopped following an account between two loads.

## ✨ Features

**My Profile**
* **Not following you back:** people you follow who don't follow you.
* **Follower updates:** compares your followers with the previous load. `+` is a new follower, `−` is someone who left.

**Third-Party Profiles**
* Add **public** profiles by `@username` or profile link.
* **Follower updates** and **Following updates**, each with its own date and **Load** button.
* Remove a profile and everything saved about it with the ✕ button.

**Both sections**
* The last result and its date are saved locally, so the modal opens with your last load.
* Accounts that left the list and are unavailable get an **Unavailable** badge. If they come back, **Reactivated**.
* Incomplete loads are refused with a warning, instead of showing a list full of false `−`.

## 🖼️ Screenshots

| My Profile | Third-Party Profiles |
| --- | --- |
| <img src="assets/docs/my-profile.png" width="320"> | <img src="assets/docs/third-party-profile.png" width="320"> |

> The usernames in the screenshots are made-up examples.

## 📚 Documentation
 
The full documentation is available on GitBook: **[gabriel-preti-ferraz.gitbook.io/instagram-tracker](https://gabriel-preti-ferraz.gitbook.io/instagram-tracker)**
 
It covers installation, each feature, how the lists are loaded, where data is stored, the Instagram routes used, configuration, troubleshooting, and limitations and privacy.

## 🧪 Technologies

* JavaScript (vanilla);
* Chrome Extensions, Manifest V3 (service worker, content scripts, `chrome.storage`);
* Shadow DOM, HTML and CSS for the modal.

## 💻 Prerequisites

Before getting started, make sure you meet the following requirements:
* You have `Google Chrome` (or another Chromium-based browser);
* You are logged in to Instagram in that browser.

## 🚀 Installing instagram-tracker

* Clone the repository: `git clone https://github.com/gabriel-preti-ferraz/instagram-tracker`
* Open `chrome://extensions`
* Turn on **Developer mode**
* Click **Load unpacked** and select the project folder

## ☕ Using instagram-tracker

* Click the extension icon: a new Instagram tab opens with the modal.
* In **My Profile**, click **Load** next to each list.
* In **Third-Party Profiles**, type a username, click **Add**, select the profile and click **Load** on the list you want.
* Load again later: the differences from the previous load appear with `+` and `−`.

The first load of each list only saves a starting point, so there is nothing to compare yet.

## 📁 Project structure

```text
manifest.json       extension configuration
service-worker.js   opens a new Instagram tab when the icon is clicked
index.js            Instagram requests, comparison and storage
modal.js            builds and controls the modal
modal.html          modal markup
modal.css           modal styles
```

## ⚠️ Limitations and warnings

* **Unofficial API:** the extension uses Instagram's internal web routes, which are undocumented and can change or stop working at any time.
* **Terms of use:** automated access may go against Instagram's terms and can lead to restrictions on your account. Use it at your own risk and avoid repeated loads in a row. If you see a `429` error, wait before trying again.
* **Lists may be incomplete:** Instagram sometimes skips people or hides deactivated accounts, so counts can differ a little from the profile. A `−` is not always an unfollow: the account may have been deactivated or blocked you.
* **Big accounts are slow:** each load makes many requests with pauses between them. Profiles above 5,000 on a list are not supported.
* **Local data:** everything is saved in `chrome.storage.local`, on your computer, and removed if you uninstall the extension.
* **Docs:** see the [documentation](https://gabriel-preti-ferraz.gitbook.io/instagram-tracker) for details on each limitation.

## 📫 Contributing to instagram-tracker

To contribute to instagram-tracker, follow these steps:

1. Fork this repository;
2. Create a branch: `git checkout -b <branch_name>`;
3. Make your changes and commit them: `git commit -m '<commit_message>'`;
4. Push to the original branch: `git push origin instagram-tracker / <local>`;
5. Create a pull request.

Alternatively, refer to GitHub's documentation on [how to create a pull request](https://help.github.com/en/github/collaborating-with-issues-and-pull-requests/creating-a-pull-request).

## 📝 License

This project is under license. See the archive [LICENSE](LICENSE) for more details.

[⬆ Back to top](#instagram-tracker)<br>