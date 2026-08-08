// src/utils/narration.js
// Phase narration segment builders

import { say, ask, cheer, emphasize, think, celebrate, instruct, encourage } from './audio.js';

export function wonderNarration() {
  return [
    ask("Wei Ming has three red balloons, four blue ones, and two yellow ones. How many balloons in all?"),
    encourage("Can you count them all? Let's find out together!"),
  ];
}

export function storyNarration(panelIndex) {
  const panels = [
    [say("Wei Ming loves helping at his uncle's fruit stall. Today there are three big trays of fruit. One tray has twelve apples, one has twenty-five oranges, and one has eight mangoes. Uncle asks: How many fruits are there altogether?")],
    [think("Wei Ming starts by counting every single fruit. He groups them all together into one big pile and counts from the beginning. It works — but it takes a long time!")],
    [emphasize("Then his uncle whispers a secret! Look for two numbers that make ten! Twelve and eight make twenty! Then add twenty-five. That is so much faster!")],
    [encourage("You can also start with the biggest number. Start with twenty-five, then add twelve, then add eight. Hop along the number line. Twenty-five... thirty-seven... forty-five!")],
    [celebrate("Wei Ming chose Make a Ten because it was the fastest. The answer is forty-five fruits! Uncle is so proud of Wei Ming. Now you try!")],
  ];
  return panels[panelIndex] || [];
}

export function simulateStationIntro(stationIndex) {
  const intros = [
    [instruct("Welcome to the Counter Collector! Drag the objects from each basket into the big tray. Watch your number bond fill up!")],
    [instruct("Time for the Ten-Frame Builder! Find two numbers that make ten. Then add the third number. Make-a-Ten is your superpower!")],
    [instruct("Now try the Number Race! Complete the number sentence. Use a strategy if you need a hint!")],
  ];
  return intros[stationIndex] || [];
}

export function questionNarration(question) {
  // Strip bold formatting symbols if present in questionText
  const cleanText = (question.questionText || '').replace(/\*\*/g, '');
  return [ask(cleanText)];
}

export function hintNarration(question, level) {
  const text = level === 1 ? question.hint1 : question.hint2;
  const cleanText = (text || '').replace(/\*\*/g, '');
  return [think(cleanText)];
}

export function feedbackNarration(isCorrect) {
  const praises = [
    cheer("Amazing! You added all three!"),
    cheer("Well done! You found the answer!"),
    cheer("Brilliant! You are an addition ace!"),
  ];
  return isCorrect
    ? [praises[Math.floor(Math.random() * praises.length)]]
    : [encourage("Let's try again! Remember the Make-a-Ten trick!")];
}

export function reflectNarration(promptIndex) {
  const prompts = [
    ask("Which adding strategy did you like best today? Why?"),
    ask("Can you think of a time when adding three things would be useful?"),
    ask("Teach LearnFlow! Explain how to use Make-a-Ten in your own words."),
  ];
  return [prompts[promptIndex]];
}
