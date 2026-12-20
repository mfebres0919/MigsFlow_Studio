#!/usr/bin/env python3
"""Copies the Bright Haven template into Studio and adds the Studio markers.

Run it after changing the template in Studio_Templates, then regenerate the
sample content (2026-12-16):

    python3 tools/mark-brighthaven.py
    python3 tools/sample-content-from-html.py cleaning-brighthaven
    npm test

Every replacement says how many times its text must appear; if the page has
changed and a text is not found exactly, the script stops before writing.
"""
import re, shutil, sys
from pathlib import Path

SRC = Path("/Users/miguellefebres/Documents/Documents - Miguelle’s MacBook Pro/Studio_Templates/cleaning/cleaning-brighthaven")
DST = Path(__file__).resolve().parent.parent / "public/site-templates/cleaning-brighthaven"


def rep(text, old, new, count=1, regex=False):
    found = len(re.findall(old, text)) if regex else text.count(old)
    if found != count:
        sys.exit(f"Expected {count} of {old!r}, found {found}")
    return re.sub(old, new, text) if regex else text.replace(old, new)


def rep_first(text, old, new):
    if old not in text:
        sys.exit(f"Not found: {old!r}")
    return text.replace(old, new, 1)


def block(text, start_marker, end_marker):
    """(before, block, after): from start_marker up to and including the next end_marker."""
    start = text.index(start_marker)
    end = text.index(end_marker, start) + len(end_marker)
    return text[:start], text[start:end], text[end:]


COLORS = "--color-primary:site/brand/primary, --color-accent:site/brand/accent, --color-navy:site/brand/navy"


