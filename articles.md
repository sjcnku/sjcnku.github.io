---
layout: page
lang: en
title: Articles
subtitle: Everything written slowly, in one place.
permalink: /articles/
translation_url: /zh/articles/
---

{% assign posts = site.posts | where: "lang", "en" %}
<section class="retro-card retro-recent">
  <div class="head"><b>All articles</b><span class="retro-mono">articles</span></div>
  <div class="body">
    {% for post in posts %}
    <a class="retro-recent-row" href="{{ post.url | relative_url }}">
      <span class="retro-tags">{% for tag in post.tags %}<span class="retro-badge {% cycle 'b-pink','b-blue','b-cream','b-lav' %}">{{ tag }}</span>{% endfor %}</span>
      <span class="retro-recent-date">{{ post.date | date: "%Y-%m-%d" }}</span>
      <span class="retro-recent-title">{{ post.title | strip_html }}</span>
      <span class="retro-recent-go">↗</span>
    </a>
    {% endfor %}
  </div>
</section>
