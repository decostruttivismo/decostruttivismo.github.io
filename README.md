# mirceapetrache.cl — static site

Plain HTML + one CSS file. No build step, no JavaScript framework, no external fonts,
no Google services. Upload the whole folder to any static host.

## Files

    index.html                          Home
    papers.html                         Papers
    students.html                       Students
    links.html                          Links
    mat2320.html                        MAT2320 Intro. a Métodos Mat. para Deep Learning
    mat2305-2023.html                   Geometría Diferencial MAT2305 2023
    data-geometry-deep-learning.html    Course: Data Geometry and Deep Learning
    arboles-hiperbolicos-2022.html      Grupo de trabajo Árboles... 2022
    rigidez-tensegridades-2021.html     Rigidez y Tensegridades 2021
    metric-embeddings.html              Grupo de trabajo Metric Embeddings
    mpg3100-2019.html                   Análisis I MPG3100 2019
    style.css                           Shared styles (light + dark mode)
    images/                             Put images here (see below)
    files/                              Put PDFs here (see below)

To edit content, open the .html file in any text editor. The navigation menu and the
contact footer are repeated in every page; if you change them, change them everywhere
(or use find-and-replace across files).

## Source of truth
Synced on 6 Dec 2026 from the Google Site (sites.google.com/site/mircpetrache), keeping the
spelling corrections made in this copy. From now on, edit HERE, not on Google Sites.

Images are in images/ (home photo, affiliation logos, two pictures on the Papers page).
The PhD thesis has no downloadable file (no link on the Google Site either).

## Hosting
Hosted on GitHub Pages from the repo decostruttivismo/decostruttivismo.github.io
(branch main, root folder). Push to main and the site updates in about a minute.

Other public repos of decostruttivismo with Pages enabled are served under the same
domain, e.g. mirceapetrache.cl/workshop-ia/ and mirceapetrache.cl/MAT2514-repaso/.
Avoid creating a top-level folder here with the same name as such a repo.

DNS is on Cloudflare (DNS only, grey cloud): apex A records 185.199.108.153,
185.199.109.153, 185.199.110.153, 185.199.111.153; www CNAME decostruttivismo.github.io.
