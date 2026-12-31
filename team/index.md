---
title: Team
nav:
  order: 3
description: Meet the faculty, students, and alumni of the Ambient Intelligence Lab at the University of Michigan.
groups:
  - { role: phd, title: Ph.D. Students, anchor: phd-students }
  - { role: master, title: Master’s Students, anchor: master-students }
  - { role: undergrad, title: Undergraduate Students, anchor: undergraduate-students }
  - { role: alumni, title: Alumni, anchor: alumni }
---

<div class="page-head">
  <h1 id="team">Team</h1>
  <a class="text-link" href="{{ '/contact/' | relative_url }}#prospective-students">Prospective students {% include glyph.html name="arrow" %}</a>
</div>
<div class="team">
  {% assign faculty = site.members | where: "role", "principal-investigator" %}
  {% for faculty_member in faculty %}
    <section class="faculty">
      <a href="{{ faculty_member.url | relative_url }}" aria-label="{{ faculty_member.name }} profile">{% include face.html person=faculty_member %}</a>
      <div>
        <p class="eyebrow">Principal Investigator</p>
        <h2><a href="{{ faculty_member.url | relative_url }}">{{ faculty_member.name }}</a></h2>
        <p>Assistant Professor, Computer Science &amp; Engineering · {{ faculty_member.affiliation }}</p>
      </div>
      <div class="resources">
        <a href="{{ faculty_member.url | relative_url }}">Lab profile {% include glyph.html name="arrow" %}</a>
        {% include member-links.html person=faculty_member %}
      </div>
    </section>
  {% endfor %}
  {% for group in page.groups %}
    {% assign members = site.members | where: "role", group.role %}
    {% if members.size > 0 %}
      <section class="people-group" aria-labelledby="{{ group.anchor }}">
        <h2 id="{{ group.anchor }}">{{ group.title }}</h2>
        <ul class="people">
          {% for student in members %}
            <li>{% include portrait.html member=student %}</li>
          {% endfor %}
        </ul>
      </section>
    {% endif %}
  {% endfor %}
</div>
