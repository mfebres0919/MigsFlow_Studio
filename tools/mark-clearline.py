#!/usr/bin/env python3
"""Copies the Clearline template into Studio and adds the Studio markers.

Run it after changing the template in Studio_Templates, then regenerate the
sample content (2026-12-20):

    python3 tools/mark-clearline.py
    python3 tools/sample-content-from-html.py cleaning-clearline
    npm test

Every replacement says how many times its text must appear; if the page has
changed and a text is not found exactly, the script stops before writing.
At the end it checks that every phone number, email address, business name
and service area on the pages sits inside a marked element.
"""
import re, shutil, sys
from html.parser import HTMLParser
from pathlib import Path

SRC = Path("/Users/miguellefebres/Documents/Documents - Miguelle’s MacBook Pro/Studio_Templates/cleaning/cleaning-clearline")
DST = Path(__file__).resolve().parent.parent / "public/site-templates/cleaning-clearline"

PHONE = "(555) 010-0177"
TEL = "+15550100177"
EMAIL = "hello@clearline.example"

# The service icons a customer can pick from (one per sample service).
ICONS = {
    "building": '<path d="M5 21V4h9v17M14 9h5v12M3 21h18M8 8h3M8 12h3M8 16h3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    "house": '<path d="M3.5 11 12 4l8.5 7M6 9.5V20h12V9.5M10 20v-5h4v5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    "spray": '<path d="M9 8h4l1 3v9a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1v-6l2-3V8ZM9 8V5h5M14 5l3-1.5M17 7.5h3M17 4.5l2-1" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    "box": '<path d="M3.5 8 12 4l8.5 4v9L12 21l-8.5-4V8ZM3.5 8 12 12l8.5-4M12 12v9" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
}
# Sample services: entry id, icon, card title id, contact tab id
SERVICES = [("s1", "building", "office-cleaning", "office"), ("s2", "house", "home-cleaning", "home"),
            ("s3", "spray", "deep-cleaning", "deep"), ("s4", "box", "move-out-cleaning", "move")]
HOURS = [("r1", "Mon &ndash; Fri", "8:00 am &ndash; 6:00 pm", "open"), ("r2", "Saturday", "9:00 am &ndash; 2:00 pm", "open"), ("r3", "Sunday", "Closed", "closed")]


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
    if text.count(start_marker) != 1:
        sys.exit(f"Expected 1 of {start_marker!r}")
    start = text.index(start_marker)
    end = text.index(end_marker, start) + len(end_marker)
    return text[:start], text[start:end], text[end:]


def all_icons(indent=""):
    return "".join(f'<svg viewBox="0 0 24 24" fill="none" aria-hidden="true" data-icon-name="{name}">{path}</svg>' for name, path in ICONS.items())


