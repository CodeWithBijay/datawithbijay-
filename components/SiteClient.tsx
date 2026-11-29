"use client";
// Starts the Blueprint page's behaviour once in the browser. The page markup itself is rendered on the
// server (components/Site.tsx), so it isn't shipped a second time inside the JavaScript.
import { useEffect } from "react";
import init from "@/lib/site";

let started = false;

export default function SiteClient() {
  useEffect(() => {
    if (started) return; // React dev mode runs effects twice; start only once
    started = true;
    init();
  }, []);
  return null;
}
