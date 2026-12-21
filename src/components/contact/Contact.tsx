"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { contactCopy, navLinks, profileLinks } from "@/content/site";
import { ContactToast } from "@/components/contact/ContactToast";
import { TextArea, TextField } from "@/components/ui/fields";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useStageStore } from "@/stage/store";
import { scrollToStation } from "@/stage/useStationScroll";

export function Contact() {
  const dispatch = useStageStore((state) => state.dispatch);
  const [status, setStatus] = useState<string>(contactCopy.idle);
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [toastOpen, setToastOpen] = useState(false);

  const dismissToast = useCallback(() => setToastOpen(false), []);
  const shownAt = useRef(0);

  useEffect(() => {
    shownAt.current = Date.now();
  }, []);

  function celebrateWithCharacter() {
    dispatch({ type: "greet" });
    setToastOpen(true);
  }

  const watchHerWave = useCallback(() => {
    setToastOpen(false);
    if (useStageStore.getState().workMode === "present") {
      dispatch({ type: "work-gallery" });
    }
    dispatch({ type: "station", station: "presence", next: null, progress: 0 });
    scrollToStation("presence");
    window.setTimeout(() => dispatch({ type: "greet" }), 600);
  }, [dispatch]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    const website = String(data.get("website") ?? "");
    const elapsedMs = Date.now() - shownAt.current;

    setSending(true);
    setSent(false);
    setStatus(contactCopy.sending);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message, website, elapsedMs }),
      });
      const payload = (await response.json().catch(() => null)) as
        | { ok?: boolean; message?: string }
        | null;

      if (!response.ok) {
        setStatus(payload?.message || contactCopy.error);
        return;
      }

      form.reset();
      setSent(true);
      setStatus(contactCopy.sent);
      celebrateWithCharacter();
    } catch {
      setSent(false);
      setStatus(contactCopy.error);
    } finally {
      setSending(false);
    }
  }

  return (
    <Section id="contact" labelledBy="contact-title" station="contact">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start">
        <div>
          <SectionHeading id="contact-title" eyebrow={contactCopy.eyebrow} title={contactCopy.title}>
            {contactCopy.intro}
          </SectionHeading>
          <p
            role="status"
            aria-live="polite"
            className={
              sent
                ? "mt-8 max-w-sm text-sm leading-relaxed font-medium text-ink"
                : "mt-8 max-w-sm text-sm leading-relaxed text-muted"
            }
          >
            {status}
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {profileLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="ui-chip px-3.5 py-2 text-[0.8rem]"
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>
        <form onSubmit={onSubmit}>
          <div className="grid gap-5">
            {/* Honeypot: off-screen and skipped by keyboard and screen readers; bots fill it. */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label htmlFor="contact-website">Leave this field empty</label>
              <input
                id="contact-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                defaultValue=""
              />
            </div>
            <TextField id="contact-name" name="name" label={contactCopy.name} autoComplete="name" required maxLength={80} />
            <TextField
              id="contact-email"
              name="email"
              type="email"
              label={contactCopy.email}
              autoComplete="email"
              required
              maxLength={120}
            />
            <TextArea
              id="contact-message"
              name="message"
              label={contactCopy.message}
              required
              maxLength={600}
            />
          </div>
          <button type="submit" className="ui-btn mt-6 h-12 px-6 text-sm" disabled={sending}>
            {sending ? contactCopy.sendingAction : contactCopy.action}
          </button>
        </form>
      </div>
      <div className="mt-16 flex flex-col gap-4 border-t border-line pt-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>{contactCopy.close}</p>
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          {navLinks.map((link) => (
            <a key={link.href} href={link.href} className="transition-colors hover:text-ink">
              {link.label}
            </a>
          ))}
        </div>
      </div>
      <ContactToast
        open={toastOpen}
        message={contactCopy.toast}
        actionLabel={contactCopy.toastWatch}
        onAction={watchHerWave}
        onClose={dismissToast}
      />
    </Section>
  );
}