def shared(html, page):
    """Head, top bar, header and footer: the same on every page."""
    up = "" if page == "home" else "../"
    base = f' data-href-base="{up}"' if up else ""
    html = rep(html, '<html lang="en">', '<html lang="en" data-studio-colors="--color-accent:site/brand/accent">')
    html = rep(html, "<title>", f'<title data-edit="{page}/seo/title">')
    html = rep(html, '<meta name="description" content=', f'<meta name="description" data-edit-content="{page}/seo/description" content=')
    html = rep(html, "</head>", '    <!-- MigsFlow Studio: fills in the customer\'s content inside the editor; does nothing on its own -->\n    <script src="/studio-bridge.js" defer></script>\n</head>')

    # Top bar (can be switched off)
    html = rep(html, '<aside class="top-bar" aria-label="Contact details">', '<aside class="top-bar" aria-label="Contact details" data-edit-section="home/topBar">')

    # Phone, text and email links everywhere: their addresses follow Site settings.
    html = re.sub(rf'<a ((?:class="[^"]*" )?)href="tel:\{TEL}">', rf'<a \1href="tel:{TEL}" data-edit-tel="site/contact/phone">', html)
    html = re.sub(rf'<a ((?:class="[^"]*" )?)href="sms:\{TEL}">', rf'<a \1href="sms:{TEL}" data-edit-sms="site/contact/phone">', html)
    html = re.sub(rf'<a ((?:class="[^"]*" )?)href="mailto:{EMAIL}">', rf'<a \1href="mailto:{EMAIL}" data-edit-mailto="site/contact/email">', html)
    html = html.replace(f"<span>{PHONE}</span>", f'<span data-mirror="site/contact/phone">{PHONE}</span>')
    html = html.replace(f"<span>{EMAIL}</span>", f'<span data-mirror="site/contact/email">{EMAIL}</span>')
    html = rep(html, f'data-edit-tel="site/contact/phone">{PHONE}</a>', f'data-edit-tel="site/contact/phone" data-mirror="site/contact/phone">{PHONE}</a>')
    html = rep(html, f'data-edit-mailto="site/contact/email">{EMAIL}</a>', f'data-edit-mailto="site/contact/email" data-mirror="site/contact/email">{EMAIL}</a>')

    # Social links (top bar, phone menu, footer): an empty one is hidden with its <li>.
    for name, key in [("Facebook", "facebook"), ("Instagram", "instagram"), ("TikTok", "tiktok")]:
        html = rep(html, rf'(<a class="(?:top-bar|site-nav|site-footer)__social-link" href="[^"]*")>(<span class="visually-hidden">{name}</span>)',
                   rf'\1 data-edit-href="site/social/{key}">\2', count=3, regex=True)

    # Logo: the name (header: click to edit; footer: follows), and an optional logo picture
    # that replaces the drawn house mark.
    html = rep(html, "<span>Clearline</span>", "@@LOGO@@", 2)
    html = rep_first(html, "@@LOGO@@", '<span data-edit="site/business/logoName">Clearline</span>' if page == "home" else '<span data-mirror="site/business/logoName">Clearline</span>')
    html = rep_first(html, "@@LOGO@@", '<span data-mirror="site/business/logoName">Clearline</span>')
    html = rep(html, r'(\s*)<span class="logo__mark" aria-hidden="true">',
               r'\1<img class="logo__image" data-edit-image="site/business/logo" data-edit-show="site/business/logo" alt="" width="176" height="48" decoding="async" hidden>\1<span class="logo__mark" aria-hidden="true" data-edit-hide="site/business/logo">', count=2, regex=True)

    # Menu links are fixed; the Gallery links hide with the gallery (menu and footer).
    html = rep(html, f'<li><a class="site-nav__link" href="{up}#gallery">', f'<li data-edit-section="home/gallery"><a class="site-nav__link" href="{up}#gallery">')
    html = rep(html, f'<li><a href="{up}#gallery">Gallery</a></li>', f'<li data-edit-section="home/gallery"><a href="{up}#gallery">Gallery</a></li>')
    # The header button: its words, and which part of the home page it goes to.
    html = rep(html, f'<a class="btn btn--dark btn--small site-header__cta" href="{up}#contact"><span>Book a Cleaning</span></a>',
               f'<a class="btn btn--dark btn--small site-header__cta" href="{up}#contact" data-edit-href="site/menu/buttonTarget"{base}><span data-edit="site/menu/button">Book a Cleaning</span></a>')

    # Footer
    html = rep(html, '<p class="site-footer__text">', '<p class="site-footer__text" data-edit="site/footer/text">')
    before, services, after = block(html, '<ul class="site-footer__list site-footer__list--plain">', "</ul>")
    services = rep(services, '<ul class="site-footer__list site-footer__list--plain">', '<ul class="site-footer__list site-footer__list--plain" data-edit-list="home/services/items">')
    for sid, *_ in SERVICES:
        services = rep_first(services, "<li>", f'<li data-edit-item="{sid}" data-mirror="home/services/items/{sid}/title">')
    html = before + services + after
    html = rep(html, f'<li><a href="sms:{TEL}" data-edit-sms="site/contact/phone">Text us</a></li>',
               f'<li><a href="sms:{TEL}" data-edit-sms="site/contact/phone" data-mirror="home/contact/textLabel">Text us</a></li>')
    # Footer hours follow the hours list in the contact card (Site settings), one row per line.
    rows = "".join(f'<span class="site-footer__hours-row" data-edit-item="{rid}"><span data-mirror="site/contact/hours/{rid}/days">{days}</span> <span data-mirror="site/contact/hours/{rid}/time">{time}</span></span>'
                   for rid, days, time, _ in HOURS)
    html = rep(html, '<li class="site-footer__hours">Mon &ndash; Fri 8 am &ndash; 6 pm<br>Sat 9 am &ndash; 2 pm</li>',
               f'<li class="site-footer__hours" data-edit-list="site/contact/hours">{rows}</li>')
    html = rep(html, '<li class="site-footer__area">Serving the Houston area</li>',
               '<li class="site-footer__area">Serving <span data-edit="site/contact/area">the Houston area</span></li>' if page == "home"
               else '<li class="site-footer__area">Serving <span data-mirror="site/contact/area">the Houston area</span></li>')
    html = rep(html, "</span> Clearline Cleaning. All rights reserved.", '</span> <span data-mirror="site/business/name">Clearline Cleaning</span>. All rights reserved.')
    return html


