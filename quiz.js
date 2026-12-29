/* The question bank and quiz operations work in a browser or Node.
   The correct answer is the position in the choices array, counting from 0. */
const Quiz = (() => {
  const letters = 'ABCD';
  const directions = 'Circle the letter of the best answer for each question.';
  const item = (prompt, choices, letter, why) => ({
    prompt, choices, correct: letters.indexOf(letter), why
  });
  const sample = (title, questions) => ({title, group: '', directions, questions});
  const samples = [
    sample('Forces and motion', [
      item('A cyclist covers 60 m in 12 s. What is the average speed?',
        ['0.2 m/s', '5 m/s', '12 m/s', '72 m/s'], 'B',
        'Divide the total distance by the elapsed time. 60 m ÷ 12 s = 5 m/s.'),
      item('A book rests on a level table. Which force balances its weight?',
        ['Air resistance', 'Friction from the table', 'A magnetic pull', 'The table’s upward push'], 'D',
        'The table exerts an upward normal force equal in size to the book’s weight.'),
      item('Two students pull a cart in opposite directions, 15 N east and 9 N west. What is the net force from these pulls?',
        ['6 N east', '6 N west', '24 N east', '24 N west'], 'A',
        'Subtract the opposing pulls. The larger pull points east.'),
      item('Which motion shows a change in velocity even though speed stays constant?',
        ['A book at rest', 'A car slowing to a stop', 'A runner rounding a bend at steady speed', 'A train moving straight at steady speed'], 'C',
        'Velocity includes direction. A turn changes the direction of motion.')
    ]),
    sample('Mixtures and solutions', [
      item('Salt dissolves completely in a glass of water. Which substance is the solute?',
        ['The glass', 'The water', 'The salt', 'The salt solution'], 'C',
        'The solute is the substance that dissolves in the solvent.'),
      item('Which method can separate sand from water while collecting the liquid?',
        ['Filtration', 'Stirring', 'Freezing the whole mixture', 'Adding more water'], 'A',
        'Filter paper traps sand grains while water passes through.'),
      item('An open dish of salt water dries in the sun. What remains in the dish?',
        ['Only water', 'Salt crystals', 'Only water vapor', 'Nothing at all'], 'B',
        'As the water evaporates, the dissolved salt stays behind and crystallizes.'),
      item('Which mixture has the same composition throughout as prepared?',
        ['Sand and pebbles', 'Oil and water in layers', 'Cereal in milk', 'Sugar completely dissolved in water and mixed well'], 'D',
        'The sugar is evenly distributed in this solution.')
    ]),
    sample('Food chains', [
      item('Consider the chain grass → grasshopper → frog → snake. Which organism is the producer?',
        ['Grass', 'Grasshopper', 'Frog', 'Snake'], 'A',
        'Grass uses light energy to make sugars by photosynthesis.'),
      item('What does the arrow in grasshopper → frog represent in a food chain?',
        ['The frog feeds the grasshopper', 'The animals share a habitat', 'Energy passes to the frog when it eats the grasshopper', 'The grasshopper hunts the frog'], 'C',
        'The arrow points from the food source to the organism receiving energy.'),
      item('If frogs eat fewer grasshoppers and all other factors stay the same, what is the most likely short-term change?',
        ['Fewer grasshoppers survive', 'More grasshoppers survive', 'Grasshoppers become producers', 'Grasshoppers stop eating'], 'B',
        'Fewer grasshoppers are lost to predation.'),
      item('Which process returns nutrients from dead leaves to the soil?',
        ['Pollination', 'Transpiration', 'Germination', 'Decomposition'], 'D',
        'Decomposers break down dead material and release nutrients.')
    ]),
    sample('The water cycle', [
      item('A puddle gradually dries on a warm day. Which process turns liquid water into water vapor?',
        ['Condensation', 'Evaporation', 'Freezing', 'Melting'], 'B',
        'Water molecules leave the liquid surface and enter the air as vapor.'),
      item('Droplets form outside a cold sealed bottle. Where does this water come from?',
        ['Water vapor in the air', 'Liquid leaking through the bottle', 'Oxygen changing into water', 'The bottle material melting'], 'A',
        'Water vapor in the surrounding air cools and condenses on the bottle.'),
      item('Which event is an example of precipitation?',
        ['Water soaking into soil', 'A wet shirt drying', 'Dew forming on grass', 'Rain falling from a cloud'], 'D',
        'Precipitation is water falling from the atmosphere to the surface.'),
      item('Rainwater flows downhill over a paved road into a stream. What is this flow called?',
        ['Infiltration', 'Transpiration', 'Surface runoff', 'Condensation'], 'C',
        'Runoff moves over the land surface. Infiltration moves water into the ground.')
    ]),
    sample('Untitled quiz', [])
  ];

  // Copy only the expected fields when opening a saved quiz.
  function stringField(value, limit, optional = false) {
    if (typeof value !== 'string' || value.length > limit || (!optional && !value.trim()))
      throw new Error('Check the text fields and their length.');
    return value.trim();
  }

  function validateQuestion(q) {
    if (!q || !Array.isArray(q.choices) || q.choices.length !== 4 ||
        !Number.isInteger(q.correct) || q.correct < 0 || q.correct > 3)
      throw new Error('Enter four choices and select a correct answer.');
    const choices = q.choices.map(c => stringField(c, 180));
    if (new Set(choices.map(c => c.toLowerCase())).size !== 4)
      throw new Error('Each choice must be different.');
    return {prompt: stringField(q.prompt, 500), choices, correct: q.correct,
      why: stringField(q.why, 420, true)};
  }

  const maxItems = 50;
  function validate(quiz) {
    if (!quiz || !Array.isArray(quiz.questions) || quiz.questions.length > maxItems)
      throw new Error('Choose a Papel Quiz file with up to 50 questions.');
    return {title: stringField(quiz.title, 100), group: stringField(quiz.group, 70, true),
      directions: stringField(quiz.directions, 300, true),
      questions: quiz.questions.map(validateQuestion)};
  }

  function shuffleChoices(q, random = Math.random) {
    const order = [0, 1, 2, 3];
    for (let i = 3; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    return {...q, choices: order.map(i => q.choices[i]), correct: order.indexOf(q.correct)};
  }
  return {samples, letters, validate, validateQuestion, shuffleChoices, maxItems};
})();
if (typeof module !== 'undefined') module.exports = Quiz;
