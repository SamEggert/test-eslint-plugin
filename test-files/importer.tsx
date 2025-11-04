import { translatedString } from "./exporter";
import React from "react";
import { useMessages } from "gt-next";

export function ValidImporter() {
  const m = useMessages();
  return <div>{translatedString}</div>;
}

export function InvalidImporter() {
  // the issue is that translatedString is an encoded message, and this is using it raw.

  console.log(translatedString);
  // this is some serious cheese.
  return <div>{translatedString}</div>;
}

export const ReexportedMessage = translatedString;