def legal(html, page, date_key):
    word = "updated" if date_key == "updated" else "reviewed"
    html = rep(html, '<p class="page-hero__intro">', f'<p class="page-hero__intro" data-edit="{page}/page/intro">')
    html = rep(html, f'<p class="legal__updated">Last {word}: <span>', f'<p class="legal__updated">Last {word}: <span data-edit="{page}/page/{date_key}">')
    html = html.replace("<span>Clearline Cleaning</span>", '<span data-mirror="site/business/name">Clearline Cleaning</span>')
    html = html.replace("<span>Serving the Houston area</span>", '<span>Serving <span data-mirror="site/contact/area">the Houston area</span></span>')
    html = html.replace("<span>the Houston area</span>", '<span data-mirror="site/contact/area">the Houston area</span>')
    return html


def home(html):
    # ---------- Hero ----------
    H = "home/hero"
    before, hero, after = block(html, '<section class="hero"', "</section>")
    hero = rep(hero, "<strong>Offices &amp; homes</strong> <span>cleaned on your schedule</span>",
               f'<strong data-edit="{H}/pillBold">Offices &amp; homes</strong> <span data-edit="{H}/pillText">cleaned on your schedule</span>')
    hero = rep(hero, '<span class="hero__title-bold">', f'<span class="hero__title-bold" data-edit="{H}/headingBold">')
    hero = rep(hero, '<span class="hero__title-mark">', f'<span class="hero__title-mark" data-edit="{H}/headingMark">')
    hero = rep(hero, '<span class="hero__title-light">', f'<span class="hero__title-light" data-edit="{H}/headingLight">')
    hero = rep(hero, '<p class="hero__text">', f'<p class="hero__text" data-edit="{H}/text">')
    hero = rep(hero, '<a class="btn btn--dark" href="#contact"><span>Book a Cleaning</span></a>',
               f'<a class="btn btn--dark" href="#contact" data-edit-href="{H}/primaryTarget"><span data-edit="{H}/primaryButton">Book a Cleaning</span></a>')
    hero = rep(hero, '<a class="icon-link" href="#services">', f'<a class="icon-link" href="#services" data-edit-href="{H}/secondaryTarget">')
    hero = rep(hero, "<span>View Our Services</span>", f'<span data-edit="{H}/secondaryButton">View Our Services</span>')
    hero = rep(hero, '<ul class="hero__checks">', f'<ul class="hero__checks" data-edit-list="{H}/checks">')
    for n in range(1, 4):
        hero = rep_first(hero, '<li class="hero__check">', f'<li class="hero__check" data-edit-item="c{n}">')
        hero = rep(hero, rf'(data-edit-item="c{n}"><svg.*?</svg>)<span>', rf'\1<span data-edit="{H}/checks/c{n}/text">', regex=True)
    hero = rep(hero, '<img src="images/hero/clearline-cleaner.png"', f'<img data-edit-image="{H}/image" src="images/hero/clearline-cleaner.png"')
    B = "home/heroBadges"
    for n in (1, 2):
        hero = rep(hero, f'<div class="hero__badge hero__badge--{n}" aria-hidden="true">', f'<div class="hero__badge hero__badge--{n}" aria-hidden="true" data-edit-section="{B}">')
    hero = rep(hero, '<span class="hero__badge-text">Free quotes</span>', f'<span class="hero__badge-text" data-edit="{B}/badge1">Free quotes</span>')
    hero = rep(hero, '<span class="hero__badge-text">Supplies included</span>', f'<span class="hero__badge-text" data-edit="{B}/badge2">Supplies included</span>')
    html = before + hero + after

    # ---------- Services: a card here, a tab in the contact form and a line in the footer, linked by id ----------
    S = "home/services"
    html = rep(html, '<p class="services__eyebrow"><span>', f'<p class="services__eyebrow"><span data-edit="{S}/eyebrow">')
    html = rep(html, '<h2 class="services__title" id="services-title">', f'<h2 class="services__title" id="services-title" data-edit="{S}/heading">')
    html = rep(html, '<p class="services__intro">', f'<p class="services__intro" data-edit="{S}/text">')
    html = rep(html, '<ul class="services__track" id="services-track" role="list">', f'<ul class="services__track" id="services-track" role="list" data-edit-list="{S}/items">')
    for sid, icon, title_id, tab in SERVICES:
        item = f"{S}/items/{sid}"
        before, card, after = block(html, f'id="service-{title_id}"', "</li>")
        start = before.rindex('<li class="service-card" data-reveal>')
        card = before[start:] + card
        before = before[:start]
        card = rep(card, '<li class="service-card" data-reveal>', f'<li class="service-card" data-reveal data-edit-item="{sid}" data-icon="{icon}" data-edit-attr="data-icon:{item}/icon">')
        card = rep(card, "<img ", f'<img data-edit-image="{item}/image" ')
        card = rep(card, r'<span class="service-card__icon" aria-hidden="true"><svg.*?</svg></span>', f'<span class="service-card__icon" aria-hidden="true">{all_icons()}</span>', regex=True)
        card = rep(card, f'<h3 class="service-card__title" id="service-{title_id}">', f'<h3 class="service-card__title" id="service-{title_id}" data-edit="{item}/title">')
        card = rep(card, '<p class="service-card__text">', f'<p class="service-card__text" data-edit="{item}/text">')
        card = rep(card, "<span>Get in touch</span>", f'<span data-edit="{item}/link">Get in touch</span>')
        html = before + card + after
        # Its tab in the contact form: the label follows the card's title; the script sends that as the topic.
        html = rep(html, rf'<div class="contact-topic"><input id="contact-topic-{tab}" type="radio" name="topic" value="([^"]*)"><label for="contact-topic-{tab}"><svg.*?</svg><span>',
                   rf'<div class="contact-topic" data-edit-item="{sid}" data-icon="{icon}" data-edit-attr="data-icon:{item}/icon"><input id="contact-topic-{tab}" type="radio" name="topic" value="\1"><label for="contact-topic-{tab}">{all_icons()}<span data-mirror="{item}/title">', regex=True)
    html = rep(html, '<div class="contact-topic-services">', f'<div class="contact-topic-services" data-edit-list="{S}/items">')

    # ---------- About ----------
    A = "home/about"
    html = rep(html, '<img src="images/about/cleaning-crew.jpg"', f'<img data-edit-image="{A}/imageMain" src="images/about/cleaning-crew.jpg"')
    html = rep(html, '<img src="images/about/counter-wipe.jpg"', f'<img data-edit-image="{A}/imageSmall" src="images/about/counter-wipe.jpg"')
    html = rep(html, '<div class="about__tag" aria-hidden="true">', '<div class="about__tag" aria-hidden="true" data-edit-section="home/aboutTag">')
    html = rep(html, '<span class="about__tag-text">', '<span class="about__tag-text" data-edit="home/aboutTag/text">')
    html = rep(html, '<p class="about__eyebrow"><span>', f'<p class="about__eyebrow"><span data-edit="{A}/eyebrow">')
    html = rep(html, 'A cleaning crew you can <span class="about__title-mark">count on.</span>',
               f'<span data-edit="{A}/heading">A cleaning crew you can</span> <span class="about__title-mark" data-edit="{A}/headingAccent">count on.</span>')
    html = rep_first(html, '<p class="about__text">', f'<p class="about__text" data-edit="{A}/text1">')
    html = rep(html, '<p class="about__text">', f'<p class="about__text" data-edit="{A}/text2">')
    html = rep(html, '<ul class="about__trust" role="list">', f'<ul class="about__trust" role="list" data-edit-list="{A}/trust">')
    for n in range(1, 4):
        html = rep_first(html, '<li class="about__trust-item">', f'<li class="about__trust-item" data-edit-item="t{n}">')
        html = rep(html, rf'(data-edit-item="t{n}">\s*<span class="about__trust-icon".*?</span>\s*<span class="about__trust-text">)<strong>(.*?)</strong> <span>',
                   rf'\1<strong data-edit="{A}/trust/t{n}/title">\2</strong> <span data-edit="{A}/trust/t{n}/text">', regex=True)
    html = rep(html, '<a class="btn btn--dark" href="#contact"><span>Get a Free Quote</span></a>',
               f'<a class="btn btn--dark" href="#contact" data-edit-href="{A}/primaryTarget"><span data-edit="{A}/primaryButton">Get a Free Quote</span></a>')
    html = rep(html, '<a class="icon-link" href="#gallery">', f'<a class="icon-link" href="#gallery" data-edit-href="{A}/secondaryTarget">')
    html = rep(html, "<span>See Our Work</span>", f'<span data-edit="{A}/secondaryButton">See Our Work</span>')

    # ---------- Gallery ----------
    G = "home/gallery"
    html = rep(html, '<section class="gallery" id="gallery"', f'<section class="gallery" id="gallery" data-edit-section="{G}"')
    html = rep(html, '<p class="gallery__eyebrow"><span>', f'<p class="gallery__eyebrow"><span data-edit="{G}/eyebrow">')
    html = rep(html, '<h2 class="gallery__title" id="gallery-title">', f'<h2 class="gallery__title" id="gallery-title" data-edit="{G}/heading">')
    html = rep(html, '<p class="gallery__intro">', f'<p class="gallery__intro" data-edit="{G}/text">')
    html = rep(html, '<ul class="gallery__grid" role="list">', f'<ul class="gallery__grid" role="list" data-edit-list="{G}/photos">')
    # Each photo's shape is a choice (data-shape, styled in styles.css) instead of a class, so it can change.
    for n in range(1, 7):
        item = f"{G}/photos/g{n}"
        match = re.search(r'<li class="gallery__cell gallery__cell--(tall|wide|big)" data-reveal>(\s*)<a class="gallery__item" href="([^"]*)-large\.webp">', html)
        if not match:
            sys.exit(f"gallery photo {n} not found")
        html = html.replace(match.group(0),
                            f'<li class="gallery__cell" data-reveal data-edit-item="g{n}" data-shape="{match.group(1)}" data-edit-attr="data-shape:{item}/shape">'
                            f'{match.group(2)}<a class="gallery__item" href="{match.group(3)}-large.webp" data-thumb="{match.group(3)}.jpg">', 1)
        before, cell, after = block(html, f'data-edit-item="g{n}"', "</li>")
        cell = rep(cell, "<img ", f'<img data-edit-image="{item}/image" ')
        cell = rep(cell, '<span class="gallery__tag">', f'<span class="gallery__tag" data-edit="{item}/tag">')
        html = before + cell + after
    html = rep(html, "its class: gallery__cell--tall, --wide or --big.", "its data-shape: tall, wide or big (a choice in Studio).")
    if "gallery__cell--" in html:
        sys.exit("a gallery photo was left with its old shape class")
    html = rep(html, '<p class="gallery__cta-text">', f'<p class="gallery__cta-text" data-edit="{G}/ctaText">')
    html = rep(html, '<a class="btn btn--dark" href="#contact"><span>Book a Cleaning</span></a>',
               f'<a class="btn btn--dark" href="#contact" data-edit-href="{G}/buttonTarget"><span data-edit="{G}/button">Book a Cleaning</span></a>')

    # ---------- Contact ----------
    K = "home/contact"
    html = rep(html, 'Let&rsquo;s make it <span class="contact__title-mark">spotless.</span>',
               f'<span data-edit="{K}/heading">Let&rsquo;s make it</span> <span class="contact__title-mark" data-edit="{K}/headingAccent">spotless.</span>')
    html = rep(html, '<p class="contact__intro">', f'<p class="contact__intro" data-edit="{K}/text">')
    html = rep(html, '<span>Offices &amp; homes</span></p>', f'<span data-edit="{K}/pill">Offices &amp; homes</span></p>')
    html = rep(html, '<p class="contact-info__title">Talk to a <span>real person.</span></p>',
               f'<p class="contact-info__title"><span data-edit="{K}/cardTitle">Talk to a</span> <span data-edit="{K}/cardTitleAccent">real person.</span></p>')
    # Phone and email in the details card: click to type (they follow everywhere else)
    html = rep(html, f'<span class="visually-hidden">Call </span>{PHONE}</span>', f'<span class="visually-hidden">Call </span><span data-edit="site/contact/phone">{PHONE}</span></span>')
    before, info, after = block(html, '<ul class="contact-info__list">', "</ul>")
    info = rep(info, "<span>Text us</span>", f'<span data-edit="{K}/textLabel">Text us</span>')
    info = rep(info, f"<span>{EMAIL}</span>", f'<span data-edit="site/contact/email">{EMAIL}</span>')
    html = before + info + after
    # Opening hours: a list (Site settings), each row "days" + "time", and a closed day shown in the brand color
    html = rep(html, '<dl class="contact-info__hours">', '<dl class="contact-info__hours" data-edit-list="site/contact/hours">')
    for rid, days, time, state in HOURS:
        path = f"site/contact/hours/{rid}"
        old_class = ' class="contact-info__hours-closed"' if state == "closed" else ""
        html = rep(html, f"<div{old_class}><dt>{days}</dt><dd>{time}</dd></div>",
                   f'<div data-edit-item="{rid}" data-hours="{state}" data-edit-attr="data-hours:{path}/state"><dt data-edit="{path}/days">{days}</dt><dd data-edit="{path}/time">{time}</dd></div>')
    html = rep(html, "<p><strong>You&rsquo;ll hear from our team.</strong> <span>A real person reads every message.</span></p>",
               f'<p><strong data-edit="{K}/teamTitle">You&rsquo;ll hear from our team.</strong> <span data-edit="{K}/teamText">A real person reads every message.</span></p>')
    P = "home/contactPhoto"
    html = rep(html, '<figure class="contact-photo" data-reveal="right">', f'<figure class="contact-photo" data-reveal="right" data-edit-section="{P}">')
    html = rep(html, '<img src="images/contact/cleaner-at-door.jpg"', f'<img data-edit-image="{P}/image" src="images/contact/cleaner-at-door.jpg"')
    html = rep(html, '<figcaption class="contact-photo__tag"><span>Free quotes</span> <strong>No obligation</strong></figcaption>',
               f'<figcaption class="contact-photo__tag"><span data-edit="{P}/tagText">Free quotes</span> <strong data-edit="{P}/tagBold">No obligation</strong></figcaption>')

    # ---------- Contact form ----------
    F = "home/form"
    html = rep(html, '<legend class="form-label">What can we help with?</legend>', f'<legend class="form-label" data-edit="{F}/topicsLabel">What can we help with?</legend>')
    html = rep(html, r'(value="General Question" checked><label for="contact-topic-general"><svg.*?</svg>)<span>', rf'\1<span data-edit="{F}/generalTopic">', regex=True)
    html = rep(html, 'value="General Question" checked>', f'value="General Question" checked data-edit-attr="value:{F}/generalTopic">')
    required = '<span class="form-required" aria-hidden="true">*</span>'
    for field, key, words in [("name", "name", "Full name"), ("email", "email", "Email"), ("zip", "zip", "ZIP code of the place to clean"), ("size", "size", "Size of the space")]:
        html = rep(html, f'<label class="form-label" for="contact-{field}">{words} {required}</label>',
                   f'<label class="form-label" for="contact-{field}"><span data-edit="{F}/{key}Label">{words}</span> {required}</label>')
    html = rep(html, '<label class="form-label" for="contact-phone">Phone <span class="form-optional">(optional)</span></label>',
               f'<label class="form-label" for="contact-phone"><span data-edit="{F}/phoneLabel">Phone</span> <span class="form-optional" data-edit="{F}/optional">(optional)</span></label>')
    for field, error in [("name", "nameError"), ("email", "emailError"), ("zip", "zipError")]:
        html = rep(html, rf'(<input class="form-input" id="contact-{field}"[^>]*) data-error=', rf'\1 data-edit-attr="data-error:{F}/{error}" data-error=', regex=True)
    html = rep(html, '<select class="form-input form-select" id="contact-size" name="size" required data-error=',
               f'<select class="form-input form-select" id="contact-size" name="size" required data-edit-attr="data-error:{F}/sizeError" data-error=')
    html = rep(html, '<option value="">Choose a size</option>', f'<option value="" data-edit="{F}/sizeChoose">Choose a size</option>')
    before, sizes, after = block(html, f'data-edit="{F}/sizeChoose">', "</select>")
    for n in range(1, 5):
        sizes = rep_first(sizes, "<option>", f'<option data-edit="{F}/size{n}">')
    html = before + sizes + after
    html = rep(html, '<label class="form-label" for="contact-frequency">', f'<label class="form-label" for="contact-frequency" data-edit="{F}/frequencyLabel">')
    before, often, after = block(html, 'id="contact-frequency"', "</select>")
    for n in range(1, 5):
        often = rep_first(often, "<option>", f'<option data-edit="{F}/often{n}">')
    html = before + often + after
    html = rep(html, f'<span class="contact-when-question">Your question {required}</span><span class="contact-when-quote">Anything else we should know? <span class="form-optional">(optional)</span></span>',
               f'<span class="contact-when-question"><span data-edit="{F}/messageQuestion">Your question</span> {required}</span><span class="contact-when-quote"><span data-edit="{F}/messageQuote">Anything else we should know?</span> <span class="form-optional" data-mirror="{F}/optional">(optional)</span></span>')
    html = rep(html, 'name="message" rows="4" required data-error=', f'name="message" rows="4" required data-edit-attr="data-error:{F}/messageError" data-error=')
    html = rep(html, '<span class="contact-when-question">Send My Question</span><span class="contact-when-quote">Request My Quote</span>',
               f'<span class="contact-when-question" data-edit="{F}/buttonQuestion">Send My Question</span><span class="contact-when-quote" data-edit="{F}/buttonQuote">Request My Quote</span>')
    html = rep(html, "<span>We never share your details.</span>", f'<span data-edit="{F}/note">We never share your details.</span>')
    html = rep(html, '<span class="contact-when-question">Message sent!</span><span class="contact-when-quote">Quote request sent!</span>',
               f'<span class="contact-when-question" data-edit="{F}/successQuestion">Message sent!</span><span class="contact-when-quote" data-edit="{F}/successQuote">Quote request sent!</span>')
    html = rep(html, "<p>Thanks for reaching out.", f'<p data-edit="{F}/successText">Thanks for reaching out.')
    return html


