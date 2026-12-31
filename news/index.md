---
title: News
nav:
  order: 4
description: Research, awards, and people in the Ambient Intelligence Lab at the University of Michigan.
---

{% assign archive = site.data.news | sort: "date" | reverse | group_by_exp: "item", "item.date | date: '%Y'" %}
<div class="page-head" id="-news-and-updates">
  <h1 id="news-and-updates">News</h1>
  <nav class="jump-links" aria-label="News by year">
    {% for group in archive %}
      <a href="#news-{{ group.name }}">{{ group.name }} {% include glyph.html name="down" %}</a>
    {% endfor %}
  </nav>
</div>
<div class="archive">
  {% for group in archive %}
    <section class="news-year" aria-labelledby="news-{{ group.name }}">
      <h2 id="news-{{ group.name }}">{{ group.name }}</h2>
      <ul class="news-items">
        {% for entry in group.items %}
          {% include news.html entry=entry %}
        {% endfor %}
      </ul>
    </section>
  {% endfor %}
</div>
