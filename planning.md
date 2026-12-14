# Rail network sim planning

This keeps our original idea, the choices we talked through, and the current build status. The website is our final presentation for MATH 3134. We do not need a separate video or slide deck, based on the format choice confirmed with Ms. Karcher.

## What we want the project to do

The age-old question of train transportation is accessibility versus speed. A train line needs to get people from their place of residence to work, campus, shopping areas, and other central hotspots. More stations might put a stop closer to more people, but each extra stop adds delay. Sometimes the extra population reached could be quite small compared with the sacrifice in time efficiency.

We want to communicate that delicate balance through graphs, a paper-based experiment, and our own small simulator. Visitors should understand what they are looking at even if they have no background in the topic. It should feel like our project and use the same plain language as the textbook chapter, with diagrams, short notes, and worked explanations.

## Main paper and original topic

Our original topic was high-speed rail nodes using graph theory, mainly good passenger station locations. The first linked paper was about maintenance bases. We later chose a better match already in our literature review:

Repolho, H. M., Antunes, A. P., and Church, R. L. (2013). *Optimal Location of Railway Stations: The Lisbon-Porto High-Speed Rail Line*. Transportation Science, 47(3), 330-343.

https://doi.org/10.1287/trsc.1120.0425

The paper compares possible station choices and rail corridors using travel cost savings. Its reported COR8 result includes intermediate stations at Leiria, Coimbra, and Oliveira de Azemeis, with savings of 336,126 euros per day. This is the authors' result. We have not recreated it yet.

Our textbook chapter is at `../textboo_chapter/v2/chapter_v2.pdf`, with its LaTeX source beside it. The submitted outline and earlier drafts are in `../upload_ready/`. These are reference files, not website content that should be copied wholesale.

## What the default view should communicate

The website itself is the presentation. Someone opening the link should first see the original paper and what we are trying to recreate. They should not have to guess why the simulator exists.

- Introduce the problem and why it matters.
- Explain the needed graph ideas using a small visual example.
- Walk through what the paper claimed and the inputs and method we used.
- Show our computed result beside the paper's result, with units and source links.
- Explain missing inputs, changes, and differences plainly.
- Then invite the visitor to play around with our own network.
- Finish with what we learned, limitations, future improvements, and sources.

The wording should say that we demonstrate or reproduce a result. An experimental match is not a mathematical proof of the paper.

## The reproduction we intend to attempt

First attempt the COR8 case using the original method and available inputs. Before making a polished result screen, check which input tables, network information, demand data, and parameters can actually be obtained.

If the full result cannot be reconstructed, use the specific fallback from our conclusion: the route travel-cost calculation in Equation (1), page 333, and the resulting saving against the existing route. Hold boarding and exit stations fixed and account for access, rail travel, exit, transfers, and intermediate-stop delays.

The result screen should distinguish:

- What the authors reported.
- What our program calculated.
- Whether we used paper inputs, substitutions, or invented teaching inputs.
- Whether the experiment reproduces a reported numerical result or just demonstrates part of the method.

For a partial reproduction, the main display must match that scope. Do not display the full published COR8 value as if our code independently produced it. Full-data optimization might need a separate solver; a route calculation or small exhaustive search can be much simpler.

## Our own network

Use a theoretical train line in the Blacksburg-Christiansburg area. We are not claiming to plan an actual service or show an existing rail line.

Possible places to include:

- Residential areas.
- Downtown shopping districts and other shopping areas.
- Central Virginia Tech campus.
- The regional airport.
- Other popular local hotspots that are decently far apart.

Choose exact places together before collecting coordinates. Start with explicitly simulated population and travel demand. Residents and daily trips are different quantities. We may later support a completely different or randomly generated region.

First use travel cost savings. Explore travel time savings afterward. Future budget constraints would charge an infrastructure cost for each extra station; this is a separate extension, not a feature of the current simple examples or an assumption to attribute to the main paper.

## The simulator experience we originally described

The left side is a map with station locations. The right side is a graph of the same network, with nodes and connections. Changing a station on the map should visibly update the graph and the inputs used in the calculation.

