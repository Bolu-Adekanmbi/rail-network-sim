import {BookOpen,FlaskConical} from 'lucide-react';
import PassengerJourney from './PassengerJourney';

export default function PaperContext(){
 return <>
  <section className="paper-story" data-tour="paper-context" aria-labelledby="research-question">
   <span className="eyebrow">START HERE · THE PROBLEM THE PAPER STUDIES</span>
   <h2 id="research-question">Where should a new railway stop?</h2>
   <p>Imagine a new fast train line between Lisbon and Porto in Portugal. People live in towns along the way, so it seems helpful to give each town a station. But someone traveling a long distance has to sit through the extra stops too. A station can help people nearby while making other people’s journeys worse.</p>
   <p>The age-old question of train transportation is accessibility versus speed. We want stops sufficiently close to enough people, while keeping the number of stops small enough for the trip to stay fast. That is why the best station plan is not automatically the one with the most stations.</p>
   <div className="research-steps">
    <div><h3>The decision</h3><p>Choose which candidate places get an intermediate station, and how many stops the line should have.</p></div>
    <div><h3>The comparison</h3><p>For a trip between two places, compare the existing travel option with reaching a station, taking the train, and getting to the final destination.</p></div>
    <div><h3>The goal</h3><p>Find a plan with the greatest total travel cost savings. Here “cost” includes the value of travelers’ time as well as money spent traveling.</p></div>
   </div>
   <div className="plain-example"><b>Example</b><p>Putting a station near your home might save you ten minutes getting to a train. But if very few people use it and many people lose time stopping there, the overall saving could fall. The question is how much access we gain compared with the extra delay.</p></div>
   <PassengerJourney/>
  </section>
  <section className="paper-story" data-tour="paper-method" aria-labelledby="method-heading">
   <span className="eyebrow">HOW THEY APPROACH IT · WHERE COMBINATORICS FITS</span>
   <h2 id="method-heading">Compare station choices, not just dots on a map.</h2>
   <p>Repolho, Antunes, and Church study nine possible rail corridor scenarios. A corridor is a possible route through the region. For each one, their mathematical model chooses stations from a list of possible sites and compares the journeys those choices would allow.</p>
   <ol className="method-sequence">
    <li><b>Represent places and connections.</b> Think of the region as a network. Locations are vertices, connections are edges, and travel information gives the connections weights.</li>
    <li><b>Work out whole journeys.</b> Include getting to the station, train travel, transfers at each end, and time lost at intermediate stops.</li>
    <li><b>Compare the available choices.</b> A traveler can keep using the existing option when a rail journey would cost more.</li>
    <li><b>Choose the station plan.</b> The authors use mixed-integer optimization, a mathematical way of making yes-or-no station choices subject to their model’s rules, to maximize the total saving.</li>
   </ol>
   <p>Choosing a subset of station sites is the combinatorics connection. The original model also estimates travel demand. In our smaller local experiment, we keep demand fixed and can check every same-size subset of seven candidate sites directly.</p>
   <small>Paper: model and Equation (1), pp. 332-335; case study and results, pp. 336-339. <a href="https://doi.org/10.1287/trsc.1120.0425" target="_blank" rel="noreferrer">Read the original article</a>.</small>
  </section>
  <section className="site-roadmap" data-tour="site-roadmap" aria-label="What the two parts of this website demonstrate">
   <div><BookOpen size={23}/><h3>The paper</h3><p>Understand the original research, check published numbers, and run our small reconstruction of the station-choice method. All 32 plans are computed from visible example inputs, including a demand response to journey cost.</p></div>
   <div><FlaskConical size={23}/><h3>Playground</h3><p>Try the same access-versus-delay idea in our own theoretical Blacksburg-Christiansburg network. Move stations and compare plans using the same 1,000 simulated daily trips. This playground keeps demand fixed, while the paper reconstruction above lets demand respond to journey cost.</p></div>
   <p className="scope-reminder"><b>Keep this distinction in mind:</b> the published COR8 result is context. Our calculations and local simulator do not independently recreate the paper’s full station optimization.</p>
  </section>
 </>;
}
