"""Export the final slide layout to PDF with live text and separate screenshots."""

import json
import os
from pathlib import Path

from PIL import Image
from pypdf import PdfReader
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import simpleSplit
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "output/soutenance"
FONTS = Path(os.environ["WINDIR"]) / "Fonts"
pdfmetrics.registerFont(TTFont("DeckArial", str(FONTS / "arial.ttf")))
pdfmetrics.registerFont(TTFont("DeckArialBold", str(FONTS / "arialbd.ttf")))


def export():
    layout = json.loads((OUT / "layout.json").read_text(encoding="utf-8"))
    target = OUT / "FundFlow-AI-Soutenance-Finale.pdf"
    deck = Canvas(str(target), pagesize=(960, 540))
    deck.setTitle("FundFlow AI — Soutenance MLOps")
    deck.setAuthor("Rafik Mohamed Khalil et Ilias Farah")
    warnings = []
    for number, page in enumerate(layout, 1):
        deck.scale(.75, .75)
        deck.setFillColor(HexColor(page["background"]))
        deck.rect(0, 0, 1280, 720, fill=1, stroke=0)
        for op in page["ops"]:
            x, y, w, h = [op[k] for k in ("x", "y", "w", "h")]
            if op["type"] == "box":
                deck.setFillColor(HexColor(op["fill"]))
                if op["stroke"]:
                    deck.setStrokeColor(HexColor(op["stroke"]))
                deck.roundRect(x, 720-y-h, w, h, op["corner"], fill=1, stroke=bool(op["stroke"]))
            elif op["type"] == "image":
                file = ROOT / op["file"]
                with Image.open(file) as source:
                    scale = min(w / source.width, h / source.height)
                    image_w, image_h = source.width * scale, source.height * scale
                deck.drawImage(str(file), x+(w-image_w)/2, 720-y-(h+image_h)/2, image_w, image_h, mask="auto")
            else:
                font = "DeckArialBold" if op["bold"] else "DeckArial"
                size = op["size"] * 4 / 3
                lines = [line for part in op["value"].splitlines() for line in simpleSplit(part, font, size, w)]
                line_height = size * 1.1
                if len(lines) * line_height > h + 4:
                    warnings.append((number, op["value"]))
                deck.setFont(font, size)
                deck.setFillColor(HexColor(op["color"]))
                for i, line in enumerate(lines):
                    deck.drawString(x, 720-y-size*.93-i*line_height, line)
        deck.showPage()
    deck.save()
    pages = PdfReader(target).pages
    assert len(pages) == len(layout)
    assert all((page.extract_text() or "").strip() for page in pages)
    print(f"{len(pages)} pages 16:9 avec texte sélectionnable")
    for warning in warnings:
        print("À vérifier :", warning)


if __name__ == "__main__":
    export()
