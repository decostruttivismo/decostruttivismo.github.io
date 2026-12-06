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

## Things you need to add yourself

These were stored inside Google Sites / Google Drive and could not be copied automatically.
Pages work without them: missing images simply don't show.

### Images (optional) -> images/
- images/home.jpg      the picture on the old home page
- images/papers-1.jpg  first picture on the old Papers page
- images/papers-2.jpg  second picture on the old Papers page
(Open the old page, right-click each image, "Save image as...", rename as above.)

### PDFs -> files/
Already included: Extra_1-7, Tarea_1-13, TensRigidClase1-5.
Not yet included (links are hidden until added):
- PhD thesis (papers.html, Theses section)
- "Charla optativos Ingemat 29 junio" (mat2320.html)

### Still on Google
The Data Geometry course links its slides and videos on Google Slides / Google Drive,
and a few colleagues' homepages are on Google Sites. Those are external links and keep working.
If you want them off Google too, download them into files/ and update the links.

## Hosting
Hosted on GitHub Pages from the repo decostruttivismo/decostruttivismo.github.io
(branch main, root folder). Push to main and the site updates in about a minute.

Other public repos of decostruttivismo with Pages enabled are served under the same
domain, e.g. mirceapetrache.cl/workshop-ia/ and mirceapetrache.cl/MAT2514-repaso/.
Avoid creating a top-level folder here with the same name as such a repo.

DNS is on Cloudflare (DNS only, grey cloud): apex A records 185.199.108.153,
185.199.109.153, 185.199.110.153, 185.199.111.153; www CNAME decostruttivismo.github.io.
