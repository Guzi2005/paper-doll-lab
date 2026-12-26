"""Optional local OCR, independent of cut guides and edited transcriptions."""
import json
from pathlib import Path
import sys
from importlib.metadata import version
from rapidocr_onnxruntime import RapidOCR
from PIL import Image

if len(sys.argv) != 3:
    raise SystemExit("Usage: python tools/recognize.py scan.webp lines.json")
source, target = map(Path, sys.argv[1:])
if target.suffix.lower() != ".json" or target.resolve() == source.resolve():
    raise SystemExit("Write to a separate .json file")
with Image.open(source) as scan:
    width, height = scan.size
engine = RapidOCR(intra_op_num_threads=4, inter_op_num_threads=1,
                  det_limit_side_len=1600, det_limit_type="max")
result, _ = engine(str(source), use_cls=False)
lines = [{"quad": quad, "text": text, "score": round(float(score), 5)}
         for quad, text, score in result or []]
data = {"engine": "RapidOCR", "version": version("rapidocr_onnxruntime"),
        "width": width, "height": height, "lines": lines}
target.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(f"{len(lines)} lines, {width} x {height}")
