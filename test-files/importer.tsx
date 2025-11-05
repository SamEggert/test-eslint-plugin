import { translatedString } from "./exporter";
import React from "react";
import { useMessages } from "gt-next";

export function ValidImporter() {
  return <div>{translatedString}</div>;
}

export function InvalidImporter() {
  // the issue is that translatedString is an encoded message, and this is using it raw.
  const cheese = translatedString;
  console.log(cheese);
  return <div>{translatedString}</div>;
}

export const ReexportedMessage = translatedString;
