"""Hatchling build hook to embed dist/bloodpdf.wasm into the built wheel at pack time."""

from __future__ import annotations

from pathlib import Path
from typing import Any

from hatchling.builders.hooks.plugin.interface import BuildHookInterface


class BloodPdfWasmHook(BuildHookInterface):
    PLUGIN_NAME = "bloodpdf-wasm"

    def initialize(self, version: str, build_data: dict[str, Any]) -> None:
        root = Path(self.root).resolve()
        candidates = [
            root / "bloodpdf" / "bloodpdf.wasm",
            root.parent.parent / "dist" / "bloodpdf.wasm",
        ]
        wasm_path = next((p for p in candidates if p.is_file()), None)
        if wasm_path is None:
            searched = ", ".join(str(p) for p in candidates)
            raise FileNotFoundError(
                f"bloodpdf.wasm not found (searched: {searched}). "
                "Run `./scripts/build.sh --release` before building the Python wheel."
            )

        data = wasm_path.read_bytes()
        if data[:4] != b"\x00asm":
            raise ValueError(f"Invalid WebAssembly binary at {wasm_path}")

        build_data["force_include"][str(wasm_path)] = "bloodpdf/bloodpdf.wasm"
