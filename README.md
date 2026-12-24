# SplitPay

A web app for sharing expenses in a group. This repository holds the site. The API is in [SplitPay_Backend](https://github.com/priyanshukumarsinha/SplitPay_Backend).

> **Status: in progress.** It records who paid what. The API and the site are not online together yet.

## What it does

- Sign up, log in and follow friends
- Create a group and add members
- Add an expense, shared equally or in parts you choose
- See who owes whom, and the fewest payments that settle it
- Record a payment, and look back at the history
- Send messages inside a group

It does not move real money.

## Built with

React, Vite, Redux Toolkit, React Router and Tailwind CSS.

## Run it

You need Node.js 20 or later.

```bash
npm install
npm run dev
```

The site looks for the backend on `http://localhost:3000`. For any other address, such as the live site, set it before building, for example in `.env.local` or in the hosting settings:

```
VITE_SERVER_URI=https://your-backend.example
```

Run `npm test` for the tests and `npm run lint` for the code check.

## Folders

| Folder | Holds |
| --- | --- |
| `src/pages` | Landing, login, sign-up, home and group pages |
| `src/components/group` | Expense form, balances, history and messages |
| `src/components` | Header, menu and friends list |
| `src/utils` | Requests to the API, and money as text |
| `src/store` | Login state and alerts |
| `public/ER diagram` | First database design, from before expenses |
