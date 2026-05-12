# MoneySplit Frontend

Angular frontend for the MoneySplit app — a group expense tracker that lets you add shared expenses, view per-person balances, and settle up.

## Tech stack

- **Angular 21** with standalone components
- **TypeScript**
- **Vitest** for unit tests

## Getting started

```bash
npm install
ng serve
```

Then open `http://localhost:4200` in your browser.

## Available pages

| Route | Description |
|---|---|
| `/users` | Manage users |
| `/groups` | Create and view groups |
| `/expenses` | Browse all expenses |
| `/add-expense` | Log a new expense |
| `/balances` | See who owes what |
| `/settlements` | Record settlements |

## Scripts

| Command | Description |
|---|---|
| `ng serve` | Start dev server |
| `ng build` | Production build (output: `dist/`) |
| `ng test` | Run unit tests with Vitest |
| `ng e2e` | Run end-to-end tests |

## Backend

Connects to the [MoneySplit API](../MoneySplitApi%20(1)) — an ASP.NET Core REST API.
