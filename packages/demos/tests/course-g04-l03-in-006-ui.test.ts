import assert from "node:assert/strict";
import test from "node:test";
import {createElement, type ComponentProps} from "react";
import {renderToStaticMarkup} from "react-dom/server";

import in006 from "../src/modules/course-g04-l03-in-006";

function render(overrides: Partial<ComponentProps<typeof in006.Renderer>>) {
  return renderToStaticMarkup(createElement(in006.Renderer, {
    frame: 1054, frameDomain: "sprite-151", scenario: "source-static-frame",
    lang: "en", seed: 0, ...overrides,
  }));
}

// Scope these assertions to the companion so hidden desktop labels cannot satisfy them.
for (const uiLanguage of ["en", "es", undefined] as const) {
  test(`IN006 uses ${uiLanguage ?? "default English"} controls over the English drawing`, () => {
    const html = render(uiLanguage ? {uiLanguage} : {});
    assert.match(html, /data-current-js-controls-enabled="true"/u);
    assert.match(html, /<canvas\b/u);
    const mobile = html.match(/<section\b[^>]*data-interaction-companion-surface="mobile"[^>]*>[\s\S]*?<\/section>/u)?.[0];
    assert.ok(mobile, "Missing number-line touch controls");
    const [actions, details] = mobile.split('class="course-g04-l03-in-006-mobile-details"');
    assert.ok(details, "Missing jump history");
    assert.match(actions, /class="course-g04-l03-in-006-mobile-jumps"[\s\S]*?<legend>[\s\S]*?data-in006-focus-control="place"[\s\S]*?data-in006-focus-control="clear"[\s\S]*?data-in006-focus-control="new-number"/u);
    assert.doesNotMatch(details, /<button\b/u, "The scrollable text area must never clip an action");
    // The accessible fields describe the decorative touch drawing. Each SVG
    // needs its own marker so the desktop and mobile arrows cannot collide.
    assert.match(mobile, /<svg\b[^>]*aria-hidden="true"[^>]*data-in006-touch-line="true"/u);
    const markers = [...html.matchAll(/<marker\b[^>]*\bid="([^"]+)"/gu)].map(match => match[1]);
    assert.equal(markers.length, 2);
    assert.equal(new Set(markers).size, 2);
    assert.match(mobile, /<p aria-live="polite" class="course-g04-l03-in-006-mobile-instruction">/u);
    if (uiLanguage === "es") {
      assert.match(mobile, /<strong>-11 a -8<\/strong>/u);
      assert.match(mobile, /Cargando el dibujo/u);
      assert.match(html, /data-dynamic-question-overlay="true"[^>]*>-11 a -8<\/div>/u);
      assert.match(mobile, /<span>Posición actual<\/span>/u);
      assert.match(mobile, /data-in006-focus-control="reverse"[^>]*>Invertir salto<\/button>/u);
      assert.match(mobile, /data-in006-focus-control="new-number"[^>]*>Otro número<\/button>/u);
      assert.match(mobile, /data-in006-focus-control="clear"[^>]*>Borrar<\/button>/u);
      assert.doesNotMatch(mobile, /Current position|Reverse last jump|New Number|Select a jump|Select jump 1 to the right/u);
      assert.match(html, /aria-label="Otro número"/u);
      assert.match(html, /aria-label="Borrar"/u);
    } else {
      assert.match(mobile, /<strong>-11 to -8<\/strong>/u);
      assert.doesNotMatch(html, /data-dynamic-question-overlay=/u);
      assert.match(mobile, /<span>Current position<\/span>/u);
      assert.match(mobile, /data-in006-focus-control="reverse"[^>]*>Reverse last jump<\/button>/u);
      assert.match(mobile, /data-in006-focus-control="new-number"[^>]*>New Number<\/button>/u);
      assert.match(mobile, /data-in006-focus-control="clear"[^>]*>Clear<\/button>/u);
      assert.doesNotMatch(mobile, /Posición actual|Invertir salto|Otro número|Borrar/u);
    }
  });
}

test("IN006 Spanish UI preserves the source frame, drawing language and capture restrictions", () => {
  const capture = render({
    uiLanguage: "es", requirementId: "IN006-QUIZ-READY",
    traceId: "in006-source-static-f1054", entryStateSha256: "0123456789abcdef".repeat(4),
  });
  assert.match(capture, /data-deterministic-evidence-capture="true"/u);
  assert.match(capture, /<canvas\b/u);
  for (const html of [render({uiLanguage: "es", frame: 1053}), render({uiLanguage: "es", lang: "es"}), capture]) {
    assert.match(html, /data-current-js-controls-enabled="false"/u);
    assert.match(html, /data-source-canvas-accessibility-isolated="false"/u);
    assert.doesNotMatch(html, /data-in006-touch-line=/u);
    assert.doesNotMatch(html, /<button\b|data-in006-focus-control=|data-interaction-companion-surface=/u);
  }
});
