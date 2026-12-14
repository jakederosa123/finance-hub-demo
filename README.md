# Finance Hub · Scenario Planner

Finance Hub is a household financial planning project by Jacob DeRosa. This portfolio edition isolates one workflow from the private app: comparing debt payoff, cash reserves, and promotional balances under alternative monthly assumptions.

The browser interface takes a starting debt, interest rate, and monthly surplus. A deterministic monthly simulator applies the same inputs to three strategies, protecting a cash floor before discretionary payments. The payoff month, interest, ending cash, and ending debt reveal trade-offs that a single budget total would hide.

- `src/forecast-model.ts` is the original, data-independent forecasting engine adapted for this demo.
- `forecast.mjs` is its browser-ready JavaScript build.
- `index.html` and `demo.mjs` implement the interactive, synthetic-only interface.
- `forecast.test.mjs` checks browser/model parity, preservation of a funded cash floor, and a zero-debt case.

## Run locally

With Node.js 24 or newer, run `npm test` and `npm start`, then open http://127.0.0.1:3000. No install or credentials are needed. The HTML and two browser modules can also be served as static files.

The public demo contains no bank connections, account identifiers, private exports, production credentials, or private-app commit history. All figures are synthetic. The simulator uses monthly aggregates and does not model lender-specific rules, payment dates, fees, taxes, or guaranteed investment returns. It is not financial advice.
