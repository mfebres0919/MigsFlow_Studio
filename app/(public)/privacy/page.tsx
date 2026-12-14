import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/marketing/PageHero";

// "/privacy": Studio's privacy policy (Miguelle, 2026-11-29: before inviting
// testers from TikTok). Plain language, in the same shape as migsflow.com's
// policy. Everything it says matches what the code really does; if that
// changes (payments in Phase 4, publishing and contact forms in Phase 5),
// update this page and LAST_UPDATED in the same change.

const LAST_UPDATED = "December 14, 2026";
const CONTACT_EMAIL = "miguelle@migsflow.com";

export const metadata: Metadata = {
  title: "Privacy policy",
  alternates: { canonical: "/privacy" },
  description: "What MigsFlow Studio collects, why, who helps us run it, and how to see, change or delete your information.",
};

const sections = [
  { id: "short", title: "The short version" },
  { id: "who", title: "Who we are" },
  { id: "collect", title: "What we collect" },
  { id: "use", title: "How we use it" },
  { id: "share", title: "Who we share it with" },
  { id: "storage", title: "Cookies and your browser" },
  { id: "keep", title: "How long we keep it" },
  { id: "security", title: "How we protect it" },
  { id: "choices", title: "Your choices" },
  { id: "your-sites", title: "Websites you publish" },
  { id: "children", title: "Children" },
  { id: "changes", title: "Changes to this policy" },
  { id: "contact", title: "Contact us" },
];

// One look for every section: a heading, then plain paragraphs and lists.
function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-28">
      <h2 id={`${id}-title`} className="font-display text-2xl font-medium tracking-tight">
        {title}
      </h2>
      <div className="mt-4 grid gap-4 text-fg-muted [&_li]:pl-1 [&_strong]:text-fg [&_ul]:grid [&_ul]:list-disc [&_ul]:gap-2 [&_ul]:pl-5">
        {children}
      </div>
    </section>
  );
}

const link = "font-medium text-signal underline-offset-4 hover:underline";

