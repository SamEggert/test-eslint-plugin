import React from "react";
import defaultMessage from "./exporter";
import { messageArray, messageObject, getWelcomeMessage } from "./exporter";

// Should trigger violations - using Phase 2 message patterns raw

export function ArrayTest() {
  // messageArray should be used with useMessages
  return <div>{messageArray[0]}</div>;
}

export function ObjectTest() {
  // messageObject properties should be used with useMessages
  return <div>{messageObject.greeting}</div>;
}

export function ObjectTest2() {
  return <div>{messageObject.not_wrapped}</div>;
}

export function FunctionTest() {
  // getWelcomeMessage() returns a message, should be wrapped
  return <div>{getWelcomeMessage()}</div>;
}

export function DefaultExportTest() {
  // defaultMessage should be used with useMessages
  return <div>{defaultMessage}</div>;
}