def shared(html, page):
    """Head, top bar, header, footer and phone bar: the same on every page."""
    up = "" if page == "home" else "../"
    # data-dark-mode: "off" hides the light/dark switch and keeps the site light (site/brand/darkMode)
    attrs = f'data-studio-colors="{COLORS}" data-dark-mode="on" data-edit-attr="data-dark-mode:site/brand/darkMode"'
    if page == "home":
        attrs += ' data-studio-textures="--texture-curves:images/decor/shadow-curves-brand.svg"'
    html = rep(html, '<html lang="en">', f'<html lang="en" {attrs}>')
    html = rep(html, "<title>", f'<title data-edit="{page}/seo/title">')
    html = rep(html, '<meta name="description" content=', f'<meta name="description" data-edit-content="{page}/seo/description" content=')
    html = rep(html, "</head>", '    <!-- MigsFlow Studio: fills in the customer\'s content inside the editor; does nothing on its own -->\n    <script src="/studio-bridge.js" defer></script>\n</head>')

    # Top bar
    html = rep(html, '<aside class="top-bar" aria-label="Hours and contact">', '<aside class="top-bar" aria-label="Hours and contact" data-edit-section="home/topBar">')
    html = rep(html, "<span>Mon – Sat: 8:00 am – 6:00 pm</span>", '<span data-mirror="site/contact/hours">Mon – Sat: 8:00 am – 6:00 pm</span>')
    html = rep(html, '<a href="tel:+15550100155">(555) 010-0155</a>', '<a href="tel:+15550100155" data-edit-tel="site/contact/phone" data-mirror="site/contact/phone">(555) 010-0155</a>', 2)
    html = rep(html, '<a href="mailto:hello@brighthaven.example">hello@brighthaven.example</a>', '<a href="mailto:hello@brighthaven.example" data-edit-mailto="site/contact/email" data-mirror="site/contact/email">hello@brighthaven.example</a>', 2)
    for name, key in [("Facebook", "facebook"), ("Instagram", "instagram"), ("TikTok", "tiktok")]:
        html = rep(html, rf'<a href="#">(\s*<span class="visually-hidden">{name}</span>)', rf'<a href="#" data-edit-href="home/topBar/{key}">\1', regex=True)

    # Logo: the business name names the link (no aria-label repeating editable text, handbook rule 13)
    html = rep(html, ' aria-label="Bright Haven Cleaning, back to top"' if page == "home" else ' aria-label="Bright Haven Cleaning, home"', "")
    logo = '<span class="logo-text">Bright Haven<small>Cleaning Services</small></span>'
    html = rep(html, logo, "@@LOGO@@", 2)
    html = rep_first(html, "@@LOGO@@", '<span class="logo-text"><span data-edit="site/business/logoName">Bright Haven</span><small data-edit="site/business/tagline">Cleaning Services</small></span>')
    html = rep_first(html, "@@LOGO@@", '<span class="logo-text"><span data-mirror="site/business/logoName">Bright Haven</span><small data-mirror="site/business/tagline">Cleaning Services</small></span>')
    # A logo picture (empty until the customer uploads one) replaces the drawn mark, in the header and the footer.
    html = rep(html, '<svg class="logo-mark" viewBox', '<img class="logo-image" data-edit-image="site/business/logo" data-edit-show="site/business/logo" alt="" width="176" height="48" decoding="async" hidden>\n                <svg class="logo-mark" data-edit-hide="site/business/logo" viewBox', 2)

    # Menu links are fixed (Miguelle, 2026-12-16); the Gallery links hide with the gallery.
    html = rep(html, f'<li><a class="nav-link" href="{up}#results">Gallery</a></li>', f'<li><a class="nav-link" href="{up}#results" data-edit-section="home/gallery">Gallery</a></li>')
    html = rep(html, f'<li><a href="{up}#results">Gallery</a></li>', f'<li><a href="{up}#results" data-edit-section="home/gallery">Gallery</a></li>')
    # The menu button: its words, and which part of the home page it goes to.
    base = f' data-href-base="{up}"' if up else ""
    html = rep(html, r'<a class="button nav-cta" href="([^"]*)"([^>]*)>(\s*)<span>Get a Free Quote</span>',
               rf'<a class="button nav-cta" href="\1" data-edit-href="site/menu/buttonTarget"{base}\2>\3<span data-edit="site/menu/button">Get a Free Quote</span>', regex=True)

    # Footer
    html = rep(html, '<p class="footer-text">', '<p class="footer-text" data-edit="site/footer/text">')
    html = rep(html, "<li>Mon &ndash; Sat: 8:00 am &ndash; 6:00 pm</li>", '<li data-mirror="site/contact/hours">Mon &ndash; Sat: 8:00 am &ndash; 6:00 pm</li>')
    html = rep(html, "<li>Houston, TX &amp; surrounding areas</li>", '<li data-edit="site/contact/area">Houston, TX &amp; surrounding areas</li>')
    html = rep(html, "</span> Bright Haven Cleaning. All rights reserved.", '</span> <span data-mirror="site/business/name">Bright Haven Cleaning</span>. All rights reserved.')

    # Phone quick-contact bar
    html = rep(html, '<a class="mobile-bar-link" href="tel:+15550100155">', '<a class="mobile-bar-link" href="tel:+15550100155" data-edit-tel="site/contact/phone">')
    html = rep(html, '<a class="mobile-bar-link" href="sms:+15550100155">', '<a class="mobile-bar-link" href="sms:+15550100155" data-edit-sms="site/contact/phone">')
    html = rep(html, "<span>Call</span>", '<span data-edit="site/phoneBar/call">Call</span>')
    html = rep(html, "<span>Text</span>", '<span data-edit="site/phoneBar/text">Text</span>')
    html = rep(html, "<span>Get a Quote</span>", '<span data-edit="site/phoneBar/button">Get a Quote</span>')
    html = rep(html, '<a class="mobile-bar-link mobile-bar-quote" href=', f'<a class="mobile-bar-link mobile-bar-quote" data-edit-href="site/phoneBar/buttonTarget"{base} href=')
    return html


def legal(html, page, date_key):
    html = rep(html, '<p class="section-intro">', f'<p class="section-intro" data-edit="{page}/page/intro">')
    html = rep(html, '<p class="legal-updated">Last updated: <span>' if date_key == "updated" else '<p class="legal-updated">Last reviewed: <span>',
               f'<p class="legal-updated">Last {date_key}: <span data-edit="{page}/page/{date_key}">')
    html = html.replace("<span>Bright Haven Cleaning</span>", '<span data-mirror="site/business/name">Bright Haven Cleaning</span>')
    html = re.sub(r'<a href="tel:\+15550100155"><span>\(555\) 010-0155</span></a>',
                  '<a href="tel:+15550100155" data-edit-tel="site/contact/phone"><span data-mirror="site/contact/phone">(555) 010-0155</span></a>', html)
    html = html.replace('<a href="mailto:hello@brighthaven.example"><span>hello@brighthaven.example</span></a>',
                        '<a href="mailto:hello@brighthaven.example" data-edit-mailto="site/contact/email"><span data-mirror="site/contact/email">hello@brighthaven.example</span></a>')
    html = html.replace("<span>Houston, TX &amp; surrounding areas</span>", '<span data-mirror="site/contact/area">Houston, TX &amp; surrounding areas</span>')
    left = re.findall(r"<span>(Bright Haven|\(555\)|hello@|Houston)", html)
    if left:
        sys.exit(f"{page}: business details left unmarked: {left}")
    return html


