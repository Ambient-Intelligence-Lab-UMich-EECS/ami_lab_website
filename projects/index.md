---
title: Publications
nav:
  order: 2
script: publications
description: Browse publications from the Ambient Intelligence Lab by author, year, sensing modality, application, and research direction.
---

{% assign years = site.data.citations | group_by_exp: "paper", "paper.date | date: '%Y'" | sort: "name" | reverse %}
<div class="page-head publications-heading">
  <h1 id="publications">Publications</h1>
  <a class="text-link" href="https://scholar.google.com/citations?user={{ site.links.google-scholar }}">Google Scholar {% include glyph.html name="external" %}</a>
</div>
<div id="paper-browser" hidden>
  <div class="direction-filter" role="group" aria-label="Research direction">
    <button type="button" data-direction="" aria-pressed="true">All <span></span></button>
    {% for direction in site.data.directions %}
      <button type="button" data-direction="{{ direction.id }}" aria-pressed="false">{{ direction.title }} <span></span></button>
    {% endfor %}
    <span class="overlap"></span>
  </div>
  <details class="timeline" id="constellation" open>
    <summary>Research constellation</summary>
    <div class="sky">
      <div class="timeline-info">
        <span class="timeline-caption">Select a star to preview a paper.<span> Lines connect papers that share a topic.</span></span>
        <button type="button" class="all-years">All years</button>
      </div>
      <div class="year-scroll">
        <div class="year-plot" role="group" aria-label="Publications by year. Use arrow keys to explore the stars.">
          <svg aria-hidden="true" class="connections"></svg>
        </div>
      </div>
      <aside id="selected-paper" class="star-info" aria-label="Selected publication" hidden>
        <div class="star-actions">
          <div class="star-pager">
            <button type="button" aria-label="Previous publication">{% include glyph.html name="back" %}</button>
            <span></span>
            <button type="button" aria-label="Next publication">{% include glyph.html name="arrow" %}</button>
          </div>
          <a href="#papers" class="star-jump">View publication {% include glyph.html name="down" %}</a>
        </div>
        <div class="star-copy" aria-live="polite" aria-atomic="true">
          <div class="star-meta"></div>
          <h3></h3>
          <div class="star-tags"></div>
        </div>
      </aside>
    </div>
  </details>
  <form class="paper-filters" role="search" aria-label="Search publications">
    <div class="filter-row">
      <label class="search-query">
        {% include glyph.html name="search" %}
        <input type="search" name="search" placeholder="Title, author, venue or DOI" aria-label="Title, author, venue or DOI">
      </label>
      <select name="type" aria-label="Publication type">
        <option value="">All types</option>
        <option value="paper">Conference papers</option>
        <option value="journal">Journals</option>
        <option value="demo">Demos</option>
        <option value="poster">Posters</option>
      </select>
      <select name="year" aria-label="Publication year">
        <option value="">All years</option>
        {% for group in years %}<option>{{ group.name }}</option>{% endfor %}
      </select>
      <button type="button" class="filter-toggle" aria-controls="topics" aria-expanded="false">
        {% include glyph.html name="filter" %} Topics <span></span>
      </button>
      <button type="reset" class="clear-filters">Reset</button>
      <output id="result-count" aria-live="polite"></output>
    </div>
    <div id="topics" hidden>
      {% for group in site.data.filters %}
        <fieldset>
          <legend id="{{ group.name | slugify }}">{{ group.name }}</legend>
          <div>
            {% for tag in group.tags %}
              <label><input type="checkbox" value="{{ tag | escape }}" name="tag"><span>{{ tag | escape }}</span></label>
            {% endfor %}
            {% for venue in group.venues %}
              <label><input type="checkbox" value="{{ venue[0] }}" name="venue" data-venues="{{ venue[1] | join: '|' | escape }}"><span>{{ venue[0] }}</span></label>
            {% endfor %}
          </div>
        </fieldset>
      {% endfor %}
    </div>
  </form>
  <div class="no-matches" hidden>
    <h2>No matching publications</h2>
    <p>Try another keyword, year, or topic.</p>
    <button type="button" class="text-link">Clear all filters</button>
  </div>
</div>
<div id="papers">
  {% for group in years %}
    {% assign papers = group.items | sort: "date" | reverse %}
    {% assign prioritized = papers | where: "priority", 1 %}
    {% assign other = papers | where_exp: "paper", "paper.priority != 1" %}
    {% assign papers = prioritized | concat: other %}
    <section class="paper-year" aria-labelledby="{{ group.name }}">
      <h2 id="{{ group.name }}">{{ group.name }}</h2>
      {% for paper in papers %}
        {% include citation.html citation=paper %}
      {% endfor %}
    </section>
  {% endfor %}
</div>
