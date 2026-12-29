---
layout: page
lang: zh
language: zh-CN
title: 文章
subtitle: 慢慢写的，都在这里。
permalink: /zh/articles/
translation_url: /articles/
---

{% assign posts = site.posts | where: "lang", "zh" %}
<section class="retro-card retro-recent">
  <div class="head"><b>全部文章</b><span class="retro-mono">articles</span></div>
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
