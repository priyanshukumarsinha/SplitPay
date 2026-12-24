# SplitPay

A web app for sharing expenses in a group. This repository holds the site. The API is in [SplitPay_Backend](https://github.com/priyanshukumarsinha/SplitPay_Backend).

> **Status: in progress.** Accounts, friends and groups are built. Adding single expenses and settling up are not finished.

## What it does

- Sign up and log in
- Follow other people and see them as friends
- Create a group with a total amount and add members
- Send messages inside a group
- View a profile

It does not move real money.

## Built with

React, Vite, Redux Toolkit, React Router and Tailwind CSS.

## Run it

You need Node.js 20 or later.

```bash
npm install
npm run dev
```

The API address is set in `src/constants.js`. To use your own copy of the backend, change `SERVER_URI` to its address.

## Folders

| Folder | Holds |
| --- | --- |
| `src/pages` | Landing, login, sign-up, home, group and profile pages |
| `src/components` | Headers, side bar, friends list and messages |
| `src/store` | Login state and alerts |
| `public/ER diagram` | Database design |

## Next

- Add single expenses with equal or custom shares
- Show who owes whom
- Settle up with the fewest payments
