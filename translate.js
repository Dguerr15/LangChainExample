import 'dotenv/config';

import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { ChatPromptTemplate } from "@langchain/core/prompts";

import * as readline from 'node:readline/promises'; // Import the readline module for user input
import { stdin as input, stdout as output } from 'node:process';

const model = new ChatGoogleGenerativeAI({
  model: "gemini-2.0-flash",
  temperature: 0
});

const rl = readline.createInterface({ input, output });

// Prompt user for the word
const wordToDefine = await rl.question("Enter the word you want to define: ");

// Prompt user for the language
const targetLanguage = await rl.question("Enter the language or dialect for translation: ");
console.log('\n');

// Close the readline interface
rl.close();

const definitionTemplate = "Define the word and use it in a sentence.";
const definitionPromptTemplate = ChatPromptTemplate.fromMessages([
  ["system", definitionTemplate],
  ["user", '{text}'],
]);

const definitionPromptValue = await definitionPromptTemplate.invoke({
  text: wordToDefine,
});

const definitionResponse = await model.invoke(definitionPromptValue);

const originalContent = definitionResponse.content;
console.log(originalContent);

const translationTemplate = "You are a translator. The user will provide a definition and a sentence.\n1. Find the sentence within the provided text.\n2. Translate ONLY the sentence into " + targetLanguage + ".\n3. Respond with ONLY the translated sentence.\n4. Highlight the translated and defined word.";

const translationPromptTemplate = ChatPromptTemplate.fromMessages([
  ["system", translationTemplate],
  ["user", '{text}'],
]);

const translationPromptValue = await translationPromptTemplate.invoke({
  text: originalContent, // Use the output from Step 1 as the input for Step 2
});

const translationResponse = await model.invoke(translationPromptValue);

console.log('\nTranslation Response:');
console.log(translationResponse.content);