Visitors can run an experiment and see how the placement affects travel. We want a small simulation with made-up population, times when people travel, a clock moving through the day, and train movement lighting up paths on the graph.

A score should show travel cost savings compared with a clearly stated starting plan. We also want to show how far a station plan is from the best possible plan for that scenario, if we can compute it exactly. Otherwise label the comparison as the best found, not a guaranteed optimum.

Moving a node visually must not silently change the meaning of the graph. We need to decide whether visitors choose from fixed candidate sites, move stops along a fixed rail corridor, or place them freely. Distances, access rules, and valid connections have to follow the selected model.

## Proposed layout to discuss

Use one website with two main modes and a small sources/method section:

1. **The paper experiment** is the default. It guides the visitor through the question, method, original result, and our comparison. Notes beside the visual explain what each step does. A run or step-through control shows the calculation.
2. **Try your own network** opens the Blacksburg-Christiansburg scenario. A short starting instruction explains what can be changed. The map and graph sit side by side on a laptop, with controls and a results panel close by. On narrow screens the panels stack.
3. **How it works and sources** contains assumptions, units, citations, data provenance, limitations, and our own improvement ideas. Keep the important explanations visible rather than hiding everything behind links.

Possible simulator controls, still subject to our choices:

- Select, add, remove, or move a station according to the allowed placement rules.
- Click a station or edge to see the related map/graph element and its values.
- Run comparison, reset to the baseline, and compare with an optimal or best-found plan.
- Adjust a small number of values such as stop delay or simulated demand.
- Play, pause, change speed, and restart the animated day if we include that in the first build.
- Optional later: save a scenario locally, share/export its input data, or generate a new network.

Run comparison and play animation should have different meanings. The calculation produces the score. Animation explains trips and train movement; an attractive animation is not evidence that the optimization worked.

## Proposed implementation

This is a recommendation, not an agreed stack yet.

- A static browser app, with calculations in the browser for the small scenarios. This keeps a shareable link simple and can fit GitHub Pages or Vercel.
- React with TypeScript and Vite is one possible setup for the synchronized panels and controls.
- A geographic map library such as Leaflet for the left panel if we choose a real map. A schematic drawn map is another option.
- An SVG graph for the right panel so nodes, edge labels, highlighted paths, and trains can be clearly connected to the calculation.
- Separate scenario data, math functions, simulation state, and visual components so the result can be checked independently of the display.
- Use fixed, repeatable sample inputs and a recorded random seed when generating data. Running the same input twice should give the same numerical result.
- Keep map-provider attribution and document how distances are estimated. A map tile is a background picture, not a road-routing or rail-cost model.
- If the real paper case needs expensive optimization, run and verify that computation separately and explain exactly what the website reruns versus what is a saved result.

No accounts, database, or paid external services are assumed for the first build. We can revisit that if the selected reproduction actually needs them.

## Build order after we agree

- [x] Agree on the visitor experience, visual style, and first-version features.
- [x] Audit the paper inputs and choose the supported reproduction scope.
- [x] Write a small calculation and verify it before building animations.
- [x] Define a small local scenario, baseline, demand, costs, and station-placement rules.
- [x] Create the paper walkthrough and a transparent result comparison.
- [x] Build the synchronized map and graph with basic station controls.
- [x] Add scoring and the best-plan comparison with accurate labels.
- [x] Add the simulated day and train movement if included in the agreed first version.
- [x] Add explanatory notes, sources, assumptions, limitations, and improvement ideas.
- [x] Check the calculations, browser interactions, desktop/mobile layout, and production build.
- [ ] Have someone outside the project try the walkthrough and tell us what was confusing.
- [ ] Choose hosting, publish when requested, and verify the final submission link.

## Questions from the original plan, now decided

- Guided explanation first, with four parts and 37 smaller steps. Build up the problem slowly, explain the paper, then practice with the actual controls and read what changed.
- Real OSM streets on the left and the theoretical rail graph on the right. The background streets are context, not a street-routing engine.
- Free placement, including unreasonable positions. Mapped building overlaps get an advisory warning and an optional suggested site.
- Both comparisons and the animated day are in the first version. Run the comparison before playing a changed plan.
- Campus, the regional airport, and Christiansburg are the starting stations. The demand hotspots also include North Blacksburg, downtown, South Main, and Uptown shopping.
- Mostly white, teal accents, small notes, simple controls, and a map/graph workspace inspired by the clean feel of the reference screenshot.

