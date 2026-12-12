"""Captura a página inicial das demos e converte os arquivos para WebP."""

import os
from io import BytesIO
from pathlib import Path

from PIL import Image
from playwright.sync_api import Error, sync_playwright

SITES = {
    "webpulse": "https://webpulsenetwork.vercel.app/",
}

ROOT = Path(__file__).resolve().parent.parent


def main():
    failures = 0
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            executable_path=os.environ.get("CHROMIUM_EXECUTABLE") or None,
        )
        try:
            for slug, url in SITES.items():
                page = browser.new_page(viewport={"width": 1440, "height": 900})
                try:
                    response = page.goto(url, wait_until="networkidle", timeout=30000)
                    if response is None or not response.ok:
                        status = f"HTTP {response.status}" if response else "sem resposta"
                        raise RuntimeError(status)

                    capture = page.screenshot()
                    directory = ROOT / "assets" / "images" / "projects" / slug
                    directory.mkdir(parents=True, exist_ok=True)
                    png = directory / f"{slug}-01.png"
                    png.write_bytes(capture)
                    with Image.open(BytesIO(capture)) as image:
                        image.save(png.with_suffix(".webp"), "WEBP", quality=85, method=6)
                    print(f"Captura salva em {png.relative_to(ROOT)} e em WebP.")
                except (Error, OSError, RuntimeError) as error:
                    failures += 1
                    print(f"Falhou {slug}: {error}")
                finally:
                    page.close()
        finally:
            browser.close()

    return int(bool(failures))


if __name__ == "__main__":
    raise SystemExit(main())
