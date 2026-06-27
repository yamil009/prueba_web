(function () {
    "use strict";

    /* ── Data ── */
    var CHAPTERS = [
        { id: 1, title: "Introducción" },
        { id: 2, title: "Propiedades y métodos 1" },
        { id: 3, title: "Propiedades y métodos 2" },
        { id: 4, title: "Métodos condicionales 1" },
        { id: 5, title: "Métodos condicionales 2" },
        { id: 6, title: "Métodos iterativos 1" },
        { id: 7, title: "Métodos iterativos 2" },
        { id: 8, title: "Métodos recursivos" },
        { id: 9, title: "Arreglos 1" },
        { id: 10, title: "Arreglos 2" },
        { id: 11, title: "Arreglos 3" },
        { id: 12, title: "Cadenas" },
    ];

    /* ── Router ── */
    function getRoute() {
        var hash = window.location.hash.replace(/^#\//, "");
        if (!hash) return { view: "home" };
        var parts = hash.split("/");
        if (parts[0] === "capitulo" && parts[1]) {
            return { view: "chapter", chapterId: parseInt(parts[1], 10) };
        }
        return { view: "home" };
    }

    function navigate(path) {
        window.location.hash = "#/" + path;
    }

    /* ── Renderers ── */
    var appEl = document.getElementById("app");

    function renderHome() {
        document.title = "Intermedia — Ejercicios Resueltos";

        var container = document.createElement("div");
        container.className = "container";

        var grid = document.createElement("div");
        grid.className = "chapter-grid";

        CHAPTERS.forEach(function (ch) {
            var card = document.createElement("div");
            card.className = "chapter-card";
            card.innerHTML =
                "Capítulo " +
                ch.id +
                ": " +
                ch.title;

            card.addEventListener(
                "click",
                (function (id) {
                    return function () {
                        navigate("capitulo/" + id);
                    };
                })(ch.id),
            );
            grid.appendChild(card);
        });

        container.appendChild(grid);
        appEl.appendChild(container);
    }

    function highlightAnswers(text) {
        return text.replace(/%%%(.*?)%%%/g, '<strong class="answer">$1</strong>');
    }

    function renderChapter(chapterId) {
        var ch = null;
        for (var i = 0; i < CHAPTERS.length; i++) {
            if (CHAPTERS[i].id === chapterId) {
                ch = CHAPTERS[i];
                break;
            }
        }
        if (!ch) {
            renderHome();
            return;
        }

        document.title = "Cap. " + ch.id + " — " + ch.title;

        var header = document.createElement("div");
        header.className = "chapter-header";
        header.innerHTML =
            '<div class="chapter-header-inner">' +
            '<div class="chapter-header-breadcrumb">' +
            '<a id="breadcrumbHome">Inicio</a>' +
            "<span>/</span>" +
            "Capítulo " +
            ch.id +
            "</div>" +
            "<h2>Capítulo " +
            ch.id +
            ": " +
            ch.title +
            "</h2>" +
            "</div>";
        header.querySelector("#breadcrumbHome").addEventListener("click", function () {
            navigate("");
        });
        appEl.appendChild(header);

        var container = document.createElement("div");
        container.className = "container";
        var list = document.createElement("div");
        list.className = "exercise-list";

        function renderEjercicios(ejercicios) {
            var lightboxEl = null;
            var lightboxImages = [];
            var lightboxStart = 0;
            var zoomLevel = 1;
            var panX = 0;
            var panY = 0;
            var isPanning = false;
            var panStartX = 0;
            var panStartY = 0;

            function applyZoom() {
                var imgEl = document.getElementById("lbImage");
                if (!imgEl) return;
                if (zoomLevel === 1 && panX === 0 && panY === 0) {
                    imgEl.style.transform = "";
                    imgEl.style.cursor = "";
                } else {
                    imgEl.style.transform = "translate(" + panX + "px, " + panY + "px) scale(" + zoomLevel + ")";
                    imgEl.style.cursor = isPanning ? "grabbing" : (zoomLevel > 1 ? "grab" : "zoom-in");
                }
            }

            function resetZoom() {
                zoomLevel = 1;
                panX = 0;
                panY = 0;
                applyZoom();
            }

            function openLb(images, idx) {
                lightboxImages = images;
                lightboxStart = idx;
                if (!lightboxEl) {
                    lightboxEl = document.createElement("div");
                    lightboxEl.className = "lightbox";
                    lightboxEl.innerHTML =
                        '<button class="lightbox-nav prev" id="lbPrev">‹</button>' + '<div class="lightbox-content">' + '<button class="lightbox-close" id="lbClose">✕</button>' + '<img id="lbImage" src="" alt="Captura">' + "</div>" + '<button class="lightbox-nav next" id="lbNext">›</button>';
                    document.body.appendChild(lightboxEl);
                    document.getElementById("lbClose").addEventListener("click", function () { lightboxEl.classList.remove("open"); document.body.style.overflow = ""; isPanning = false; });
                    document.getElementById("lbPrev").addEventListener("click", function () { navigateLb(-1); });
                    document.getElementById("lbNext").addEventListener("click", function () { navigateLb(1); });
                    lightboxEl.addEventListener("click", function (e) { if (e.target === lightboxEl || e.target.className === "lightbox-content") { lightboxEl.classList.remove("open"); document.body.style.overflow = ""; isPanning = false; } });
                    document.addEventListener("keydown", function (e) {
                        if (!lightboxEl || !lightboxEl.classList.contains("open")) return;
                        if (e.key === "Escape") { lightboxEl.classList.remove("open"); document.body.style.overflow = ""; isPanning = false; }
                        if (e.key === "ArrowLeft") navigateLb(-1);
                        if (e.key === "ArrowRight") navigateLb(1);
                    });
                    var lbImg = document.getElementById("lbImage");
                    lbImg.addEventListener("wheel", function (e) {
                        e.preventDefault();
                        var delta = e.deltaY > 0 ? -0.15 : 0.15;
                        zoomLevel = Math.max(0.25, Math.min(5, zoomLevel + delta));
                        applyZoom();
                    });
                    lbImg.addEventListener("dblclick", function () {
                        resetZoom();
                    });
                    lbImg.addEventListener("mousedown", function (e) {
                        if (zoomLevel === 1) return;
                        e.preventDefault();
                        isPanning = true;
                        panStartX = e.clientX - panX;
                        panStartY = e.clientY - panY;
                        applyZoom();
                    });
                    document.addEventListener("mousemove", function (e) {
                        if (!isPanning) return;
                        panX = e.clientX - panStartX;
                        panY = e.clientY - panStartY;
                        applyZoom();
                    });
                    document.addEventListener("mouseup", function () {
                        if (!isPanning) return;
                        isPanning = false;
                        applyZoom();
                    });
                }
                resetZoom();
                updateLb(idx);
                lightboxEl.classList.add("open");
                document.body.style.overflow = "hidden";
            }

            function navigateLb(dir) {
                var idx = lightboxStart + dir;
                if (idx >= 0 && idx < lightboxImages.length) {
                    lightboxStart = idx;
                    updateLb(idx);
                }
            }

            function updateLb(idx) {
                var entry = lightboxImages[idx];
                if (!entry) return;
                var imgEl = document.getElementById("lbImage");
                if (imgEl) {
                    imgEl.src = entry.src;
                    imgEl.alt = entry.label;
                }
                resetZoom();
            }

            function renderImg(img, label, images, idx) {
                var card = document.createElement("div");
                card.className = "image-card";
                var imgSrc = typeof img === "object" && img !== null ? img.src : img;
                if (imgSrc) {
                    card.innerHTML = '<img src="' + imgSrc + '" alt="' + label + '">';
                    card.addEventListener("click", function () { openLb(images, idx); });
                } else {
                    card.innerHTML =
                        '<div class="image-card-placeholder">' +
                        '<svg width="28" height="28" viewBox="0 0 28 28" fill="none"><rect x="3" y="5" width="22" height="18" rx="3" stroke="currentColor" stroke-width="1.5"/><circle cx="9.5" cy="11.5" r="2" stroke="currentColor" stroke-width="1.4"/><path d="M3 19l6-5 4 4 3-3 6 5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
                        "<span>" + label + "</span>" +
                        "</div>";
                }
                return card;
            }

            function renderVariantGroup(variants, groupLabel) {
                var group = document.createElement("div");
                group.className = "variant-group";

                var headerRow = document.createElement("div");
                headerRow.className = "problem-header";

                if (groupLabel) {
                    var heading = document.createElement("span");
                    heading.className = "problem-heading";
                    heading.textContent = groupLabel + ")";
                    headerRow.appendChild(heading);
                }

                if (variants.length > 1) {
                    var tabBar = document.createElement("div");
                    tabBar.className = "variant-tabs";
                    var contents = [];

                    variants.forEach(function (v, vIdx) {
                        var tab = document.createElement("button");
                        tab.className = "variant-tab" + (vIdx === 0 ? " active" : "");
                        tab.textContent = v.label || "Variante " + vIdx;
                        tabBar.appendChild(tab);

                        var content = document.createElement("div");
                        content.className = "variant-content";
                        if (vIdx !== 0) content.style.display = "none";

                        var images = [];
                        v.images.forEach(function (img, imgIdx) {
                            var imgSrc = typeof img === "object" && img !== null ? img.src : img;
                            var lbl = typeof img === "object" && img !== null && img.label ? img.label : String.fromCharCode(97 + imgIdx);
                            images.push({ src: imgSrc, label: lbl });
                        });
                        v.images.forEach(function (img, imgIdx) {
                            var lbl = typeof img === "object" && img !== null && img.label ? img.label : String.fromCharCode(97 + imgIdx);
                            content.appendChild(renderImg(img, lbl, images, imgIdx));
                        });

                        contents.push(content);

                        tab.addEventListener("click", (function (idx) {
                            return function () {
                                var tabs = tabBar.querySelectorAll(".variant-tab");
                                for (var t = 0; t < tabs.length; t++) tabs[t].classList.remove("active");
                                tabs[idx].classList.add("active");
                                for (var c = 0; c < contents.length; c++) {
                                    contents[c].style.display = c === idx ? "" : "none";
                                }
                            };
                        })(vIdx));
                    });

                    headerRow.appendChild(tabBar);
                    group.appendChild(headerRow);

                    contents.forEach(function (c) { group.appendChild(c); });
                } else {
                    var v = variants[0];
                    var grid = document.createElement("div");
                    grid.className = "image-grid";
                    var images = [];
                    v.images.forEach(function (img, imgIdx) {
                        var imgSrc = typeof img === "object" && img !== null ? img.src : img;
                        var lbl = typeof img === "object" && img !== null && img.label ? img.label : String.fromCharCode(97 + imgIdx);
                        images.push({ src: imgSrc, label: lbl });
                    });
                    v.images.forEach(function (img, imgIdx) {
                        var imgSrc = typeof img === "object" && img !== null ? img.src : img;
                        var lbl = typeof img === "object" && img !== null && img.label ? img.label : String.fromCharCode(97 + imgIdx);
                        grid.appendChild(renderImg(img, lbl, images, imgIdx));
                    });
                    group.appendChild(headerRow);
                    group.appendChild(grid);
                }
                return group;
            }

            function renderGroupedExercise(groups) {
                var wrapper = document.createElement("div");

                var tabBar = document.createElement("div");
                tabBar.className = "group-tabs";
                var contents = [];

                groups.forEach(function (g, gIdx) {
                    var tab = document.createElement("button");
                    tab.className = "group-tab" + (gIdx === 0 ? " active" : "");
                    tab.textContent = g.label;
                    tabBar.appendChild(tab);

                    var content = document.createElement("div");
                    content.className = "group-content";
                    if (gIdx !== 0) content.style.display = "none";

                    if (g.problems) {
                        g.problems.forEach(function (p) {
                            content.appendChild(renderVariantGroup(p.variants, p.label));
                        });
                    }

                    contents.push(content);
                    wrapper.appendChild(content);

                    tab.addEventListener("click", (function (idx) {
                        return function () {
                            var tabs = tabBar.querySelectorAll(".group-tab");
                            for (var t = 0; t < tabs.length; t++) tabs[t].classList.remove("active");
                            tabs[idx].classList.add("active");
                            for (var c = 0; c < contents.length; c++) {
                                contents[c].style.display = c === idx ? "" : "none";
                            }
                        };
                    })(gIdx));
                });

                wrapper.insertBefore(tabBar, wrapper.firstChild);
                return wrapper;
            }

            ejercicios.forEach(function (ej, ejIdx) {
                var card = document.createElement("div");
                card.className = "exercise-card";
                card.setAttribute("data-exercise", ej.id);

                var headerEl = document.createElement("div");
                headerEl.className = "exercise-card-header";
                headerEl.innerHTML =
                    '<div class="exercise-card-title">Ejercicio ' +
                    ej.id +
                    "</div>" +
                    '<span class="exercise-card-toggle">' +
                    '<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M3 5l4 4 4-4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
                    "</span>";

                var body = document.createElement("div");
                body.className = "exercise-card-body";

                if (ej.enunciados && ej.enunciados.length > 0) {
                    var statement = document.createElement("div");
                    statement.className = "exercise-statement";
                    statement.innerHTML = ej.enunciados.join("");
                    body.appendChild(statement);
                }

                if (ej.groups) {
                    body.appendChild(renderGroupedExercise(ej.groups));
                }
                if (ej.problems) {
                    ej.problems.forEach(function (p) {
                        body.appendChild(renderVariantGroup(p.variants, p.label));
                    });
                } else if (ej.variants) {
                    body.appendChild(renderVariantGroup(ej.variants));
                }

                headerEl.addEventListener("click", function () {
                    card.classList.toggle("expanded");
                });

                card.appendChild(headerEl);
                card.appendChild(body);
                list.appendChild(card);
            });

            container.appendChild(list);
            appEl.appendChild(container);
        }

        var xhr = new XMLHttpRequest();
        xhr.open("GET", "data/capitulo" + chapterId + ".json", true);
        xhr.onload = function () {
            if (xhr.status === 200) {
                var data = JSON.parse(xhr.responseText);
                renderEjercicios(data.ejercicios);
            } else {
                renderEjercicios([]);
            }
        };
        xhr.onerror = function () {
            renderEjercicios([]);
        };
        xhr.send();
    }

    /* ── Router Init ── */
    function init() {
        var route = getRoute();
        appEl.innerHTML = "";
        if (route.view === "chapter") {
            renderChapter(route.chapterId);
        } else {
            renderHome();
        }
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    window.addEventListener("hashchange", init);

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