export default function PrivacyPage() {
  return (
    <>
      <PageHero eyebrow="Legal" centered title="Privacy policy" text={`Last updated: ${LAST_UPDATED}`} />

      <div className="mx-auto grid max-w-6xl gap-10 px-4 pb-20 sm:px-6 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-16">
        {/* "On this page": a list of jump links, staying in view on wide screens. */}
        <nav aria-labelledby="toc-title" className="lg:sticky lg:top-28 lg:self-start">
          <h2 id="toc-title" className="text-sm font-semibold tracking-wide text-fg-muted uppercase">
            On this page
          </h2>
          <ul role="list" className="mt-3 grid gap-1.5 text-sm">
            {sections.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`} className="text-fg-muted transition-colors hover:text-fg">
                  {section.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <article className="grid max-w-3xl gap-12 leading-relaxed">
          <Section id="short" title="The short version">
            <ul>
              <li>We collect what you give us to run your account and build your website, plus the security records that keep your account safe.</li>
              <li>No analytics, no advertising trackers and no tracking cookies.</li>
              <li>Your websites, photos and details are private to your account. Nobody else using Studio can see them.</li>
              <li>We never sell or rent your information.</li>
              <li>You can see, correct or delete your information at any time.</li>
              <li>MigsFlow Studio is an early preview: features are still being added, and this policy will be updated as they are.</li>
            </ul>
          </Section>

          <Section id="who" title="Who we are">
            <p>
              MigsFlow Studio (migsflow.studio) is run by MigsFlow Web Design, a web design business in Houston, Texas. In
              this policy, &ldquo;we&rdquo; and &ldquo;us&rdquo; mean MigsFlow Web Design, and &ldquo;Studio&rdquo; means
              MigsFlow Studio.
            </p>
          </Section>

          <Section id="collect" title="What we collect">
            <p>
              <strong>Your account.</strong> When you create an account: your name, email address and business name. If you
              add it in Account settings, your business phone number. If you sign in with Google, Google shares your name,
              email address and profile picture with us; we never see your Google password. Studio has no passwords: you sign
              in with a one-time code sent to your email, or with Google.
            </p>
            <p>
              <strong>Your websites.</strong> Everything you put into the editor (words, colors, hours, services, reviews and
              the rest) and the photos and logos you upload.
            </p>
            <p>
              <strong>Security information.</strong> To protect your account we keep:
            </p>
            <ul>
              <li>
                A list of the browsers and devices that have signed in to your account: a short description (for example
                &ldquo;Chrome on Mac&rdquo;), an approximate location worked out from the internet address (city, region and
                country), and when each first and last signed in. You can see this list in Account settings.
              </li>
              <li>
                Records of sign-ins and sign-in attempts, including the time and internet address (IP address), kept by our
                sign-in provider.
              </li>
              <li>
                If you turn on two-step verification, the secret your authenticator app uses, kept by our sign-in provider so
                it can check your codes.
              </li>
            </ul>
            <p>
              <strong>Messages you send us.</strong> If you use the form on our{" "}
              <Link href="/contact">Contact page</Link>: your name, your email address, the topic you pick and your
              message. You don&apos;t need an account to send one.
            </p>
            <p>
              <strong>Technical information.</strong> Like most websites, our host automatically records basic information
              when you visit, such as your IP address, browser type and the pages you request, to keep Studio running and
              secure.
            </p>
            <p>
              <strong>Payments.</strong> Buying templates isn&apos;t available yet. When it is, card payments will be handled
              by a payment processor, and we&apos;ll never see or store your full card number. We&apos;ll update this policy
              before payments start.
            </p>
          </Section>

          <Section id="use" title="How we use it">
            <ul>
              <li>To create and run your account, and sign you in.</li>
              <li>To save, show and (when you publish) put your websites online.</li>
              <li>
                To keep your account secure: the bot check on sign-in, two-step verification, and an email when your account
                signs in from a new device, with the time, device, approximate location and IP address, so you can act if it
                wasn&apos;t you.
              </li>
              <li>To answer you when you contact us, and to fix problems.</li>
            </ul>
            <p>
              We only email you about your account: sign-in codes and security alerts. We don&apos;t send newsletters or
              marketing unless you ask us to.
            </p>
          </Section>

          <Section id="share" title="Who we share it with">
            <p>
              We share information only with the services we use to run Studio, and only what each needs to do its job:
            </p>
            <ul>
              <li>
                <strong>Supabase</strong>: our database, sign-in and file storage provider. It holds your account, your
                websites, your uploaded photos and the security records above.
              </li>
              <li>
                <strong>Netlify</strong>: hosts Studio and keeps the basic technical logs described above.
              </li>
              <li>
                <strong>Brevo</strong>: sends Studio&apos;s emails (your sign-in codes and security alerts), so it receives
                your email address and the contents of those emails. It also delivers the messages you send through our
                Contact page to our inbox.
              </li>
              <li>
                <strong>Cloudflare Turnstile</strong>: the quick security check on Log in and Create account that keeps out
                bots. It looks at basic browser signals, not what you type.
              </li>
              <li>
                <strong>Google</strong>: only if you choose &ldquo;Continue with Google&rdquo;, to confirm who you are.
              </li>
            </ul>
            <p>
              These services may store information on servers outside your state or country. We may also share information
              if the law requires it. We never sell or rent your personal information.
            </p>
          </Section>

          <Section id="storage" title="Cookies and your browser">
            <p>Studio uses only the cookies it needs to work. None of them track you across other websites.</p>
            <ul>
              <li>
                <strong>Sign-in cookies</strong> keep you signed in until you sign out or the sign-in ends.
              </li>
              <li>
                <strong>A device cookie</strong> holds a random code that lets Studio recognize this browser when it signs in
                again, so you only get a &ldquo;New sign-in&rdquo; email for a browser it hasn&apos;t seen before. Only a
                scrambled form of the code is stored with your account.
              </li>
              <li>
                <strong>A short-lived cookie</strong> during &ldquo;Continue with Google&rdquo;, deleted within 10 minutes.
              </li>
            </ul>
            <p>
              Two settings are saved only in your own browser and are never sent to us: your light or dark mode choice, and
              the width you dragged the editor&apos;s panel to. You can clear them at any time in your browser settings.
            </p>
          </Section>

          <Section id="keep" title="How long we keep it">
            <p>
              We keep your account, websites and photos for as long as you have an account. If you ask us to delete your
              account, we delete it along with your websites, photos and device list. Sign-in records and technical logs are
              kept for a limited time by our providers under their own policies. Messages from the Contact page stay in our
              email for as long as we need them to help you. If you&apos;d like something deleted sooner,
              just ask.
            </p>
          </Section>

          <Section id="security" title="How we protect it">
            <ul>
              <li>Everything travels over a secure (HTTPS) connection.</li>
              <li>
                The database itself checks every request, so each person can only ever reach their own account, websites and
                photos.
              </li>
              <li>Your photos are kept in a private folder; even their addresses only work for you.</li>
              <li>No passwords to steal, optional two-step verification, and alerts for new sign-ins.</li>
            </ul>
            <p>No system is perfectly secure, but we work to keep your information safe and will tell you if something goes wrong.</p>
          </Section>

          <Section id="choices" title="Your choices">
            <ul>
              <li>
                <strong>See and correct</strong> your details any time in{" "}
                <Link href="/dashboard/settings" className={link}>
                  Account settings
                </Link>
                .
              </li>
              <li>
                <strong>Remove a device</strong> from your list, or <strong>sign out of all devices</strong>, in Account
                settings.
              </li>
              <li>
                <strong>Get a copy of, or delete,</strong> your information and account: email us and we&apos;ll take care of
                it, usually within a few business days.
              </li>
            </ul>
          </Section>

          <Section id="your-sites" title="Websites you publish">
            <p>
              The websites you build with Studio belong to you. When publishing goes live, your website&apos;s visitors and
              anything they send through your website&apos;s forms will be covered by your own website&apos;s privacy
              policy, and we&apos;ll update this page to explain how Studio handles that information for you.
            </p>
          </Section>

          <Section id="children" title="Children">
            <p>Studio is meant for businesses and adults. We don&apos;t knowingly collect information from children under 13.</p>
          </Section>

          <Section id="changes" title="Changes to this policy">
            <p>
              If we change how we handle your information, we&apos;ll update this page and the &ldquo;Last updated&rdquo;
              date at the top. If a change is significant, we&apos;ll also let you know by email.
            </p>
          </Section>

          <Section id="contact" title="Contact us">
            <p>
              Questions about this policy or your information? Email{" "}
              <a href={`mailto:${CONTACT_EMAIL}`} className={link}>
                {CONTACT_EMAIL}
                <span className="sr-only"> (opens your email app)</span>
              </a>
              .
            </p>
          </Section>
        </article>
      </div>
    </>
  );
}
