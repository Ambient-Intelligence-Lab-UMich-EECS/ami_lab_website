---
title: Contact
nav:
  order: 6
  action: true
description: Get in touch with the Ambient Intelligence Lab at the University of Michigan in Ann Arbor.
---

{% assign pi = site.members | where: "role", "principal-investigator" | first %}
<div class="page-head"><h1 id="contact">Contact</h1></div>
<div class="contact-grid">
  <section>
    <h2>Get in touch</h2>
    <p>For research questions and collaborations, contact <a class="text-link" href="{{ pi.links.home-page }}">Prof. {{ pi.name }} {% include glyph.html name="external" %}</a>.</p>
    <a class="contact-method" href="mailto:{{ site.links.email }}">{% include glyph.html name="email" %}{{ site.links.email }}</a>
    <a class="contact-method" href="tel:+18582839276">{% include glyph.html name="phone" %}(858) 283-9276</a>
  </section>
  <section>
    <h2>Visit the lab</h2>
    <address>
      <a href="https://cse.engin.umich.edu/about/contact/">Computer Science &amp; Engineering</a><br>
      University of Michigan<br>
      Bob and Betty Beyster Building<br>
      2260 Hayward Street, Ann Arbor, MI 48109
    </address>
    <a class="text-link" href="https://www.google.com/maps/search/?api=1&amp;query=Bob+and+Betty+Beyster+Building+Ann+Arbor+Michigan">Open in Google Maps {% include glyph.html name="external" %}</a>
  </section>
  <section id="prospective-students">
    <h2>Prospective students</h2>
    <p>Interested in joining AmI Lab? <a class="text-link" href="mailto:{{ site.links.email }}">Email Prof. {{ pi.name }}</a> your CV and a brief description of your background and research interests.</p>
    <div class="resources">
      <a href="{{ '/research/' | relative_url }}">Research {% include glyph.html name="arrow" %}</a>
      <a href="{{ '/team/' | relative_url }}">Meet the team {% include glyph.html name="arrow" %}</a>
    </div>
  </section>
  <section>
    <h2>Online</h2>
    <div class="resources">
      {% for keypair in site.links %}
        {% assign key = keypair[0] %}
        {% unless key == 'email' or key == 'twitter' %}
          {% assign social = site.data.types[key] %}
          <a href="{{ social.link | replace: '$VALUE', keypair[1] | escape }}">{{ social.text }}{% include glyph.html name="external" %}</a>
        {% endunless %}
      {% endfor %}
    </div>
  </section>
</div>
