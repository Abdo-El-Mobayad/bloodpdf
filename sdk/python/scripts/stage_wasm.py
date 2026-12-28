#!/usr/bin/env python3
"""Stage ../../dist/bloodpdf.wasm into sdk/python/bloodpdf/bloodpdf.wasm for packaging."""

from __future__ import annotations

import shutil
import sys
from pathlib import Path


def main() -> int:
    sdk_root = Path(__file__).resolve().parent.parent
    src = sdk_root.parent.parent / "dist" / "bloodpdf.wasm"
    dst = sdk_root / "bloodpdf" / "bloodpdf.wasm"

    if not src.is_file():
        print(f"error: {src} not found; run ./scripts/build.sh --release first", file=sys.stderr)
        return 1

    raw = src.read_bytes()
    if raw[:4] != b"\x00asm":
        print(f"error: {src} is not a valid WebAssembly module", file=sys.stderr)
        return 1

    try:
        import wasmtime  # type: ignore[import-not-found]

        mod = wasmtime.Module(wasmtime.Engine(), raw)
        imports = list(mod.imports)
        if imports:
            names = ", ".join(f"{i.module}.{i.name}" for i in imports)
            print(f"error: {src} has non-zero Wasm imports: {names}", file=sys.stderr)
            return 1
    except ImportError:
        pass

    shutil.copy2(src, dst)
    print(f"OK: staged {dst} ({len(raw)} bytes)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
