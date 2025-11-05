import { msg } from "gt-next";

export const translatedString = msg("Hello, world!");

// Phase 2: Array of messages
export const messageArray = [msg("Array item 1"), msg("Array item 2")];

// Phase 2: Object with message properties
export const messageObject = {
  greeting: msg("Hi there"),
  farewell: msg("Goodbye"),
  error: msg("Something went wrong"),
  not_wrapped: "Not wrapped in msg()",
};

// Phase 2: Function that returns a message
export function getWelcomeMessage() {
  return msg("Welcome back!");
}

// Phase 2: Default export with message
export default msg("Default exported message");
