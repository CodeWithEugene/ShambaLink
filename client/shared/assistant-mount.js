// @ts-check
// Mounts the reference browser runtime in a page's assistant section, as the agentify
// skill's templates/site.js does. The farmer site and every DealerKit dealer use it, each
// with its own greeting, dialogs and consent listener.

/**
 * @typedef {object} DialogWords
 * @property {string} title A question, such as "Reserve this quote?".
 * @property {string} sentence One plain sentence.
 * @property {string} confirm What the confirm button does.
 * @property {string} decline What the decline button does.
 */

/**
 * @typedef {object} ConfirmItem
 * @property {string} action The action name.
 * @property {string} origin The origin of the page that registered it.
 * @property {string} effect Its effect.
 * @property {Record<string, unknown>} arguments Its arguments.
 */

/**
 * @typedef {object} ConsentInfo
 * @property {string} kind What asks, such as "network".
 * @property {string} peerLabel The partner's label.
 * @property {string} peerOrigin The partner's host.
 * @property {string} requestText The request.
 */

/**
 * @typedef {object} MountOptions
 * @property {string} greeting The first chat message once the chat can answer.
 * @property {Record<string, DialogWords>} dialogs Words for each of this page's irreversible actions.
 * @property {(action: string, args: Record<string, unknown>) => Promise<Record<string, string> | {refusal: string}>} reviewDetails Readable details, or the site's refusal.
 * @property {(info: ConsentInfo, decision: string) => void} [onConsentDecision] Hears each consent card's answer.
 */

export class AssistantMount {
  /**
   * @param {MountOptions} options The page's words and hooks.
   */
  constructor(options) {
    this.options = options;
    /** @type {any} */
    this.engine = null;
    /** @type {(items: ConfirmItem[]) => Promise<boolean>} */
    this.defaultReview = async () => false;
    /** @type {(info: ConsentInfo) => Promise<string>} */
    this.defaultConsent = async () => "decline";
  }

  /**
   * Boot the runtime and report the result in #assistant-status.
   *
   * @param {string} siteBase The folder that holds agent-manifest.json.
   * @returns {Promise<any>} The engine, or null when boot failed.
   */
  async start(siteBase) {
    const status = document.querySelector("#assistant-status");
    try {
      const { boot } = await import(new URL("runtime/index.js", siteBase).href);
      const booted = await boot("#agent-app", {
        originUrl: siteBase,
        sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", siteBase).href,
      });
      const engine = booted.engine;
      this.engine = engine;
      this.defaultReview = engine.onActionConfirm;
      engine.onActionConfirm = (/** @type {ConfirmItem[]} */ items) => this.review(items);
      this.defaultConsent = engine.onConsent;
      engine.onConsent = (/** @type {ConsentInfo} */ info) => this.consent(info);
      const needsKey = AssistantMount.needsKey(engine);
      if (status) {
        status.textContent = needsKey
          ? "The assistant needs an AI provider key. Add one in AI model settings below."
          : "Assistant ready. It works on this page with you.";
      }
      if (!needsKey) {
        this.greet();
      }
      AssistantMount.nameScriptedReplies();
      return engine;
    } catch (error) {
      if (status) {
        status.textContent = "The assistant could not load. You can still use this page directly.";
      }
      console.error("Assistant startup failed", error);
      return null;
    }
  }

  /**
   * @param {any} engine The runtime's engine.
   * @returns {boolean} True when the chat needs the visitor's key, as runtime/ui.js decides.
   */
  static needsKey(engine) {
    return !engine.mockLLM && !engine.publisherFundedLLM && (!engine.byokKey || engine.byokKey === "demo");
  }

  /**
   * The runtime calls any reply from the site's router a real model. When the router's
   * scripted guide answered instead, say so in the same badge.
   */
  static nameScriptedReplies() {
    const app = document.querySelector("#agent-app");
    if (!app) {
      return;
    }
    const unused = app.querySelector(".ns-llmbadge.pending");
    if (unused) {
      unused.textContent = "Ready for your first message";
    }
    new MutationObserver(() => {
      const badge = app.querySelector(".ns-llmbadge.real");
      if (badge?.textContent?.includes("shambalink-scripted-guide")) {
        badge.className = "ns-llmbadge pending";
        badge.textContent = "Scripted guide, no AI model";
        badge.setAttribute("title", "The site's AI allowance is not available, so fixed rules are answering.");
      }
    }).observe(app, { childList: true, subtree: true, characterData: true });
  }

  /** Replace the runtime's first chat message with the page's greeting. */
  greet() {
    const first = document.querySelector("#ns-msgs .ns-msg.bot");
    if (first) {
      first.textContent = this.options.greeting;
    }
  }

