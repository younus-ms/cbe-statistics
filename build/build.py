#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Assemble the single-file app: shell.html + data snapshot + engine + analyses."""
import os, json, re
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)

def read(p):
    return open(os.path.join(HERE, p), encoding="utf-8").read()

shell = read("shell.html")
data = open(os.path.join(ROOT, "data", "snapshot.json"), encoding="utf-8").read()

app = read("app_core.js") + "\n" + read("ind_ex.js") + "\n" + read("app_screens.js") + "\n"

tail = read("app_tail.js")
ana_files = sorted(os.listdir(os.path.join(HERE, "ana")))
analyses = "\n".join(read(os.path.join("ana", f)) for f in ana_files if f.endswith(".js"))
tail = tail.replace("/*__ANALYSES__*/", analyses)
app += tail

out = shell.replace("/*__DATA__*/", data).replace("/*__APPJS__*/", app)
os.makedirs(os.path.join(ROOT, "app"), exist_ok=True)
path = os.path.join(ROOT, "app", "CBE-Statistics.html")
open(path, "w", encoding="utf-8").write(out)
print("wrote", path, len(out), "bytes;", len(ana_files), "analysis files")
