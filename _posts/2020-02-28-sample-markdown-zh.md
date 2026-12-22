---
layout: post
lang: zh
language: zh-CN
title: 示例博文：学习 Markdown 技巧
subtitle: 要学的东西还很多！
permalink: /zh/2020-02-28-sample-markdown/
gh-repo: daattali/beautiful-jekyll
gh-badge: [star, fork, follow]
tags: [test]
comments: true
mathjax: true
author: Bill Smith
---

{: .box-success}
这是一篇演示如何用 Markdown 写博文的示例文章。我强烈建议你[花 5 分钟学习如何用 Markdown 写作](https://markdowntutorial.com/)——它会教你如何把纯文本变成粗体、斜体、表格等格式。<br/>我也建议你看看[生成这篇文章的代码](https://raw.githubusercontent.com/daattali/beautiful-jekyll/master/_posts/2020-02-28-sample-markdown.md)，学习更多 Beautiful Jekyll 的高级技巧。

**这是一些粗体文字**

## 这是一个二级标题

[这是一个指向其他网站的链接](https://deanattali.com/)，[这是一个指向本页某个小节的链接](#local-urls)。

下面是一个表格：

| 编号 | 下一个编号 | 上一个编号 |
| :------ |:--- | :--- |
| 五 | 六 | 四 |
| 十 | 十一 | 九 |
| 七 | 八 | 六 |
| 二 | 三 | 一 |

你可以使用 [MathJax](https://www.mathjax.org/) 写 LaTeX 表达式。例如：
当 \\(a \ne 0\\), 方程 \\(ax^2 + bx + c = 0\\) 有两个解，它们是 $$x = {-b \pm \sqrt{b^2-4ac} \over 2a}.$$

来一份可丽饼怎么样？

![可丽饼](https://beautifuljekyll.com/assets/img/crepe.jpg)

它也可以居中显示！

![可丽饼](https://beautifuljekyll.com/assets/img/crepe.jpg){: .mx-auto.d-block :}

下面是一段代码：

~~~
var foo = function(x) {
  return(x + 5);
}
foo(3)
~~~

同样的代码，带语法高亮：

```javascript
var foo = function(x) {
  return(x + 5);
}
foo(3)
```

同样的代码，再加上行号：

{% highlight javascript linenos %}
var foo = function(x) {
  return(x + 5);
}
foo(3)
{% endhighlight %}

## 提示框
你可以像这样添加通知、警告和错误提示框：

### 通知

{: .box-note}
**注意：** 这是一个通知框。

### 警告

{: .box-warning}
**警告：** 这是一个警告框。

### 错误

{: .box-error}
**错误：** 这是一个错误框。

## 项目站点中的本地链接 {#local-urls}

当你在 GitHub Pages 上托管*项目站点*时（例如 `https://USERNAME.github.io/MyProject`），以 `/` 开头、指向本地文件的链接可能无法正确工作，因为 GitHub Pages 对根路径（`/`）的解释方式不同。你可以在 [FAQ](https://beautifuljekyll.com/faq/#links-in-project-page) 中了解更多。为了演示这个问题，如果你的站点是项目站点，下面的本地图片将会损坏：

![可丽饼](/assets/img/crepe.jpg)

如果上面的图片损坏了，你就需要按照 [FAQ](https://beautifuljekyll.com/faq/#links-in-project-page) 中的说明来修复。下面证明它是可以修复的：

![可丽饼]({{ '/assets/img/crepe.jpg' | relative_url }})

<details markdown="1">
<summary>点这里！</summary>
这里你可以看到一个**可展开的**小节
</details>
