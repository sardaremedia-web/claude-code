# Streamed cut: select kept ranges, renumber timestamps, resample to 30 fps
import json, sys
cuts = json.load(open(sys.argv[1])); extra = sys.argv[2] if len(sys.argv) > 2 else ''
sel = '+'.join(f'between(t\\,{a}\\,{b-0.001})' for a, b in cuts)
print(f"select='{sel}',setpts=N/(50*TB),fps=30{extra}")
