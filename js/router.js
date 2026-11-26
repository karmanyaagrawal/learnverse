/* =====================================================================
   Hash router
     #/                    -> { view: "home" }
     #/dsa                 -> { view: "category", category }
     #/dsa/trees           -> { view: "topic", category, topic, tab: "overview" }
     #/dsa/trees/roadmap   -> { view: "topic", category, topic, tab: "roadmap" }
     anything else         -> { view: "notFound" }

   Note: don't use plain "#section" anchors for in-page scrolling,
   they would be treated as routes. Use data-scroll="id" instead.
   ===================================================================== */
(function () {
  const LV = (window.LV = window.LV || {});

  function parts() {
    return location.hash
      .replace(/^#\/?/, "")
      .split("/")
      .filter(Boolean)
      .map((p) => { try { return decodeURIComponent(p); } catch { return p; } });
  }

  function resolve(segments) {
    const categories = LV.data.categories;
    if (segments.length === 0) return { view: "home" };

    // Complete Roadmaps: #/roadmaps and #/roadmaps/<id>
    if (segments[0] === "roadmaps") {
      if (segments.length === 1) return { view: "roadmaps" };
      const roadmap = (LV.roadmaps || []).find((r) => r.id === segments[1]);
      return roadmap && segments.length === 2 ? { view: "roadmap", roadmap } : { view: "notFound" };
    }

    const category = categories.find((c) => c.id === segments[0]);
    if (!category || segments.length > 3) return { view: "notFound" };
    if (segments.length === 1) return { view: "category", category };

    const topic = category.topics.find((t) => t.id === segments[1]);
    if (!topic) return { view: "notFound" };

    const tabs = LV.topicTabs(topic).map((t) => t.id);
    const tab = segments[2] || tabs[0];
    if (!tabs.includes(tab)) return { view: "notFound" };
    return { view: "topic", category, topic, tab };
  }

  LV.router = {
    start(onRoute) {
      const go = () => onRoute(resolve(parts()));
      window.addEventListener("hashchange", go);
      go();
    },
    href(...segments) {
      return "#/" + segments.filter(Boolean).map(encodeURIComponent).join("/");
    },
    go(...segments) {
      location.hash = LV.router.href(...segments);
    },
  };
})();
