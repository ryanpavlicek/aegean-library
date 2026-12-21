# Aegean Library

**Open-access static reading edition of Ancient Greek literature, biblical texts, documentary papyri, linked scholarly commentaries, and parse-grounded exploratory AI drafts.**

**Read online:** https://ryanpavlicek.github.io/aegean-library/

Powered by [`pyaegean`](https://github.com/ryanpavlicek/pyaegean) (`0.85.2`) and built as plain static HTML, CSS, browser-only JavaScript, and gzipped JSON editions so the texts remain permanently readable on GitHub Pages, the Internet Archive, or any offline mirror.

## Contents

- **3,929 open-licensed Ancient Greek literary and biblical editions** (`1,902,932` passages across Archaic, Classical, Hellenistic, Koine, Imperial, Patristic, Late Antique, and Byzantine Greek, including all `56` cached Septuagint books, `27` New Testament books, `Apostolic Fathers`, and `Greek Pseudepigrapha`):
  - **727 HTML editions** (`6,063` section pages): **725 translated editions** (`623` human-only, `83` AI-only, and `19` with both human and AI translations somewhere in the work, with `19` works / `9,947` blocks overlapping on identical references; `99,105` human-translated passages and `62,300` parse-grounded exploratory AI draft blocks; Homer's *Iliad* and *Odyssey* show A. T. Murray's public-domain human translation while an upgraded epic-verse AI model is prepared) plus **2 Greek-only HTML editions** (`tlg0199.tlg001` and `tlg0199.tlg002`, Bacchylides, documented in `build_receipt.json`).
  - **3,202 compressed Greek-only editions** (`1,657,558` passages; `3,204` Greek-only editions total including the 2 HTML Greek-only works) stored as compact per-edition `.json.gz` files in `greek-data/` and read directly in the browser via `read/index.html` using native `DecompressionStream('gzip')`.
- **7,945 translated documentary papyri** across `68` collections (`5,071` Papyri.info HGV `CC BY 3.0` human translations and `3,000` exploratory AI drafts for previously untranslated intact papyri, all `3,000` verified against local edition digests).
- **48 commentator profiles spanning 125 open-licensed commentary sources** (`39,273` deduplicated notes, 100% reachable across inline section panels and static commentary appendices, including Dickinson College Commentaries, unfoldingWord NT Translation Notes, Jebb and the Ajax Multi-Commentary, Perseus scholarly commentaries, and linked ancient Greek commentators such as Galen, Alexander of Aphrodisias, Origen, Simplicius, Philoponus, Proclus, John Chrysostom, and Eustathius).
- **108 six-axis category pages** (`genre`, `topic`, `period`, `place`, `commentator`, `tradition`), plus linked Pleiades Gazetteer places (`CC BY 3.0`), OpenBible intertextual cross-references (`CC BY 4.0`), and open-access journal links.

## Translation Policy & AI Transparency

- **Human translations always come first.** Whenever a verified open-licensed human translation exists (Perseus Classical translations, World English Bible, Brenton's Septuagint, or Papyri.info HGV papyrus translations), it is shown by default.
- **Exploratory AI drafts carry tri-state edition verification.** Draft translations produced offline with [`pyaegean-grc-gemma4-12b-gguf`](https://huggingface.co/ryanpavlicek/pyaegean-grc-gemma4-12b-gguf) (`v2`, Apache-2.0, grounded on `grc-joint-v4` morpho-syntactic parses and open Greek lexica) are permanently labeled in amber and checked by canonical SHA-256 against their displayed Greek spans (`Verified match`, `Edition differs`, or `Not checked`). Always verify exploratory drafts against the Greek text before academic citation.
- **Deterministic grammar Study Notes** accompanying translated passages are generated from `grc-joint-v4` parses, Smyth/BDF grammatical rules, and open Greek lexica.

## Licensing & Integrity

Every text, translation, documentary papyrus, commentary note, gazetteer record, and scholarship link in this repository has been verified under a non-NonCommercial open license (Public Domain, CC0, CC BY, CC BY-SA, MIT, or Apache-2.0). NonCommercial (`NC` / `BY-NC`) corpora are strictly excluded. Full source attributions and license counts are listed on the [About & Licenses](https://ryanpavlicek.github.io/aegean-library/about/index.html) page, and full build provenance and SHA-256 file checksums are recorded in `build_receipt.json` and `checksums.json`.

## Offline Reading

To browse the complete edition locally (including the 3,202 gzipped Greek editions in `read/index.html`), clone or download this repository and run any local static web server:

```bash
python3 -m http.server 8000
```

Then open `http://127.0.0.1:8000/` in a modern browser. All 727 HTML works, documentary papyri, commentators, categories, and the top search bar also work directly from disk.
