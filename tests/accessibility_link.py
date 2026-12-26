"""Synthetic Data Lab: the accessibility planning link keeps the visitor's locale."""
from html.parser import HTMLParser
from pathlib import Path
from unittest import TestCase, main

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://ziontechgroup.com/zion-ai-accessibility-auditor/"
EXPECTED = {
    "en": (BASE, None, "Zion AI Accessibility Auditor"),
    "pt": (BASE + "index-pt.html", "pt-BR", "Planejar uma revisão de acessibilidade"),
    "es": (BASE + "index-es.html", "es", "Planificar una revisión de accesibilidad"),
    "fr": (BASE + "index-fr.html", "fr", "Planifier une revue d’accessibilité"),
    "de": (BASE + "index-de.html", "de", "Eine Barrierefreiheitsprüfung planen"),
}


class AccessibilityLinks(HTMLParser):
    def __init__(self):
        super().__init__()
        self.current = None
        self.links = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "a" and attrs.get("href", "").startswith(BASE):
            self.current = [attrs["href"], attrs.get("hreflang"), []]

    def handle_data(self, data):
        if self.current is not None:
            self.current[2].append(data)

    def handle_endtag(self, tag):
        if tag == "a" and self.current is not None:
            href, language, label = self.current
            self.links.append((href, language, "".join(label).strip()))
            self.current = None


class LocalizedAccessibilityLink(TestCase):
    def test_native_accessibility_planner_destination(self):
        for locale, expected in EXPECTED.items():
            with self.subTest(locale=locale):
                path = "index.html" if locale == "en" else f"{locale}/index.html"
                parser = AccessibilityLinks()
                parser.feed((ROOT / path).read_text(encoding="utf-8"))
                self.assertEqual(parser.links, [expected])


if __name__ == "__main__":
    main()
