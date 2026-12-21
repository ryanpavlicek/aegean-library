# Aegean Library

**Open-access static reading edition of Ancient Greek literature, biblical texts, documentary papyri, linked scholarly commentaries, and parse-grounded exploratory AI drafts.**

**Read online:** https://ryanpavlicek.github.io/aegean-library/

Powered by [`pyaegean`](https://github.com/ryanpavlicek/pyaegean) and built as plain static HTML, CSS, browser-only JavaScript, and gzipped JSON editions so the texts remain permanently readable on GitHub Pages, the Internet Archive, or any offline mirror.

## Contents

- **3,905 open-licensed Ancient Greek literary and biblical works** (`1,896,404` passages across Archaic, Classical, Hellenistic, Koine, Imperial, Patristic, Late Antique, and Byzantine Greek):
  - **705 translated works** rendered in full parallel HTML (`5,900` section pages, `94,011` human-translated passages, and `62,300` parse-grounded exploratory AI draft blocks, including sentence-grouped verse spans for Euripides and 18 dual-translation works with side-by-side Human + AI comparison covering all four Gospels, Acts, and six Septuagint books (Homer's *Iliad* and *Odyssey* show A. T. Murray's public-domain human translation while an upgraded epic-verse AI model is prepared)).
  - **3,200 additional Greek editions** (`1,655,460` passages) stored as compact per-work `.json.gz` files in `greek-data/` and read directly in the browser via `read/index.html` using native `DecompressionStream('gzip')`.
- **7,945 translated documentary papyri** across `68` collections (`5,071` Papyri.info HGV `CC BY 3.0` human translations and `3,000` exploratory AI drafts for previously untranslated intact papyri).
- **48 commentator profiles spanning 125 open-licensed commentary sources** (`39,682` notes including Dickinson College Commentaries, unfoldingWord NT Translation Notes, Jebb and the Ajax Multi-Commentary, Perseus scholarly commentaries, and linked ancient Greek commentators such as Galen, Alexander of Aphrodisias, Origen, Simplicius, Philoponus, Proclus, John Chrysostom, and Eustathius).
- **108 six-axis category pages** (`genre`, `topic`, `period`, `place`, `commentator`, `tradition`), plus linked Pleiades Gazetteer places (`CC BY 3.0`), OpenBible intertextual cross-references (`CC BY 4.0`), and open-access journal links.

## Translation Policy & AI Transparency

- **Human translations always come first.** Whenever a verified open-licensed human translation exists (Perseus Classical translations, World English Bible, Brenton's Septuagint, or Papyri.info HGV papyrus translations), it is shown by default.
- **Exploratory AI drafts are kept strictly separate.** Draft translations produced offline with [`pyaegean-grc-gemma4-12b-gguf`](https://huggingface.co/ryanpavlicek/pyaegean-grc-gemma4-12b-gguf) (`v2`, Apache-2.0, grounded on `grc-joint-v4` morpho-syntactic parses and open Greek lexica via `pyaegean 0.85.1`) are permanently labeled in amber and bound by SHA-256 checksum to their Greek source passages. Always verify exploratory drafts against the Greek text before academic citation.
- **Deterministic grammar Study Notes** accompanying translated passages are generated from `grc-joint-v4` parses, Smyth/BDF grammatical rules, and open Greek lexica.

## Licensing

Every text, translation, documentary papyrus, commentary note, gazetteer record, and scholarship link in this repository has been verified under a non-NonCommercial open license (Public Domain, CC0, CC BY, CC BY-SA, MIT, or Apache-2.0). NonCommercial (`NC` / `BY-NC`) corpora are strictly excluded. Full source attributions and license counts are listed on the [About & Licenses](https://ryanpavlicek.github.io/aegean-library/about/index.html) page.

## Offline Reading

To browse the complete edition locally (including the 3,200 gzipped Greek editions in `read/index.html`), clone or download this repository and run any local static web server:

```bash
python3 -m http.server 8000
```

Then open `http://127.0.0.1:8000/` in a modern browser. All 705 translated works, documentary papyri, commentators, categories, and the top search bar also work directly from disk.
