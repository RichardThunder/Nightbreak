"""Build the offline HTML, a portable ZIP and their release checksums."""
from hashlib import sha256
from pathlib import Path
from subprocess import run
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

root = Path(__file__).resolve().parent
version = "v1.1.0"
name = f"Nightbreak-{version}"
run(["node", "build.mjs"], cwd=root, check=True)
dist = root / "dist"
dist.mkdir(exist_ok=True)
game = root / "极夜对决-十三斗士.html"
guide = root / "docs" / "快速开始.txt"
html = dist / f"{name}.html"
archive = dist / f"{name}.zip"
html.write_bytes(game.read_bytes())

# ZipInfo gives the same timestamp on all machines and flags Chinese names as UTF-8.
with ZipFile(archive, "w") as bundle:
    for file in [game, guide]:
        info = ZipInfo(file.name)
        info.external_attr = 0o100644 << 16
        bundle.writestr(info, file.read_bytes(), compress_type=ZIP_DEFLATED, compresslevel=9)
with ZipFile(archive) as bundle:
    for file in [game, guide]:
        if bundle.read(file.name) != file.read_bytes():
            raise ValueError(f"ZIP verification failed for {file.name}")
        print(file.name, "OK")

checksums = [f"{sha256(f.read_bytes()).hexdigest()}  {f.name}\n" for f in [html, archive]]
(dist / "SHA256SUMS.txt").write_bytes("".join(checksums).encode("ascii"))