## Hosting references

- GitHub Pages overview: https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages
- Vite static deployment options: https://vite.dev/guide/static-deploy.html
- Leaflet stable documentation: https://leafletjs.com/reference-1.9.4.html

## Current build status

The first working app is implemented and committed in milestones under Bolu's configured Git identity. The walkthrough, paper panel, station controls, candidate comparison, train animation, sources, and export are working. See README.md to run it and MODEL.md for the calculation details.

The paper panel recalculates the published 6.8% ridership comparison and demonstrates Equation (1) with clearly invented route inputs. It does not recreate the full COR8 optimization or generate the EUR 336,126/day result. Our local simulator is a separate teaching extension with synthetic demand.

## Still to do for the project

- [x] Strengthen the paper section with an independently solved small station-choice experiment and documented published checks.
- [ ] Recover the original paper inputs if we want to claim the full COR8 result.
- [ ] Try the walkthrough with someone who has not worked on the project.
- [ ] Choose GitHub Pages or Vercel, publish, and check the final public link.
- [ ] Submit the website link and any files the assignment asks us to include for the website option.

## Ideas after this version

- Travel-time savings as an alternative objective.
- A budget for building stations, so adding a station has an infrastructure cost too.
- A second region or custom/random network.
- Passenger movement and demand that vary through the day. Right now the trains animate, but the demand and daily score stay fixed.
- Recover enough original inputs to independently compare the actual COR8 optimization.

Hosting instructions and a manual Pages workflow are included. No public deployment has been run.

## Walkthrough revision

The first guide was too short and assumed someone already knew what the site was showing. We expanded it into a gradual introduction and hands-on practice:

- Part 1: getting to a station, delay for through-passengers, a made-up numerical example, and why graph/station choices matter.
- Part 2: the Lisbon-Porto question, the paper’s method and reported result, editing the one-journey cost example, running it, and checking the published percentage.
- Part 3: switching into our local playground, reading the map and graph, selecting/moving/adding/removing stations, changing settings, submitting a comparison, reading scores, testing candidate plans, and inspecting a journey.
- Part 4: playing, pausing, stepping the clock, exporting, resetting, finding sources, and moving into free exploration.

We use a separate practice plan so the guide does not replace a saved layout. There is a contents menu, Back, skip-practice controls, close/replay, and a minimize option. Playback makes room for the graph so someone can actually watch the train markers.

The paper page now starts with the research question and explains what a corridor, travel cost, and the station-choice problem mean before asking someone to interpret a formula. Sources has its own tab too.

For the rubric screenshot, the introduction, explanation of the problem/method, and sources are all explicit on the website. We are using the website format already discussed with the professor. This UX revision does not change the reproduction scope: a full independent COR8 optimization is still not implemented.

## Strengthening the paper reconstruction

We added a stronger partial reconstruction after the initial arithmetic-only example:

- Recompute the case study's stated EUR 46.88 to EUR 48.32 ticket range and the 18-minute difference between a nonstop and a two-stop journey.
- Implement the paper's cost, access weighting, cost-sensitive demand, and total-savings equations on a complete invented seven-place dataset.
- Keep both endpoints and try all 32 subsets of the five optional station locations, including different station counts.
- Compare endpoints only, the computed best plan, and stopping everywhere. Show how a single journey contributes and allow every plan to be inspected.
- Let someone change stop delay or fare and rerun. With default inputs the best plan has three intermediate stops; with zero stop delay it keeps all five optional stops.
- Provide full inputs and computed journeys in a download and an `npm run reproduce` command, with the scope and evidence in REPRODUCTION.md.

The current guide has 37 steps, including the new published checks, model run, and result interpretation. We have not independently regenerated the original EUR 336,126 COR8 optimum. Our claim is a bounded method reconstruction with openly invented small-case inputs, plus numerical checks stated in the published case study. Future work still includes recovering the full original inputs and solving COR8 independently.
