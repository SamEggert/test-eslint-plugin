import { translatedString } from "./exporter";
import React from "react";
import { useMessages } from "gt-next";

export function ValidImporter() {
  const m = useMessages();

  return <div>{m(translatedString)}</div>;
}

export function InvalidImporter() {
  // the issue is that translatedString is an encoded message, and this is using it raw.
  return <div>{translatedString}</div>;
}