def home(html):
    H = "home/hero"
    html = rep(html, '<div class="hero-slides" aria-hidden="true">', f'<div class="hero-slides" aria-hidden="true" data-edit-list="{H}/slides">')
    for n in range(1, 5):
        html = rep(html, rf'<picture class="hero-slide( is-active)?">(\s*(?:<source[^>]*>\s*)+)<img src="images/hero/hero-{n}\.jpg"',
                   rf'<picture class="hero-slide\1" data-edit-item="h{n}">\2<img data-edit-image="{H}/slides/h{n}/image" src="images/hero/hero-{n}.jpg"', regex=True)
    html = rep(html, '<p class="eyebrow eyebrow-center">Welcome', f'<p class="eyebrow eyebrow-center" data-edit="{H}/eyebrow">Welcome')
    html = rep(html, 'Professional Cleaning <span class="text-gradient">You Can Count On</span>',
               f'<span data-edit="{H}/heading">Professional Cleaning</span> <span class="text-gradient" data-edit="{H}/headingAccent">You Can Count On</span>')
    html = rep(html, '<p class="hero-text">', f'<p class="hero-text" data-edit="{H}/text">')
    html = rep(html, "<span>Book a Cleaning</span>", f'<span data-edit="{H}/primaryButton">Book a Cleaning</span>')
    html = rep(html, "<span>Our Services</span>", f'<span data-edit="{H}/secondaryButton">Our Services</span>')
    html = rep(html, '<a class="button" href="#contact" data-quote-link>', f'<a class="button" href="#contact" data-quote-link data-edit-href="{H}/primaryTarget">')
    html = rep(html, '<a class="button button-ghost" href="#services">', f'<a class="button button-ghost" href="#services" data-edit-href="{H}/secondaryTarget">')
    html = rep(html, '<ul class="hero-trust">', f'<ul class="hero-trust" data-edit-list="{H}/trust">')
    for n, words in [(1, "Insured &amp; background-checked"), (2, "Trusted by hundreds of local families")]:
        html = rep(html, rf'<li class="hero-trust-item">(\s*<svg.*?</svg>)\s*{re.escape(words)}\s*</li>',
                   rf'<li class="hero-trust-item" data-edit-item="t{n}">\1\n                            <span data-edit="{H}/trust/t{n}/text">{words}</span>\n                        </li>', regex=True)

    # Services: a tab, a card and a contact-form topic per service, linked by id
    S = "home/services"
    html = rep(html, '<p class="services-eyebrow">', f'<p class="services-eyebrow" data-edit="{S}/eyebrow">')
    html = rep(html, '<h2 class="services-title" id="services-title">', f'<h2 class="services-title" id="services-title" data-edit="{S}/heading">')
    html = rep(html, '<a class="line-link" href="#contact" data-quote-link>', f'<a class="line-link" href="#contact" data-quote-link data-edit="{S}/quoteLink" data-edit-href="{S}/quoteTarget">')
    html = rep(html, "data-services-tablist hidden>", f'data-services-tablist hidden data-edit-list="{S}/items">')
    html = rep(html, '<div class="services-panels">', f'<div class="services-panels" data-edit-list="{S}/items">')
    html = rep(html, '<div class="contact-topic-services">', f'<div class="contact-topic-services" data-edit-list="{S}/items">')
    for sid in ["standard", "deep", "move", "construction", "office"]:
        item = f"{S}/items/{sid}"
        html = rep(html, rf'(<button class="services-tab[^"]*" type="button" role="tab" id="services-tab-{sid}"[^>]*)>(\s*<span class="services-tab-number" aria-hidden="true"></span>\s*)<span class="services-tab-name">',
                   rf'\1 data-edit-item="{sid}">\2<span class="services-tab-name" data-edit="{item}/name">', regex=True)
        before, panel, after = block(html, f'<div class="services-panel" id="services-panel-{sid}"', "</a>")
        panel = rep(panel, f'<div class="services-panel" id="services-panel-{sid}"', f'<div class="services-panel" id="services-panel-{sid}" data-edit-item="{sid}"')
        panel = rep(panel, "<img ", f'<img data-edit-image="{item}/image" ')
        panel = rep(panel, '<span class="services-panel-tag" aria-hidden="true">', f'<span class="services-panel-tag" aria-hidden="true" data-edit="{item}/tag">')
        panel = rep(panel, '<h3 class="services-panel-title">', f'<h3 class="services-panel-title" data-edit="{item}/title">')
        panel = rep(panel, '<p class="services-panel-text">', f'<p class="services-panel-text" data-edit="{item}/text">')
        chips = re.search(r'(<ul class="services-panel-chips"[^>]*>)(.*?)</ul>', panel)
        words = re.findall(r"<li>(.*?)</li>", chips.group(2))
        if len(words) != 4:
            sys.exit(f"{sid}: expected 4 chips")
        new_chips = "".join(f'<li data-edit="{item}/chip{i}">{w}</li>' for i, w in enumerate(words, 1))
        new_chips += f'<li data-edit="{item}/chip5"></li><li data-edit="{item}/chip6"></li>'
        panel = panel.replace(chips.group(0), chips.group(1) + new_chips + "</ul>")
        panel = rep(panel, '<a class="line-link services-panel-link" href="#contact">', f'<a class="line-link services-panel-link" href="#contact" data-edit="{item}/link">')
        html = before + panel + after
        html = rep(html, rf'<div class="contact-topic"><input id="contact-topic-{sid}" type="radio" name="topic" value="([^"]*)"><label for="contact-topic-{sid}">',
                   rf'<div class="contact-topic" data-edit-item="{sid}"><input id="contact-topic-{sid}" type="radio" name="topic" value="\1" data-edit-attr="value:{item}/name"><label for="contact-topic-{sid}" data-mirror="{item}/name">', regex=True)

    # Before & after gallery
    G = "home/gallery"
    html = rep(html, '<section class="section has-divider has-divider-bottom gallery" id="results"', f'<section class="section has-divider has-divider-bottom gallery" id="results" data-edit-section="{G}"')
    html = rep(html, '<p class="eyebrow">Before &amp; After</p>', f'<p class="eyebrow" data-edit="{G}/eyebrow">Before &amp; After</p>')
    html = rep(html, 'See the <span class="text-gradient">Bright Haven</span> Difference',
               f'<span data-edit="{G}/heading">See the</span> <span class="text-gradient" data-edit="{G}/headingAccent">Bright Haven</span> <span data-edit="{G}/headingEnd">Difference</span>')
    html = rep(html, '<p class="section-intro">Real rooms', f'<p class="section-intro" data-edit="{G}/text">Real rooms')
    html = rep(html, r'<a class="button gallery-cta"([^>]*)>(\s*)<span>', rf'<a class="button gallery-cta" data-edit-href="{G}/buttonTarget"\1>\2<span data-edit="{G}/button">', regex=True)
    for key, value in [("filterAll", "all"), ("filterKitchens", "kitchens"), ("filterBathrooms", "bathrooms"), ("filterLiving", "living")]:
        html = rep(html, rf'(data-filter="{value}" aria-pressed="(?:true|false)">)<span>', rf'\1<span data-edit="{G}/{key}">', regex=True)
    html = rep(html, "<span>Drag the divider to compare</span>", f'<span data-edit="{G}/hint">Drag the divider to compare</span>')
    # One list per filter category, up to 3 pairs each (Miguelle, 2026-12-16). Each list's
    # wrapper is display: contents, so the pairs still sit directly in the viewer's layout.
    for gid, category in [("kitchen", "kitchens"), ("bathroom", "bathrooms"), ("living", "living")]:
        item = f"{G}/{category}/{gid}"
        start = html.index(f'data-category="{category}">')
        start = html.rindex("<figure", 0, start)
        end = html.index("</figure>", start) + len("</figure>")
        html = html[:start] + f'<div class="gallery-group" data-edit-list="{G}/{category}">\n                        ' + html[start:end] + "\n                        </div>" + html[end:]
        before, fig, after = block(html, f'data-category="{category}">', "</figure>")
        fig = rep(fig, f'data-category="{category}">', f'data-category="{category}" data-edit-item="{gid}">')
        fig = rep(fig, r'<img src="images/gallery/([a-z-]+)-after\.jpg"', rf'<img data-edit-image="{item}/after" src="images/gallery/\1-after.jpg"', regex=True)
        fig = rep(fig, r'<img src="images/gallery/([a-z-]+)-before\.jpg"', rf'<img data-edit-image="{item}/before" src="images/gallery/\1-before.jpg"', regex=True)
        fig = rep(fig, '<span class="ba-category">', f'<span class="ba-category" data-edit="{item}/category">')
        fig = rep(fig, '<h3 class="ba-title"', f'<h3 class="ba-title" data-edit="{item}/title"')
        fig = rep(fig, '<p class="ba-text">', f'<p class="ba-text" data-edit="{item}/text">')
        html = before + fig + after

    # Sample review (inside the gallery; can be switched off on its own)
    R = "home/review"
    html = rep(html, '<div class="gallery-review">', f'<div class="gallery-review" data-edit-section="{R}">')
    html = rep(html, '<span class="review-avatar">JM</span>', f'<span class="review-avatar" data-edit="{R}/initials1">JM</span>')
    html = rep(html, '<span class="review-avatar">DR</span>', f'<span class="review-avatar" data-edit="{R}/initials2">DR</span>')
    html = rep(html, r"<p>&ldquo;(I couldn.*?)&rdquo;</p>", rf'<p>&ldquo;<span data-edit="{R}/quote">\1</span>&rdquo;</p>', regex=True)
    html = rep(html, "<figcaption><strong>Jessica M.</strong> &middot; Homeowner</figcaption>",
               f'<figcaption><strong data-edit="{R}/name">Jessica M.</strong> &middot; <span data-edit="{R}/role">Homeowner</span></figcaption>')

    # About
    A = "home/about"
    C = "home/aboutCards"
    html = rep(html, '<img src="images/about/about-cleaner.jpg"', f'<img data-edit-image="{A}/image" src="images/about/about-cleaner.jpg"')
    html = rep(html, '<div class="about-notice" aria-hidden="true">', f'<div class="about-notice" aria-hidden="true" data-edit-section="{C}">')
    html = rep(html, '<span class="about-notice-text"><strong>Cleaning complete</strong> Photos sent to you &middot; 11:42 am</span>',
               f'<span class="about-notice-text"><strong data-edit="{C}/noticeTitle">Cleaning complete</strong> <span data-edit="{C}/noticeText">Photos sent to you &middot; 11:42 am</span></span>')
    html = rep(html, '<div class="about-visit" aria-hidden="true">', f'<div class="about-visit" aria-hidden="true" data-edit-section="{C}">')
    html = rep(html, "<span>Visit #1052</span>", f'<span data-edit="{C}/visitLabel">Visit #1052</span>')
    html = rep(html, '<span class="about-visit-tag">', f'<span class="about-visit-tag" data-edit="{C}/visitTime">')
    html = rep(html, '<div class="about-visit-title">', f'<div class="about-visit-title" data-edit="{C}/visitHome">')
    for n, room in enumerate(["Kitchen", "Bathrooms (2)", "Living areas", "Inside the oven"], 1):
        html = rep(html, f"<li><span>{room}</span>", f'<li><span data-edit="{C}/room{n}">{room}</span>')
    html = rep(html, "<span>Your team</span>", f'<span data-edit="{C}/teamLabel">Your team</span>')
    html = rep(html, "<strong>Ana &amp; Luis</strong>", f'<strong data-edit="{C}/teamNames">Ana &amp; Luis</strong>')
    html = rep(html, '<p class="about-visit-bar">', f'<p class="about-visit-bar" data-edit="{C}/visitBar">')
    html = rep(html, '<p class="about-eyebrow">', f'<p class="about-eyebrow" data-edit="{A}/eyebrow">')
    html = rep(html, '<span class="about-title-strong">We clean it.</span>', f'<span class="about-title-strong" data-edit="{A}/line1">We clean it.</span>')
    html = rep(html, '<span class="about-title-strong">You get your</span>', f'<span class="about-title-strong" data-edit="{A}/line2">You get your</span>')
    html = rep(html, '<span class="about-title-light">', f'<span class="about-title-light" data-edit="{A}/line3">')
    html = rep(html, '<p class="about-text">', f'<p class="about-text" data-edit="{A}/text">')
    html = rep(html, '<ul class="about-checks">', f'<ul class="about-checks" data-edit-list="{A}/checks">')
    before, checks, after = block(html, f'data-edit-list="{A}/checks">', "</ul>")
    for n in range(1, 5):
        checks = rep_first(checks, "<li>", f'<li data-edit-item="c{n}" data-edit="{A}/checks/c{n}/text">')
    html = before + checks + after
    html = rep(html, r'<a class="button about-cta"([^>]*)>(\s*)<span>', rf'<a class="button about-cta" data-edit-href="{A}/buttonTarget"\1>\2<span data-edit="{A}/button">', regex=True)

    # Contact
    K = "home/contact"
    html = rep(html, '<p class="eyebrow">Contact Us</p>', f'<p class="eyebrow" data-edit="{K}/eyebrow">Contact Us</p>')
    html = rep(html, 'Let&rsquo;s Get Your Space <span class="text-gradient">Sparkling</span>',
               f'<span data-edit="{K}/heading">Let&rsquo;s Get Your Space</span> <span class="text-gradient" data-edit="{K}/headingAccent">Sparkling</span>')
    html = rep(html, '<p class="section-intro">Have a question', f'<p class="section-intro" data-edit="{K}/text">Have a question')
    html = rep(html, '<a class="contact-method" href="tel:+15550100155">', '<a class="contact-method" href="tel:+15550100155" data-edit-tel="site/contact/phone">')
    html = rep(html, '<a class="contact-method" href="sms:+15550100155">', '<a class="contact-method" href="sms:+15550100155" data-edit-sms="site/contact/phone">')
    html = rep(html, '<a class="contact-method" href="mailto:hello@brighthaven.example">', '<a class="contact-method" href="mailto:hello@brighthaven.example" data-edit-mailto="site/contact/email">')
    html = rep(html, '<span class="contact-method-label">Call us</span> (555) 010-0155',
               f'<span class="contact-method-label" data-edit="{K}/callLabel">Call us</span> <span data-edit="site/contact/phone">(555) 010-0155</span>')
    html = rep(html, '<span class="contact-method-label">Text us</span> (555) 010-0155',
               f'<span class="contact-method-label" data-edit="{K}/textLabel">Text us</span> <span data-mirror="site/contact/phone">(555) 010-0155</span>')
    html = rep(html, '<span class="contact-method-label">Email us</span> hello@brighthaven.example',
               f'<span class="contact-method-label" data-edit="{K}/emailLabel">Email us</span> <span data-edit="site/contact/email">hello@brighthaven.example</span>')
    html = rep(html, '<span class="contact-method-label">Hours</span> Mon &ndash; Sat: 8:00 am &ndash; 6:00 pm',
               f'<span class="contact-method-label" data-edit="{K}/hoursLabel">Hours</span> <span data-edit="site/contact/hours">Mon &ndash; Sat: 8:00 am &ndash; 6:00 pm</span>')

    M = "home/map"
    html = rep(html, '<div class="contact-map" id="service-areas"', f'<div class="contact-map" id="service-areas" data-edit-section="{M}" data-edit-map-embed="{M}/place"')
    html = rep(html, "<span>Serving Houston &amp; surrounding cities</span>", f'<span data-edit="{M}/label">Serving Houston &amp; surrounding cities</span>')

    F = "home/form"
    html = rep(html, '<span class="contact-when-question">Send Us a Message</span><span class="contact-when-quote">Request a Free Quote</span>',
               f'<span class="contact-when-question" data-edit="{F}/titleQuestion">Send Us a Message</span><span class="contact-when-quote" data-edit="{F}/titleQuote">Request a Free Quote</span>')
    html = rep(html, '<legend class="form-label">What can we help with?</legend>', f'<legend class="form-label" data-edit="{F}/topicsLabel">What can we help with?</legend>')
    html = rep(html, 'value="General Question" checked><label for="contact-topic-general">',
               f'value="General Question" checked data-edit-attr="value:{F}/generalTopic"><label for="contact-topic-general" data-edit="{F}/generalTopic">')
    for field, key, error in [("name", "name", "nameError"), ("phone", "phone", "phoneError"), ("email", "email", "emailError"), ("zip", "zip", "zipError")]:
        html = rep(html, f'<label class="form-label" for="contact-{field}">', f'<label class="form-label" for="contact-{field}" data-edit="{F}/{key}Label">')
        html = rep(html, rf'(<input class="form-input" id="contact-{field}"[^>]*) data-error=', rf'\1 data-edit-attr="data-error:{F}/{error}" data-error=', regex=True)
    html = rep(html, '<legend class="form-label contact-quote-title">', f'<legend class="form-label contact-quote-title" data-edit="{F}/quoteLabel">')
    html = rep(html, '<label class="form-label" for="contact-size">', f'<label class="form-label" for="contact-size" data-edit="{F}/sizeLabel">')
    html = rep(html, '<select class="form-input form-select" id="contact-size" name="size" required data-error=',
               f'<select class="form-input form-select" id="contact-size" name="size" required data-edit-attr="data-error:{F}/sizeError" data-error=')
    html = rep(html, '<option value="">Choose a size</option>', f'<option value="" data-edit="{F}/sizeChoose">Choose a size</option>')
    before, sizes, after = block(html, f'data-edit="{F}/sizeChoose">', "</select>")
    for n in range(1, 5):
        sizes = rep_first(sizes, "<option>", f'<option data-edit="{F}/size{n}">')
    html = before + sizes + after
    html = rep(html, '<label class="form-label" for="contact-date">Preferred date <span class="form-optional">(optional)</span></label>',
               f'<label class="form-label" for="contact-date"><span data-edit="{F}/dateLabel">Preferred date</span> <span class="form-optional" data-edit="{F}/optional">(optional)</span></label>')
    html = rep(html, '<label class="form-label" for="contact-frequency">', f'<label class="form-label" for="contact-frequency" data-edit="{F}/frequencyLabel">')
    before, often, after = block(html, 'id="contact-frequency"', "</select>")
    for n in range(1, 5):
        often = rep_first(often, "<option>", f'<option data-edit="{F}/often{n}">')
    html = before + often + after
    html = rep(html, '<span class="contact-when-question">Your question</span><span class="contact-when-quote">Anything else we should know? <span class="form-optional">(optional)</span></span>',
               f'<span class="contact-when-question" data-edit="{F}/messageQuestion">Your question</span><span class="contact-when-quote"><span data-edit="{F}/messageQuote">Anything else we should know?</span> <span class="form-optional" data-mirror="{F}/optional">(optional)</span></span>')
    html = rep(html, 'name="message" rows="4" required data-error=', f'name="message" rows="4" required data-edit-attr="data-error:{F}/messageError" data-error=')
    html = rep(html, '<span class="contact-when-question">Send My Question</span><span class="contact-when-quote">Get My Free Quote</span>',
               f'<span class="contact-when-question" data-edit="{F}/buttonQuestion">Send My Question</span><span class="contact-when-quote" data-edit="{F}/buttonQuote">Get My Free Quote</span>')
    html = rep(html, '<span class="contact-when-question">Message sent!</span><span class="contact-when-quote">Quote request sent!</span>',
               f'<span class="contact-when-question" data-edit="{F}/successQuestion">Message sent!</span><span class="contact-when-quote" data-edit="{F}/successQuote">Quote request sent!</span>')
    html = rep(html, "<p>Thanks for reaching out.", f'<p data-edit="{F}/successText">Thanks for reaching out.')
    return html


