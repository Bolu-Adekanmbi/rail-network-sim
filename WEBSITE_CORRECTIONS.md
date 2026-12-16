# Website resubmission changes

Focused updates for the December 16 feedback. The existing paper reconstruction, local simulator, and approved AI disclosure are retained.

| Professor's advice | What changed | Where to find it |
| --- | --- | --- |
| Explain through travelers and different traveler groups early | Nearby travelers gain access; through travelers stay on the train and experience the added stop. | Early walkthrough and example on The paper |
| Use Example rather than Made-Up Example or Small Example | The heading now says Example. A small note still identifies illustrative data. | The paper introduction and guide example |
| Show a passenger path on a map, including intermediate stops | A schematic map shows homes, boarding and exit stations, and an optional intermediate stop. A comparison button adds/removes the stop. It is labeled schematic, not a real railway. | Early walkthrough and The paper |
| Explain time cost before showing cost cards | A separate lesson and visible note distinguish a fare from a value assigned to travel time, with a worked 15-minute example. | Before the single-journey cost panel |
| Offer euros to US dollars | Currency buttons convert displayed scores and amounts using a fixed, sourced reference rate. Inputs, worked arithmetic, paper quotations, published checks, and exports stay in euros. Neither model changes. | Currency row below the header |
| Add a code tab to peel back the curtain | The new Code page reads excerpts directly from the actual bundled model files. It explains both models, traces a real function call with an editable stop count, links to GitHub, downloads the exact paper model file, and gives run/test commands. | Code in the main navigation and walkthrough |

## Currency reference

EUR 1 = USD 1.0733, ECB reference rate for 15 December 2026. This is a fixed display estimate, not a live exchange-rate feed or inflation adjustment of the 2013 paper. [Dated ECB source](https://www.ecb.europa.eu/stats/exchange/eurofxref/shared/pdf/2026/12/20261215.pdf).

## Scope kept intact

- The mathematical functions in model.ts and paperModel.ts are unchanged.
- The AI disclosure is unchanged.
- Both experiments and the existing map, graph, station controls, playback, and exports remain available.
- The reconstruction still uses invented small-case inputs. We do not claim a full independent COR8 reproduction.
- The guide still opens on every fresh page load, with Explore on my own visible on its first screen. It now has 41 steps, including the new explanations and Code tab.

## Milestones

1. `e8bee9e` Explain travelers and time costs
2. `562b4fe` Add dollar display option
3. Code tab, walkthrough integration, and final checks in the following commit.

Validation covers the original 12 model tests and 16 browser checks, including full desktop/mobile walkthroughs, code calculation/source download, euro/dollar display, unchanged euro export values, both experiments, and saved-plan restoration. Production deployment is checked after the final push.
