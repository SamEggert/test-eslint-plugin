import React from "react";
import defaultMessage from "./exporter";
import {
  messageArray,
  messageObject,
  getWelcomeMessage,
} from "./exporter";
import { useMessages } from "gt-next";

// Properly wrapped Phase 2 patterns - should NOT trigger violations

export function ArrayTestCorrect() {
  const m = useMessages();
  return <div>{m(messageArray[0])}</div>;
}

export function ObjectTestCorrect() {
  const m = useMessages();
  return <div>{m(messageObject.greeting)}</div>;
}

export function FunctionTestCorrect() {
  const m = useMessages();
  return <div>{m(getWelcomeMessage())}</div>;
}

export function DefaultExportTestCorrect() {
  const m = useMessages();
  return <div>{m(defaultMessage)}</div>;
}