  /**
   * Ask the visitor before actions run. This page's own irreversible actions get this
   * page's dialog with readable details. Anything else gets the runtime's dialog.
   *
   * @param {ConfirmItem[]} items The actions waiting.
   * @returns {Promise<boolean>} True when the visitor confirms.
   * @throws {Error} The site's reason when its own check refuses, or when a chat form bundles one of this page's dialog actions with others.
   */
  async review(items) {
    const pageOrigin = new URL(document.URL).origin;
    const dialogs = this.options.dialogs;
    if (items.length > 1) {
      for (const item of items) {
        if (item.origin === pageOrigin && Object.hasOwn(dialogs, item.action)) {
          throw new Error(`Nothing ran. "${dialogs[item.action]?.confirm}" needs its own confirmation, so ask for it on its own.`);
        }
      }
    }
    const only = items[0];
    let confirmed;
    if (items.length === 1 && only && only.origin === pageOrigin && Object.hasOwn(dialogs, only.action)) {
      const content = await this.dialogContent(only);
      if ("refusal" in content) {
        throw new Error(content.refusal);
      }
      confirmed = await new Promise((resolve) => AssistantMount.openDialog(content, resolve));
    } else {
      confirmed = await this.defaultReview(items);
    }
    AssistantMount.keepFocusInChat();
    return confirmed;
  }

  /**
   * Work out the dialog for one action, as plain data tests can check.
   *
   * @param {ConfirmItem} item The action waiting.
   * @returns {Promise<{refusal: string} | (DialogWords & {details: Record<string, string>, exact: string})>} The dialog or the site's refusal.
   */
  async dialogContent(item) {
    const details = await this.options.reviewDetails(item.action, item.arguments);
    if ("refusal" in details && typeof details.refusal === "string") {
      return { refusal: details.refusal };
    }
    const words = /** @type {DialogWords} */ (this.options.dialogs[item.action]);
    return {
      ...words,
      details: /** @type {Record<string, string>} */ (details),
      exact: `${item.action} on ${item.origin} (${item.effect})\n${JSON.stringify(item.arguments, null, 2)}`,
    };
  }

  /**
   * Show the runtime's consent card, focus it, tell the page the answer and return it.
   *
   * @param {ConsentInfo} info What the card shows.
   * @returns {Promise<string>} "allow", "always" or "decline".
   */
  async consent(info) {
    const answer = this.defaultConsent(info);
    AssistantMount.focusConsentCard();
    const decision = await answer;
    this.options.onConsentDecision?.(info, decision || "allow");
    AssistantMount.keepFocusInChat();
    return decision;
  }

  /** Name the newest consent card for screen readers and move focus to its title. */
  static focusConsentCard() {
    const cards = document.querySelectorAll("#ns-msgs .ns-consent");
    const card = cards[cards.length - 1];
    const title = card ? card.querySelector(".ns-consent-title") : null;
    if (!card || !(title instanceof HTMLElement)) {
      return;
    }
    card.setAttribute("role", "group");
    card.setAttribute("aria-label", title.textContent || "Consent");
    const active = document.activeElement;
    if (active && active !== document.body && !active.closest("#agent-app")) {
      return;
    }
    title.tabIndex = -1;
    title.focus();
  }

  /**
   * Open this page's confirmation dialog.
   *
   * @param {DialogWords & {details: Record<string, string>, exact: string}} content What it says.
   * @param {(confirmed: boolean) => void} resolve Gets the answer.
   */
  static openDialog(content, resolve) {
    const dialog = document.createElement("dialog");
    dialog.className = "assistant-review";
    dialog.setAttribute("aria-labelledby", "assistant-review-title");
    const heading = document.createElement("h2");
    heading.id = "assistant-review-title";
    heading.textContent = content.title;
    heading.tabIndex = -1;
    heading.autofocus = true;
    const sentence = document.createElement("p");
    sentence.textContent = content.sentence;
    dialog.append(heading, sentence);
    const list = document.createElement("dl");
    for (const [label, value] of Object.entries(content.details)) {
      const term = document.createElement("dt");
      term.textContent = label;
      const description = document.createElement("dd");
      description.textContent = value;
      list.append(term, description);
    }
    const exact = document.createElement("details");
    const summary = document.createElement("summary");
    summary.textContent = "Technical details";
    const pre = document.createElement("pre");
    pre.textContent = content.exact;
    exact.append(summary, pre);
    const confirm = document.createElement("button");
    confirm.type = "button";
    confirm.textContent = content.confirm;
    confirm.addEventListener("click", () => dialog.close("confirm"));
    const decline = document.createElement("button");
    decline.type = "button";
    decline.className = "assistant-decline";
    decline.textContent = content.decline;
    decline.addEventListener("click", () => dialog.close("decline"));
    const buttons = document.createElement("div");
    buttons.className = "assistant-review-actions";
    buttons.append(confirm, decline);
    dialog.addEventListener("close", () => {
      dialog.remove();
      resolve(dialog.returnValue === "confirm");
    });
    dialog.append(list, exact, buttons);
    document.body.append(dialog);
    dialog.showModal();
  }

  /** Put focus back in the chat input when a dialog left it on the page body. */
  static keepFocusInChat() {
    if (document.activeElement === document.body || document.activeElement === null) {
      const input = document.querySelector("#ns-input");
      if (input instanceof HTMLElement) {
        input.focus();
      }
    }
  }
}
