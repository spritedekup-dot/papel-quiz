/* First six items of each theme are its starter. The others extend the bank.
   Each row has objective index, Bloom level, prompt, options, key and rationale. */
const Science = (() => {
  const core = typeof module === 'undefined' ? Quiz : require('./quiz.js');
  const levels = ['Remember','Understand','Apply','Analyze','Evaluate','Unassigned'];
  const bank = [], sets = [];
  function topic(title, objectives, rows, charts = {}) {
    const questions = rows.trim().split('\n').map((row, n) => {
      const [code, prompt, a,b,c,d, key, why] = row.split('|');
      const raw = prompt ? {prompt,choices:[a,b,c,d],correct:'ABCD'.indexOf(key),why}
        : core.samples[sets.length].questions[Number(code[2])];
      const graph = charts[n+1];
      return {...raw, topic:title, skill:objectives[code[0]], level:levels[code[1]], ...(graph ? {graph} : {})};
    });
    bank.push(...questions);
    sets.push({title,group:'',directions:core.samples[0].directions,questions:questions.slice(0,6)});
  }
  const graph = (x,y,points) => ({x,y,points});
  topic('Forces and motion',['Calculate speed','Interpret motion','Combine forces'],`
020
13|During which interval did the cart travel the farthest?|0–1 s|1–2 s|2–3 s|3–4 s|B|Distance increased by 4 m in the second interval, more than in any other interval.
211
222
113
02|A boat moves at 3 m/s for 20 s. How far does it travel?|17 m|23 m|60 m|6.7 m|C|At constant speed, distance equals speed times time.
02|A runner covers 400 m in 80 s. What is the average speed?|0.2 m/s|5 m/s|80 m/s|320 m/s|B|Divide 400 m by 80 s.
13|What happened between 2 s and 3 s on this distance graph?|The cart sped up|The cart stopped|The cart moved 3 m|The cart moved 6 m|B|The total distance stays at 6 m throughout this interval.
22|A crate feels pushes of 7 N and 5 N, both east. What is the combined push?|2 N west|2 N east|12 N west|12 N east|D|Add forces that point in the same direction.
21|A jeepney travels straight at constant speed. What is the net force on it?|Zero|Forward|Backward|Upward|A|Constant velocity means zero acceleration and therefore zero net force.
`,{2:graph('Time (s)','Distance (m)',[0,2,6,6,8]),8:graph('Time (s)','Distance (m)',[0,3,6,6,9])});

  topic('Mixtures and solutions',['Describe solutions','Select a separation method','Compare concentrations'],`
010
121
112
013
22|Two drinks each have a final volume of 200 mL. X has 6 g sugar and Y has 9 g. Which is more concentrated?|X|Y|They are equal|Neither has sugar|B|Y contains more sugar in the same volume.
23|Which drink contains the most sugar per 100 mL?|4 g in 200 mL|3 g in 100 mL|8 g in 400 mL|5 g in 100 mL|D|The concentrations are 2, 3, 2 and 5 g per 100 mL.
01|In a solution of sugar in water, which is the solvent?|Water|Sugar|The cup|The whole solution|A|Water dissolves the sugar.
12|How could you collect pure water from salt water in a simple school demonstration?|Filter once|Stir rapidly|Distill and collect the condensate|Use a magnet|C|Water vapor condenses into a separate container while salt remains behind.
22|You dilute 100 mL of juice to 200 mL with water. What happens to the sugar concentration?|It doubles|It halves|It stays fixed|It becomes zero|B|The same amount of sugar is spread through twice the volume.
13|A mix contains iron filings and dry rice. Which property allows quick separation with a magnet?|Solubility|Boiling point|Density|Magnetic attraction|D|Iron is attracted to a magnet and rice is not.
`);
  topic('Food chains',['Trace energy','Predict population changes','Explain nutrient cycling'],`
010
011
122
203
13|A bird eats caterpillars that feed on leaves. What is a likely first effect if caterpillars decline?|Leaves suffer less feeding damage|Birds have more food|Leaves stop growing|Birds become producers|A|Fewer caterpillars means fewer mouths feeding on leaves, other factors equal.
21|Why does a compost pile eventually enrich soil?|It creates new atoms|It traps all sunlight|It converts soil into light|Decomposers release nutrients|D|Microbes break down organic matter and return minerals to the soil.
01|In algae → snail → fish, which organism gets energy directly from the producer?|Fish|Snail|Algae|All three|B|The snail consumes the algae.
12|If many new snails eat the same limited supply of algae, what likely increases first?|Sunlight|Water volume|Competition for food|Rock formation|C|More consumers share the same food supply.
21|What role do fungi breaking down a dead log play?|Predators|Producers|Pollinators|Decomposers|D|Fungi digest dead matter and help recycle its nutrients.
03|A fish eats insects, which eat algae. Which chain shows energy flow?|Fish → insects → algae|Algae → insects → fish|Insects → algae → fish|Algae → fish → insects|B|Start with the producer and point each arrow toward the consumer.
`);
  topic('The water cycle',['Identify phase changes','Trace water movement','Use rainfall data'],`
000
011
102
113
23|On which day did the gauge record the most daily rain?|Day 1|Day 2|Day 3|Day 4|C|The tallest point is at day 3, with 12 mm of rain.
22|Two days brought 8 mm and 14 mm of rain. What was the total depth?|6 mm|11 mm|14 mm|22 mm|D|Add the daily depths measured at the same place.
01|What forms the tiny water droplets inside a cloud?|Condensation|Melting rocks|Filtration|Runoff|A|Cooling can cause vapor to become liquid droplets.
12|Which surface usually lets the most rainwater soak in?|Concrete pavement|Metal roof|Loose garden soil|Plastic sheet|C|Water can move through pores in the soil.
23|How much more rain fell on day 2 than on day 1?|2 mm|4 mm|6 mm|10 mm|B|Subtract 2 mm from 6 mm.
12|Rain soaks into the ground beside a garden. What is this movement called?|Condensation|Precipitation|Evaporation|Infiltration|D|Infiltration is water entering the soil from the surface.
`,{5:graph('Day','Rain (mm)',[0,4,8,12,4]),9:graph('Day','Rain (mm)',[0,2,6,4])});
  topic('Heat and temperature',['Identify heat transfer','Read temperature data','Plan a fair comparison'],`
01|Why does the handle of a metal spoon warm in hot soup?|Conduction|Evaporation|Reflection|Freezing|A|Energy transfers through the metal by conduction.
13|During which interval did the water temperature stay constant?|0–1 min|1–2 min|2–3 min|3–4 min|C|Both readings are 40 °C. The line is horizontal.
01|What mainly transfers energy from the Sun through space to Earth?|Conduction|Radiation|Convection|Sound|B|Electromagnetic waves can travel through a vacuum.
12|Water cools from 55 °C to 37 °C. By how much did its temperature fall?|8 °C|12 °C|92 °C|18 °C|D|The difference is 55 − 37 = 18 degrees.
24|Which test best compares two cup covers for slowing heat loss?|Use different amounts of water|Use identical cups and initial conditions, varying only the cover|Use different rooms|Read one after twice as long|B|Only the cover should differ between trials.
23|Two cups start at 60 °C. One is outdoors and one indoors. Why is a claim about their insulation uncertain?|60 °C is too warm|The cups both hold water|The surroundings also differ|Thermometers cannot measure water|C|Air movement and room temperature can affect cooling.
01|Warm water rises as cooler water sinks. Which process transfers heat here?|Convection|Radiation only|Freezing|Reflection|A|A circulating fluid carries thermal energy.
12|A room warms from 22 °C to 30 °C. What is the change?|52 °C|30 °C|8 °C|22 °C|C|Subtract the starting temperature from the final temperature.
24|How can you check whether a cooling result is repeatable?|Use a new material each time|Keep only the fastest trial|Change the water volume|Repeat under the same conditions|D|Repeating trials helps reveal variation under the same conditions.
03|A person feels warmth facing a distant fire through still air. What transfers energy directly as waves?|Evaporation|Radiation|Condensation|Conduction|B|Infrared radiation can transfer energy across the space.
`,{2:graph('Time (min)','Temperature (°C)',[20,30,40,40,50])});
  topic('Cells and systems',['Connect structure to function','Compare cells','Relate levels of organization'],`
00|Which structure regulates movement of substances into and out of a cell?|Nucleus|Cell membrane|Cell wall|Chromosome|B|The plasma membrane is selectively permeable.
11|Which structure is typical of green leaf cells but absent from animal cells?|Cytoplasm|Cell membrane|Mitochondrion|Chloroplast|D|Chloroplasts carry out photosynthesis.
21|A group of similar cells working together forms what level of organization?|Tissue|Organ|Organ system|Organism|A|Cells working together form tissues.
03|A cell needs to release much energy through aerobic respiration. Which structures might it have in large numbers?|Cell walls|Vacuoles only|Mitochondria|Chloroplasts only|C|Mitochondria supply much of the ATP during aerobic respiration.
13|A microscope shows cells with rigid walls and green chloroplasts. Which sample is most likely?|Human cheek|Green leaf|Fish muscle|Human blood|B|Plant leaf cells often have walls and chloroplasts.
22|The heart contains several tissues that work together to pump blood. What is it?|A cell|A tissue|A molecule|An organ|D|Multiple tissues cooperate in an organ.
01|Where is most DNA located in a typical plant cell?|Cell wall|Vacuole|Nucleus|Cell membrane|C|The nucleus houses the main set of chromosomes.
11|Which is shared by living animal and plant cells?|A plasma membrane|A cellulose wall|A chloroplast|A large central vacuole in every cell|A|All living cells have a plasma membrane.
22|The stomach and intestines work together to digest food. Together they are parts of what level?|Single tissue|Single cell|Single organ|Organ system|D|Several organs cooperate as an organ system.
01|What does a plant cell’s rigid wall mainly provide?|Light for growth|Support and protection|Blood circulation|Nerve signals|B|The cell wall helps maintain shape and resist physical stress.
`);
  topic('Earth and rocks',['Identify rock origins','Distinguish surface processes','Read geological evidence'],`
00|What type of rock forms when magma cools and solidifies?|Sedimentary|Metamorphic|Igneous|Organic soil|C|Igneous rocks crystallize or solidify from molten material.
11|A root grows in a crack and splits rock. What process occurs?|Physical weathering|Deposition|Condensation|Melting|A|The root breaks the rock apart in place.
23|In undisturbed sedimentary layers, which layer was generally deposited first?|Top|Bottom|Second from the top|All at once|B|Younger sediments accumulate on top of older deposits.
01|Limestone changes into marble under heat and pressure without melting. How is marble classified?|An igneous rock|A loose sediment|A mineral solution|A metamorphic rock|D|Metamorphism changes an existing rock in the solid state.
12|A river slows down and sand settles to the bed. Which process is this?|Weathering|Deposition|Evaporation|Eruption|B|Sediment settles when moving water loses the ability to carry it.
24|Which finding best supports a claim that an area was once covered by sea?|A modern road|A steep slope|Marine shells preserved in local bedrock|A warm afternoon|C|Fossils preserved in place can indicate a former marine environment.
01|What forms when layers of loose sand become compacted and cemented?|Granite|Basalt|Marble|Sandstone|D|Sandstone is sedimentary rock made from sand grains.
12|Wind carries fine soil away from a field. What process is this?|Erosion|Crystallization|Melting|Condensation|A|Erosion removes and transports surface material.
23|A crack cuts across three solid rock layers. What can you infer?|It formed before all layers|It formed after the layers it cuts|It is exactly 100 years old|It is older than the bottom layer|B|A feature that cuts across a rock must be younger than that rock.
11|Which example shows chemical weathering?|A stone falling|Wind lifting dust|Slightly acidic rain dissolving limestone|Gravel settling|C|Acid reacts with carbonate minerals in limestone.
`);
  topic('Light and sound',['Explain light paths','Interpret vibrations','Apply wave models'],`
01|What makes an image visible in a plane mirror?|Absorption|Reflection|Evaporation|Diffusion of gases|B|Light reflects off the mirror toward the eyes.
11|A string vibrates faster, making more cycles each second. What increases?|Pitch|Mass|Length|Air pressure everywhere|A|Higher frequency usually means higher perceived pitch.
22|A wave has frequency 4 Hz and wavelength 2 m. What is its speed?|2 m/s|4 m/s|6 m/s|8 m/s|D|Wave speed equals frequency times wavelength.
01|A straw appears bent at the water surface. What mainly explains this?|Echoes|Absorption|Refraction|Magnetism|C|Light changes direction as it crosses the boundary at an angle.
13|Which time shows the greatest positive displacement of the string?|0 ms|1 ms|2 ms|3 ms|B|At 1 ms the displacement is +2 mm.
23|Why does a bell in a chamber become quieter as air is removed?|Sound travels only through glass|The bell stops existing|Light traps sound|Fewer air particles can transmit the vibration|D|Sound is a mechanical wave and needs a material medium.
01|What usually forms behind an opaque object lit from one side?|A shadow|An echo|A sound wave|A magnetic field|A|The object blocks the direct path of light.
12|A tuning fork makes 600 cycles in 2 s. What is its frequency?|1200 Hz|600 Hz|300 Hz|2 Hz|C|Divide cycles by elapsed seconds.
22|At 340 m/s, how far does sound travel in 2 s?|170 m|680 m|342 m|340 m|B|Distance equals speed times elapsed time.
11|At the same frequency, a larger vibration amplitude usually makes a sound seem what?|Lower in pitch|Higher in pitch|Quieter|Louder|D|Greater amplitude usually corresponds to greater intensity.
`,{5:graph('Time (ms)','Displacement (mm)',[0,2,0,-2,0])});
  topic('Scientific investigations',['Identify variables','Interpret measurements','Evaluate evidence'],`
01|A class changes daily hours of light and measures seedling height. What is the independent variable?|Hours of light|Seedling height|Pot color|Final leaf count|A|The independent variable is deliberately changed.
13|In which interval was the increase in height greatest?|0–1 week|1–2 weeks|2–3 weeks|3–4 weeks|C|Height increased by 4 cm in the third week, the largest change.
24|Two fertilizers are tested on one plant each. What would most improve confidence in the comparison?|Use different species|Test more similar plants per group|Remove one fertilizer|Change two variables together|B|More replicates reduce the influence of unusual individual plants.
02|A student measures how quickly sugar dissolves at different temperatures. Which is the dependent variable?|Cup size|Sugar mass kept fixed|Initial temperature|Time to dissolve|D|The measured outcome is the time needed to dissolve.
12|Three lengths are 4 cm, 5 cm and 9 cm. What is their mean?|5 cm|6 cm|9 cm|18 cm|B|Add 4, 5 and 9 and divide by three.
24|A town sells more cold drinks on days when more people swim. What does this observation support?|Drinks force people to swim|Swimming guarantees a purchase|The two counts vary together|There is only one possible cause|C|An association alone does not establish cause. Hot weather could affect both.
01|A class uses the same mass of soil in every pot. What is this called?|A measured outcome|An unexpected result|A hypothesis|A controlled variable|D|A controlled variable is kept the same across conditions.
12|Mass readings are 12 g, 15 g and 20 g. What is their range?|8 g|12 g|15 g|47 g|A|Range equals the highest value minus the lowest.
24|One reading differs sharply from all the others. What is the best first step?|Hide it|Check the method and repeat the measurement|Change it to the mean|Keep only that reading|B|Investigate and document a possible source of error before drawing conclusions.
14|A model predicts 10 s. Which timed result is closest to the prediction?|8.5 s|11.0 s|9.9 s|12.0 s|C|The difference of 0.1 s is the smallest absolute difference.
`,{2:graph('Week','Height (cm)',[2,3,5,9,10])});
  return {bank,sets,levels};
})();
if(typeof module!=='undefined') module.exports=Science;