class Checker(HTMLParser):
    """Finds sample business details that sit outside a marked element (they'd never change)."""
    WATCH = [PHONE, EMAIL, "Clearline Cleaning", "Houston"]
    VOID = {"img", "meta", "br", "source", "input", "link", "path", "rect", "circle", "polyline", "polygon", "line", "hr", "use"}

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack, self.problems = [], []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "a" and re.match(r"(tel|sms|mailto):", a.get("href", "")) and not any(k.startswith("data-edit-") for k in a):
            self.problems.append(f"unmarked link {a['href']}")
        if tag not in self.VOID:
            self.stack.append((tag, "data-edit" in a or "data-mirror" in a or "data-edit-content" in a))

    def handle_endtag(self, tag):
        while self.stack:
            if self.stack.pop()[0] == tag:
                break

    def handle_data(self, data):
        if any(word in data for word in self.WATCH):
            if not any(marked for _, marked in self.stack):
                self.problems.append(f"unmarked text {data.strip()[:60]!r}")


def main():
    if DST.exists():
        shutil.rmtree(DST)
    shutil.copytree(SRC, DST, ignore=shutil.ignore_patterns("documentation", ".DS_Store", "CLAUDE.md", ".git*"))

    pages = [("index.html", "home", None), ("privacy-policy/index.html", "privacy", "updated"), ("accessibility/index.html", "accessibility", "reviewed")]
    for file, key, date_key in pages:
        path = DST / file
        html = path.read_text(encoding="utf-8")
        html = shared(home(html), key) if key == "home" else legal(shared(html, key), key, date_key)
        checker = Checker()
        checker.feed(html)
        if checker.problems:
            sys.exit(f"{file}: " + "; ".join(checker.problems))
        path.write_text(html, encoding="utf-8")

    css = DST / "css" / "styles.css"
    text = css.read_text(encoding="utf-8")
    for shape in ("tall", "wide", "big"):
        text = rep(text, f".gallery__cell--{shape} {{", f'.gallery__cell[data-shape="{shape}"] {{')
    text = rep(text, ".contact-info__hours-closed dt,\n.contact-info__hours-closed dd {", '.contact-info__hours [data-hours="closed"] dt,\n.contact-info__hours [data-hours="closed"] dd {')
    hide = ",\n".join(f'[data-icon]:not([data-icon="{name}"]) svg[data-icon-name="{name}"]' for name in ICONS)
    text += ("\n/* ---------- Studio (added by tools/mark-clearline.py) ---------- */\n"
             "/* Each service card and its contact tab carry every icon; only the chosen one shows (data-icon) */\n"
             f"{hide} {{\n    display: none;\n}}\n\n"
             "/* All checklist points removed: no empty row */\n"
             ".hero__checks:not(:has(li)),\n.about__trust:not(:has(li)) {\n    display: none;\n}\n\n"
             "/* The About section's second paragraph left empty: no gap */\n"
             ".about__text:empty {\n    display: none;\n}\n")
    css.write_text(text, encoding="utf-8")

    css = DST / "css" / "global.css"
    css.write_text(css.read_text(encoding="utf-8") + (
        "\n/* ---------- Studio (added by tools/mark-clearline.py) ---------- */\n"
        "/* The customer's own logo picture, in place of the drawn house mark (header and footer) */\n"
        ".logo__image {\n    width: auto;\n    height: 2.5rem;\n    max-width: 11rem;\n    object-fit: contain;\n}\n\n"
        "/* No logo picture yet: the reset's img { display: block } would otherwise beat \"hidden\" */\n"
        ".logo__image[hidden] {\n    display: none;\n}\n\n"
        "/* Name beside the logo left empty (a logo picture that already shows the name): nothing shows */\n"
        ".logo > span:empty {\n    display: none;\n}\n\n"
        "/* Footer hours: one line per row of the opening hours list */\n"
        ".site-footer__hours-row {\n    display: block;\n}\n"), encoding="utf-8")

    # Gallery: a photo the customer replaced opens itself in the larger view
    # (its "-large" version belongs to the sample photo).
    js = DST / "javascript" / "script.js"
    js.write_text(rep(js.read_text(encoding="utf-8"), '        image.src = link.getAttribute("href");',
                      "        // Studio (added by tools/mark-clearline.py): a replaced photo has no large version, so it shows itself\n"
                      '        const replaced = thumb && link.dataset.thumb && thumb.getAttribute("src") !== link.dataset.thumb;\n'
                      '        image.src = replaced ? (thumb.currentSrc || thumb.src) : link.getAttribute("href");'), encoding="utf-8")
    print("Marked", DST)


main()
