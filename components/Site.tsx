// The one-page site. On the server it reads the content you edit in Keystatic (projects, blog posts, Journey)
// and hands it to the browser as JSON; lib/site.js reads that JSON (#cms-data) to draw the cards and lists.
import SiteClient from "./SiteClient";
import markup from "./markup";
import { siteData } from "@/lib/content";

// Runs while the page is still loading (before the big script), so the right section is visible straight away
// instead of waiting for JavaScript. Also skips the intro animation for people who've already seen it this visit.
const BOOT = `(function(){try{
var s=location.pathname.replace(/\\/+$/,'').split('/')[1]||'home';if(s==='writing')s='blog';
var ids=['home','about','stack','work','activity','journey','blog','contact'];if(ids.indexOf(s)<0)s='home';
document.body.dataset.page=s;var pg=document.querySelectorAll('.pg');for(var i=0;i<pg.length;i++){if(s==='home'||pg[i].id===s)pg[i].classList.add('on')}
if(sessionStorage.getItem('ldr-seen')){var l=document.getElementById('ldr');if(l)l.remove()}
}catch(e){}})()`;

export default async function Site({ page = "home" }: { page?: string }) {
  const data = await siteData();
  // "<" is escaped so text inside the content can never close the script tag
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  // Home page shows only projects ticked "Featured" in the editor. The big hand-built layouts are matched by their case-study link.
  const notFeatured = data.projects.filter((p) => !p.featured && p.links.caseStudy).map((p) => p.links.caseStudy as string);
  const homeCss = notFeatured.map((c) => `body[data-page=home] .proj[data-case="${c.replace(/[^a-z0-9/_-]/gi, "")}"]{display:none}`).join("");
  return (
    <>
      {/* show the right section from the very first paint, before any JavaScript runs */}
      <style dangerouslySetInnerHTML={{ __html: page === "home" ? "#site:not(.ready) .pg{display:block}" : `#site:not(.ready) #${page}.pg{display:block}` }} />
      {homeCss && <style dangerouslySetInnerHTML={{ __html: homeCss }} />}
      <script id="cms-data" type="application/json" dangerouslySetInnerHTML={{ __html: json }} />
      <div id="site" dangerouslySetInnerHTML={{ __html: markup }} />
      <script dangerouslySetInnerHTML={{ __html: BOOT }} />
      <SiteClient />
    </>
  );
}