def main():
    if DST.exists():
        shutil.rmtree(DST)
    shutil.copytree(SRC, DST, ignore=shutil.ignore_patterns("documentation", ".DS_Store"))

    page = DST / "index.html"
    page.write_text(home(shared(page.read_text(encoding="utf-8"), "home")), encoding="utf-8")
    for folder, key, date_key in [("privacy-policy", "privacy", "updated"), ("accessibility", "accessibility", "reviewed")]:
        path = DST / folder / "index.html"
        path.write_text(legal(shared(path.read_text(encoding="utf-8"), key), key, date_key), encoding="utf-8")

    css = DST / "css" / "styles.css"
    text = css.read_text(encoding="utf-8")
    text = rep(text, 'background-image: url("../images/decor/shadow-curves-brand.svg");',
               '/* Studio swaps in a copy recolored to the customer\'s brand color (data-studio-textures in index.html) */\n'
               '    background-image: var(--texture-curves, url("../images/decor/shadow-curves-brand.svg"));')
    text += ("\n/* ---------- Studio (added by tools/mark-brighthaven.py) ---------- */\n"
             "/* Each service has room for 6 included items, and the photo tag is optional: empty ones don't show */\n"
             ".services-panel-chips li:empty,\n.services-panel-tag:empty {\n    display: none;\n}\n\n"
             "/* Each gallery category is its own list; the wrapper doesn't change the layout */\n"
             ".gallery-group {\n    display: contents;\n}\n\n"
             "/* All trust points removed: no empty row */\n"
             ".hero-trust:not(:has(li)) {\n    display: none;\n}\n")
    css.write_text(text, encoding="utf-8")

    css = DST / "css" / "global.css"
    css.write_text(css.read_text(encoding="utf-8") + (
        "\n/* ---------- Studio (added by tools/mark-brighthaven.py) ---------- */\n"
        "/* The customer's own logo picture, in place of the drawn mark (header and footer) */\n"
        ".logo-image {\n    width: auto;\n    height: 2.75rem;\n    max-width: 11rem;\n    object-fit: contain;\n}\n\n"
        "/* Name or tagline left empty (a logo picture that already shows the name): nothing shows */\n"
        ".logo-text > :empty {\n    display: none;\n}\n\n"
        "/* The footer, phone bar and other dark areas follow the customer's Dark color\n"
        "   (site/brand/navy) instead of a fixed near-black. Its hue and strength are kept;\n"
        "   its lightness is capped well below white text's limit, so a light pick still\n"
        "   gives a dark footer (white text stays over 10:1, light and dark mode alike).\n"
        "   Older browsers keep the original #0b1426. */\n"
        "@supports (color: oklch(from red l c h)) {\n"
        "    :root {\n"
        "        --color-dark: oklch(from var(--color-navy) calc(min(l, 0.31) * 0.72) min(c, 0.14) h);\n"
        "    }\n\n"
        "    /* Dark mode takes its tint from the Dark color too (it was always navy). Each\n"
        "       lightness is the template's own, so contrast is unchanged; only the hue and a\n"
        "       little color follow the customer's pick. With the default navy it's the same. */\n"
        "    :root[data-theme=\"dark\"] {\n"
        "        --color-bg: oklch(from var(--color-navy) 0.187 min(calc(c * 0.35), 0.05) h);\n"
        "        --color-surface: oklch(from var(--color-navy) 0.211 min(calc(c * 0.42), 0.06) h);\n"
        "        --color-text: oklch(from var(--color-navy) 0.894 min(calc(c * 0.18), 0.025) h);\n"
        "        --color-text-muted: oklch(from var(--color-navy) 0.769 min(calc(c * 0.29), 0.04) h);\n"
        "        --color-text-soft: oklch(from var(--color-navy) 0.686 min(calc(c * 0.31), 0.04) h);\n"
        "        --color-input-border: oklch(from var(--color-navy) 0.579 min(calc(c * 0.33), 0.045) h);\n"
        "    }\n"
        "}\n\n"
        "/* Dark mode switched off by the customer (site/brand/darkMode): no switch, light only */\n"
        ":root[data-dark-mode=\"off\"] [data-theme-toggle] {\n"
        "    display: none;\n"
        "}\n"), encoding="utf-8")

    # Light only: drop a saved dark choice before the page draws (published site),
    # and at once if the setting changes while the editor's preview is open.
    init = DST / "javascript" / "theme-init.js"
    init.write_text(init.read_text(encoding="utf-8") + (
        "\n// Studio (added by tools/mark-brighthaven.py): dark mode switched off = light only.\n"
        "(function () {\n"
        "    const root = document.documentElement;\n"
        "    const lightOnly = function () {\n"
        "        if (root.getAttribute(\"data-dark-mode\") === \"off\" && root.hasAttribute(\"data-theme\")) root.removeAttribute(\"data-theme\");\n"
        "    };\n"
        "    lightOnly();\n"
        "    new MutationObserver(lightOnly).observe(root, { attributes: true, attributeFilter: [\"data-dark-mode\", \"data-theme\"] });\n"
        "})();\n"), encoding="utf-8")
    print("Marked", DST)


main()
