import siteContent from "./site-content.js";

const setText = (id, value) => {
  const element = document.getElementById(id);

  if (element) {
    element.textContent = value;
  }
};

const createTag = (label) => {
  const tag = document.createElement("span");
  tag.className = "tag";
  tag.textContent = label;
  return tag;
};

const createStrengthCard = ({ title, description }) => {
  const article = document.createElement("article");
  article.className = "strength-card reveal";
  article.innerHTML = `
    <h3>${title}</h3>
    <p>${description}</p>
  `;
  return article;
};

const createProjectCard = ({ name, type, description, linkLabel, link }) => {
  const article = document.createElement("article");
  article.className = "project-card reveal";
  article.innerHTML = `
    <div class="project-content">
      <p class="project-meta">${type}</p>
      <h3>${name}</h3>
      <p class="project-description">${description}</p>
    </div>
    <a class="project-link" href="${link}">${linkLabel}</a>
  `;
  return article;
};

const createContactCard = ({ label, value, href }) => {
  const anchor = document.createElement("a");
  anchor.className = "contact-link reveal";
  anchor.href = href;
  anchor.target = href.startsWith("http") ? "_blank" : "_self";
  anchor.rel = href.startsWith("http") ? "noreferrer" : "";
  anchor.innerHTML = `
    <span class="contact-link-label">${label}</span>
    <span class="contact-link-value">${value}</span>
  `;
  return anchor;
};

const hydrateContent = () => {
  document.title = `${siteContent.brandName} | 个人主页`;

  setText("brand-name", siteContent.brandName);
  setText("footer-name", siteContent.brandName);
  setText("hero-title", siteContent.title);
  setText("hero-status", siteContent.status);
  setText("hero-role", siteContent.role);
  setText("hero-location", siteContent.location);
  setText("hero-updated", siteContent.updatedAt);
  setText("current-focus", siteContent.currentFocus);
  setText("hero-description", siteContent.description);
  setText("about-summary", siteContent.about);
  setText(
    "contact-text",
    "这个区域已经预留好了常用联系方式，你只需要把示例内容替换成自己的真实信息。"
  );
  setText("footer-year", new Date().getFullYear());

  const tagList = document.getElementById("about-tags");
  const strengthList = document.getElementById("strength-list");
  const projectList = document.getElementById("project-list");
  const contactLinks = document.getElementById("contact-links");

  siteContent.tags.forEach((tag) => tagList?.appendChild(createTag(tag)));
  siteContent.strengths.forEach((item) =>
    strengthList?.appendChild(createStrengthCard(item))
  );
  siteContent.projects.forEach((item) =>
    projectList?.appendChild(createProjectCard(item))
  );
  siteContent.contacts.forEach((item) =>
    contactLinks?.appendChild(createContactCard(item))
  );
};

const setupReveal = () => {
  if (!("IntersectionObserver" in window)) {
    document.querySelectorAll(".reveal").forEach((node) => {
      node.classList.add("is-visible");
    });
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.16 }
  );

  document.querySelectorAll(".reveal").forEach((node) => observer.observe(node));
};

hydrateContent();
setupReveal();
