"""
Quick fix for PyTorch CUDA DLL loading issues on Windows
This patches the torch __init__.py to skip CUDA DLL loading
"""

import os
import shutil
from pathlib import Path

# Find torch installation
torch_init = Path(r"C:\Python310\lib\site-packages\torch\__init__.py")

if not torch_init.exists():
    print(f"Could not find torch at {torch_init}")
    print("Please update the path in this script")
    exit(1)

# Backup
backup = torch_init.parent / "__init__.py.backup"
if not backup.exists():
    shutil.copy(torch_init, backup)
    print(f"[OK] Backed up to {backup}")

# Read current content
content = torch_init.read_text(encoding='utf-8')

# Patch: Make DLL loading errors non-fatal
old_code = """                err = ctypes.WinError(ctypes.get_last_error())
                err.strerror += f' Error loading "{dll}" or one of its dependencies.'
                raise err"""

new_code = """                err = ctypes.WinError(ctypes.get_last_error())
                err.strerror += f' Error loading "{dll}" or one of its dependencies.'
                # PATCHED: Skip CUDA DLLs if they fail to load (use CPU instead)
                if 'cuda' in dll.lower() or 'nvrtc' in dll.lower():
                    print(f"Warning: Skipping {dll} (CUDA not available, using CPU)")
                    continue
                raise err"""

if old_code in content:
    content = content.replace(old_code, new_code)
    torch_init.write_text(content, encoding='utf-8')
    print("[OK] Patched torch/__init__.py to skip CUDA DLL errors")
    print("[OK] PyTorch will now run in CPU-only mode")
else:
    print("[ERROR] Could not find code to patch (torch version might be different)")
    print("Manual fix needed")

print("\nTest with: python -c \"import torch; print('Works:', torch.__version__)\"")
