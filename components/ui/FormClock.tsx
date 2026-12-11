"use client";
import { useEffect, useRef } from "react";

// Records when the form was loaded, so the server can tell a person filling it in from a script that
// posts the moment the page opens. Needs the browser, so it is the one client piece of the contact form.
export function FormClock() {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.value = String(Date.now());
  }, []);
  return <input ref={ref} type="hidden" name="form_started" defaultValue="" />;
}
