# What we rebuilt from the paper

We chose a bounded part of Repolho, Antunes, and Church's station-location model. We check numerical statements in the published case study, then rebuild the station-choice process on a small network whose complete inputs are available. This is a partial reconstruction using the paper's equations and settings. The full Lisbon-Porto COR8 optimum has not been independently reproduced.

Main source: [Optimal Location of Railway Stations: The Lisbon-Porto High-Speed Rail Line](https://doi.org/10.1287/trsc.1120.0425), Transportation Science 47(3), 330-343 (2013). [Searchable paper text](https://www.academia.edu/111943744/Optimal_Location_of_Railway_Stations_The_Lisbon_Porto_High_Speed_Rail_Line).

## First, published numbers we can check directly

These values are recomputed from inputs in the paper. The expected values are separate from the computed values in code.

| Statement | Inputs used | Our output | Paper states |
| --- | --- | --- | --- |
| Lowest full-line ticket price | 293 km times EUR 0.16/km | EUR 46.88 | EUR 46.88 |
| Highest full-line ticket price | 302 km times EUR 0.16/km | EUR 48.32 | EUR 48.32 |
| Two-stop delay compared with nonstop | 2 times 9 min/stop | 18 min | 18 min |

Source: Table 3 and Model Data, p. 337. The paper attributes the nonstop/two-stop comparison to SDG (2009). These are small case-study checks, not a station-location solve. The earlier 6.8% ridership comparison remains available as a separate arithmetic check.

## Then, a complete small station-choice experiment

The new code implements these parts of the model:

- Equation (1): the whole journey cost, including access, rail, exit, two transfers, and intermediate-stop delays.
- Equations (11a) and (11b): reduce a place's demand weight as its access distance to a station grows, with zero weight at the cutoff.
- Equation (10): estimate route demand from the two access-adjusted weights and journey cost. Demand falls when cost rises.
- Equation (2): maximize saving per trip multiplied by route demand, summed across the origin-destination pairs.
- The rules for keeping endpoints open, screening out routes with no saving, minimum rail distance, spacing, and counting stops between boarding and exit stations.
- At most one rail route contributes for an origin-destination pair. With a chosen station subset, we select the feasible route with the highest saving-times-demand contribution. Because demand depends on the route, this is not always the same as selecting the lowest journey cost.

The source model is described on pp. 333-334, and case-study settings on pp. 337-338. We replace its large mixed-integer solve with exhaustive enumeration for this small input. We do not use the Table 4 savings values in the search, fit our output to EUR 336,126, or use the reported COR8 station list as an answer key.

## Our visible example inputs

The seven places, their positions, and their demand weights are invented. The weights define a synthetic demand scale. Using the paper's calibrated coefficients with these invented weights does not create an empirical demand forecast.

| ID | Place | Position on the line | Demand weight |
| --- | --- | --- | --- |
| A | West end, fixed station | 0 km | 90 |
| B | Small town | 35 km | 12 |
| C | Market town | 70 km | 25 |
| D | Central city | 105 km | 45 |
| E | East neighborhood | 140 km | 15 |
| F | Village | 175 km | 10 |
| G | East end, fixed station | 210 km | 90 |

A and G are always selected. Each of B through F can be selected or skipped. There are 2 to the power 5, or 32, possible plans. Every station on a selected line is served by the train.

| Setting | Value | Where it comes from |
| --- | --- | --- |
| Train speed | 250 km/hour | Paper, p. 337 |
| Fare | EUR 0.16/km | Paper, p. 337 |
| Value of time | EUR 12/hour | Paper, p. 337 |
| Each transfer | 12 min | Paper, p. 337 |
| Each intermediate stop | 9 min | Paper, p. 337 |
| Access cutoff | 50 km | Paper, p. 338 |
| Minimum rail ride | 50 km | Paper, p. 338 |
| Station-spacing threshold | 30 km | Paper, pp. 334 and 338 |
| Demand coefficients | alpha 0.35; beta 1.20 | Paper, p. 338 |
| Vehicle operating rate | EUR 0.16478/km | Paper, p. 337 |
| Road distance | 1.3 times distance along the example line | Our small case |
| Road speed / access speed | 90 / 60 km/hour | Our small case |
| Combined acceleration/deceleration loss at a rail trip's endpoints | 3 min | Our small case |
| Tolls / vehicle occupancy | Zero tolls; one traveler per vehicle | Our small case |

The endpoint time allowance is an explicit example input. The paper's statement that an intermediate stop includes three minutes of acceleration/deceleration does not by itself specify this endpoint allowance. Rail time is included in the rail-segment cost once, followed by the transfer and intermediate-stop terms.

## What the search actually does

For each of the 32 subsets:

1. Keep the two endpoints and the optional sites selected by that subset.
2. Reject plans with neighboring selected stations separated by 30 km or less. The default sites are 35 km apart, so all 32 plans pass this check.
3. For each unordered pair of places, try the possible boarding and exit stations. Their rail separation must be at least 50 km.
4. Count the selected stations strictly between boarding and exit, calculate complete journey cost, then apply distance-decayed access weights and cost-sensitive demand.
5. Discard routes with no positive saving or no demand. Select the route with the largest savings contribution for that pair, or zero contribution if no qualifying route exists.
6. Sum the contributions and double for the symmetric return direction, as explained after Equation (2) on p. 334.
7. Compare this result with the other station subsets.

Checking every subset and every feasible boarding/exit choice gives the exact best plan for these inputs and this bounded model. It does not establish a global optimum over geographic alignments or the full Lisbon-Porto dataset.

## Our computed result

With the default settings:

| Plan | Stations | Example saving per model day |
| --- | --- | --- |
| Endpoints only | A, G | EUR 1,714.80 |
| Best of all 32 | A, C, D, E, G | EUR 3,480.11 |
| Every place gets a station | A, B, C, D, E, F, G | EUR 3,125.45 |

The computed best plan keeps Market town, Central city, and East neighborhood as intermediate stops. It exceeds the all-stop plan by EUR 354.65 per model day. These values come from our small input, not from the paper's COR8 input or reported result.

With zero stop delay, the best plan keeps all seven stations and gives EUR 5,063.72. With an 18-minute stop delay, it keeps A, C, D, G and gives EUR 2,954.41. This shows why the preferred stop count depends on the time penalty. It is an independently computed illustration of the paper's access-versus-delay mechanism, not a reproduction of its sensitivity tables.

## How we checked it

- Published numerical checks compare computed and reported values independently.
- A separately worked two-city example checks journey cost, demand, and the two-direction objective.
- Tests cover access decay, positive-savings screening, the minimum ride, station spacing, and counting only intermediate stops.
- Tests verify that every one of the 32 subsets is evaluated, both endpoints stay selected, and the chosen plan dominates every other evaluated plan.
- Browser checks rerun the published checks, change stop delay to zero, verify that the preferred plan changes, inspect all 32 results, and read back the downloaded JSON.

To rerun without using the interface:

```sh
npm ci
npm test
npm run reproduce
```

The last command writes complete inputs and computed journeys for all plans to `.local/paper-rebuild-results.json`. The site has a **Download rebuilt results** button for the same kind of record. Rounded numbers appear in the interface; calculations and downloads keep full precision.

## Our interpretation and next step

The rebuilt process now does the station-choice calculation, with variable demand and an inspectable comparison of every candidate subset. It gives stronger evidence for understanding the paper than displaying its reported optimum or checking a percentage alone.

The limit remains the original case-study data. We have not recovered and independently solved the full Lisbon-Porto input or verified the published COR8 optimum. The next research step is to obtain those inputs and compare independently generated station choices, demand, and savings against Table 4. Our own local playground remains a separate fixed-demand extension. Future improvements include a travel-time objective, infrastructure budgets, and more realistic local travel data.
