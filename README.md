# Iron Crown II — Living Kingdom
Development edition of Iron Crown IC2 by Bojan Đokić. The original IC2 repository is unchanged.

## Play
Deploy this repository as a static site, or serve the root locally:

```sh
python3 -m http.server 8000
```

Visit http://localhost:8000/. Use HTTP rather than opening index.html as a local file; the original title PNG is reconstructed from local text segments.

## Living Kingdom update
- Original painted building sprites and title artwork preserved; cached 3× animated sheep/cattle, seasonal foliage, role-specific building accessories, individually varied villager garments and appearance, ground details, contact shadows, and existing day/night lighting.
- Pasture condition affects food, milk, wool, cattle, and hides. Farm inspection includes a rest/resume control; resting keeps the cycle and already-produced goods. Winter and drought increase wear.
- Farm goods market: sheep/cattle products can be imported or sold at changing prices. Uses existing treasury and storage accounting.
- Occupational FSM now distinguishes husbandry, pasture rest, cultivation, milling, smithing, teaching, research, and stock handling. Experience is job-specific; the actual assigned worker's skill determines the existing output bonus. Existing saves retain their fields.
- Rendering optimizations: cull offscreen deposits, reuse occupancy sets, cache visual details and animation frames, omit wind transforms in performance mode. Rendering canvas no longer requests readback optimization when none is needed.

## Verification
With Node.js installed:

```sh
npm install --no-save @napi-rs/canvas
node tests/smoke.cjs
```

The integration harness exercises real sprite decoding and native Canvas rendering, farm cycles, livestock market transactions, role experience, save restoration, performance mode, and multiple simulation days with silent audio and a mocked DOM. To capture the simulated map, set `IC2_SCREENSHOT` to an output PNG path.

The title fragments and graphics were independently decoded and validated.

A real browser smoke test is included in `tests/browser.cjs`, with GitHub Actions configuration in `.github/workflows/living-kingdom-qa.yml`:

```sh
npm install --no-save playwright
npx playwright install chromium
node tests/browser.cjs
```

The browser test checks the menu artwork, actual buttons, farm market, save restoration, and rendering in both graphics modes. It requires a functional Chromium installation. Audio, deployment checks, and long-session balance/performance benchmarks still require separate QA.
