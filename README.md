# Rail Network Sim

A guided combinatorics demo about station access versus the delay of extra stops. Built for our MATH 3134 project by Walter, Kiran, and Bolu.

Start with an animated walkthrough, explore a small calculation from the Lisbon-Porto paper, then try a theoretical Blacksburg-Christiansburg line. The style is mostly white with teal accents and a map beside its graph representation.

## Run it

Use Node.js 20.11 or newer. Node 22 is used by the checks workflow.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite, usually `http://127.0.0.1:5173`. No API key, backend, or account is needed. Internet access supplies street tiles and the optional Google font. The cached campus roads and building footprints are included in the repository.

```sh
npm test
npm run test:e2e
npm run build
npm run preview
```

Browser tests start the dev server automatically. On Windows they use installed Chrome. Set `CHROME_PATH` if Chrome is somewhere else. On macOS/Linux run `npx playwright install chromium` first. `npm run preview` serves the compiled `dist` directory, usually at `http://127.0.0.1:4173`.

## What to try

1. On first open, follow the four-part guide with 34 small steps. It builds the rail problem first, explains the paper, then asks you to try the actual controls. Use the contents menu to jump between parts, or replay with **Walkthrough** in the header.
2. On **The paper**, change the number of intermediate stops, then click **Run calculation**. Click a cost component to see its explanation.
3. Recalculate the reported ridership comparison. The published inputs give an increase that rounds to 6.8%.
4. In **Playground**, drag a station or add one by clicking the map. Placement mode also offers **Place at map center** for keyboard use. Click a station to edit its coordinates or remove it.
5. Try a point on a mapped campus building. The warning offers another suggested location but still permits the experiment.
6. Click **Run comparison**. Scores update for the same 1,000 synthetic daily trips. Edit settings to try a longer stop delay.
7. Compare against the best same-size plan among seven candidate sites. With three stops, all 35 combinations are tested.
8. Play, pause, scrub, or step forward five simulated minutes. The map and graph use the same train positions. Click a journey to highlight its rail path.
9. Switch the graph between geographic and network layouts. Export a JSON summary if you want to keep a result.

Stations are saved in the browser. Settings and results are recalculated on reload. **Reset** restores the starting plan. Export currently downloads a result summary; importing files is not included.

The guide uses a separate practice plan. Finishing, closing, and replaying it preserve the saved stations and restore the pre-guide settings and comparison. Practice steps wait for the requested action, explain what changed, and offer a skip option. The coach can be minimized; after a playback action it makes room and brings the graph into view. Long explanations can scroll independently, with a visible reading cue. **Sources** is also a dedicated page in the header.

## What has actually been reproduced

The main source is Repolho, Antunes, and Church (2013), [Optimal Location of Railway Stations: The Lisbon-Porto High-Speed Rail Line](https://doi.org/10.1287/trsc.1120.0425).

- **Reported context:** the nine corridor totals and the COR8 result of EUR 336,126/day are displayed from Table 4. Displaying them is not an independent reproduction.
- **Recalculated published comparison:** using the paper's COR8 ridership of 26,334/day and reference estimate of 24,658/day gives 1,676 additional riders, or 6.79698%, which rounds to the reported 6.8%. This checks the arithmetic comparison, not the estimation model.
- **Method demonstration:** Equation (1) is implemented for one route, with the paper's transfer/stop-time defaults and explicitly invented access, rail, exit, and existing-route costs. The default result is EUR 77.20 versus EUR 88.00, or EUR 10.80 saved per trip.
- **Our extension:** the local model uses synthetic population and demand, estimated distances, a hypothetical rail chain, and exhaustive candidate comparison.

The full COR8 optimization has **not** been independently reproduced. Recovering its full input matrices, demand calibration, constraints, and solver model remains separate work. The arithmetic check alone should not be presented as a full recreation of the authors' experiment. See [MODEL.md](MODEL.md) for the exact boundary and calculations.

## How it is organized

| File | Purpose |
| --- | --- |
| `src/App.tsx` | Paper experiment, local controls, scores, sources, saved scenario |
| `src/Walkthrough.tsx` | Guided opening, animations, focus steps |
| `src/tour.ts` | Four-part learning sequence, explanation text, and practice tasks |
| `src/PaperContext.tsx` | Research question, plain-language method, and paper/playground distinction |
| `src/MapPanel.tsx` | Leaflet street map, station dragging, cached footprint advice |
| `src/GraphPanel.tsx` | SVG graph, layout transitions, synchronized train movement |
| `src/model.ts` | Route costs, synthetic demand, candidate enumeration, geometry |
| `src/model.test.ts` | Seven mathematical and geometry checks |
| `e2e/app.spec.ts` | Six simulator and paper interaction checks |
| `e2e/walkthrough.spec.ts` | Complete desktop/mobile guide runs, real actions, and saved-plan restoration |
| `public/data/region.json` | Bounded OSM road/building extract |
| `planning.md` | Our original idea, decisions, and remaining project work |

## Hosting when we are ready

This is a static Vite app. The production output is `dist`; there is no server to deploy. Hosting it is a separate step from pushing the code.

**GitHub Pages:** a manual workflow is included. In the repository, choose **Settings > Pages > Source > GitHub Actions**, then **Actions > Publish Pages > Run workflow**. Once the workflow succeeds, use the URL shown in its deployment result. Ordinary milestone pushes run checks but do not publish the site. The workflow explicitly builds with the `/rail-network-sim/` base path.

**Vercel:** import the repository, select Vite, use `npm run build`, and set the output directory to `dist`. No environment variables are needed. This has been prepared as an option but has not been deployed or verified on Vercel.

References: [Vite deployment guide](https://vite.dev/guide/static-deploy.html), [GitHub Pages custom workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

To check the Pages path locally, use `npm run build -- --base=/rail-network-sim/`, then `npm run preview -- --base=/rail-network-sim/` and open `http://127.0.0.1:4173/rail-network-sim/`. The preview base needs to match the compiled base for this check. Run the normal `npm run build` again if you want the relative-path build for another host.

## Data and limits

Map data is from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), under ODbL 1.0. The cached extract is campus-area only and was retrieved December 14, 2026. Its bounds and source are included in the JSON. Live tiles follow the [OSM tile usage policy](https://operations.osmfoundation.org/policies/tiles/); the app does not prefetch or bulk-download tiles. Map availability depends on the external tile service.

The background streets are real. Travel scores do not use street routing, real census counts, current train schedules, land suitability, or an existing local rail proposal. Placement suggestions are approximate teaching points. A map building warning is advisory, not a feasibility check.

Future work: a supported reproduction of the paper's station optimization, travel-time-only comparisons, station construction budgets, a configurable second region, and richer demand/time-of-day data. The current animation is illustrative service rather than a passenger simulation.
