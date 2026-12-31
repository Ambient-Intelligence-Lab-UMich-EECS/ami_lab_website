---
title: Research
nav:
  order: 1
script: research
description: We build AI-native computational sensing systems for mobile, wearable, IoT, and robotic platforms.
---

<div class="page-head">
  <h1 id="research">Research</h1>
  <nav class="jump-links" aria-label="Research directions">
    {% for direction in site.data.directions %}
      <a href="#{{ direction.anchor }}">{{ direction.title }} {% include glyph.html name="down" %}</a>
    {% endfor %}
  </nav>
</div>
<p class="lead research-intro">Our goal is <strong>Super Ambient Intelligence</strong>. {{ page.description }}</p>
<div class="research">
  {% for direction in site.data.directions %}
    <section class="direction {{ direction.id }}" id="{{ direction.anchor }}" aria-labelledby="{{ direction.id }}">
      <div class="direction-header">
        <div>
          <h2 id="{{ direction.id }}"><span>{{ direction.title }}</span></h2>
          <p>{{ direction.description }}</p>
        </div>
        <a class="text-link" href="{{ '/projects/' | relative_url }}?direction={{ direction.id }}">View publications {% include glyph.html name="arrow" %}</a>
      </div>
      <div class="research-grid">
        {% assign projects = site.data.highlights | where: 'direction', direction.id %}
        {% for project in projects %}
          <article class="project" id="{{ project.anchor }}">
            {% assign path = '/assets/demos/' | append: project.id %}
            <div class="project-screen">
              {% if project.poster %}
                <a href="{{ project.links.Video }}" aria-label="Watch {{ project.name }} on YouTube">
                  <img src="{{ project.poster | relative_url }}" loading="lazy" width="720" height="406" alt="{{ project.alt | escape }}">
                  <span class="film-control">{% include glyph.html name="play" %}</span>
                </a>
              {% else %}
                <video muted playsinline preload="none" controls aria-label="{{ project.alt | escape }}"
                  src="{{ path | append: '.mp4' | relative_url }}"
                  poster="{{ path | append: '.jpg' | relative_url }}"></video>
                <button type="button" class="film-control" aria-label="Play {{ project.name }} demo" hidden>
                  {% include glyph.html name="play" %}
                </button>
              {% endif %}
            </div>
            <div class="project-body">
              <div class="project-name">
                <h3>{{ project.name }}</h3>
                <a class="text-link" href="{{ '/projects/' | relative_url }}#{{ project.id }}">{{ project.venue }}</a>
              </div>
              <p><strong>{{ project.question }}</strong> {{ project.summary }}</p>
              {% include resources.html links=project.links %}
              {% include coverage.html project=project %}
            </div>
          </article>
        {% endfor %}
        {% if direction.id == 'ai' %}
          <div class="research-notes">
            <h3>Ongoing research</h3>
            <article id="native-ai-mobile-project">
              <h4>Context-aware mobile AI <span>In submission</span></h4>
              <p>How can a phone use its sensors to adapt to a person’s surroundings and decide when to help?</p>
            </article>
            <article id="ai-mobile-sensing-project">
              <h4>AI-assisted mobile sensing</h4>
              <p>We study how mobile sensing systems can learn from limited data while adapting to tight energy and computing budgets.</p>
            </article>
            <a class="text-link" href="https://cse.engin.umich.edu/stories/samsung-start-funds-cse-researchers-wearable-memory-augmentation-system">Samsung START supports our wearable memory research {% include glyph.html name="external" %}</a>
          </div>
        {% endif %}
      </div>
      <div class="related">
        <h3>Earlier work</h3>
        {% if direction.id == "sensing" %}
          <a href="{{ '/projects/' | relative_url }}?search=EgoADL">EgoADL <span>Activity logging · UbiComp ’24</span></a>
          <a href="{{ '/projects/' | relative_url }}?search=VECTOR">VECTOR <span>Temperature mapping · UbiComp ’22</span></a>
          <a href="{{ '/projects/' | relative_url }}?search=LoEar">LoEar <span>Vital signs · UbiComp ’22</span></a>
        {% else %}
          <a href="{{ '/projects/' | relative_url }}?search=EveGuard">EveGuard <span>Speech privacy · S&amp;P ’25</span></a>
          <a href="{{ '/projects/' | relative_url }}?search=Magmaw">Magmaw <span>Wireless security · NDSS ’25</span></a>
          <a href="{{ '/projects/' | relative_url }}?search=RFCanvas">RFCanvas <span>Radio modeling · SenSys ’24</span></a>
          <a href="{{ '/projects/' | relative_url }}?search=StealthyIMU">StealthyIMU <span>Motion sensor privacy · NDSS ’23</span></a>
        {% endif %}
      </div>
    </section>
  {% endfor %}
</div>
