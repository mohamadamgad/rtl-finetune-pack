# RTL Fine-Tuning Examples (React + TypeScript)

A curated set of components and React Testing Library tests designed to fine-tune LLMs (e.g., DeepSeek Coder v2) to author high-quality RTL tests.

## Contents
- Basic: Button, Switch, Modal, Tabs, DebouncedSearchInput
- Advanced: Form (validation + async), DataTable (sort/filter/paginate), Combobox (ARIA listbox), Menu/Popover (outside click + esc), Toast (auto-dismiss + hover pause), VirtualizedList (windowing)

## Scripts
- `npm run test` — run all tests once
- `npm run test:watch` — watch mode

## Setup
```bash
npm i
npm run test
```

## Notes
- Uses React 18, Vitest, RTL v14, jsdom.
- Tests rely on `vi` (Vitest globals). If using Jest, replace `vi` with `jest` and update config.
