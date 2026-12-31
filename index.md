---
title: Home
script: demos
featured_undergraduates:
  - Zuchen-Li
  - Jacky-Jin
---

{% assign pi = site.members | where: 'role', 'principal-investigator' | first %}
<div class="home">
  <section class="hero" aria-labelledby="ambient-intelligence-lab">
    <canvas id="waves" aria-hidden="true"></canvas>
    <div class="wrap">
      <a class="affiliation" href="https://cse.engin.umich.edu/">
        <span>University of Michigan</span>
        <span>Computer Science &amp; Engineering</span>
      </a>
      <h1 id="ambient-intelligence-lab"><span>{{ site.title }}</span></h1>
      <p><span>Extending human perception.</span> <span>Empowering physical intelligence.</span></p>
      <div class="lab-links">
        <a class="pi-link" href="{{ pi.links.home-page }}">
          <img src="{{ pi.image | relative_url }}" width="34" height="34" alt="">
          <span>Led by <strong>Prof. {{ pi.name }} {% include glyph.html name="external" %}</strong></span>
        </a>
        {% include profiles.html %}
      </div>
    </div>
  </section>
  <div class="wrap">
    <section class="showcases" id="research-in-action" aria-label="Research in action">
      {% for direction in site.data.directions %}
        {% assign projects = site.data.highlights | where: "direction", direction.id | where: "featured", true %}
        {% include showcase.html direction=direction projects=projects %}
      {% endfor %}
    </section>
    <div class="more-research">
      <a class="text-link" href="{{ '/research/' | relative_url }}">Explore all research {% include glyph.html name="arrow" %}</a>
      <a class="text-link" href="https://www.youtube.com/{{ site.links.youtube }}">{% include glyph.html name="youtube" %} More demos on YouTube {% include glyph.html name="external" %}</a>
    </div>
    <div class="lab-updates">
      <section aria-labelledby="lab-news">
        <div class="section-head">
          <h2 id="lab-news">Lab news</h2>
          <a class="text-link" href="{{ '/news/' | relative_url }}">All news {% include glyph.html name="arrow" %}</a>
        </div>
        <ul class="news-items">
          {% assign recent = site.data.news | sort: 'date' | reverse %}
          {% for entry in recent limit: 5 %}
            {% include news.html entry=entry compact=true %}
          {% endfor %}
        </ul>
      </section>
      <section class="meet" aria-labelledby="meet-the-lab">
        <div class="section-head">
          <h2 id="meet-the-lab">Our team</h2>
          <a class="text-link" href="{{ '/team/' | relative_url }}">Meet everyone {% include glyph.html name="arrow" %}</a>
        </div>
        <h3>Ph.D. Students</h3>
        <ul class="faces">
          {% assign students = site.members | where: "role", "phd" %}
          {% for student in students %}
            {% include team-preview.html student=student %}
          {% endfor %}
        </ul>
        <h3>Undergraduate Students</h3>
        <ul class="faces">
          {% for slug in page.featured_undergraduates %}
            {% assign student = site.members | where: "slug", slug | first %}
            {% if student.role == 'undergrad' %}{% include team-preview.html student=student %}{% endif %}
          {% endfor %}
        </ul>
        <a class="text-link" href="{{ '/contact/' | relative_url }}#prospective-students">Interested in joining us? {% include glyph.html name="arrow" %}</a>
      </section>
    </div>
  </div>
</div>

<dialog class="demo-dialog" aria-labelledby="demo-title">
  <div class="showcase-title">
    <h2 id="demo-title">Research demo</h2>
    <form method="dialog">
      <button class="round" aria-label="Close demo" autofocus>{% include glyph.html name="close" %}</button>
    </form>
  </div>
  <video muted playsinline controls loop></video>
  <div class="resources"></div>
</dialog>
